# P28: admit deliverable playback before occupying the unsent FIFO

Status: pending default native and long qualification under #119.

```sh
node tests/performance/native-playback-admission/measure.mjs /tmp/admission-results.json
node --test cmd/remotexappd/web/sdk/audio-coordinator.test.mjs
```

The harness imports hash-verified baseline `3d26a20` and current production
coordinator source. Three speakers have the same eight per-route outstanding
credits, 24 aggregate and eight aggregate unsent frames. Route A sends sixteen
frames before ACKs: eight are outstanding and eight retained unsent. Routes B
and C then each send eight immediately deliverable frames. Finally return A's
eight outstanding credits.

| Observation | Enqueue first | Admit first |
| --- | --- | --- |
| Avoidable dropped A frames | 1 | 0 |
| Final A frame order | 1–8, 10–16 | 1–16 |
| B/C frames delivered immediately | 16 | 16 |
| Unsent capacity | 8 | 8 |

Previously B's first packet evicted A's ninth frame before immediately leaving
the FIFO. An immediately deliverable frame needs no waiting space. The new
path checks the same current owner/connection/epoch/route/domain/revision and
credit fences, and cannot overtake an older frame on its own route. Both paths
use the same scoped credit allocator. True pressure still evicts oldest unsent
whole frames; the 200 ms age and memory bounds remain unchanged. No Worker
wire, host API, capture permission or latency-policy change is introduced.

This is a deterministic source-code control, not an audio-device measurement.
It independently proves one admission defect without attributing every native
speaker or microphone impairment to it. [Results](results.json) and
[manifest](manifest.json) pin the paired sources and harness. Default rebuilt
native duplex, all faults, privacy, retirement, resources, natural eight hours,
separate stress and final UAT remain required.
