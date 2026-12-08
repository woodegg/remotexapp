# Private native microphone writer pause control

Run only under a disposable non-root test account with Go, Python3.12+ and
PulseAudio (`pulseaudio`, `pactl`, `parec`, `pacat`). No browser, physical device,
public service or account audio server is used. The runner creates its own
private domain, null sinks, synthetic811Hz producer and pre-armed recorders.
Output must be outside the repository; it contains private process/domain
metadata but no stored raw PCM. It must not be committed unsanitized.

```sh
python3 tests/native-audio/microphone-writer-pause/measure.py --output /tmp/native-writer-current
python3 tests/native-audio/microphone-writer-pause/measure.py --source-ref 6ee3160bd1b052095ca6e8b692534627133a5563 --output /tmp/native-writer-baseline
```

The optional ref selects only Go module/sessionaudio files into a temporary
build tree. Both cases use the same helper and actual production package. Each
run uses fresh native identities and four2s windows: normal, twelve30ms helper
pauses, normal recovery, twelve more pauses. Signals check PID/UID/start ticks;
only that child is stopped. Native Pulse/client/recorder children keep running.
Source bindings and real receiver read spans must remain valid. Source energy
must exceed.99, mic energy.8, RMS ratio.85; pause durations must be25–50ms.
Quality failure has a nonzero exit after cleanup. No process restart converts
a failed window into a pass. These are scoped waveform checks, not duration or
whole-class qualification.

A runtime-only host can use `--helper PATH --source-sha256 SHA256`. Build the
helper with `go build -o PATH ./tests/native-audio/microphone-writer-pause` on
the matching target and record both its SHA256 and sessionaudio/stream.go hash.
The runner records the binary hash and supplied source-hash claim; the external
build/transfer receipt must prove their relationship. That claim is not an
independent binary-to-source attestation by the runner. Never use it to replace
immutable complete-product preflight.

`../pcm_probe` is the bounded stdio native recorder used here. It checks actual
Pulse device/client identity and timestamps bytes as they are read; no listener
or external device is opened. The probe process keeps draining independently
of helper pauses and offline PCM mathematics. Source code and harness hashes
belong in each private test record. Close the probe and helper, confirm every
recorded identity exited and remove the owned domain before another run.
