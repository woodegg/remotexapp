# P27: isolate speaker admission by runtime route

Status: pending rebuilt default native and long qualification under #119.

```sh
node tests/performance/native-audio-route-credit/measure.mjs /tmp/route-credit-results.json
node --test cmd/remotexappd/web/sdk/audio-coordinator.test.mjs cmd/remotexappd/web/sdk/audio-worklet.test.mjs
```

The harness imports hash-verified previous and current **production coordinator
and Worklet source** from this checkout and local Git history. Three routes
request speaker playback, giving 24 aggregate credits. Deliver twelve complete
frames on one route before rendering; the other two routes remain quiet.

| Observation | Aggregate admission | Per-route admission |
| --- | --- | --- |
| Frames admitted before rendering | 12 | 8 |
| Complete frames retained unsent | 0 | 4 |
| Worklet overflow drops | 4 | 0 |
| Frames eventually rendered | 8 | 12 |
| Rendered order | 5–12 | 1–12 |

Unused credits on another route cannot enlarge a Worklet's eight-frame queue.
The primary variable is admission per route; receiver capacity, three-frame
priming, PCM values and burst timing stay the same. Returned credits drain the
candidate's bounded pending queue as the real Worklet consumes frames.

Worker12 tracks up to eight outstanding frame IDs per route, 64 aggregate.
Each ACK carries the playback reset epoch, route epoch and exact frame ID.
Consume an outstanding ID once; reject duplicate, future and retired credits.
Off/domain/owner/rebind/reset boundaries discard old audio. A blocked route
preserves its own FIFO without blocking another route's available credits.
Pending capacity remains eight complete stereo frames / 30,720 PCM payload
bytes in total, with a monotonic 200 ms delivery-age cap. True overload can
still drop complete frames. Frame IDs and epochs are internal; host intent
methods and server PCM framing do not change.

The baseline is `0ff6bbc`; the local Git object is required. No service,
browser, Pulse or scheduler is started by the replay. Its paired production
sources and synthetic render quanta prove the admission defect and repair,
not physical or end-to-end audio quality. [Results](results.json) and
[manifest](manifest.json) bind the measurement. A parallel native diagnostic
does not replace rebuilt default qualification. Native capture impairments
observed outside the SDK remain a separate investigation.

Actual fault classes, privacy, retired routes, native resources, natural eight
hours, separate stress and final UAT remain required before release.
