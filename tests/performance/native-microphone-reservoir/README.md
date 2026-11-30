# P34: bounded microphone delivery reservoir

Status: pending rebuilt complete-product, native-fault, resource and long
qualification under #119. This supersedes only P25's eight-frame capacity and
three-frame prime. P32's elapsed deadlines, eight-write catch-up budget and
100 ms native request remain unchanged.

```sh
go test ./internal/sessionaudio -run 'TestMicrophoneOrderedCaptureArrivalBursts|TestMicrophoneCatchupBudget'
python3 tests/performance/native-microphone-reservoir/measure.py /tmp/mic-reservoir.json
python3 tests/native-audio/microphone-writer-pause/measure.py --output /tmp/mic-reservoir-native-pause
```

Ordered packets can arrive in capture/Worker scheduling batches. Forty
milliseconds of retained lookahead does not cover the observed delivery
variation. Increasing priming alone fills the old eight-frame queue and drops
old frames; increasing capacity alone still inserts starvation silence. Keep
12 complete frames and prime six before reading or after starvation. The Go
PCM payload bound rises from 15,360 to 23,040 bytes. Six admitted frames retain
100 ms after the first emitted frame, adding 60 ms of media lookahead; actual
startup/total delay depends on scheduling and native buffering. Native Pulse
still receives a 100 ms latency request, not a hardware-delay guarantee.

The content-free [arrival fixture](../../../internal/sessionaudio/testdata/microphone-arrival-bursts.json)
contains 400 relative delivery times from a synthetic source, with no PCM,
wall time or environment identity. The same final regression fails all 80
clock phases on the prior production source. In the paired [production replay](results.json),
the historical 8/3 reference inserts two or three interior silent frames and
drops about two frames per phase. The 12/6 candidate emits all 400 in order,
with no interior gaps or drops. Go startup is 159–179 ms versus 80–100 ms for
this particular trace. The regression caps this fixture's startup at 200 ms;
that is not an end-to-end latency promise.

[Short native controls](native-observation.json) compare original 8/3, 12/6
and a larger 16/10 policy on three Linux environments. Each runs six normal
and six captured-timing trials per policy, using two overlapping 3-second
readbacks per trial and a separate startup observation. Original captured
controls have gaps/drops; both reservoir policies preserve the sampled
signal. The 12/6 captured controls start at about 209–238 ms, versus 252–284 ms
for 16/10, and need less Go payload storage. Normal 12/6 starts at about
145–180 ms. This is a measured latency tradeoff, not a universal optimum.

Those native helpers were built from the previous source with the stated
bounds changed and the catch-up cap explicitly retained at eight. They are
supporting same-algorithm controls, **not the new immutable complete product**.
Every trial verifies exact PCM hashes, source bindings, sample cadence and
native process/domain retirement; the private original evidence is retained.
Earlier 20/40 ms wait-only, larger native Context and native-clock-only
controls failed and were not selected. No audio-quality threshold is relaxed.

Keep deadline accounting independent of input capacity: a delayed wake may
write at most eight frames, even though twelve are retained. Count the entire
elapsed interval so no unbounded deadline debt remains. Oldest-complete-frame
overload, copied PCM, valid digital silence, cancellation and media fences
stay in force. A valid eight-frame capture-credit batch still fits without
changing SDK credits, shared control reserves, routes, grants or protocol.

This does not solve separate native browser input FIFO loss or prove the
unreproduced remainder of an earlier output gap. Exact-source native pause controls also pass on the three platforms: four
paired 2-second windows each, including twelve 30 ms helper stops per paused
window, with coherent signal, no drops and recorded native identities gone.
The existing public pause runner retains summaries rather than raw PCM; its
independent review validates provenance, binding/cadence and cleanup, without
separately recomputing waveform summaries. Further native faults,
rebuilt default browser duplex, all faults/privacy/retirement/resources,
natural eight hours, separate 90 minutes/1000 operations and final UAT remain
required. Historical P25/P32 results stay scoped to their recorded 8/3
reference policies; their benchmark references are explicitly preserved.

The later [P35 native reserve](../native-microphone-prebuffer/README.md)
supersedes only the 100ms native target with a200ms request. P34's capacity,
prime and catch-up choices remain; its original native measurements and
source hashes above retain their historical scope.
