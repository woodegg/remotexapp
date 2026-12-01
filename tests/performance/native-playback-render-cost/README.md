# P30: playback packet spans and declared silence

Status: pending rebuilt default native and long qualification under #119.

```sh
node tests/performance/native-playback-render-cost/measure.mjs /tmp/render-cost-results.json
node --test cmd/remotexappd/web/sdk/audio-worklet.test.mjs cmd/remotexappd/web/sdk/audio-coordinator.test.mjs cmd/remotexappd/web/sdk/remotexapp-audio.test.mjs
```

Import hash-verified baseline `72af491` and current production Worklet source.
Replay600 stereo128-sample render quanta with three routes. Compare every output
sample and every credit, statistics and terminal reply. Separate cases cover
declared quiet routes, legacy quiet frames without a hint, all sound/clipping,
and starvation followed by re-priming. Proxy counters observe structural queue
and sample reads; they do not measure native CPU time or scheduling.

| One sound and two declared quiet routes | Previous | Candidate |
| --- | --- | --- |
| Quiet sample reads | 307,200 | 0 |
| Queue-head reads, all routes | 230,640 | 2,160 |
| Quiet queued PCM bytes at four frames per route | 30,720 | 0 |
| Stereo output and credit/statistics/terminal replies | Identical | Identical |

The primary variable is rendering complete packet spans, with declared silence
advancing its960-sample duration without mixing zeros. Silence keeps the same
timed credit and priming behavior. The coordinator marks only validated compact
wire silence; full PCM is never content-classified. Queued declared silence
retains metadata rather than a PCM sample view. This is a reference-retention
measurement, not proof of immediate browser memory reclamation.

Every delivered frame still carries the original3840-byte PCM envelope. An old
Worklet ignores the optional `silent:true` hint and renders zeros; a new Worklet
accepts old unhinted frames through ordinary PCM. The legacy document relay
preserves a strict boolean hint. Worker12, server PCM framing, eight frames per
Worklet route,64 aggregate credits, eight unsent frames/200ms, three-frame priming
and authorization/owner/epoch/off fences remain unchanged.

Native diagnostics motivating lower render cost also reproduce full all-sound
pending pressure. This replay neither proves that CPU cost caused that pressure
nor repairs all native microphone/output failures. It is not a default browser,
physical device, fault or long-run result. See [results](results.json) and
[manifest](manifest.json). No service/browser/Pulse is started by this replay.
Rebuilt native quality, full fault/boundary/platform, privacy/retirement, actual
resources, natural eight hours, separate stress and final UAT remain required.
