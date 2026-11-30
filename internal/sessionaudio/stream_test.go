package sessionaudio

import (
	"bytes"
	"testing"
	"time"
)

func TestMicrophoneClockAccountsCoalescedTicksWithoutDrift(t *testing.T) {
	origin := time.Unix(100, 0)
	clock := microphoneClock{origin: origin}
	for _, check := range []struct {
		elapsed time.Duration
		frames  int
	}{
		{19 * time.Millisecond, 0},
		{20 * time.Millisecond, 1},
		{65 * time.Millisecond, 2}, // One timer receive can represent two deadlines.
		{65 * time.Millisecond, 0}, // An old/coalesced notification cannot double-write.
		{83 * time.Millisecond, 1},
		{104 * time.Millisecond, 1},
		{123 * time.Millisecond, 1}, // Fractional wake delays do not discard frame time.
		{time.Second, 8},            // Catch-up stays eight even when input jitter capacity grows.
		{time.Second, 0},
		{1020 * time.Millisecond, 1}, // Do not carry an unbounded stale replay debt.
	} {
		if got := clock.frames(origin.Add(check.elapsed)); got != check.frames {
			t.Fatalf("at %s: got %d frames, want %d", check.elapsed, got, check.frames)
		}
	}
}

func TestMicrophoneClockDelayedWakePreservesFIFOAndSilence(t *testing.T) {
	origin := time.Unix(100, 0)
	clock := microphoneClock{origin: origin}
	s := &Stream{done: make(chan struct{}), input: make(chan []byte, microphoneQueueFrames)}
	playout := microphonePlayout{}
	for i := 1; i <= 8; i++ {
		frame := make([]byte, MicBytes)
		frame[0] = byte(i)
		s.Push(frame)
	}
	var output []byte
	for _, wake := range []time.Duration{20, 65, 84, 105, 125, 140, 160} {
		for n := clock.frames(origin.Add(wake * time.Millisecond)); n > 0; n-- {
			frame := playout.next(s.input)
			if frame == nil {
				t.Fatal("late timer receive inserted silence into a complete capture batch")
			}
			output = append(output, frame[0])
		}
	}
	if !bytes.Equal(output, []byte{1, 2, 3, 4, 5, 6, 7, 8}) || s.Dropped.Load() != 0 {
		t.Fatalf("late wake changed FIFO: %v, dropped=%d", output, s.Dropped.Load())
	}
	if playout.next(s.input) != nil {
		t.Fatal("exhausted input must still re-prime with silence")
	}
}

// Compare timer-receive accounting with elapsed deadlines under the same
// bounded, ordered input. This is a virtual clock control, not native timing.
func BenchmarkMicrophoneClock(b *testing.B) {
	for _, elapsed := range []bool{false, true} {
		name := "one-frame-per-receive"
		if elapsed {
			name = "elapsed-deadlines"
		}
		b.Run(name, func(b *testing.B) {
			var emitted, dropped, maximumCatchUp int
			for n := 0; n < b.N; n++ {
				origin := time.Unix(100, 0)
				clock := microphoneClock{origin: origin}
				s := &Stream{done: make(chan struct{}), input: make(chan []byte, 8)}
				playout := historicalThreeFramePlayout{}
				for i := 0; i < 3; i++ {
					s.Push(make([]byte, MicBytes))
				}
				for tick := 1; tick <= 300; tick++ {
					s.Push(make([]byte, MicBytes))
					if tick%6 == 2 {
						continue // Coalesce this receive into the following deadline.
					}
					frames := 1
					if elapsed {
						frames = clock.frames(origin.Add(time.Duration(tick) * microphoneFramePeriod))
					}
					maximumCatchUp = max(maximumCatchUp, frames)
					for i := 0; i < frames; i++ {
						if playout.next(s.input) != nil {
							emitted++
						}
					}
				}
				dropped += int(s.Dropped.Load())
			}
			b.ReportMetric(float64(emitted)/float64(b.N), "emitted-frames/op")
			b.ReportMetric(float64(dropped)/float64(b.N), "dropped-frames/op")
			b.ReportMetric(float64(maximumCatchUp), "max-catch-up")
		})
	}
}

