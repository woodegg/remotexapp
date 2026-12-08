# P29: protect waiting sound from explicit silence under overload

Status: pending default native and long qualification under #119.

```sh
node tests/performance/native-playback-silence/measure.mjs /tmp/silence-results.json
node --test cmd/remotexappd/web/sdk/audio-coordinator.test.mjs
```

The harness imports hash-verified baseline `f73477b` and current production
coordinator source. Two routes each hold eight outstanding frames. With the
same aggregate eight-frame unsent FIFO, test both incoming compact silence
against eight waiting sound frames, and incoming sound against a FIFO whose
oldest frame is sound but seven later frames are declared silence.

| Observation | Oldest only | Explicit silence first |
| --- | --- | --- |
| Sound frames lost in either case | 1 | 0 |
| Total whole frames discarded in either case | 1 | 1 |
| Unsent capacity | 8 | 8 |
| Outstanding capacity per route | 8 | 8 |

The old rule evicts the first sound frame in both cases. The new rule removes
the oldest pending frame declared silent by the existing validated compact
wire flag. If none is pending and the incoming frame is silent, discard the
incoming frame and preserve starvation accounting for that route. All-sound
pressure retains the existing oldest whole-frame policy. No PCM content
classification, extra buffering, media protocol or host API is introduced.
Retained frames keep route order and existing age/epoch/off/privacy fences.

Bounded private native diagnostics independently observed incoming compact
silence evicting sound while other silent frames were waiting, followed by a
discontinuity in actual coordinator delivery. That instrumentation does not
establish every native impairment's cause, nor qualify the new default build.
The microphone path has separate outstanding native-quality investigation.
[Results](results.json) and [manifest](manifest.json) pin this source replay.
Rebuilt default/native, complete faults, privacy/retirement/resources, natural
eight hours, separate stress and final UAT remain required.
