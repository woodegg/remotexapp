# Legacy Clipman empty-owner exit experiment (#64)

This diagnostic reproduces an unresolved gateway/clipboard-manager ordering
problem. It is separate from Kasm-native rich clipboard and from a product
fix. Run only with the required X11 tools in disposable project-owned QA:

```sh
python3 tests/clipman-replay/diagnose.py --disposable \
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
selected as a product fix. The exit contract, bounded handoff and behavior
with unsupported/unresponsive managers remain open under the
[0.17.7 train](../../docs/clipboard-0.17.7-release.md). Do not purge another
process's history, leave a detached keeper or add an unconditional clipboard
rewrite to hide the failure.