func TestPCMProtocolBoundsSilenceAndSequence(t *testing.T) {
	for _, kind := range []byte{1, 2} {
		size := SpeakerBytes
		slot := byte(3)
		if kind == 2 {
			size = MicBytes
			slot = 0
		}
		pcm := make([]byte, size)
		packet := Packet(kind, slot, ^uint32(0), pcm)
		if len(packet) != HeaderBytes {
			t.Fatal("digital silence not compact")
		}
		gotSlot, seq, decoded, err := ParsePacket(packet, kind)
		if err != nil || gotSlot != slot || seq != ^uint32(0) || !bytes.Equal(decoded, pcm) {
			t.Fatal("silence roundtrip failed")
		}
		pcm[0] = 1
		pcm[size-1] = 255
		packet = Packet(kind, slot, 0, pcm)
		if len(packet) != HeaderBytes+size {
			t.Fatal("PCM truncated")
		}
		_, seq, decoded, err = ParsePacket(packet, kind)
		if err != nil || seq != 0 || !bytes.Equal(decoded, pcm) {
			t.Fatal("non-silent PCM roundtrip failed")
		}
		for _, bad := range [][]byte{packet[:len(packet)-1], append(append([]byte{}, packet...), 0), {1, kind, slot, 0, 0, 0, 0, 0}, {2, kind, slot, 1, 0, 0, 0, 0}, {1, kind, 9, 1, 0, 0, 0, 0}, {1, kind, slot, 2, 0, 0, 0, 0}} {
			if _, _, _, err := ParsePacket(bad, kind); err == nil {
				t.Fatal("accepted invalid packet", bad[:min(len(bad), 8)])
			}
		}
	}
	for _, bad := range [][]byte{{1, 1, 0, 1, 0, 0, 0, 0}, {1, 2, 1, 1, 0, 0, 0, 0}} {
		if _, _, _, err := ParsePacket(bad, bad[1]); err == nil {
			t.Fatal("wrong stream slot accepted")
		}
	}
}
func TestMicQueueBoundedAndOldestDropped(t *testing.T) {
	s := &Stream{done: make(chan struct{}), input: make(chan []byte, microphoneQueueFrames)}
	for i := 0; i < 2390; i++ {
		frame := make([]byte, MicBytes)
		frame[0] = byte(i)
		if !s.Push(frame) {
			t.Fatal("live queue rejected frame")
		}
		frame[0] = 255
	}
	if len(s.input) != microphoneQueueFrames || s.Dropped.Load() != uint64(2390-microphoneQueueFrames) {
		t.Fatal("queue grew or drops uncounted")
	}
	for i := 2390 - microphoneQueueFrames; i < 2390; i++ {
		if frame := <-s.input; frame[0] != byte(i) {
			t.Fatal("retained stale/aliased PCM")
		}
	}
	close(s.done)
	if s.Push(make([]byte, MicBytes)) || s.Push([]byte{0}) {
		t.Fatal("closed/invalid mic accepted")
	}
}

// Measure deterministic complete-frame delivery, not physical timer precision.
// Both controls retain the same eight-frame queue and arrivals; only priming
// differs. Native Pulse latency and SDK admission have separate controls.
func BenchmarkMicrophoneJitter(b *testing.B) {
	for _, prime := range []bool{false, true} {
		name := "immediate"
		if prime {
			name = "three-frame-prime"
		}
		b.Run(name, func(b *testing.B) {
			var gaps, first, dropped, output int
			for n := 0; n < b.N; n++ {
				s := &Stream{done: make(chan struct{}), input: make(chan []byte, 8)}
				p := historicalThreeFramePlayout{}
				started := false
				for tick := 0; tick < 40; tick++ {
					if tick%4 == 0 || tick%4 == 3 {
						for i := 0; i < 2; i++ {
							s.Push(make([]byte, MicBytes))
						}
					}
					var frame []byte
					if prime {
						frame = p.next(s.input)
					} else {
						select {
						case frame = <-s.input:
						default:
						}
					}
					if frame == nil {
						if started {
							gaps++
						}
					} else {
						output++
						if !started {
							first += tick * 20
							started = true
						}
					}
				}
				dropped += int(s.Dropped.Load())
			}
			b.ReportMetric(float64(gaps)/float64(b.N), "interior-gaps/op")
			b.ReportMetric(float64(first)/float64(b.N), "startup-ms/op")
			b.ReportMetric(float64(dropped)/float64(b.N), "dropped-frames/op")
			b.ReportMetric(float64(output)/float64(b.N), "output-frames/op")
		})
	}
}

func TestMicrophonePlayoutRetainsOneCaptureCreditBatch(t *testing.T) {
	s := &Stream{done: make(chan struct{}), input: make(chan []byte, microphoneQueueFrames)}
	// The capture Worklet may deliver all eight already authorized frames together.
	for i := 0; i < 8; i++ {
		frame := make([]byte, MicBytes)
		frame[0] = byte(i + 1)
		if !s.Push(frame) {
			t.Fatal("valid credit batch rejected")
		}
		frame[0] = 255
	}
	if s.Dropped.Load() != 0 {
		t.Fatalf("one capture-credit batch lost %d frames", s.Dropped.Load())
	}
	p := microphonePlayout{}
	for i := 0; i < 8; i++ {
		got := p.next(s.input)
		if len(got) != MicBytes || got[0] != byte(i+1) {
			t.Fatalf("frame %d changed, reordered or lost", i)
		}
	}
}

