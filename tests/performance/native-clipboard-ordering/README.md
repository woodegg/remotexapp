# P21: native clipboard destination ordering (planned)

Issue #119 selects atomic native admission for the unannounced remote-owner
race. [Results](results.json) are explicitly pending; this is not in the completed
experiment register. [Manifest](manifest.json) pins the current proposed inputs.
The [contract](../../../docs/native-clipboard-ordering.md) defines the invariant.

Hold runtime, synthetic content, browser and observation settings fixed while
comparing ordinary unconditional submission with the new admission strategy.
The baseline must reproduce destination loss; a green ordinary sequential copy
does not reproduce it. Keep the earlier prototype build failure separately.

Measure actual X11 owner/snapshot/INCR timing, native admission and destination
readback. Include two Viewers and repeated same-owner A-B-A. Freeze/stall a test
receiver while producing rapid owner changes: count wire metadata, pending state
and queues, then verify current data on resume. One unacknowledged notification,
one admission and bounded input are acceptance constraints, not measured savings.

Throttle only an owned fixture to exercise large representations and verify
fresh paste, finite deadlines and cancellation. Keep browser I/O, transfer and
input budgets distinct. Confirm idle traffic, normal latency probes and unrelated
audio/display routes. No payload, digest or address belongs in public diagnostics.

Sample ownership-verified PSS/anonymous PSS/SwapPss/RSS, heap/DOM/listeners, FDs,
buffers and channel counts without periodic GC in natural runs. Keep native
retirement diagnostics separate. Report startup/steady/peak/tail and failed
attempts; neither a low final RSS nor a fixed object count proves leak freedom.
Complete real native, natural/stress and final-candidate gates before recording
an outcome in the completed register. Models and a successfully compiled component
are separate evidence, not this experiment's acceptance.

The [scoped output follow-up](../../kasm-native/results-clipboard-output-20261128.json)
compares the native descriptor stall with patch 0032 on actual immutable pairs.
Ten nonreader cycles verify all 80 healthy-peer 10 MiB source hashes, automatic
fresh copy and source preservation, one actual lease410 and terminal principal
denial. The persistent X11 probe's maximum round trip is about 84 ms in that
repaired run versus about 8.3 seconds in the failing baseline. These finite
functional/responsiveness observations are not allocation, long-duration or
complete P21 performance acceptance. A separately missing delivery receipt is
an additional required failure boundary; normal receipts do not qualify it.

The separate single-missing-receipt native control reproduces selected clipboard
stagnation with a still-ready Viewer and healthy peer/X11. The development
follow-up adds an absolute120-second credit deadline. Its exact patched source
is pinned below; the finite real-deadline result follows. Complete resource
acceptance remains pending.

The [scoped real-deadline result](../../kasm-native/results-clipboard-receipt-deadline-20261128.json)
now verifies automatic recovery after about 121.4 seconds, five pending changes
without deadline extension, preserved healthy peer/source and fresh automatic
copy on a new immutable pair. This closes the finite receipt case, while complete
P21 allocation/natural/stress/resource acceptance remains pending.
