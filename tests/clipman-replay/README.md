# Legacy Clipman empty-owner exit experiment (#64)

This diagnostic records the released 0.17.6 gateway/clipboard-manager ordering
problem. It is separate from Kasm-native rich clipboard and from a product
acceptance gate. Run against that baseline source with the required X11 tools
in disposable project-owned QA:

```sh
python3 tests/clipman-replay/diagnose.py --disposable \
  --checkout /path/to/verified-0.17.6-source \
  --output /tmp/clipman-replay-new-run --count 10
```

The output directory must be new and outside the checkout. The script uses a
Go overlay: it does not edit the checkout or change any existing display.
Each iteration uses the existing integration fixture's private Xvfb, private
Clipman home/D-Bus, synthetic text/image selection and owned process cleanup.
It requires race-capable Go, a C compiler, Xvfb, xclip, dbus-run-session and
xfce4-clipman. Missing tools are a failure to run, not a passing skip.

After the gateway serves the empty owner's `TARGETS`, the overlay delays its
event loop for 50 ms. The test closes that bridge before Clipman can obtain
the empty text representation, then inspects the real X11 clipboard. Serving
a list of formats is not acknowledgement of content consumption. Clipman's
cached text can consequently become the current selection after gateway exit.
The original unmodified integration case remains in the normal race suite.

The diagnostic succeeds only when all requested repetitions reach the fault
point and fail the stale-replay assertion without a Go data race. Its result
is explicitly `reproduced-unfixed`, with `productFixed: false`. Other outcomes
are inconclusive and return a separate nonzero status. A zero exit from this
experiment must never be counted as a passing product reliability gate.

On 2026-12-05, an equivalent private overlay against published Core 0.17.6
source `3044a028e29f` reached this interval and reproduced stale text in 10/10
iterations on Ubuntu 24.04 with Clipman 1.6.5. This demonstrates the failure
mechanism; it does not identify every scheduling detail of the original
hosted failure. The normal repeated case had passed, which did not exclude
this interleaving.

A separate exit-handoff prototype sent `CLIPBOARD_MANAGER` / `SAVE_TARGETS`
while keeping the event loop alive. The tested Clipman-only owner did not
acknowledge that request within 500 ms. A later passing read after waiting
would therefore not prove a protocol-confirmed repair. No such prototype is
selected as a product fix by that experiment. The selected bounded standard
handoff, shutdown fence and unsupported-manager boundary are now described in
the [0.17.7 train](../../docs/clipboard-0.17.7-release.md). Do not purge another
process's history, leave a detached keeper or add an unconditional clipboard
rewrite to hide the failure.

The current source adds real `xfsettingsd` empty-selection persistence/readback
and controlled fault peers for refusal, no response, invalid acknowledgement,
new external copy, retirement and malformed `MULTIPLE`. The normal original
Clipman test retains stale-text and image-payload rejection. Its post-exit
image check also inspects the actual manager `TARGETS`: Ubuntu 26.04's xclip
0.13-4build1 can exit successfully with zero bytes for an unadvertised PNG
conversion. That is not stale image data. The correction rejects both an
advertised PNG and any returned image bytes instead of inferring replay from
the subprocess exit code alone. The same check covers the real persistence
manager; pre-clear positive PNG readback remains required.
A short unsupported-manager test that
happens to pass after the bounded wait is still not proof of persistence.

The additional `TestXClipboardRealManagerStartupOrder` starts both real
components on the same private bus and display. Ten race-enabled repetitions
in the local and independent QA lanes confirmed empty persistence when
`xfsettingsd` acquired `CLIPBOARD_MANAGER` first. With Clipman first, all ten
per host remained unconfirmed; the test explicitly treats this as an
unsupported-manager negative control. It waits for the second component's
actual bus name and checks that the external manager remains alive afterward.
Starting a standards manager after a history manager is not sufficient proof
that it owns the persistence role. For an existing legacy session, inspect
the actual selection owner and the protocol outcome; prefer the supported
session startup order for a new session. Do not kill a user's manager, purge
history or silently replace a live clipboard to make the check pass.

The first local composition run failed cleanup of an owned portal mount,
despite observing the same protocol outcomes. That fixture failure is retained;
the corrected cleanup detaches the private mount before deleting its TempDir.
It does not change the protocol assertion or count the failed trial as a pass.

Investigation also found a separate Clear compare-and-change race. The actual
two-connection wire gate in `clipboard_x11_atomic_test.go` loses a fresh HTML
copy in 10/10 runs against released source with only a connection-constructor
adapter. Candidate Clear serializes that metadata transition at the server,
then lets the already-queued external copy complete with its rich content.
This is distinct from externally cached data returning after gateway exit.

An exit-timestamp counterfactual keeps the candidate but removes verified clock
advancement/preceding-tick selection. A delayed peer acquisition then displaced
a fresh copy in 32/50 runs; the fenced implementation passed the same 50-run
control. This is an implementation-development counterfactual, **not** a claim
that released 0.17.6 had this new handoff code. Raw attempts, including an early
prototype's single manager-read timeout, remain in private evidence. Exact
artifact, platform and UAT qualification remain separate.

```sh
go test -race ./cmd/novnc-input -run '^TestXClipboard(ClearIsAtomicAgainstExternalCopy|EmptyExitHandoffToRealManager|RealManagerStartupOrder|ExitHandoffFaults|ExitPreservesNewExternalCopy|NewCopyDuringExitAndConcurrentClose|EmptyMultipleBounds|ExitDoesNotStartNewCapture|DelayedExitTimestampCannotReplaceFreshCopy|ExpiredHandoffDoesNotSubmitOrHoldServer)$'
```
