# P36: speaker reserve for native render batches

Status: development source repair; immutable browser/resource/long qualification pending.

Native callbacks can run several 128-sample quanta before the next media-port
task. Three-frame priming still inserts3,840 silent samples in the recorded
batch schedule even with actual coordinator credits and no lost source packet.
Use the existing eight-frame window for initial priming and re-priming, separately
for each speaker. Retain eight queued/in-flight frames per route,64 aggregate
credits, eight unsent frames/200ms, whole-frame overload selection and all
route/off/epoch/retirement fences. Microphone behavior is unchanged.

```sh
node tests/performance/native-playback-render-batches/measure.mjs /tmp/render-batches.json
node --test cmd/remotexappd/web/sdk/audio-playback-batching.test.mjs cmd/remotexappd/web/sdk/audio-coordinator.test.mjs cmd/remotexappd/web/sdk/audio-playback-jitter.test.mjs cmd/remotexappd/web/sdk/audio-worklet.test.mjs
```

The [fixture](../../native-audio/fixtures/playback-render-batches.json) retains
only relative scheduling metadata, with synthetic PCM in the replay. Treat its
media-task release times as controlled upstream availability, not measured
network arrival. Real coordinator credits defer later frames; bypassing them
can manufacture an eight-frame overflow that this pipeline cannot admit.
The older per-quantum jitter tests now retain their complete ordered-sample
assertions through the same real credit boundary. Source, helper, fixture and
result hashes are in the [results](results.json) and [manifest](manifest.json).

| Controlled replay | Three frames | Eight frames |
| --- | --- | --- |
| Steady samples checked | 284,160 | 284,160 |
| Inserted silent samples | 3,840 | 0 |
| Complete retained PCM order | Fails | Passes |
| Worklet / coordinator drops | 0 / 0 | 0 / 0 |
| First output in this task schedule | 55ms | 175ms |

The measured120ms first-output difference reflects the recorded batching phase;
it is distinct from the nominal100ms increase at steady arrival cadence.

The reserve is160ms rather than60ms: about100ms more startup/re-prime delay
at steady20ms cadence. This does not guarantee hardware or end-to-end latency.
A larger resident reserve may consume more memory despite unchanged maximum
bounds; exact native/whole-process measurements are required. Hosts express the
same intent and add no buffer timer, capture permission or reconnect policy.

[Browser-only controls](native-observation.json) informed the candidate:
six-packet priming was insufficient in a later fault, while eight-packet trials
passed their original aggregate gates. A stronger check still found a39ms native
output gap without a matching Worklet starvation record. These are diagnostic
controls, not qualification of new default assets or a universal audio repair.
Separate native input loss is also unresolved. Preserve all earlier failures,
[P22's historical scope](../native-audio-jitter/README.md), all original audio
thresholds, native retirement and fault/privacy boundaries. Require rebuilt
exact assets, all24 faults, supported platforms, new90min/1000ops, natural8h,
resource review and final UAT before acceptance. This is outside the completed
experiment register.
