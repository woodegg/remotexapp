# P33: native callback headroom in an owned audio graph

Status: pending rebuilt default and long qualification under #119.

```sh
python3 tests/performance/native-audio-callback-headroom/measure.py /tmp/callback-headroom.json
node --test cmd/remotexappd/web/sdk/remotexapp-audio.test.mjs
```

Use the same SDK-owned graph realm, 48 kHz sample rate, capture output, source,
PCM framing, queues, credits and capture authority. Request numeric `0.04`
seconds instead of `interactive` when creating or replacing an AudioContext.
Reuse a healthy current context. The browser selects actual buffering/latency;
this is not an API promise of a 40 ms callback or end-to-end audio delay.
No host option or retry/capture loop is added. Graph retirement still removes
its owned realm; it does not borrow a host Context or its native constructors.

The production factory regression fails with the old request and passes for
both initial creation and replacement. It checks context reuse, retirement of
the old execution realm, ownership of the replacement and zero device requests.
[Results](results.json) and [manifest](manifest.json) bind the actual source,
regression and [native observations](native-observation.json).

The actual immutable `89d0a3a` default still fails microphone quality in its
fifth UI-stall window, despite the separate [P32 writer repair](../native-microphone-clock/README.md).
Retain that failure. Two fresh controls on that same product change only the
owned child Context constructor request. Each has two documents, three real
App templates, both audio ownership roles and six strict native windows. No
native trace, Worker observer, Worklet replacement or OS tuning is used.
The repeat also joins resource sampling before deliberately closing the browser
root, after all original fault/control measurements; active-window behavior and
all quality/authority/retirement gates are unchanged.

| Observation | Default interactive | Numeric 40 ms controls |
| --- | --- | --- |
| Completed UI-stall rounds / acknowledged operations | 2 / 48, then failure | 3 / 54 in each fresh run |
| Strict waveform windows | Fifth mic window fails at .604896 | All twelve pass |
| Browser-reported base latency | 11.625 ms | 40 ms |
| First control's reported output latency range | 31–59 ms | 81–127 ms |
| Native audio classes after natural disposal idle | Whole run failed | All nine zero in both live documents |
| Probe/profile cleanup | Completed; separate late resource read error | Completed, no resource errors |

These ranges are API observations from short synthetic runs, not a paired
hardware or A/V synchronization measurement. The native buffering and memory
tradeoff must be measured on the eventual complete product. No PCM or runtime
identifiers are stored in the public observations.

The audited [Chromium input bridge](https://chromium.googlesource.com/chromium/src/+/0cefb18236a23db1ebb6b2bc040fbbaf8cbe759e/third_party/blink/renderer/modules/mediastream/webaudio_media_stream_audio_sink.cc)
scales its input FIFO with the device batch duration and source buffer size.
Its [audio destination](https://chromium.googlesource.com/chromium/src/+/0cefb18236a23db1ebb6b2bc040fbbaf8cbe759e/third_party/blink/renderer/platform/audio/audio_destination.cc)
constructs the device using the latency request. This supports a scheduling and
native-buffering mechanism; it does not measure exact FIFO allocation or prove
the cause of every earlier drop. More native buffering can consume more memory.
There is no new SDK PCM queue or permission, but native memory is not assumed
unchanged. The source hashes are recorded against the observed browser revision.

The controls preserve source energy > .99, speaker/mic energy > .8, RMS ratio
at least .85, true native receiver/device binding and complete containment of
all four 2 s captures inside each actual 3.5 s stall. They also verify real
principal revocation causes no new capture, native retirement after natural
idle, and original process cleanup. The graph request in production source is
still a distinct candidate: constructor proxies are not default-artifact proof.

Qualify rebuilt exact default assets without injection, all 24 faults, boundaries,
platforms, privacy/native retirement, resources, natural eight hours, independent
90-minute/1,000-operation stress and final UAT. Earlier failures and all pending
limits remain. This experiment is outside the completed register.
