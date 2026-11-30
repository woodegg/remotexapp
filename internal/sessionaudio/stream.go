package sessionaudio

import (
	"context"
	"encoding/binary"
	"errors"
	"io"
	"os"
	"os/exec"
	"sync"
	"sync/atomic"
	"syscall"
	"time"
)

const Samples = 960 // 20 ms at 48 kHz
const SpeakerBytes = Samples * 2 * 2
const MicBytes = Samples * 2
const HeaderBytes = 8

// Reserve delivery jitter independently of the deadline catch-up budget.
// Twelve complete frames bound the Go FIFO to 240 ms/23,040 PCM bytes. Six
// admitted frames prime playout with 100 ms behind the first emitted frame.
const microphoneQueueFrames = 12
const microphonePrimeFrames = 6
const microphoneCatchupFrames = 8

const microphoneFramePeriod = 20 * time.Millisecond

type microphoneClock struct {
	origin    time.Time
	accounted int64
}

func (c *microphoneClock) frames(now time.Time) int {
	due := int64(now.Sub(c.origin) / microphoneFramePeriod)
	if due <= c.accounted {
		return 0
	}
	frames := min(due-c.accounted, int64(microphoneCatchupFrames))
	// Account the whole interval, including a long suspension. Catch up only
	// within the independent eight-frame budget, never replay an unbounded
	// stale deadline backlog.
	c.accounted = due
	return int(frames)
}

type microphonePlayout struct{ primed bool }

func (p *microphonePlayout) next(input <-chan []byte) []byte {
	// Ordered capture packets may arrive in delayed scheduling batches. Wait
	// for six complete frames before consuming the reservoir and re-prime after
	// starvation. The larger bounded FIFO also reserves space for the following
	// burst; increasing priming alone would otherwise make overflow more likely.
	// Digital-zero packets remain valid input, not a reason to re-prime.
	if !p.primed && len(input) < microphonePrimeFrames {
		return nil
	}
	p.primed = true
	select {
	case data := <-input:
		return data
	default:
		p.primed = false
		return nil
	}
}

// Packet v1: version, kind (1 speaker/2 mic), slot, silence flag, uint32 sequence
// followed by a complete PCM16LE frame, or no payload for exact digital silence.
func Packet(kind, slot byte, seq uint32, pcm []byte) []byte {
	silent := true
	for _, v := range pcm {
		if v != 0 {
			silent = false
			break
		}
	}
	length := HeaderBytes
	if !silent {
		length += len(pcm)
	}
	out := make([]byte, length)
	out[0] = 1
	out[1] = kind
	out[2] = slot
	binary.LittleEndian.PutUint32(out[4:8], seq)
	if silent {
		out[3] = 1
	} else {
		copy(out[HeaderBytes:], pcm)
	}
	return out
}

func ParsePacket(data []byte, kind byte) (byte, uint32, []byte, error) {
	size := MicBytes
	if kind == 1 {
		size = SpeakerBytes
	}
	if len(data) < HeaderBytes || data[0] != 1 || data[1] != kind || data[2] > 8 || data[3] > 1 || (kind == 2 && data[2] != 0) || (kind == 1 && data[2] == 0) {
		return 0, 0, nil, errors.New("invalid audio packet")
	}
	if data[3] == 1 {
		if len(data) != HeaderBytes {
			return 0, 0, nil, errors.New("invalid silence packet")
		}
		return data[2], binary.LittleEndian.Uint32(data[4:8]), make([]byte, size), nil
	}
	if len(data) != HeaderBytes+size {
		return 0, 0, nil, errors.New("invalid audio frame length")
	}
	return data[2], binary.LittleEndian.Uint32(data[4:8]), data[HeaderBytes:], nil
}

type Stream struct {
	cancel  context.CancelFunc
	done    chan struct{}
	input   chan []byte
	once    sync.Once
	Dropped atomic.Uint64
}

