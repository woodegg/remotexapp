# P31: indexed microphone channel mixing

Status: pending rebuilt default native and long qualification under #119.

```sh
node tests/performance/native-capture-channel-cost/measure.mjs /tmp/capture-cost-results.json
node --test cmd/remotexappd/web/sdk/audio-worklet.test.mjs
```

Import hash-verified baseline `6b8b47e` and the current production Worklet.
Replay750128-sample quanta per case: mono, four-channel clipping/NaN handling,
digital silence, credit starvation and delivery pause/rebind. Compare every
emitted PCM byte, statistics/credit behavior, terminal reply and silent local
output. The original regression requests1,920 channel iterators for1,920 input
samples; the indexed loop requests none and keeps the same PCM.

| Two seconds of continuous microphone input | Baseline | Candidate |
| --- | --- | --- |
| Input frames | 96,000 | 96,000 |
| Channel iterator requests | 96,000 | 0 |
| PCM, statistics, credit and terminal behavior | Identical | Identical |

Use an indexed inner channel loop with the same summation order, missing/NaN
sample handling, averaging, clipping and PCM rounding. Keep960-sample frames,
eight credits, direct media and legacy relay behavior, delivery resets and
terminal cleanup. This changes neither capture ownership nor its graph,
Context latency, sample rate, queues, permissions, Worker12 or server framing.

The motivating default-browser diagnostic has18 small collections on the
capture Worklet thread in one3.5-second window and one on the playback thread.
It also has native input FIFO loss in another window. Correlation does not
prove that these iterator requests cause every collection or dropout. Proxy
counts represent structural requests, not JIT allocation size, native CPU time,
GC reduction or an audio-quality improvement. No service, browser or Pulse
process is started by this replay.

See [results](results.json) and [manifest](manifest.json). Default rebuilt
native signal quality, CPU/GC, all faults/boundaries/platforms, privacy/native
retirement, resources, natural eight hours, separate stress and final UAT
remain required. This experiment is outside the completed register.


A [finite native observation](native-observation.json) subsequently measures
18 capture-thread small collections in the baseline owner-stall window and
zero in the candidate window. This is one matched actor window per product,
with the same native trace/Worker observer. It is not a statistical CPU or
scheduling improvement: candidate wall time is higher, native input FIFO loss
remains and both whole runs fail audio quality. No default-quality or long
qualification follows from the observed collection reduction.
