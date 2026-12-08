# P35: effective native microphone scheduling reserve

Status: pending rebuilt complete-product, platform, resource and long
qualification under #119. This supersedes only P32/P34's native 100ms request;
their deadline clock, twelve-frame/six-prime reservoir and eight-write catch-up
cap remain unchanged. Historical results are not rewritten.

```sh
python3 tests/performance/native-microphone-prebuffer/measure.py --output /tmp/native-prebuffer-pair
```

This requires Linux, a non-root account, pidfds, Go and native Pulse tools.
Raw records stay outside Git. The runner builds the old and working-tree
sessionaudio sources and owns private native domains. The optional
`--native-read-stall-ms 100` mode of the existing pause runner uses a pidfd
bound after UID/start-time/parent/binary/command/Pulse-domain checks. It stops
only the owned microphone reader once in each fault window. The Go producer,
private Pulse server and recorders continue. The original twelve 30ms Go
helper-pause mode remains the default, with its original gates.

A latency target is not a prebuffer-size guarantee. An isolated Pulse16.1
control negotiated about 50ms prebuffer from a 100ms target. A 60ms source
pause inserted 20ms silence; a 100ms pause inserted 40ms. Changing process-time
alone did not eliminate the 60ms discontinuity. A 200ms target negotiated about
130ms prebuffer and absorbed those limited source pauses. Reverse-order and
repeated 200ms controls without a process-time override also passed. One 150ms
control passed too; these short observations do not establish a universal
optimum or measure physical/end-to-end latency.

An actual frozen-Go-package control independently traces only the owned
native reader's synthetic stdin. No post-warmup zero run and no Go input drop
occurs, yet a 100ms reader stop inserts 40ms of native silence. Prefix/suffix
samples around that gap are contiguous in the recorded stdin. A private
counterfactual changes only the native target to200ms and removes the sampled
gap. The bounded trace contains completed reads, not a full shutdown/EOF
record; all original process/domain identities were independently cleaned.
This local boundary proof is not the browser/Manager/WAN path.

The [paired actual-source result](results.json) uses the public runner without
that stdin instrumentation. It alternates normal and 100ms reader-stall
windows, checks actual source coherence, original quality/cadence/binding gates,
and requires no interior digital-zero run in the reader-stall mode. Source
and input drop counters distinguish absent data from queue overload. A normal
window after each fault verifies recovery without replacing the private domain.
The [manifest](manifest.json) binds this result and source/harness revisions.

Request200ms instead of100ms for the owned native writer. This increases the
latency request; negotiated and hardware latency remain platform-dependent.
Do not increase the Go FIFO, catch-up, capture credits or SDK queues to repair
native reserve. Off/retirement still kills the owned child immediately.

Neither this scoped pair nor independent no-SDK native gaps prove every
earlier product gap has the same cause. Rebuilt immutable default/native
browser duplex, supported platforms, all24 faults, permissions/off/retirement,
resource review, natural8h, separate90min/1000ops and final UAT remain required.
This pending experiment stays outside the completed register.

Sources: [Pulse buffer attributes](https://freedesktop.org/software/pulseaudio/doxygen/structpa__buffer__attr.html),
[native client latency handling](https://github.com/pulseaudio/pulseaudio/blob/v16.1/src/utils/pacat.c).