func (s *Stream) Close() {
	if s != nil {
		s.once.Do(s.cancel)
	}
}
func (s *Stream) Done() <-chan struct{} { return s.done }
func (s *Stream) Push(data []byte) bool {
	if len(data) != MicBytes || s.input == nil {
		return false
	}
	select {
	case <-s.done:
		return false
	default:
	}
	copyData := append([]byte(nil), data...)
	select {
	case s.input <- copyData:
		return true
	default:
	}
	// Drop oldest queued microphone data instead of accumulating stale speech.
	select {
	case <-s.input:
		s.Dropped.Add(1)
	default:
	}
	select {
	case s.input <- copyData:
		return true
	default:
		s.Dropped.Add(1)
		return false
	}
}

// OpenReader/OpenWriter are invoked only after validation of a private domain.
// No network message can select a command, arbitrary server or sink name.
func OpenReader(record Record, onFrame func([]byte)) (*Stream, error) {
	ctx, cancel := context.WithCancel(context.Background())
	cmd := exec.CommandContext(ctx, "parec", "--raw", "--format=s16le", "--rate=48000", "--channels=2", "--latency-msec=20", "--device="+Speaker+".monitor")
	cmd.Env = Environment(record, os.Environ())
	cmd.SysProcAttr = &syscall.SysProcAttr{Pdeathsig: syscall.SIGTERM}
	output, err := cmd.StdoutPipe()
	if err != nil {
		cancel()
		return nil, err
	}
	s := &Stream{cancel: cancel, done: make(chan struct{})}
	if err = cmd.Start(); err != nil {
		cancel()
		_ = output.Close()
		return nil, err
	}
	go func() {
		defer close(s.done)
		defer cancel()
		defer cmd.Wait()
		defer output.Close()
		for {
			buf := make([]byte, SpeakerBytes)
			if _, err := io.ReadFull(output, buf); err != nil {
				return
			}
			onFrame(buf)
		}
	}()
	return s, nil
}

func OpenWriter(record Record) (*Stream, error) {
	ctx, cancel := context.WithCancel(context.Background())
	// Reserve native scheduling headroom independently of the Go delivery FIFO.
	// Pulse splits the target across sink and stream buffering: a 100 ms target
	// negotiated only about 50 ms of prebuffer in the native pause controls.
	// Request 200 ms to cover the tested 100 ms reader stall. Negotiated and
	// physical latency remain platform-dependent; cancellation still kills the
	// owned child instead of draining stale microphone audio.
	cmd := exec.CommandContext(ctx, "pacat", "--playback", "--raw", "--format=s16le", "--rate=48000", "--channels=1", "--latency-msec=200", "--device="+MicrophoneSink)
	cmd.Env = Environment(record, os.Environ())
	cmd.SysProcAttr = &syscall.SysProcAttr{Pdeathsig: syscall.SIGTERM}
	input, err := cmd.StdinPipe()
	if err != nil {
		cancel()
		return nil, err
	}
	s := &Stream{cancel: cancel, done: make(chan struct{}), input: make(chan []byte, microphoneQueueFrames)}
	if err = cmd.Start(); err != nil {
		cancel()
		_ = input.Close()
		return nil, err
	}
	go func() {
		defer close(s.done)
		defer cancel()
		defer cmd.Wait()
		defer input.Close()
		// Keep the selected source live during exact silence; this is independent
		// of whether the browser sends audio or its leased route expires.
		clock := microphoneClock{origin: time.Now()}
		timer := time.NewTicker(microphoneFramePeriod)
		defer timer.Stop()
		silence := make([]byte, MicBytes)
		playout := microphonePlayout{}
		for {
			select {
			case <-ctx.Done():
				return
			case <-timer.C:
			}
			// Ticker notifications coalesce under scheduling pressure. Count the
			// actual elapsed deadlines instead of treating one receive as one frame.
			for n := clock.frames(time.Now()); n > 0; n-- {
				select {
				case <-ctx.Done():
					return
				default:
				}
				data := playout.next(s.input)
				if data == nil {
					data = silence
				}
				if _, err := input.Write(data); err != nil {
					return
				}
			}
		}
	}()
	return s, nil
}
