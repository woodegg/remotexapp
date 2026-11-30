# P25: prime bounded native microphone playout

Status: pending rebuilt default native/browser qualification under #119.

Content-free native writer tracing associates synthetic silence and drop-oldest
queue events with an impaired microphone readback window despite coherent input.
This identifies a playout scheduling mechanism, not every audio impairment. A
separate browser batch control shows that the former byte budget rejects valid
capture batches; its observed drops were outside that particular readback window.

```sh
python3 tests/performance/native-microphone-jitter/measure.py /tmp/microphone-jitter-results.json
go test ./internal/sessionaudio
node --test cmd/remotexappd/web/sdk/audio-coordinator.test.mjs
```

The single variable in this replay is eager consumption versus priming three
complete frames. Both cases use the same eight-frame queue and forty virtual
20 ms ticks. Deliver two ordered frames on ticks 0 and 3 in each four-tick cycle.
The candidate calls the production `microphonePlayout.next` method. Startup
silence is distinguished from silence inserted after output has begun.

| Replay observation | Eager reading | Three-frame prime |
| --- | --- | --- |
| Interior gaps | 1 | 0 |
| Startup delay | 0 ms | 60 ms |
| Frames emitted within forty ticks | 39 | 37 |
| Frames dropped | 0 | 0 |
| Maximum queue capacity | 8 | 8 |

The delayed start retains lookahead, so the finite window emits fewer frames.
This is not a throughput improvement. At steady one-frame-per-20 ms cadence,
three-frame priming adds about 40 ms lookahead. Re-prime only after starvation;
actual digital-zero frames remain complete input. Separate regressions check
byte order, copying, repeated starvation, bounded overload, exact byte admission,
compact silence, and explicit off after draining a buffered socket.

The combined product change also raises the writer queue from five to eight
frames, requests native Pulse latency of 60 rather than 20 ms, and admits one
capture-credit batch in the SDK (15,424 bytes including full packet headers).
Those are separate controls and are not causal conclusions of this replay.
Eight queued frames hold 160 ms of PCM; actual native/device latency can vary.
True pressure still drops old complete frames and cannot close a healthy shared
socket or revive capture after explicit off. No lossless transport claim is made.

[Results](results.json) and [manifest](manifest.json) bind the source and harness.
The experiment starts no service and changes no deployment. Rebuilt default
native duplex, all fault classes, freeze/background, privacy, retirement,
resources, natural eight hours, separate stress and final UAT remain required.


### Later buffer policy and historical reproduction

P34 supersedes the input capacity/prime defaults. The stored results and
manifests above retain their original source hashes and measurement scope.
Current benchmark references explicitly preserve the historical eight-capacity,
three-prime policy; they do not measure current priming. P32 still uses the
current production deadline clock. Use [P34](../native-microphone-reservoir/README.md)
for the current delivery-reservoir regression. Reproducing these historical
references does not qualify the new complete artifact.
