# P22: independent speaker priming against arrival jitter

Status: pending repaired immutable browser qualification. This experiment does
not enter the completed experiment register yet.

An actual bounded probe of the unchanged Core/SDK records complete ordered
speaker frames, no sequence gaps and no Worker drops, while rendered PCM adds
a 4 ms gap. Arrival intervals reach 34.7 ms for 20 ms frames. Copying these inputs into
an immediately started renderer gives no jitter reserve. Three new regressions
fail before repair; the arrival replay, initial-credit and independent recovery
tests pass after three-frame per-speaker priming.

Run from the repository root with Git and Node.js:

```sh
node tests/performance/native-audio-jitter/measure.mjs /tmp/audio-jitter-results.json
node --test cmd/remotexappd/web/sdk/audio-playback-jitter.test.mjs cmd/remotexappd/web/sdk/audio-worklet.test.mjs
```

The [timing fixture](../../native-audio/fixtures/playback-arrivals.json) contains
only relative times from two actual selected-route controls. The harness uses
deterministic synthetic PCM, baseline commit `fd487196d38c` and the current
processor under the same four render phases. It verifies all samples in order,
inserts no synthetic network loss and records internal silence, queue occupancy
and initial output delay. The [results](results.json) and [manifest](manifest.json)
bind both source hashes, timing fixture and harness.

| Replay property (eight cases) | Immediate rendering | Three-frame priming |
| --- | --- | --- |
| Internal silence samples | 704–1,408 | 0 |
| Delivered PCM samples | All, in order | All, in order |
| Frames dropped | 0 | 0 |
| Additional initial delay relative to baseline | — | 29.3–64.0 ms |

The replay does not overflow its queues. The candidate also contains the
separate [P23 overflow policy](../native-audio-overflow/README.md), which is
inactive in all eight cases here. Collecting three 20 ms frames adds about 40 ms
lookahead relative to immediate first-packet rendering. Existing eight-frame
queues,64 aggregate credits, current media fences and microphone delivery remain
unchanged. After actual starvation, that speaker waits for its reserve again;
other speakers continue. Off, reset and retirement clear the reserve.

The replay proves a scheduling mechanism and its latency tradeoff. It does not
qualify repaired browser acoustic output, WAN behavior, physical devices or a
complete natural/stress/resource envelope. Earlier mixed and waveform failures
remain failed. A separate final-output impairment with complete rendered data
still needs its own disposition. All probes own private disposable fixtures;
no published target, external Gateway or downstream deployment changes here.
