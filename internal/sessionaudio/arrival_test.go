package sessionaudio

import (
	"encoding/binary"
	"encoding/json"
	"fmt"
	"os"
	"testing"
	"time"
)

func orderedCaptureArrivalFixture(t testing.TB) []time.Duration {
	t.Helper()
	data, err := os.ReadFile("testdata/microphone-arrival-bursts.json")
	if err != nil {
		t.Fatal(err)
	}
	var fixture struct {
		ArrivalMilliseconds []float64 `json:"arrivalMilliseconds"`
	}
	if err := json.Unmarshal(data, &fixture); err != nil {
		t.Fatal(err)
	}
	if len(fixture.ArrivalMilliseconds) != 400 {
		t.Fatal("incomplete ordered delivery fixture")
	}
	arrivals := make([]time.Duration, len(fixture.ArrivalMilliseconds))
	for i, ms := range fixture.ArrivalMilliseconds {
		arrivals[i] = time.Duration(ms * float64(time.Millisecond))
		if i > 0 && arrivals[i] < arrivals[i-1] {
			t.Fatal("delivery times are not ordered")
		}
	}
	return arrivals
}

type arrivalReplay struct {
	gaps    int
	dropped uint64
	output  []uint32
	first   time.Duration
}

func replayOrderedCaptureArrival(arrivals []time.Duration, phase time.Duration, capacity int, nextFrame func(<-chan []byte) []byte) arrivalReplay {
	s := &Stream{done: make(chan struct{}), input: make(chan []byte, capacity)}
	clock := microphoneClock{origin: time.Unix(0, 0)}
	next := 0
	result := arrivalReplay{first: -1}
	for tick := microphoneFramePeriod + phase; tick < arrivals[len(arrivals)-1]+time.Second; tick += microphoneFramePeriod {
		for next < len(arrivals) && arrivals[next] <= tick {
			frame := make([]byte, MicBytes)
			binary.LittleEndian.PutUint32(frame, uint32(next+1))
			s.Push(frame)
			next++
		}
		for n := clock.frames(time.Unix(0, int64(tick))); n > 0; n-- {
			frame := nextFrame(s.input)
			if frame == nil {
				if tick >= time.Second && tick < arrivals[len(arrivals)-1] {
					result.gaps++
				}
				continue
			}
			if result.first < 0 {
				result.first = tick
			}
			result.output = append(result.output, binary.LittleEndian.Uint32(frame))
		}
	}
	result.dropped = s.Dropped.Load()
	return result
}

// A coherent capture stream can arrive in batches without losing any packet.
// Replay relative delivery times at80 output-clock phases so an empty queue
// followed by a late batch cannot hide behind one lucky tick phase.
func TestMicrophoneOrderedCaptureArrivalBursts(t *testing.T) {
	arrivals := orderedCaptureArrivalFixture(t)
	for phase := time.Duration(0); phase < microphoneFramePeriod; phase += 250 * time.Microsecond {
		t.Run(fmt.Sprintf("phase-%dns", phase), func(t *testing.T) {
			p := microphonePlayout{}
			got := replayOrderedCaptureArrival(arrivals, phase, microphoneQueueFrames, p.next)
			if got.gaps != 0 || got.dropped != 0 || len(got.output) != len(arrivals) {
				t.Fatalf("ordered capture was damaged by delivery timing: interior silence=%d frames, dropped=%d, delivered=%d/%d", got.gaps, got.dropped, len(got.output), len(arrivals))
			}
			for i, marker := range got.output {
				if marker != uint32(i+1) {
					t.Fatalf("output[%d]=%d changed the ordered stream", i, marker)
				}
			}
			if got.first > 200*time.Millisecond {
				t.Fatalf("this bounded delivery fixture needs excessive startup lookahead: %s", got.first)
			}
		})
	}
}

// P34 compares the historical8/3 policy and current production playout using
// the same content-free arrival trace. This is not native CPU/latency timing.
func BenchmarkMicrophoneArrivalReservoir(b *testing.B) {
	arrivals := orderedCaptureArrivalFixture(b)
	for _, current := range []bool{false, true} {
		name := "legacy-eight-three"
		if current {
			name = "current-twelve-six"
		}
		b.Run(name, func(b *testing.B) {
			minGaps, maxGaps := int(^uint(0)>>1), 0
			minStartup, maxStartup := time.Hour, time.Duration(0)
			var totalDrops uint64
			totalOutput := 0
			phases := 0
			for n := 0; n < b.N; n++ {
				for phase := time.Duration(0); phase < microphoneFramePeriod; phase += 250 * time.Microsecond {
					legacy := historicalThreeFramePlayout{}
					candidate := microphonePlayout{}
					next, capacity := legacy.next, 8
					if current {
						next, capacity = candidate.next, microphoneQueueFrames
					}
					r := replayOrderedCaptureArrival(arrivals, phase, capacity, next)
					minGaps = min(minGaps, r.gaps)
					maxGaps = max(maxGaps, r.gaps)
					minStartup = min(minStartup, r.first)
					maxStartup = max(maxStartup, r.first)
					totalDrops += r.dropped
					totalOutput += len(r.output)
					phases++
				}
			}
			b.ReportMetric(float64(phases)/float64(b.N), "phases/op")
			b.ReportMetric(float64(minGaps), "minimum-interior-gap-frames")
			b.ReportMetric(float64(maxGaps), "maximum-interior-gap-frames")
			b.ReportMetric(float64(totalDrops)/float64(phases), "dropped-frames/phase")
			b.ReportMetric(float64(totalOutput)/float64(phases), "delivered-frames/phase")
			b.ReportMetric(float64(minStartup)/float64(time.Millisecond), "startup-minimum-ms")
			b.ReportMetric(float64(maxStartup)/float64(time.Millisecond), "startup-maximum-ms")
		})
	}
}