func TestMicrophonePlayoutPrimesAndReprimesCompleteFrames(t *testing.T) {
	s := &Stream{done: make(chan struct{}), input: make(chan []byte, microphoneQueueFrames)}
	p := microphonePlayout{}
	for cycle := 0; cycle < 2; cycle++ {
		for i := 0; i < 5; i++ {
			frame := make([]byte, MicBytes)
			frame[0] = byte(i + 1)
			s.Push(frame)
			if got := p.next(s.input); got != nil {
				t.Fatalf("cycle%d consumed PCM before six-frame prime", cycle)
			}
		}
		if len(s.input) != 5 {
			t.Fatal("priming discarded retained audio")
		}
		frame := make([]byte, MicBytes)
		frame[0] = 6
		s.Push(frame)
		for i := 1; i <= 6; i++ {
			got := p.next(s.input)
			if len(got) != MicBytes || got[0] != byte(i) {
				t.Fatal("prime changed FIFO bytes")
			}
		}
		if p.next(s.input) != nil {
			t.Fatal("starvation must produce silence and require a new prime")
		}
	}
	// Digital silence is a valid frame; it must not restart priming.
	for i := 0; i < 6; i++ {
		s.Push(make([]byte, MicBytes))
	}
	for i := 0; i < 6; i++ {
		if got := p.next(s.input); len(got) != MicBytes {
			t.Fatal("digital silence is not missing input")
		}
	}
}

func TestMicrophonePlayoutAbsorbsTwoFrameBatchesWithOneLateTick(t *testing.T) {
	s := &Stream{done: make(chan struct{}), input: make(chan []byte, microphoneQueueFrames)}
	p := microphonePlayout{}
	nextFrame := 0
	started := false
	output := 0
	// All frames are ordered. A two-frame batch can be a tick late without loss.
	for tick := 0; tick < 40; tick++ {
		if tick%4 == 0 || tick%4 == 3 {
			for n := 0; n < 2; n++ {
				frame := make([]byte, MicBytes)
				frame[0] = byte(nextFrame + 1)
				s.Push(frame)
				nextFrame++
			}
		}
		got := p.next(s.input)
		if got == nil {
			if started {
				t.Fatalf("jitter inserted silence at tick%d", tick)
			}
			continue
		}
		started = true
		output++
		if got[0] != byte(output) {
			t.Fatalf("jitter lost phase/order at frame%d", output)
		}
	}
	if !started || output < 30 || s.Dropped.Load() != 0 {
		t.Fatal("bounded ordinary burst did not sustain PCM")
	}
}

// Preserve P25/P32's historical three-frame/eight-capacity reference controls.
// Current delivery-jitter qualification uses TestMicrophoneOrderedCaptureArrivalBursts.
// These benchmark policies are deliberately not the current writer defaults.
type historicalThreeFramePlayout struct{ primed bool }

func (p *historicalThreeFramePlayout) next(input <-chan []byte) []byte {
	if !p.primed && len(input) < 3 {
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

func TestMicrophoneCatchupBudgetIsIndependentOfJitterCapacity(t *testing.T) {
	s := &Stream{done: make(chan struct{}), input: make(chan []byte, microphoneQueueFrames)}
	for i := 1; i <= 16; i++ {
		frame := make([]byte, MicBytes)
		frame[0] = byte(i)
		s.Push(frame)
	}
	if len(s.input) != 12 || s.Dropped.Load() != 4 {
		t.Fatalf("jitter queue must retain twelve newest complete frames: len=%d drops=%d", len(s.input), s.Dropped.Load())
	}
	c := microphoneClock{origin: time.Unix(0, 0)}
	if got := c.frames(time.Unix(1, 0)); got != 8 {
		t.Fatalf("one resumed wake may emit eight frames, got%d", got)
	}
	p := microphonePlayout{}
	for i := 5; i <= 12; i++ {
		if got := p.next(s.input); got == nil || got[0] != byte(i) {
			t.Fatal("bounded catch-up changed FIFO")
		}
	}
	if len(s.input) != 4 || c.frames(time.Unix(1, 0)) != 0 || c.frames(time.Unix(1, 20e6)) != 1 {
		t.Fatal("catch-up changed retained input or accumulated stale deadline debt")
	}
}
