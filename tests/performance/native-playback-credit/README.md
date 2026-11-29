# P26: retain speaker frames through delayed consumption credits

Status: pending rebuilt default native/browser and long qualification under #119.

A bounded diagnostic trace found contiguous, coherent active-speaker packets
arriving at the coordinator while its available playback credits reached zero.
The coordinator immediately discarded valid PCM. This identifies one loss
mechanism; separate microphone impairment and device scheduling remain under
investigation. Diagnostic instrumentation is not default qualification.

```sh
node tests/performance/native-playback-credit/measure.mjs /tmp/playback-credit-results.json
node --test cmd/remotexappd/web/sdk/audio-coordinator.test.mjs
```

The script imports the hash-verified previous coordinator from local Git history
and current production source. Send twelve ordered 20 ms packets with the same
eight available credits. Delay the first eight consumption acknowledgments until
180 ms. Immediate drop loses frame 8; bounded pending preserves all twelve in
order, with one frame deferred 20 ms. This is a virtual scheduling control,
without a Worklet, native device, scheduler or network.

The new coordinator keeps at most eight additional **unsent** complete stereo
frames, 30,720 PCM payload bytes in total across routes. Existing per-speaker
eight-frame Worklet queues and aggregate 64 in-flight credits stay unchanged.
Drain only with actual available credits. On sustained overload discard the
oldest unsent complete frame; reject delivery older than 200 ms using monotonic browser time. No lossless or
end-to-end latency guarantee is made. This can add buffering latency.

P27 subsequently isolates admission and FIFO draining per route; its additional
frame IDs do not change this single-route delayed-ACK control.

Each pending frame is fenced by connection, playback owner/reset epoch, route
identity/domain and speaker-intent revision. Off, route retirement, source-domain
replacement, disconnect and media rebinding discard pending old sound. A route
removal preserves another route's current queue. Direct reset/removal commands
use the bound media port. No new wire version or host action is needed.

Focused regressions cover FIFO, sustained overload, age expiration, off, domain,
generation retirement, owner/port changes, reconnect and independent routes.
[Results](results.json) and [manifest](manifest.json) bind source and harness.
Default native duplex/faults, privacy/retirement, resource review, natural eight
hours, separate stress and final UAT remain required.
