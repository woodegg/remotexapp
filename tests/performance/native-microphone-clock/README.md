# P32: bounded native microphone deadline recovery

Status: pending rebuilt complete-browser and long qualification under #119.
This supersedes the native writer scheduling and60ms request described with
[P25 priming](../native-microphone-jitter/README.md); its priming decision stays.

```sh
python3 tests/performance/native-microphone-clock/measure.py /tmp/mic-clock.json
go test ./internal/sessionaudio -run TestMicrophoneClock
python3 tests/native-audio/microphone-writer-pause/measure.py --output /tmp/native-writer-new
```

A timer receive is a wake-up, not a count of elapsed20ms deadlines. Under a
short process pause Go coalesces notifications. Writing one frame per receive
permanently underfeeds the native stream and fills the bounded input FIFO.
Account deadlines from one monotonic origin, catch up at most eight frames,
and discard older replay debt after a long suspension. Check cancellation
between each catch-up write. Retain the eight-frame FIFO, three-frame prime,
oldest-complete-frame overload rule, silence, byte order and media fences.

The [replay](results.json) changes only clock accounting. It starts with three
frames and adds300 ordered frames in six virtual seconds, omitting every sixth
notification at the same phase. Old receive accounting emits250 and drops46;
elapsed deadlines emit300 and drop0, with at most two writes per wake here.
This is not a native CPU or latency benchmark.

The separate [native controls](native-observation.json) use actual production
OpenReader/OpenWriter and a private synthetic Pulse domain with two independent
pre-armed recorders. They do not involve the browser, SDK or network. Twelve
identity-fenced30ms helper pauses are injected during each two-second readback.
The independent Pulse server, producer, native clients and recorder continue.
Normal controls and the source remain coherent. Preserve failed controls:

| Native writer policy | Observed microphone energy in two paused windows | Queue drops |
| --- | --- | --- |
| Old timer,60ms requested buffer | .2375 / .0991 | 1 / 7 |
| Elapsed clock,60ms buffer | .7592 / .6805 | 0 / 0 |
| Old timer,100ms buffer | .0424 / .4197 | 1 / 7 |
| Elapsed clock,100ms buffer, diagnostic phase observer | approximately1 /1 | 0 /0 |
| Elapsed clock,100ms buffer, observer removed | approximately1 /1 | 0 /0 |
| Exact current source, observer removed | approximately1 /1 | 0 /0 |

With scalar tracing, elapsed-clock60ms writes contain no phase jumps or zero
frames, yet native readback has a discontinuity in each paused window. Source
and writer continuity stay unchanged with100ms, and native continuity is then
preserved. This isolates a further native scheduling-headroom boundary; it is
not a captured Pulse underrun event or proof of every earlier browser failure.
The normal controls after faults also recover without replacing the private
domain. No timing observer is retained in production.

Request100ms native latency instead of60ms, a40ms increase in the request.
Pulse selects actual buffering; this is neither a hardware-latency guarantee
nor a claim of seamless recovery through arbitrarily long suspension. It does
not add an unbounded PCM queue, a new capture request, permission, route or wire
contract. Off/retirement still cancels the writer and native child immediately.

The [manifest](manifest.json) binds source, virtual harness and native evidence.
All native controls finish and remove their private domain/probes. Their
synthetic source, few-second windows and limited pause pattern do not qualify
physical microphones, browser callbacks, full24 faults, privacy/retirement,
resources, natural eight hours, independent stress or final UAT. Those remain
required on a rebuilt immutable complete product. This pending experiment is
outside the completed register.


### Later buffer policy and historical reproduction

P34 supersedes the input capacity/prime defaults. The stored results and
manifests above retain their original source hashes and measurement scope.
Current benchmark references explicitly preserve the historical eight-capacity,
three-prime policy; they do not measure current priming. P32 still uses the
current production deadline clock. Use [P34](../native-microphone-reservoir/README.md)
for the current delivery-reservoir regression. Reproducing these historical
references does not qualify the new complete artifact.

P35 later supersedes only the 100ms native target with a200ms request, using
an independently fenced native-reader stall rather than this experiment's Go
helper pause. See [effective native reserve](../native-microphone-prebuffer/README.md).
P32's recorded source and observations retain their historical scope.
