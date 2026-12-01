# Native audio verification

Issue [#45](https://github.com/woodegg/remotexapp/issues/45) owns full product
integration. The owner requests one end-to-end human UAT after the complete
integration, not separate manual gates for each implementation checkpoint.

For SDK 0.38 development under #119, use the
[exact assembled-candidate snapshot](qualification-dc928fa.md). It distinguishes
the current pressure/default-processing-hour evidence, preserved failures and
quality observations from remaining eight-hour/resource/final-UAT gates. The
standalone candidate below retains its historical accepted scope.

## Qualified standalone candidate

[Candidate 7926949 qualification](qualification-7926949.md) records 36 local real
Pulse/Chrome cases, 56 UAT fixture checks, three-region AMD64/ARM64 playback and
App lifecycle checks, 27 live fault checks, six logout checks, the natural
30-minute resource observation and cleanup. The owner reported the current
standalone audio UAT passed on 2026-11-01; the report records that decision
separately without inventing per-case/device results. Actual embedding-host
acceptance remains separate; resource and queue-counter limits still apply.

## Same-UID routing experiment

Run as a non-root application UID with PulseAudio, pactl, pacat and parec:

```sh
python3 tests/native-audio/domain-experiment.py --output /tmp/audio-domain-result.json
```

The harness owns two private Pulse servers and uses synthetic 440/660/880/1100 Hz
signals. It reads actual speaker monitors and microphone sources, checks silent
routes, stops/crashes one domain, rebuilds it with a new endpoint, and verifies
the other domain continues. It preserves account audio process identities and
configuration hashes and removes its own processes, sockets and temporary files.

[Results](results-domain-20261101.json) bind the harness hash. Five cases passed
on Linux x86_64/PulseAudio 16.1. The initial idle PSS/RSS/FD samples are snapshots,
not leak or long-duration evidence. Same-UID routing is functional isolation;
mutually untrusted tenants still require separate Linux UIDs or containers.

During harness development, default null-sink buffering yielded too few samples
in short capture windows. `norewinds=1` selects PulseAudio's 50 ms null-sink block
instead of its default two-second block. Readback checks multiple steady 100 ms
windows; startup/drain windows are not steady-state quality measurements. Every
window of inactive routes is checked for unexpected tones. This is routing
proof, not a measurement of end-to-end delay or physical audio quality.

Pulse remains an external distribution package. No upstream codec or Pulse
source is vendored. Sources: [Pulse modules](https://wiki.freedesktop.org/www/Software/PulseAudio/Documentation/User/Modules/),
[16.1 null-sink implementation](https://github.com/pulseaudio/pulseaudio/blob/v16.1/src/modules/module-null-sink.c).

## Product integration harnesses

`go test ./internal/sessionaudio ./cmd/remotexappd ./tests/kasm-native/edge`
checks packet bounds, bounded queues, route grants, account and generation
fencing, runtime compatibility, shutdown, and the edge cookie boundary.
`REMOTEXAPP_TEST_AUDIO_LIVE=1 go test ./internal/sessionaudio` also exercises
real private Pulse recovery. SDK coordinator/worklet tests run with `make check`.

Before changing the shared CDP helper, run
`node tests/native-audio/browser-cdp-check.mjs` against the local Chrome. It
checks both top-level await and async expression settlement, error propagation
and value serialization. Chrome REPL mode can otherwise serialize a pending
Promise as `{}` and let a scenario run before its setup finishes.

For browser verification, start the test-only fixture in one terminal:

```sh
REMOTEXAPP_AUDIO_FIXTURE=/tmp/audio-fixture.json go test ./cmd/remotexappd \
  -run '^TestAudioBrowserFixture$' -count=1 -timeout=50m -v
```

Then run `node tests/native-audio/browser-integration.mjs` with three absolute
arguments: that private fixture JSON, a synthetic 48 kHz mono WAV containing an
880 Hz test signal, and a private output directory. It owns ephemeral Chrome
profiles and two private Pulse domains. The fixture deliberately replaces the
Manager's runtime resolver: this proves the real audio service, SDK,
SharedWorker and AudioWorklet, not full App supervision or WAN delivery.
The fixture stops on POST `/fixture/stop`; its test-only routes are absent from
product binaries. Preserve only sanitized summaries in public documentation.

The browser cases cover two sessions, three tabs, one shared channel, actual
440/660 Hz playback, selected/unselected microphone readback, one capture for
multiple targets, profile conflicts and explicit takeover, permission denial,
late permission cancellation, active permission revocation, domain replacement,
playback-owner handoff, last-reference cleanup, and silent SharedWorker exit.
The SDK 0.38 harness requires automatic recovery on the same interests, including
still-requested microphone activity under granted permission. After silent Worker
exit, wait for a new connection ID and a distinct native Worker target before
checking fresh data; old connected flags can remain visible until failure is
detected. Do not mistake that old state for a completed recovery. The original
standalone qualification above retains its SDK's historical manual-resume scope.
Server retirement of the final enabled App must also close the shared channel.
Holding one domain unavailable must preserve the other domain’s real speaker,
microphone readback and connection, then restore the affected eligible request
without another enable. Source-owner off must unsubscribe that target before a
healthy peer's new capture resumes; UI flags alone cannot prove remote silence.
The test-only readback includes every 100 ms amplitude/RMS window for diagnosis;
actual disabled-target silence and active-peer tone remain required. Synthetic
readback disables browser echo cancellation,
noise suppression and gain control explicitly; normal SDK defaults enable them.
This avoids mistaking suppression of a sustained test tone for routing loss.

`tests/native-audio/app-experiment.py --binary PATH --output PATH` uses an owned
Xvfb display and real private Pulse server to verify the test App's Play,
three-second Record, Replay and Stop controls. Its recording stays in memory.
The helper is packaged inside the immutable `alpine-audio-test` App Package,
not installed as a mutable account-wide executable.

Full Manager lifecycle, target Alpine/ARM64 deployment, WAN resources and
physical-device UAT require separate evidence. Unit and local fixture passes
must not be presented as acceptance of those scopes.


Build the target's UAT-only App Package with Python 3, Go, `readelf`, Bash and
GNU tar:

```sh
python3 tests/native-audio/package-app.py --goarch amd64 --output /tmp/audio-app-amd64
python3 tests/native-audio/package-app.py --goarch arm64 --output /tmp/audio-app-arm64
```

Version 1.0.1 records App input/toolchain/binary hashes and includes XGB and Go
license notices. The helper omits repository-wide VCS metadata so unrelated Core
commits do not alter an immutable App version. Do not overwrite an installed
App version with different contents; bump the App version when its inputs change.

## Ingress-authorized integration continuity

Issue #98 adds `tests/kasm-native/browser-integration-continuity.py`. Run it with
an absolute private fixture JSON containing `projectOwnedDisposable: true`, a
`local:remotexapp-host-*` container, a loopback HTTPS `origin`, the selected
Manager `state` directory and `expectedCommit`. The fixture directory supplies
`loopback.spki`, `mic-880.wav`, the existing integration control page and owned
fault endpoints. Use the private UAT procedure for environment provisioning.

The loopback Manager uses auth-mode none and no login-session header to reproduce
an ingress-owned authentication boundary. The matrix reads real X11 clipboard,
measures browser speaker playback and samples the selected remote Pulse mic. It
cuts display and audio independently and together, restarts the Manager, holds
an audio outage beyond capture expiry, injects renewal 503, cancels during an
outage, tests browser offline/online and suspension, and holds both transports
for 38 seconds to exercise automatic retry cooldown. Logout and explicit
Viewer disconnect are terminal. Tests close their Apps and browser. This local
matrix does not establish a cause for public ingress disconnects.


## Buffered microphone regression

Issue [#102](https://github.com/woodegg/remotexapp/issues/102) covers transport
coalescing of normal 50 fps microphone frames. Run:

```sh
go test ./cmd/remotexappd -run '^TestAudioBufferedMicrophone' -count=1
go test -race ./cmd/remotexappd ./internal/sessionaudio
```

The old reader fails after 100 buffered frames. Regression sends full and
silence 140-frame and 2250-frame backlogs, then checks control acknowledgements,
HTTP renewal and the same connection/scope. Invalid type/size/slot/sequence and
expired/retired scope remain rejected. `TestMicQueueBoundedAndOldestDropped`
checks that 2390 pushes keep only the newest five frames and count the drops.
These checks establish admission and bounded buffering, not WAN audio quality.
Real browser/Pulse qualification must additionally coalesce upstream microphone
traffic while keeping downstream speaker traffic and grants available, measure
actual selected microphone and speaker signals, then run a natural one-hour
foreground/background observation. Preserve raw closure events and distinguish
external clipboard interference and debugger limitations from product failures.

## Native audio retirement (Issue #104)

`browser-retirement.py` is a six-cycle native heap diagnostic for an owned
loopback directory and an explicitly selected browser executable. Put
`retirement-minimal.html` there as `repro.html` beside the exact
`audio-worklet.js`; retain its SHA-256. Run the unpatched control with
`--expect retained`, then the candidate with `--page 'repro.html?terminal'`
and `--expect released`. Add `kind=capture` and `suspended` query parameters to
exercise nonzero capture processing and a muted suspended-context drain.
The browser stays alive through equal diagnostic GC and the idle snapshot.
Raw heaps remain in the private `--output` directory; count native objects,
not similarly named JavaScript constructors or prototypes.

`browser-host-retirement.py` uses the same project-owned HTTPS/X11 fixture
configuration as the continuity matrix. Its edge also serves the two
`retirement-host` fixture files. Supply `--browser`, `--output` and optionally
`--cycles` (six by default). It uses the served public SDK lifecycle and real
pointer clicks, actual Viewer paint, synthetic speaker/mic readback and
bidirectional Unicode clipboard data. Read-only lifecycle counters do not hold
retired Contexts, Nodes, Streams or Hosts. Native snapshots follow public
retirement with test references released. Capture-only on/off, paused capture
resume, microphone-only all-off/resume, suspended final disposal, repeated
cleanup and logout are exercised separately.

`--natural-seconds 10800 --cycles 50` first runs a three-hour natural/fault lane
with no periodic GC, heap snapshots, navigation, browser exit or Network-domain
response recording. It samples browser PSS/anonymous PSS/RSS, JS heap, DOM and
listeners, plus selected server processes and OOM counters. Real clipboard and
audio checks, foreground/background transitions and labelled faults continue.
Only after that lane ends naturally does diagnostic GC begin for fifty
retirement cycles and an eighty-second idle endpoint in the same live browser.
`retirement_cdp.py` launches only an owned temporary profile and never enables
CDP Network. Durations or closed track state alone are not acceptance; inspect
final native counts, functional checks, resource observations and owned cleanup.

Use the exact affected Edge 157 first, record its executable hash, then qualify
other browsers separately. Do not mix a standalone protocol probe, source-module
baseline, public bundled SDK result, resource observation or physical-device
UAT into one claim. A missing browser, local service, Pulse/X11 dependencies or
HTTPS permission context is a prerequisite failure, not proof of a product bug.

[P19 controlled results](../performance/native-audio-retirement/README.md) bind
the native retirement observations and expanded reproducible harness.

Capture/route readiness can precede the first browser PCM callback. A real quiet
microphone may legitimately produce zeros. Synthetic qualification therefore
observes fresh frame submission and two consecutive nonzero remote readback
windows within a bounded observation period; it never re-enables capture or
replaces a connection while observing. The fixture records every window and
fails with before/after state if fresh signal does not arrive. A single immediate
half-second zero window is not proof of a broken connection.

For a cheap owned preflight, `--fault-plan PATH` supplies sorted JSON
`[elapsedSeconds, faultName]` pairs using the documented built-in fault names.
Choose a timed lane long enough for the faults' hold and recovery intervals;
unexecuted requested faults fail the preflight. The default three-hour lane
retains its full natural duration and separate post-soak GC/lifecycle phase.

The retirement harness's periodic clipboard readbacks are sequential. It waits
for focused ownership and the SDK's public `copied-to-local` phase before the
next local copy. Browser visibility alone can precede normalization completion.
Concurrent source changes during that asynchronous interval are a separate
[clipboard issue #107](https://github.com/woodegg/remotexapp/issues/107), outside
this audio-resource qualification; do not report them as fixed by this lane.


## Bounded native Worker clients (Issue #110)

`browser-worker-hub-retirement.py --browser /path/to/chrome --output /private/output`
loads the actual Worker hub in an owned minimal loopback fixture. Use `--legacy`
for the direct-client negative control. Fifty logical retirements preserve a
live peer; native endpoints are measured before page/browser close. This
mechanism probe creates no audio and cannot substitute for full SDK/Pulse or
post-merge candidate tests. See [P20](../performance/native-audio-worker-clients/README.md).

Use `--silent-exits --cycles 50` on the same Worker hub harness for actual
`self.close()`/same-name recovery with a confirmed fresh incarnation on every
cycle. The current logical owner remains usable and all owners retire before
the final live-page native endpoint. This is a minimal no-audio mechanism probe
with diagnostic GC; it is separate from headed SDK/Pulse recovery, natural soak,
combined stress and final artifact qualification. See P20 for exact measured
bytes and limitations.

## Headed virtual-device measurement control

Run as a non-root test UID with PulseAudio, pactl, parec, xauth, Xvfb, a
sandbox-capable Chrome and the Python `websockets` dependency used by
`retirement_cdp.py`. Keep output directories outside Git:

```sh
python3 tests/native-audio/virtual_pulse.py --output /private/pulse-control
python3 tests/native-audio/browser-virtual-pulse.py \
  --browser /path/to/chrome --output /private/browser-pulse-control
```

`VirtualPulse` owns a separate socket/cookie/config/state, a paced pipe input
and a null output monitor. It loads no hardware modules and changes no account
audio settings. Pass its environment only to owned browser/clients. Source
removal/recreation changes the actual virtual device. A new marker frequency
after a fault verifies fresh data at the remote mic or actual browser output,
separately from route ACK, Worklet statistics and transport flags. PCM collection
has a deadline; the writer keeps no unbounded backlog when its device vanishes.
The helper removes its own private runtime after reaping its daemon/writer.

`headed_cdp.py` supplies an owned sandboxed Chrome and Xvfb, reads the complete
display readiness line, bounds exception history and never enables Network or
focus emulation. The standalone browser control serves one static loopback page
with no SDK. It checks three new mic-to-output frequencies and actual virtual
input removal/restore, recording whether Chrome itself needs a new capture.
That positive recapture is a measurement control, not automatic SDK recovery.
Only synthetic prompt handling is automated; physical-device and real user
permission-dialog acceptance remain separate. These short controls are neither
long-duration resource evidence nor full product qualification.

## Current-pair multi-document and actual-hang controls

[Recorded results](results-multidoc-worker-hang-20261128.json) bind two separate
current Core/embedded SDK/native-component runs. The eight-case ownership run
uses two documents, three Viewers and two App templates; it checks selected mic
routes, independent speakers, exact Viewer cuts, actual clipboard focus,
authorized capture-owner handoff, per-App off, runtime retirement and cleanup.
Validate a test controller's socket selector before closing anything: an
ambiguous duplicate-Viewer request must fail without cutting both connections.

The five-case hang run enters a real infinite loop in each owned native
SharedWorker, confirming entry through the inspector before observing recovery.
Keep the inspector session alive during the fault; don't replace a hang with a
timeout that terminates evaluation, `self.close()` or a synthetic error callback.
An available second name restores fresh data with the valid original source.
Two hung names must instead remain bounded and allow explicit off without a
responsive Worker. Take any native-client/retirement diagnostic snapshots only
after the fault interval and record them separately from natural observations.
These scoped results do not qualify every fault class or whole-process memory.

## Owned process-family resource accounting

`process_resources.py` samples a Linux process family qualified by root PID,
start time, UID and the expected profile argument. It includes descendants and,
when explicitly requested, detached crash handlers carrying that private
profile's marker. Unrelated same-UID browsers are excluded. Process records
include roles, PSS, anonymous PSS, SwapPSS, RSS, FD/thread counts and cgroups;
family totals are accompanied by exit, unreadable and membership-change flags.
After a failed proc read, recheck PID/start-time/UID. Linux may return ESRCH from
an already-open smaps descriptor after the process exits. A proved exit or
identity change is explicit churn; denied/missing memory on the same live task,
or a failed identity recheck, remains unreadable. This distinction is tested
with actual owned Linux children and a real post-exit descriptor read.
See the [scoped collector control](results-resource-exit-sampling-20261129.json);
the earlier failed attempt lacks an identity recheck and remains incomplete.
Discard incomplete samples from equal-endpoint comparisons instead of counting
missing processes as zero. Keep raw process identities and paths outside Git.

Run its actual-process ownership checks with:

```sh
python3 -m unittest discover -s tests/native-audio -p test_process_resources.py -v
```

Compare cold startup, warmup, timed operation, natural idle and final diagnostic
GC separately. Use matched blank-browser, minimal Worker and full SDK controls
before attributing growth to a product component. A native object count of zero
does not prove that process allocations returned to their initial size. Record
GC-only OS endpoints before taking heap snapshots, since native heap-profiler
allocation can itself change the measured memory footprint. These tools and
short controls do not substitute for natural soak or stress qualification.

[Terminal-handle and document-freeze follow-up](results-terminal-handle-freeze-20261128.json)
records two actual old-pair reproductions and the current repair's separate
native controls. Retaining a released interest no longer roots its logical port;
real background freeze no longer leaves the old device open during handoff.
The eight-case combined run includes actual Pulse domain epoch replacement,
fresh microphone/browser-output data and final cleanup. The separate native
endpoint follows one Worker exit, not twenty exits or a long memory study.
Full check/build/coverage and hosted CI pass; natural/stress and final candidate
acceptance remain open.

The [matched three-profile resource follow-up](results-matched-audio-resources-20261128.json)
keeps cold/warm/timed/idle/GC-only/native endpoints distinct. Two twenty-exit
lanes pass fresh-data and native retirement checks; the idle lane fails final
speaker readback, so the whole attempt remains failed. Observed short-run memory
decreases are not a leak-free claim. Preserve the failed signal windows and
trace remote Pulse, actual transmitted PCM and browser output before assigning
the distortion to a product component or changing the spectral assertion.

[Delayed-watchdog delivery control](results-watchdog-delivery-20261128.json)
reproduces a local/coordination mismatch in actual SDK/Kasm/Pulse: the document
fences a live source while the shared coordinator still reports effective mic.
A diagnostic notification restores both new remote markers with the same source
and one device request. The timestamp fault is not physical OSsleep, and that
manual counterfactual is not automatic repaired-artifact qualification. Three
composed regressions cover fresh delivery/Worklet PCM, off during reconciliation,
and a late pending device result. The repaired immutable development Core passes
a seven-check native three-gap/background control and a separate seven-check
HTTP503/timeout/late-positive-ACK/off/actual401-recovery control. The old401 case
now restores actual data without a host re-enable. These are separate attempts;
the speaker-quality, complete fault matrix, natural/stress and final candidate
gates remain open.

## Playback scheduling diagnosis (development)

[Bounded native scheduling controls](results-speaker-scheduling-20261128.json)
separate actual WSS PCM, coordinator forwarding, render output and the browser
output monitor. Valid speaker frames can arrive while playback credit is zero.
A real 240 ms parent task delays the current media relay and returned credits;
the eight-frame bound then drops data. Persistent output monitoring alone does
not remove the condition. A temporary direct Worker/Worklet media port removes
the observed relay drops in the matched stall cases with the same queue bound,
but does not repair every observed output window. It is diagnostic instrumentation,
not a shipped architecture or qualified fix.

Keep no-SDK controls distinct. Native generated tones remain complete across
these UI stalls with either parent or hidden child Contexts and both tested
output sample specifications. A no-SDK duplex capture control also has an impaired
window, then recovers. That evidence prevents assigning every gap to the SDK,
without dismissing the independently observed relay drops. Render and output
windows overlap but are not sample-identity aligned. Startup, nominal load,
scheduling overload, persistent failure and recovered fresh data need separate
assertions. Preserve the unchanged failed signal windows and the accepted P17
bounds; no whole-attempt pass or production-quality claim follows from these
short diagnostics.

The development repair uses Worker 9 and a separate playback media port. Eight
regressions cover direct credits/data, replaced ports/reset epochs, terminal
cleanup and actual MessageChannels while the document control receiver is held.
The composed regression fails on the archived old product; current module/full
checks pass. No repaired native artifact is qualified yet. Microphone media and
full binding/handoff/native-resource/combined-duration gates remain required.

The current 105-test audio model suite additionally verifies a failed media
channel automatically binds a fresh endpoint to the same live node, without a
new source or audio WSS. Two red controls exposed the missing failure recovery
and off-race guard before repair. Explicit speaker off prevents reopening; old
failure notifications cannot replace the current binding. Full isolated check
and coverage pass. Current native evidence still belongs to the previous
Worker 8 artifact; Worker 9 native qualification is pending.

## Worker 10 duplex media controls (development)

The capture-media model follow-up transfers microphone PCM, delivery ACKs and
credits directly between current processors and their coordinator. The parent
still owns permission, devices, track enablement and graph retirement. Existing
statistics/consumed-credit progress detect sustained silent channel failure;
no extra network ping is added. Old binding/token/delivery events, explicit off
and stale owner heartbeats cannot restore capture. Public capture statistics do
not expose the private correlation values. Actual MessageChannel tests hold the
document receiver while both directions make progress and verify failed and
silently closed media rebind without another device or mux.

Do not shorten a healthy model Worker's seven-second production init deadline
to the 25 ms acceleration used for a known terminated fake bootstrap. A 60 ms
healthy-reply control reproduces exhaustion under that invalid deadline; its
correction preserves real production timing and the source/port bounds. The
first concurrent full-check failure remains retained separately; its exact
original failure state was not captured. A repeated full check and new immutable
browser/Pulse proof are required, not a longer wait assertion or a relabeled
failed run. The complete fault/resource/natural/stress gates remain open.

[Worker 10 model results](results-duplex-media-models-20261128.json) bind the115
audio cases, red controls, preserved failed run and repeated full/coverage gates.
New immutable browser/Pulse and native endpoint proof remains pending.

## Actual Worker 10 duplex and bootstrap retirement follow-up

[Actual native results](results-duplex-native-bootstrap-20261128.json) retain the
failed whole attempt: seven functional cases pass, then native retirement leaves
2SharedWorker/2MessagePort instead of1/1, although all nine native audio classes
are zero. Real silent endpoint close restores playback and mic; current-source
capture rebind keeps its processor/token and refreshes delivery, explicit off
prevents recapture, and an actual Worker exit preserves the original source.
These checks establish fresh recovery and continuity of ownership/connection,
not uninterrupted acoustic quality; one during-stall speaker window still fails
the unchanged spectral threshold and remains recorded.

Both retained bootstrap records are rooted by the document registry. Removing
an exhausted idle record's native port/reference alone does not fix the browser
client count. A separate raw native control shows that removing an SDK-owned
same-origin child realm does retire its candidate client, returning to the one
parent-owned control. This is mechanism evidence, not an implemented repair.
Keep probe/incarnation budgets and healthy peers intact when adding that owner
realm. New product/native, repeated-resource and complete duration gates remain.


The [owned bootstrap realm follow-up](results-bootstrap-realm-recovery-20261128.json) qualifies the new immutable
Worker 10 / registry 9 single-exit native endpoint: all nine audio classes zero,
one SharedWorker and one MessagePort after same-page owner disposal. Seven
scoped fresh-data/ownership recovery cases precede that endpoint. This implements
the selected realm mechanism while preserving other logical owners and bounded
probe metadata. It does not overwrite the earlier failed attempt. The actual
1500ms UI-stall window still has poor signal quality despite later fresh
recovery; repeated retirement, layered output/resource review, all fault classes
and natural/stress gates remain open.


A separate [current two-document control](results-bootstrap-multidoc-recovery-20261128.json)
passes eight scoped cases with three Viewers/two Apps: one mux, selected mic
routes, isolated audio-WSS loss, healthy-peer domain pause, actual Pulse crash
and new domain epoch, actual owner freeze/resume with one Chrome capture,
fresh speaker/mic data and post-fault bidirectional clipboard. The original
frozen document continues direct Worklet playback for both Apps; this control
does not justify changing player ownership solely from a code lead. Transient
bad output windows, repeated native bounds and long-duration gates remain.


[Read-only waveform forensics](results-ui-stall-waveform-20261128.json) distinguish
phase discontinuities from sustained silence in the retained 1500ms-stall
windows. The current output/mic contain one 10ms silent block each and up to
20/10ms consecutive low energy; the earlier samples contain no 10ms silent
blocks. Whole-window coherent tone fractions can fall sharply after a phase
jump even when local tone energy persists. The original failed thresholds stay
failed; this does not establish the source of the discontinuities or acoustic
quality, and it does not qualify a long-duration run.


The [first repeated native attempt](results-bootstrap-repeat-interrupted-20261128.json)
is interrupted and unqualified. It completes 45 of 50 owner retirements and 22
verified Worker exits before SIGTERM, with the sender unknown. The driver no
longer exists although the last raw progress still says running. Final idle,
native endpoint and resource acceptance are missing. Its raw records remain
unchanged and owned remnants are cleaned; the next attempt starts all 50 cycles
in a fresh profile under independent service supervision. No concatenation.


The [complete repeated-resource follow-up](results-statistics-realm-retention-20261128.json)
finishes all 50 owner retirements and 25 actual Worker exits with fresh data and
the audio-native endpoint, but fails whole-resource review: 52 HTMLDocuments
remain after GC. Retained released handles reach child-owned `playbackStats`
object shapes and retired graph Windows. A separate four-owner native mechanism
control drops Documents from six to two by copying only retained statistics
into parent-owned objects. The product copies at receipt before both retention
and public observation;129 focused/fullcheck/coverage pass. New immutable native
and final long/resource qualification remain required.


The [new immutable parent-statistics control](results-parent-statistics-native-20261128.json) passes four
owner retirements and two actual Worker exits while retaining released handles
and public playback receipts. Final HTMLDocuments return to two, all nine audio
classes are zero and one Worker/port remains. Every retained receipt has a
parent-owned prototype. This repairs the demonstrated ownership boundary; it
does not qualify complete fifty-cycle resources, all fault classes or final
natural/stress intervals. Earlier failed controls remain separate.


The [native module-loading control](results-worker-module-recovery-20261128.json)
preserves the original first-script failure and fifty-second outage failures,
plus an interim retained-port regression. The new immutable product recovers a
single initial HTTP 503 without a caller retry, and six actual script failures
during a 50-second outage recover automatically about 29 seconds after assets
return. Existing capture source/processor and one device request are preserved;
fresh remote mic and browser speaker readbacks pass. Both independent profiles
retire to audio objects zero / Worker one / port one / Documents two. The closed
port retained by an acquisition closure is repaired by separating returned
handle construction from transaction scope. These controls do not qualify the
remaining cancellation/fault inventory, fifty-retirement resource gate or final
natural/stress intervals. All failed attempts remain separate and unchanged.


[Actual cancelled-acquisition and pending-init snapshot controls](results-cancelled-audio-recovery-20261128.json)
separately prove the follow-up fixes. Product908 repeats first/50s module recovery
with fresh audio and native endpoints, then two actual503s plus Session release
retire retained view/release-reason/ready roots to Worker0/port0/Document1, with
no capture or late interest. Another native counterexample deliberately holds
the script response: on908 a live pending port leaves requested speaker/mic on
after off returns, although the source has stopped. Productfa6 under the same
hold publishes both requested flags off immediately and never restarts media
after restoration. Its final endpoint is audio0/Worker1/port1/Document2. The
single/dual-document snapshot models also pass;189 focused/fullcheck/coverage
are scoped source gates. Remaining full fault, repeated-resource and long-duration
qualification are not replaced by these independent controls.


The [actual browser suspension control](results-browser-suspension-20261128.json)
passes a real hidden-tab interval and twelve identity-qualified Chrome processes
actually stopped for thirty seconds, then resumed. Fresh mic/speaker data returns
without caller enable replay. Owner lease expiry stops the old track before a
new granted-permission source is automatically acquired; capture count two is
therefore distinct from retaining a valid source during transport-only loss.
Actual stop reason/ended-old-track ordering is required, not inferred from the
new source alone. Final audio objects are zero, Worker/port one and Documents two.
Two earlier attempts remain unqualified: observer heartbeat expiry and an overly
strict retained-source assertion before readback. Observer-only ping is disabled
for the successful pause experiment; product heartbeat is unchanged. Short
resource observations do not replace repeated-resource/natural/stress gates.


[Independent profile writer contention](results-writer-contention-20261128.json)
passes eight scoped cases on the current Worker10 artifact. A new denied writer
opens no device and cannot silently take over; the original request automatically
acquires the writer after release. Explicit takeover fences the other profile's
track/delivery while retaining its still-valid requested source. Once ownership
is released, that profile resumes with the same source/processor and a fresh
delivery fence, without another device request. Both speakers/connections survive;
all off closes both audio scopes while the Viewers remain ready. Both profiles
retire to audio0/Worker1/port1/Document2 and are cleaned. Earlier tests incorrectly
required destruction of a still-requested disabled source; their failed attempts
remain separate, and no SDK change was made to satisfy that criterion.

## Final fifty-owner retirement control (development)

[Current fifty-owner result](results-final-retirement-20261128.json) records one
complete attempt on product `fa6fec9d0807`, SDK 0.38 / Worker 10 / registry 9. All
fifty explicit owner lifetimes produce fresh microphone and speaker markers;
twenty-five actual Worker exits create distinct replacement targets while
preserving the valid source and processor. The page deliberately retains all
fifty released public interests and actual public playback receipts. After the
cycles and sixty seconds of natural idle, diagnostic GC finds all nine native
audio classes at zero, one reusable Worker/port and two HTMLDocuments. All
receipts have parent-realm prototypes; the old fifty-document retention defect
is absent in this attempt. The actual App and browser profile are retired.

The complete-family resource windows are observations, not a long-term pass:
retired cycles 10–20 versus 40–50 have median anonymous PSS 243,557 versus 247,049
KiB, PSS 559,009 versus 565,272 KiB, and zero SwapPss. One of 114 process samples
is incomplete and is excluded from the windows, not silently repaired. The
retained public objects also retain their EventTargets/listeners; post-GC
documents/nodes/listeners are 2/92/173 and JavaScript used heap is 3,330,140 bytes.
This proves the stated native/document retirement gate. It does not establish
normal-use long-term heap/listener/PSS bounds, all 24 fault classes, a natural
eight-hour soak, mixed stress, physical-device quality or final UAT acceptance.

## Source loss and remote subscription cleanup (development)

[The subscription control](results-subscription-cleanup-20261128.json) reproduces
A's disabled microphone receiving B's fresh PCM after B automatically recovers
capture. Requested/effective A flags are false, but control tracing shows no A
unsubscribe and real Pulse/service observations show its writer survives. A
cache invalidation had been mistaken for proof of remote subscription retirement.

The repair preserves the remote cleanup obligation separately from the applied
configuration cache, including unavailable-domain and failed-unsubscribe paths.
Four new regressions and all 38 coordinator models pass. One final complete
served-SDK browser attempt passes 40 checks: A's nineteen 100 ms readback windows
are silent while B receives the synthetic mic, with takeover, permission/domain
recovery, native Worker replacement, fresh playback/mic and all-off cleanup.
There is no additional host API or manual re-enable requirement.

Earlier negative/setup and premature post-exit measurement attempts remain
separate. Recovery observation now requires a new connection and distinct actual
Worker target before measuring data, rather than accepting old ready flags.
No sound or silence threshold was relaxed. This test-only runtime resolver and
synthetic headless browser qualification is separate from the next immutable
Core/App/native-resource, platform, natural/stress and final UAT gates. The prior
fifty-owner result binds its earlier product and does not qualify this repair.

[The subsequent native control](results-subscription-native-20261128.json) binds
the actual immutable `a1e7b3c04bed` Core and unchanged native component. Ten checks
pass with two real documents, three Viewers and Mousepad/KWrite: isolated mux
cut, exact Pulse pause/crash and changed domain epoch, owner freeze/handoff,
partial off, another actual Worker replacement, bidirectional clipboard and
final cleanup. After the source owner's A off, B automatically recaptures while
actual remote mic writers are A=0/B=1 and three fresh A windows remain silent.
Another Worker exit preserves that off state, B's valid source and fresh mic plus
speaker data without a host enable call. All owned Apps, sockets and profile are
retired. This is a full-App fault control, still separate from native heap and
long-duration resource, remaining fault/clipboard, platform and final UAT gates.

## Automatic multi-Manager audio partition (Worker 11 development)

[The twelve-check real duplex control](results-multi-manager-audio-20261128.json)
uses two production `manager.audioService()` constructors with identical internal
settings, actual private Pulse domains, the default embedded SDK and one sandboxed
headed Chrome profile. Distinct paths on one TLS test origin remain independent
past the initial grant lease. Each receives a fresh microphone marker and sends
its own speaker marker through the native output device. Restarting one service
recovers its media without a host enable call and preserves the other channel.
Partial off leaves the disabled target silent and the peer fresh; logout and
awaited disposal retire both graphs with two permitted Manager bootstrap clients.
No full Manager/App lifecycle or long-resource claim is inferred from this fixture.

The reusable opt-in server is scoped to a non-root disposable account:

```sh
REMOTEXAPP_AUDIO_NAMESPACE_FIXTURE=/private/namespace-fixture.json \
  go test ./cmd/remotexappd \
  -run '^TestAudioCanonicalNamespaceBrowserFixture$' -count=1 -timeout=20m
```

It serves only loopback TLS and writes private metadata with mode 0600. Use the
reported SPKI for an owned test browser, grant only its synthetic microphone,
create audio owners at `/left` and `/right`, and use the existing headed/Pulse
helpers for real data readback. Ordinary host code supplies only `baseURL`, not
namespace fields or a special login header. The fixture exposes content-free
POST status, single-service restart and stop controls. Stop it after browser
retirement and verify process/domain-root/profile cleanup. Real production
identity/ingress, physical devices, the complete fault matrix, natural eight-hour
and combined stress/resource acceptance remain separate.

The earlier incomplete browser attempt failed because the harness supplied an
unsupported argument to its CDP wait helper. Its raw failure is preserved; only
the subsequent complete twelve-check attempt is accepted in this scoped result.

[The Worker11 full-App follow-up](results-namespace-multidoc-native-20261128.json)
then passes one complete ten-case control on immutable `35f77422fdb8` with the
actual Core/Kasm and two Apps rather than only a test resolver. Three Viewers
and two documents preserve fresh speaker/mic data through isolated audio WSS
loss, exact Pulse pause/crash and changed domain epoch, real background freeze,
partial off and another actual Worker exit. The Pulse crash keeps the runtime
generation, original source and shared channel; automatic route regrant restores
new audio. A stays off and has no writer while B automatically recaptures and
continues fresh data. Both directions of clipboard work after the faults. Apps,
Viewer/audio sockets and profile are cleaned. Four served SDK source files match
the pinned commit. This finite current-pair control is separate from native heap,
remaining fault/clipboard boundaries, long resource/stress and final UAT gates.

## Real FD exhaustion and compounded source recovery

[The current six-case control](results-fd-observation-source-20261128.json)
qualifies two defects found by actual descriptor pressure. An unreadable status
file previously became an App `error`, permanently invalidating SDK ownership
while the same App/generation remained running. A real authenticated keepalive
HTTP control proves ready/error/ready across that fault. The repaired projection
is ready/unavailable/ready, with no runtime retirement.

The first observation repair reconnects but fails the unchanged original-source
assertion. A separate corrected passive trace proves all requested mic routes
became pending before a real network cut, then `network-disconnected` incorrectly
stopped the valid source and triggered another device request. The interrupt
predicate now uses requested intent, retaining its other eligibility/revocation
fences. An earlier observer that dropped transfer arguments is explicitly excluded.

The final immutable artifact uses no message observer or SDK substitution. Lower
only the identity-qualified owned Manager's soft FD limit to six for twelve
seconds, preserve its hard limit, wait for both actual routes to become pending,
then cut the shared audio WSS. Fresh two-App duplex data, unchanged source/device
request count, three preserved Viewer sockets, real bidirectional clipboard and
final cleanup all pass. Controller expiry and actual controller SIGTERM each
restore the original limits in separate preflights; neither is product acceptance
alone. The complete24, remaining clipboard/resource/platform boundaries, natural
8h, separate90min/1000-operation stress and final exact-candidate/UAT gates remain.

## Current speaker signal investigation

[The 2026-11-29 layer controls](results-speaker-layers-20261129.json) retain the
final mixed-preflight failure and a separate failed audio diagnostic. A later
scoped passing attempt does not qualify either earlier failure. Exact-frequency
coherent energy is sensitive to phase discontinuities; it is not a packet-loss
percentage. Raw synthetic audio also contains actual short gaps, so changing
the detector alone would not establish a repair.

Sixteen native controls compare continuous recording with short-lived recording,
with and without real microphone capture and 3.5-second UI stalls. Their 32
windows remain complete. These generated-tone controls have no concurrent SDK
or three-Viewer load and do not establish SDK causality. A separate passive
render-node tap on the unchanged SDK distinguishes early gaps already present
in rendered data from an impaired final-output window whose rendered signal
remains complete. The input/queue boundary and the downstream device boundary
still need matched controls before choosing a repair. Observer nodes are
diagnostic only; final qualification must use the default uninstrumented SDK.

A later controller audit corrects one timing claim in that historical record:
the producer, blocking stall observer and three recorders were submitted to
four executor slots. The remote speaker recording was queued, so its
`parallelRemoteSpeakerMonitorCoherentEnergy` field is not a simultaneous source
reference for the impaired local window. It cannot establish a downstream
cause. Both original failures remain failed. A private native probe now
confirms source connection before PCM and prepares recorder streams before
fault injection. Its delayed-start, concurrent-readback and EOF-cleanup controls
qualify the equipment only; repaired product qualification remains separate.
Waveform calculations and acceptance thresholds are unchanged.

The current artifact has not completed the final natural eight-hour interval,
90-minute/1,000-operation stress interval, resource review or exact-candidate UAT.

[The current whole-browser suspension control](results-current-browser-suspension-20261129.json)
separately passes actual hidden-page audio, a thirty-second stop/resume of the
owned Chrome process family, automatic fresh duplex recovery and native
retirement. An earlier attempt recaptures successfully but fails an early heap
check: one stopped stream/track is rooted by Chromium's native promise metrics
tracker. A same-binary no-SDK control reproduces that strong retaining path at
request age 1.125 seconds and has zero stream/track wrappers at 10.008 seconds.
The final controller retains its early snapshot and requires SDK graph objects
to retire immediately; its later gate still requires every native audio object
to be zero. The original failed attempt remains recorded. This bounded browser
retention is separate from an ongoing capture or a proven SDK memory leak.

[The selected input/render control](results-playback-jitter-cause-20261129.json)
then isolates one playback defect: complete ordered WSS frames with no Worker
drops become a rendered gap when ordinary arrivals exceed the immediate
renderer reserve. Three regressions fail before repair. Three-frame independent
priming passes the frozen actual-arrival replay with bounded queues and a
measured initial-delay tradeoff; see pending
[P22](../performance/native-audio-jitter/README.md). Repaired immutable browser
proof remains required. This does not assign all previously observed downstream
output impairments to the same cause.

The [native input FIFO controls](results-native-input-fifo-controls-20261129.json)
bind later diagnosis to the current Worker12 candidate. Matching Chromium
source and native traces identify input bridge overruns before the Worker;
the mic stream is already impaired on arrival, without coordinator drops or
WSS backlog. This finding does not establish the trigger for every overrun.
Top-level native constructors actually select realtime Worklet threads but
still fail microphone quality. Actual capture at48kHz also fails. Late
unconnecting the capture output changes the render clock but still fails.
Creation-time zero-output capture passes one critical microphone window but
fails speaker output and still has an input FIFO overrun in the fault trace.
None of these controls is an accepted product repair. Preserve the original
quality, authority, cleanup and long-duration gates; do not infer a fix from
a thread name, requested sample rate or passing subsection of a fault.

The [actual-render boundary control](results-playback-render-boundaries-20261129.json)
then observes bounded scalar spectra around the unchanged production renderer.
One owner stall stays pure through Worker intake/delivery, rendering and native
output. Another fills the all-sound Worker FIFO: pure ingress becomes impaired
delivery and rendering, although the Worklet's own drop/underrun counters stay
zero. This does not explain an earlier no-Worker-loss native-output failure.
The observer preserves offline exact samples/credits/retirement but may affect
native timing. Pending [P30](../performance/native-playback-render-cost/README.md)
reduces structural render work; it still needs rebuilt default qualification.

The [rebuilt input-boundary controls](results-current-render-input-boundaries-20261129.json)
retain failures on the exact P30 candidate. Its uninstrumented microphone
window fails; separate zero-output capture and zero-output plus actual40ms
Context controls also fail. A later default-graph trace observes four native
input FIFO overruns and an impaired first Worker ingress segment, without
coordinator drops or WSS backlog. Its second owner window also fails speaker
quality. No graph or latency intervention is accepted from these results.
Short-block postmortem phase analysis is diagnostic only; it does not replace
the original two-second quality gate. The trigger of the native input loss,
speaker loss and all final fault/long/resource gates remain open.
