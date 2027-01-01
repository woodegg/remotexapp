# Design decision log

> Historical technical record. Dated status and validation statements describe
> their original scope; they do not identify a current deployment. See
> [current source versions](current-state.md). Host labels and runtime IDs in
> historical examples are anonymized.

## 2026-12-05 — Serialize legacy Clear with competing copies

CLP-045 implements CLP-016's existing external-owner protection across the whole
compare-and-change interval. A GetSelectionOwner reply followed by a separate
SetSelectionOwner request is not atomic: another X11 client can complete a new
copy between those requests, and the gateway can then replace it with empty.
The controlled two-connection test reproduces actual fresh HTML loss against
published 0.17.6 source in 10/10 iterations; only a connection-constructor adapter
is added to run the identical test on that baseline.

Use one short server grab around this ownership check and transition, with
ungrab on every return. No payload conversion, handoff wait or external process
operation belongs inside that section. A second connection's already-written
copy must wait, then become the current owner with its original rich content.
Serialize the bridge's Set/Clear/Close ownership operations to prevent nested
same-client grabs, while leaving event handling on its independent mutex. Close
marks the lifecycle fence before waiting for those operations to settle. This
does not add an SDK method or change the Kasm-native path.

## 2026-12-05 — Hand off a cleared legacy selection before exit

CLP-044 supersedes only the unconditional post-exit replay implication in
CLP-016. The existing empty tombstone correctly serves a cleared selection
while its gateway is alive, but cannot force a separate clipboard manager to
consume it before that X11 connection disappears. The #64 fault experiment
demonstrates that `TARGETS` delivery alone is insufficient. Waiting for a fixed
interval without a manager acknowledgement is not proof of handoff.

The selected Core 0.17.7 correction stops new captures before serving a bounded
standard exit handoff. It uses `CLIPBOARD_MANAGER` / `SAVE_TARGETS`, a real server
timestamp, a private requestor/property, matching acknowledgement fields and
empty-only bounded `MULTIPLE` conversion. Reject new `Set`/monitoring requests
after closing starts. Do not ask a manager to persist an already external
selection. Missing managers do not block exit; refusal, invalid replies and a
500 ms confirmation timeout remain explicit unconfirmed outcomes. The outer
session supervisor still owns failed/stopped X-server process recovery.

X11 timestamps have millisecond granularity. Observe the server clock, wait for
verified advancement within the same confirmation budget, then use the preceding
nonzero tick. A short server grab binds the final owner checks and submission;
neither clock advancement nor manager waiting occurs under that grab. A later
copy with a current server timestamp is therefore newer than the handoff, even
when it occurs in the final observation's millisecond. The server rejects a
late manager acquisition using the old request timestamp. This follows X11
timestamp ordering; it is not a reservation against arbitrary external writers
or a manager that ignores the protocol.

A manager that does not implement persistence may restore its own cache after
gateway exit. Do not hide that boundary by purging another process's history,
leaving a detached owner or adding unconditional rewrite/retry loops. The
native Kasm data path and SDK receipt/intent contracts do not change.

This is a legacy Core correction, so it keeps SDK 0.38.0 and the existing native
component pair. That supersedes the provisional SDK 0.38.1 target in the train
selection below. New runtime/gateway adoption is still explicit: installing a
new Manager does not rewrite the pins of an existing runtime.

## 2026-12-05 — Separate delivery evidence and retire superseded release work

The owner selected [Core 0.17.7 / #137](clipboard-0.17.7-release.md) for the
remaining clipboard observations and qualification tasks. KNC-014 clarifies
the evidence boundary without changing runtime ownership: a native write can
be accepted, verified and then replaced. A no-SDK document does not by itself
isolate other documents or OS writers. Preserve KNC-012 verification, KNC-013
destination admission and CLP-016 external-owner protection; no unconditional
clipboard rewrite or second legacy bridge is selected.

The new train also selects an explicit superseded disposition for the old
0.14.5 plan. This replaces its continued parallel-release intent, not its
historical evidence. Later toolchain delivery and branch retirement do not
retroactively qualify or publish 0.14.5. #4 retains that distinction. The
legacy/native matched performance comparison in #28 is a separate measurable
deliverable; functional passes do not substitute for it. Compatible fixes
target SDK 0.38.1 provisionally; record any API/version decision before changing
the public contract. No candidate or downstream deployment is accepted here.

## 2026-11-22 — Let the host supply native recovery panel appearance

[REX-010](requirements.md#native-panel-appearance--selected-2026-11-22) gives
each mounted native panel a host-selected locale and inherited theme values.
The SDK renders the text, controls and warnings from the current recovery
snapshot. A locale update changes the existing text nodes' content so it can
preserve focus, the snapshot revision and the active confirmation. The Manager
still authorizes lifecycle actions. See the
[appearance contract](recovery-panel-appearance-proposal.md).

## 2026-11-20 — Default new runtimes to KasmVNC

[Issue #76](https://github.com/woodegg/remotexapp/issues/76) supersedes the
0.16 default-provider decision for new runtimes. The Manager defaults to Kasm
and validates an administrator-supplied immutable server/client bundle at
startup. TigerVNC has an explicit selection. Persisted provider pins,
cross-provider upgrade fences and consent requirements remain authoritative.
Service environment values support normal installation and rollback without
rewriting existing operator files. The release combines this deployment change
with the Ubuntu 26.04 LightView v0.1.13 host adaptation.

## 2026-11-20 — Check the Core X11 readiness utility before launch

On a minimal Ubuntu 26.04 host, both TigerVNC and Kasm started and listened while
the Manager's authenticated X11 readiness check timed out. Core invokes
`xdpyinfo`; the Ubuntu preparation list previously included its package,
`x11-utils`, only for XFCE. Treat it as a Core dependency under U26-04 and
check it in both lifecycle preflights. The authenticated X11 probe and display
lifecycle stay the same.

## 2026-10-04 — Separate public engineering guidance from operational records

Public guides describe current contracts and reproducible examples rather than
captured fleet identity, incident state, private workflow paths or downstream
project approvals. Anonymize operational identifiers in historical summaries
while preserving stable requirement IDs, dated technical decisions, failures
and unexecuted acceptance limits. Replace deployment diaries with handover,
release-policy and validation guidance; retain complete operational records in
the private historical archive. This changes presentation and release
qualification, not any accepted runtime or trust-boundary behavior.

REL-014 adds a current-source documentation disclosure and local-link gate.
Bundled release guides are checked separately, preserving local links to files
included in the archive and resolving omitted source guides to the full build
commit. Publication remains immutable: this cleanup does not rewrite past Git
history, tags or previously published assets. Existing copies require a
separate exposure assessment. Generic host-application integration guides
replace downstream-specific instructions, with redirects at the older paths.

## 2026-10-02 — Bound recovery of a failed managed desktop session

Core 0.14.2 observes both the pinned readiness-process identity and the
session cgroup. A lost XFCE leader is reported promptly even when surviving
helpers keep the cgroup populated. Generation-fenced events are handled under
the lifecycle lock. If the old component may contain user processes, Core
preserves it and reports failure for operator review; an automatic cleanup
must not discard unsaved documents. Only a confirmed inactive component can
be cleaned and relaunched on a later Viewer attach, with at most three
persisted attempts in ten minutes. Server/VNC/gateway remain pinned. This is
not a resource-runaway kill policy or evidence of the original leader's cause.
See [the recovery train](managed-session-recovery-release.md).

## 2026-10-02 — Accept LTV-013 UAT and promote stable 0.14.1

The operator accepted local RC.1 UAT on 1991/2992 and authorized a formal
GitHub release. Stable 0.14.1 changes release identity and acceptance metadata
only; SDK remains 0.29.1. The source commit must
pass the hosted same-commit candidate and exact-archive host E2E before the
annotated stable tag is pushed. App 1.0.13 is independently published from
the accepted source and requires Core 0.14.1 or newer. Publication does not
authorize sandbox deployment.

The first hosted candidate exposed two release-integrity defects: the local
1.0.12 UAT archive included ignored Python bytecode, so clean CI would build
different bytes under the same immutable App version; and a deployment-evidence
field contained an internal host marker prohibited by the confidentiality gate.
Exclude Python bytecode from App/Core archives, reserve 1.0.12 as local-only,
and use 1.0.13 for formal publication. Remove the marker from the latest
pushed commit's history before rerunning the candidate. Do not weaken the
confidentiality scan or reuse a changed immutable version.

## 2026-10-02 — Recover a hibernated LightView on Viewer attach

test-host-k evidence showed that LightView's process, visible window and private
socket survived while its WebKit engine became `suspended`. Manager's previous
`applicationStatus.ready` is a last-reported Driver state, not a live native
engine probe; changing `openUrl` alone cannot make a newly attached Viewer
usable. Add optional paired App Package V1 Viewer transition hooks. Core calls
them only for zero-to-one and one-to-zero Viewer transitions; adoption performs
the detach reconciliation because all old websockets are gone. Hooks are
bounded, run under the pinned package and session generation, and cannot expose
native diagnostics or page URLs to the browser.

LightView 1.0.12 saves its current native idle interval in a private,
generation-scoped runtime file. On attach it temporarily sets the interval to
zero and, only if suspended, opens `last_committed_uri` or `about:blank`, then
waits for a ready, completed navigation. A ready engine is not reloaded.
Detach restores the saved interval unless a local Agent has changed it while
attached. The private state survives Manager restart but not a stopped runtime.
`applicationStatus` retains its historical reporting semantics; current engine
state requires the trusted local native `status` command. WebKit hibernation
still loses DOM/JS/form state, so restored navigation is not a browser-session
checkpoint. RFB websocket flapping is a separate diagnosis.

## 2026-10-01 — Promote the accepted standalone train as stable 0.14.0

The operator accepted human UAT on RC.6 and requested a formal release.
The stable version changes only Core release identity and publication metadata;
SDK 0.29.1, App Package ABI and the eight shipped App versions are unchanged.
The stable source commit must pass a new same-commit hosted candidate gate
before its annotated tag is pushed. RC.6 host E2E and Ubuntu 26.04 regression
are evidence for unchanged behavior, not a claim of byte-identical stable
binaries. No host reboot was approved, so boot persistence is not certified.
Publishing does not authorize standalone test host service restart or sandbox alignment.

## 2026-10-01 — Canonicalize App Package extraction across installer umasks

standalone test host's RC.3 version-switch gate installed the same checksum-verified QA
archive under umask 077 and later 022. File bytes were identical, but extracted
permissions differed (`600/700` versus `644/755`), so the permission-inclusive
content seals differed and an idempotent reinstall was rejected as changed
content. The archive extractor already maps entries to canonical regular and
executable modes, but `OpenFile` and implicit `MkdirAll` creation had allowed
the process umask to filter those modes. RC.4 explicitly normalizes every
extracted file and implicit directory before computing its seal. Changed
archive content under the same App version remains forbidden. RC.3 was not
published; standalone test host rolled back activation and retained the fault evidence.

## 2026-10-01 — Reclaim standalone component cgroups after stop

standalone test host's exact RC.2 host E2E found that stopped Apps had no surviving
processes, but their empty component cgroup directories remained. Thirty-two
empty leaves accumulated after eight App tests; the host's delegated subtree
allows only 128 descendants. This is a bounded-resource leak and rejects RC.2
for production, despite its clean process tree. RC.3 removes each exact owned
leaf only after `cgroup.events` reports unpopulated, rechecking UID and inode;
the operation is non-recursive and refuses populated or replaced cgroups.
Manager startup also reclaims empty leaves retained by older builds before
runtime adoption, without touching live component cgroups. The standalone test host
project owns the host rollback and the repeated-launch quota regression.

## 2026-09-30 — Bound XFCE cold first-start without a false failure

The exact 0.14.0-rc.1 package on an isolated Ubuntu 26.04 QA clone created a
new selected user and fixed display `:3`. Its first XFCE attach failed with
`XFCE window manager did not become ready`: the 100-probe loop ended after
about 15 seconds while xfwm4 was starting. A subsequent restart/attach on the
same display reached `ready`, confirming a cold-start timing gap rather than a
missing dependency. XFCE App 3.0.1 extends the bounded EWMH window-manager
probe to 300 attempts and its Manager session readiness cap to 75 seconds.
It still requires a live self-identifying window-manager window and session
Clipman; it does not report ready merely because XFCE processes exist. The
qualified Core candidate advances to 0.14.0-rc.2; RC.1 was not published.

## 2026-09-30 — Make Edge startup timing independent of date formatting

The Ubuntu 26.04 QA clone uses uutils `date 0.8.0`: `date +%s%3N` returned a
19-digit value, whereas GNU date on the local host returned the expected
13-digit epoch milliseconds. Edge 2.0.3 compared that value with Core's
13-digit deadline and declared readiness failure before the browser could
become visible or expose CDP. Direct headed Edge on the same QA display and
profile reached a visible window and CDP, isolating the defect to the Driver
clock conversion. Edge 2.0.4 converts `time.time_ns()` to milliseconds
explicitly; Python is already a declared App dependency. Test both GNU and
uutils hosts before qualifying the new App version.

## 2026-09-30 — Reject cross-user systemd manager environment

An isolated Ubuntu 26.04 QA clone inherited `/etc/environment` values for
selected non-root UID. Installing for UID 1002 passed the former preflight, but its user
manager exposed selected non-root UID's XDG runtime, D-Bus and PulseAudio paths and XFCE
session startup failed. The central-user and user-install preflights now
inspect the actual user-manager environment, not merely whether the correct
bus can be contacted. They reject foreign paths with an actionable error.
After correcting the QA clone's user-manager environment, the same selected-
user XFCE App started on its configured `:3`. The clone is test-only; the
original `sandbox-qa` service and selector were not changed.

## 2026-09-30 — Persist standalone launch intent before atomic spawn

Standalone component launch now durably records the delegated cgroup inode,
boot ID, UID and unit before starting a process inside that cgroup. The final
record adds the main PID and start time. If Manager dies between these writes,
the next Manager retires the exact owned cgroup before manifest adoption; it
does not guess or adopt an unrecorded process. A failed spawn cleans only its
own intent, never a pre-existing component that caused a unit collision.
This closes the launch-to-identity crash window identified during local
qualification. Fault injection on a real delegated cgroup remains a release
gate; the unit fixture alone does not prove host behavior.
Canonical process checks for X11 ownership, environment and connection
metadata additionally require the exact delegated component cgroup path in
standalone mode; a matching unit basename in another subtree is insufficient.

## 2026-09-30 — Delegate standalone test host runit installation to its host project

The operator assigned standalone test host installation, runit service activation, runtime
restart, rollback and host-side E2E to the standalone test host project so it can preserve
an auditable reusable deployment playbook. This supersedes the train's earlier
assumption that RemoteXApp would write the host-specific runit installer.
RemoteXApp retains the immutable artifact/staging, explicit selected-UID and
standalone flags, generic non-systemd preflight and qualification matrix.
The host launcher must be root-owned and fixed to a reviewed executable,
arguments, UID and cgroup; it is not an HTTP-exposed privileged API. No
Manager deployment starts until the candidate passes local gates.

## 2026-09-29 — Bound anonymous failed starts without changing healthy vacancy

Issue #9 exposed a Core lifecycle gap, not an established Edge crash cause:
failed on-attach startup was not durably recorded, and the generic six-hour
vacancy timer could be renewed by another attach. Record a generation-scoped
failure and original expiry in the runtime manifest. Only unattached anonymous
`stop-instance` instances use the default two-minute failed-start grace;
Manager adoption and repeat attaches reuse the same deadline. Cleanup uses
forced stop because a Driver that never became ready cannot be trusted to
complete its normal graceful hook. Remove the active manifest and runtime
resources, then retain only a private, bounded, non-sensitive tombstone; do
not retain raw Driver logs in the tombstone. Managed instances and healthy
six-hour Edge sessions keep their former policy. Edge 2.0.3 reports a
window/CDP-specific Driver error before the Core deadline so the original
failure can be diagnosed if it recurs. The test-host-a incident's removed logs
do not justify attributing it to memory pressure. No sandbox deployment is
part of this implementation decision.

## 2026-09-29 — Close formal LightView 1.0.11 release

Annotated `lightview-v1.0.11` peels to accepted source commit
`752b4ca15de2cf26fd459b4a0fd57c0f4c46f6f8`. Hosted Verify passed, and
the freshly downloaded archive is byte-identical to the one qualified on
local 1991/2992. It is a formal App-only release, not Core Latest. No
additional runtime or sandbox operation was performed. See
[publication evidence](private-history.md).

## 2026-09-29 — Authorize formal LightView 1.0.11 publication

The operator requested a formal GitHub release after the two local endpoints
and isolated exact-package regression passed. Publish an annotated App-only
`lightview-v1.0.11` tag and the same archive/checksum used for local UAT.
This supersedes LTV-012's initial publication hold; no separate interactive
UAT acceptance is claimed. Core, SDK, local runtimes and sandbox deployments
are outside the publication action.

## 2026-09-29 — Wake Lightview through the App action (LTV-012)

On test-host-k, App 1.0.10 blocked `openUrl` before sending native `open` because
Lightview 0.1.10 reported `engine_state:suspended`. The main PID and private
socket remained available. An experimental sealed App version verified the
same Manager action could wake WebKit and complete navigation; the first test
also exposed a transient `recovering` state after `open`. App 1.0.11 therefore
checks control identity separately from page readiness, dispatches `open` from
`suspended`, and waits for a complete ready page. It preserves the pre-existing
ready-state checks and fail-closed behavior for other states. This changes only
the App Driver and keeps read-only status nonwaking. The operator requested
local 1991/2992 deployment for UAT; formal publication is not included.

## 2026-09-24 — Close formal LightView 1.0.10 release

Annotated `lightview-v1.0.10` peels to `51c1d46b6a73a59267d8f2233cc71e73cfdd2037`.
Hosted Verify passed. Public downloads match the exact locally qualified App
archive; Core 0.13.0 was Latest at that historical gate. LTV-011 is accepted and the App-only train
is closed. No deployment or runtime restart occurred during publication.
See [publication evidence](private-history.md)
for clean-source checks, archive identity and acceptance limitations.

## 2026-09-24 — Authorize formal LightView 1.0.10 publication

After the local handoff, the operator requested a formal GitHub release.
Promote the exact qualified App-only bytes as `lightview-v1.0.10`; keep Core
0.13.0 / SDK 0.29.1 and GitHub Core Latest unchanged. This authorization
supersedes the earlier publication hold, not the sandbox deployment boundary.
No new deployment or runtime interruption is included. Record the operator's
promotion decision without inventing a separate interactive human-UAT result.

## 2026-09-24 — Lock and implement LTV-011 for local UAT

The operator authorized development and local 1991/2992 deployment, then
explicitly approved upgrading/restarting local LightView `lightview-EXAMPLE`.
Do not restart XFCE or operate sandboxes. Use unpublished immutable App 1.0.10
under the repository's stable-format shipped-App version convention; no Core/SDK
release or GitHub publication. Split target identity from navigation readiness;
quit no longer requires a ready page. Memory policy remains user-controlled.
Replace fixed public memory-state claims with `launchLowMemory:true`, which
describes launch configuration only. Live memory state stays on Lightview's
native status interface, not a new Manager polling or policy-enforcement layer.

Verification adds deterministic native command capture, actual HTTP Manager
execution of freshly installed/sealed scripts, real session/shutdown Drivers,
and unchanged action/catalog tamper rejection. Test-only corrections separate
process-startup allowance from the dedicated 50 ms shutdown timeout assertion,
and wait for a committed local-storage SQLite marker before destructive WebKit
reset. Runtime downgrade rejection is retained; selector rollback affects new
launches, not an existing runtime's immutable pin. No production Core logic changes.

## 2026-09-24 — Strengthen LTV-011 acceptance after Issue #8 follow-up

The [reporter's reversible experiment](private-history.md)
hit correct content-seal enforcement after an installed Driver edit. Once the
original package was restored and native protection enabled, navigation passed.
This corroborates state-dependent failure, not a successful candidate A/B or an
upstream defect. Keep the selected behavior: protection-off is legitimate and
navigation remains available once the engine is ready; do not adopt the comment's
alternative degraded-health/blocking policy for an intentional user setting.
Add deterministic owned-socket states, native-dispatch assertions, sealed-candidate
Manager HTTP tests and real-browser confirmation. Preserve tamper rejection and
prevent bytecode pollution; no in-place production edits or new signing system.
Transient recovery and settled disabled policy are distinct acceptance cases.
LTV-011 remains proposed and App-only; no implementation, sandbox operation or
GitHub issue mutation was performed by this documentation update.

## 2026-09-24 — Record optional LightView memory protection fix (LTV-011)

Issue #8 exposes a shared validator that applies startup memory policy before
both navigation and quit. The operator confirmed disabling memory protection
is a legitimate user choice, not a Lightview defect to investigate. Record a
proposed App-only 1.0.10 train separating identity/protocol, navigation readiness
and startup defaults. Protection being disabled or its threshold changing must
not alone fail readiness, block navigation, or prevent safe native shutdown.
Keep the low-memory launch default and do not change user choices. Navigation
needs a ready engine; quit needs a verified control target, not page readiness.
Status must not misrepresent a configured default as a live enforced policy.
This supersedes only the mandatory termination-threshold acceptance decision in
LTV-009/010 on implementation, preserving those historical release records.
No generic action-error ABI redesign, Manager polling, host application change or upstream
upgrade requirement is added. This turn records scope only; no code, deployment,
publication or issue-state change is authorized by adding the requirement.

## 2026-09-18 — Publish LightView App Package 1.0.9

Annotated tag `lightview-v1.0.9` peels to qualified source
`b85984431c6d28c32b1aa1deeb7e12d282ff1a37`. Hosted Verify passed. The formal
release publishes only the deterministic App archive and checksum; fresh
downloads match the isolated-test bytes. Core `v0.13.0` was Latest at that historical gate.
LTV-010 is accepted and closed under the operator's direct implementation and
publication request; no separate interactive UAT or deployment is claimed.
The version-lock removal does not change package immutability or existing
runtime pins. Sandbox deployment remains owned by the sandbox repository.

## 2026-09-18 — LightView capabilities replace executable version gating (LTV-010)

The operator requested removal of the LightView executable lock and a new
formal App Package. `lightview@1.0.9` removes the `--version` launch gate,
superseding the exact-host-version decisions in LTV-007/008/009 without changing
their released artifacts. Do not substitute a permissive version range: a
version banner is no longer a runtime acceptance criterion. Existing launch
flags, same-process visible window, owned private socket, bounded status schema
and low-memory/recovery policy remain mandatory. This allows compatible builds
without promising that all newer (or older) builds work. Operators still select
and verify host executables; no automatic installation or update is added.
Core, SDK, App protocol and deployment ownership remain unchanged. The previous
App's real baseline was 0.1.8. Qualify this archive against separately provisioned
formal 0.1.9 plus launcher and incompatible-capability fixtures; do not claim
future-binary certification.

Qualification completed: all 15 isolated exact-package scenarios passed with
formal 0.1.9 and unchanged Core 0.13.0. Source, race, coverage and vulnerability
gates passed. The new real-launcher fixture fails on the old Driver for four
non-0.1.8 banners and passes all five banners with the new Driver; missing
required status fields still fail. The container requires a test-only WebKit
sandbox override and headed Chrome under Xvfb; neither changes the App artifact.
No existing local runtime or sandbox deployment was changed.

## 2026-09-18 — Accept Coordinator UAT and promote 0.13.0

The operator accepted local RC.3 UAT and requested a formal GitHub release.
Promote to 0.13.0 with SDK 0.29.1 and unchanged App versions/functional code.
Commit the reviewed source, build a clean hosted candidate once, verify the
exact artifact, then promote the annotated stable tag. Record the local RC.3
acceptance separately from exact clean-artifact validation; do not claim the
dirty RC.3 artifact was the hosted artifact. Publication does not authorize
endpoint deployment or runtime replacement.

## 2026-09-18 — Deploy RTC-007 as a new local candidate

Core 0.13.0-rc.3 / SDK 0.29.1 identifies the Coordinator diagnostics panel;
do not overwrite the previously staged RC.2 artifacts. Local 1991 and 2992
select the same Manager/web bytes while preserving App selectors, runtime
pins and Console/kiosk policy. Manager restart is sufficient for this UI/SDK
change; no forced App upgrade is needed. Existing browser pages require a
reload. Human UAT and publication remain separate approvals.

## 2026-09-18 — Read-only Coordinator diagnostics (RTC-007)

Expose a cloned `getDiagnostics()` snapshot rather than coupling Console to
SDK job/peer internals. It performs no network request or interest acquisition.
Console and kiosk share one non-modal panel, refreshing once per second only
while open. Render all dynamic values as text. Retain at most 100 in-memory
events per Coordinator; no persistence, arbitrary server error messages or
application/control payloads. Diagnostics describe this page's observations,
not a global census. Silent peers are not labelled crashed. Lease expiry is
labelled server time, and only the local leader has a next-renewal estimate.
This adds visibility without changing election, lifecycle or renewal policy.

## 2026-09-18 — Qualify RC.2 against fresh Driver state

Core 0.13.0-rc.2 supersedes the unpublished local RC.1 candidate; SDK 0.29.0
and App versions are unchanged. Renewal checks the refreshed Driver status
file so a cached ready value cannot hide an exited/error report. Focused tests
write real terminal status files against a stale ready cache and require 409
without a new timer. Do not overwrite the already staged RC.1 directories.

The exact RC.2 runtime bytes passed the eight-App/32-scenario disposable-account
suite, including XFCE relogin/logout, freeze/takeover, all-Tabs-frozen expiry,
restart/upgrade, managed desired-stop and blocked shutdown enforcement across
Manager restart. Local Manager selection preserves the existing desktop's
generation and component pins. This is local UAT preparation, not acceptance
or GitHub publication, and does not authorize sandbox operations.

Concurrent test Managers sharing the host X namespace reproduced a display
allocation conflict (TigerVNC: server already active for display 17). Serialize
these live suites; no cross-Manager allocator change is included in this train.
Retain this limitation and the fixture-failure dispositions in test evidence.

## 2026-09-18 — Lock runtime lease and single-server Coordinator

IDL-001–004 and RTC-001–004 target Core 0.13.0-rc.1 / SDK 0.29.0 for local
1991/2992 UAT only. App packages are unchanged. Renewal is a generation-fenced,
Manager-authenticated POST using the pinned timeout; RFB attachment, explicit
stop, desired-stop, App exit and shutdown enforcement retain priority. Timer
identity, runtime identity, generation and deadline fence already-fired vacancy
callbacks. Manager adoption retains its existing fresh grace, not durable leases.

An optional single-server Coordinator shares content-free lifecycle snapshots
and keepalive interests across Tabs. Heartbeat is two seconds, leader eligibility
six seconds, and stale-interest retention five minutes. Renew at timeout/3,
capped at five minutes; requests are bounded and stale responses ignored.
Browser suspension can expire a lease; no claim of indefinite background
survival. Viewers retain independent IME/clipboard ownership. Explicit host
handles survive Viewer destruction; Viewer-owned handles do not. Console adds
an opt-in Keep running control. Multi-server/native ownership/audio remain
pending. See [the locked design](runtime-coordinator-release.md) and
[migration guidance](integration-guide.md).

## 2026-09-14 — Publish 0.12.2 and retain a separate reboot approval gate

Publish the exact `c1cecabe076e` candidate after hosted/local release gates,
eight exact-archive suites and test-host-a seven-App Manager/runtime-only tests.
Verify downloaded assets match the candidate and deployed binaries; SDK 0.28.0
and Apps remain unchanged. The observed remote storage ENOTCONN now logs an error
without blocking production 1991. Configuration and paired 2991 remain unchanged.

The operator's latest instruction supersedes earlier inferred permission for
test-host-a whole-container reboot: require new explicit human approval. No reboot
after this restriction; final-byte container acceptance stays open. Historical
candidate reboots and local boot simulations do not close it. remote storage file
tests are skipped during maintenance, and native 26.04/physical power loss is
unverified. No new human UAT, other deployment or gateway mutation is implied.
Retain failed-attempt dispositions and the host logout-wrapper qualification in
[publication evidence](private-history.md).

## 2026-09-14 — Decouple document-storage availability from Manager startup

BR-006 supersedes startup-time canonicalization of all document roots. Parse
the configured absolute-path allowlist without filesystem I/O, then report
one asynchronous availability diagnostic per root with a one-second reporting
deadline. A stalled OS lookup may retain one worker per configured root, but
does not block HTTP startup or spawn repeated probe workers. This is not a
new storage monitoring service or a hard deadline on every file operation.

Resolve the requested file and configured roots when opening a document;
require an available directory, canonical containment, a readable regular file
and existing Driver checks. Prefer matching paths before unrelated roots.
Configured root aliases are trusted operator policy and are re-resolved on use;
document symlinks cannot escape the then-current canonical root. Never substitute
an unavailable root with its parent/default or silently remove it from policy.
This is a path allowlist, not filesystem isolation or mount-health detection.

Loading private managed intent validates schema/parameter syntax without live
document access. Registration, launch and upgrade retain full file checks;
an unavailable file affects that App operation, not registry loading. Local
fixtures cover outages/recovery and security boundaries. Real remote storage tests
are excluded during maintenance; production mount/configuration changes are not
part of this fix. Include the change in the still-unpublished 0.12.2 candidate.

## 2026-09-14 — Clarify terminal shutdown state in boot eligibility

Final review found that an accepted new Viewer can cancel a blocked shutdown
while retaining its historical `cancelled` status. BR-002's "no pending
shutdown" rule therefore permits completed and cancelled shutdowns, not only
completed ones; requested, timed-out and unknown states remain ineligible.
This refines the boot decision below without bypassing desired-stop, failed
session or live-process protection. Add explicit terminal/pending matrix tests
and repeat candidate qualification before publication.

## 2026-09-14 — Separate cross-boot recovery from same-boot session failure

The test-host-b report and retained postboot records confirm that a healthy
pre-reboot XFCE is classified as an offline App failure and then blocked by
both managed reconciliation and Viewer attach. Implement the narrowly scoped
[boot-aware recovery design](boot-recovery-release.md): private runtime boot
identity, durable restarting intent, preserved pins and increasing generations.
No automatic revival of pre-existing failures/refusals, no public API/manifest
schema change and no claim to recover lost process memory. This supersedes
the blanket offline-exit rule only for eligible proven boot transitions.
User authorized new release and test-host-a production reboot tests; test-host-a
requires the existing 0.11-to-0.12 stopped cutover first. No force-discard or
other environment deployment is inferred.
## 2026-09-14 — Publish stable U26 repair without changing deployment state

Published formal GitHub Latest `v0.12.1` at `0300acdfd003`, SDK 0.28.0 and
Mousepad 4.0.1. Hosted and independent ordinary clean-clone archives are
byte-identical; all seven exact-archive E2E suites and eight Mousepad checks
passed. Published assets were downloaded and verified. Test-only stage-fixture
timing corrections do not change production deadlines or accepted behavior.
Retain native clean 26.04/Qt6/full-host tests as explicit unverified platform
qualifications. No deployment, existing runtime restart/upgrade or downstream
workaround retirement. The immutable tag is not moved for this docs-only
closure record. See [publication evidence](private-history.md).

## 2026-09-14 — Accept U26 and promote to stable 0.12.1 without deployment

Operator accepted UAT and requested a formal version, not an RC. Promote the
accepted repair behavior to Core 0.12.1 with SDK 0.28.0 and Mousepad 4.0.1.
Use a clean hosted candidate, exact-byte local E2E and immutable annotated-tag
publication. Acceptance carries over only for this metadata-only promotion;
no new human test or native Ubuntu 26.04 certification is claimed. Keep the
unexecuted platform gates explicit. Existing environments/runtime pins and
downstream workarounds remain outside publication authority. Unrelated sandbox
TODO edits and the private review material are excluded from the commit.
See [UAT record](private-history.md).

## 2026-09-14 — Preserve paired status revisions during Core startup diagnostics

Local seven-App testing of U26-05 exposed a development regression: changing
only public progress breaks the existing private/public revision match required
by getConnections. The supervisor now advances both records before starting
the Driver, then yields publication ownership. It never writes late progress
over a Driver's ready/error status. No connection schema or endpoint semantics
changed. Full main/interaction reruns and a direct paired-revision regression
passed; failed attempts remain in the [development evidence](private-history.md).

## 2026-09-14 — Lock bounded Ubuntu host compatibility repairs

Operator approved the reviewed U26 proposal for development/testing. Core
`0.12.1-rc.1` and Mousepad `4.0.1` retain SDK `0.28.0`, Core-owned services,
immutable runtime pins, shutdown refusal and fail-closed offline recovery.
Machine-readable readiness removes unnecessary work without replacing actual
protocol checks. Toolkit/distro preparation belongs in deployment checks, not
App-name branches or package installation inside Manager. Startup diagnostics
use bounded safe stages in the existing error contract, not raw process output.
New boot policy, structured-error API, health dashboard, rename, audio and
bwrap are deferred. No deployment or existing runtime restart was approved.
See [locked scope and gates](ubuntu-host-compatibility-release.md).

## 2026-09-14 — Close the accepted session-services train without deployment

Stable `v0.12.0` publishes the exact clean candidate from commit `3037ca136f58`.
Hosted and independent local builds are byte-identical; seven exact-archive
E2E suites and the old-stack stopped-cutover rehearsal passed before tagging.
The release workflow did not rebuild, and downloaded publication bytes match.
See [publication evidence](private-history.md).
The earlier rc.2 UAT/matrix evidence retains its original artifact identity;
stable acceptance follows the metadata-only promotion decision below.
No deployment alignment or runtime upgrade is implied by closing the train.
Existing local loopback endpoints remain rc.2; sandboxes/gateways are untouched.

## 2026-09-14 — Accept session services and authorize stable promotion

Operator accepted local `0.12.0-rc.2` UAT and requested formal GitHub publication.
SVC-001–010 are accepted; stable version is `0.12.0`, SDK `0.28.0`, with unchanged
App Package versions and runtime behavior. Record the accepted dirty local
archive separately from the clean stable build: they are not byte-identical.
Promotion is limited to release/build identity, documentation and evidence
sanitization. Re-run exact-archive live gates on the clean hosted candidate,
then tag its exact commit and publish those unchanged bytes. This carries the
operator's behavior acceptance through metadata-only promotion; it is not a
claim of a second human test on the stable archive. Any functional change
requires renewed testing/UAT. No deployment or runtime upgrade is implied.
See [acceptance evidence](private-history.md).

## 2026-09-14 — Close the saved-session evidence gap without changing policy

The completion audit found that XFCE fast logout did not prove the design's
explicit saved-session behavior. A fresh-UID test now requires actual XSMP
command/window/document restoration, current-generation environment, single
owned input services and real Viewer readback across Manager adoption. No
restore policy, activation environment, API or product binary changes. See
[evidence, repeats and retained preparation failures](private-history.md).

Identity validation may fail closed with 409 while an injected IBus process
is exiting. The test records that transition and requires bounded stable
unavailability plus unchanged App/generation; it does not weaken process
identity checks or accept permanent failure. Final repeated runs pass, while
the earlier fast-logout evidence remains valid only for its narrower scope.
Native-IME human UAT remains the explicit acceptance gate.

## 2026-09-14 — Repaired service ownership gate and local handoff

SVC-F01–09 repairs passed the per-App dynamic matrices, exact-package live
Viewer/API/document/control suites, stopped cutover, P16, release-ci and nightly
gates. The final matrix has 361 checkpoints and 2,235 recorded HTTP assertions;
20 shuffled Go/Node runs and three fuzz targets passed. These are bounded
executed invariants, not proof of every possible interleaving or human UAT.
See [current evidence](private-history.md).

Both local loopback Managers select rc.2 while initially adopting the old pinned
desktop unchanged. Explicit graceful upgrade then moves the same runtime ID
to rc.2/generation 3. It does not purge HOME or replace the borrowed account
bus. A runtime's IBus pathname may remain identical across session generations;
generation plus PID/start/cgroup identities, not pathname inequality, establish
replacement. An incorrect deployment-test assertion was corrected without
repeating the upgrade or changing this contract.

Four App patch increments preserve immutable installed package bytes after an
earlier formatting-only manifest cleanup. The instrumented matrix's normalized
fixtures and Core binaries match the final installable package set; provenance
distinguishes those instrumented tests from exact-package gates. No immutable
old package was overwritten. Native-IME UAT, formal publication and sandbox
deployment remain separate; bwrap/audio are not part of this work.

## 2026-09-14 — Repair lifecycle authority and interrupted hook ownership

SVC-F01–07 supersede the permissive recovery behavior identified in the
[expanded matrix](session-services-dynamic-validation.md). Managed registration
snapshots are configuration/history, never authority for live generation or
shutdown decisions. Transport loss cannot authorize closing a surviving App.
Observed session failure survives Manager loss; explicit recovery remains
distinct from replaying an interrupted runtime replacement. Restart reserves a
new generation before the next on-attach activation (gaps are valid); queued
requests carrying the old generation must fail before teardown.

App readiness PID may identify a Driver child. Validate App and Driver in the
locked session cgroup independently, excluding Core service identities.
Upgrade target startup resumes its original bounded owner/deadline instead of
launching a replacement merely because it is not ready yet.

A temporary Manager subprocess uses a private parent-liveness pipe and Linux
subreaper ownership for one shutdown hook. It reaps only that hook's descendants,
including setsid/double-fork children, on completion/cancellation/Manager death.
It does not own the application, session supervisor or account bus. No fifth
binary, daemon, package dependency or public API is introduced. Existing refusal
and host-force policy remain authoritative. Tests and local-only verification
are in progress; prior failed evidence is retained, not reclassified.

Follow-up SVC-F08/F09: keep signal handling installed throughout supervisor
cleanup, including repeated TERM. Record private X endpoint inode/device and
VNC PID/start ownership after server startup. Whole-runtime cleanup may remove
only those verified dead endpoints, never arbitrary stale-looking X sockets.
Without proof, leave them for explicit operator diagnosis. VNC/session event
ordering must record application failure before managed server recovery; a
display fault is not consent to launch a new App. No public API/model field is
added by the X ownership record.

## 2026-09-13 — Expand per-App state coverage; withhold stability acceptance

The operator requires restart/upgrade/fault combinations and state-aware API
assertions per real template. Earlier generic fixtures do not establish that
matrix. A new disposable-UID harness preserves failed outcomes, while testing
other Apps independently. It has exposed SVC-F01–07; see
[analysis](session-services-dynamic-validation.md). No product fix, policy
change or redeployment is implied by this test-only follow-up. The earlier
local UAT handoff remains deployment history, not current stability acceptance.

## 2026-09-13 — Verify Core-owned services and complete local clean cutover

SVC-001–010 automated gates passed and the frozen working-tree candidate was
deployed only to local loopback 1991/2992. Old runtime schema/pins are not
migrated online. Retire old registry records after graceful stop, preserve
managed configuration intent and persistent HOME, then start the complete new
Core/App catalog. The real desktop did not require force. New runtime IDs
require reopening the Viewer; within the new architecture, actual attached
Viewer/Manager restart tests preserve supervisor, Driver, service identities
and generation. Raw SDK/RFB input survives private IBus/engine loss while
Unicode requests fail explicitly; fault injection used disposable Apps only.

P16 accepts measured bounded overhead, not a speed improvement: +4.18 MiB,
one process, +530/+543 ms median fresh/warm launch. All locked thresholds pass.
Live suites must run serially because distinct HTTP ports do not prevent
dynamic X display collisions. Preserve failed-attempt dispositions; do not
infer that an early Firefox 100 ms readback failure was a product fix.
Human UAT is still pending, including native IME and desktop usability.
See [candidate evidence](private-history.md).

## 2026-09-13 — Lock Core-owned services and one stopped-system cutover

Operator locked SVC-001–010 and authorized development, comprehensive tests and
deployment to local loopback 1991/2992 for UAT only. No sandbox or publication.
This supersedes the proposed status of the two entries below. Core candidate
is 0.12.0-rc.1, SDK 0.28.0 unchanged; all seven App versions change together.

Use `session.services: core-v1`, session-lifetime input and runtime schema 2.
Reuse the pinned status binary as the same-unit supervisor; remove the shell
input-owner helper and Driver-owned startup/cleanup. Keep independent private
service observations, preserving the App/connection revision contract and the
existing canonical environment process (never substitute the supervisor).
Durably record startup generation before launching; after Manager loss resume
the original deadline/generation rather than relaunching a still-starting App.
The Manager commits running only after both App and supervisor readiness.

Shutdown hooks retain refusal/enforcement authority. Mixed systemd killing and
PID/start-time/cgroup-checked pidfd signals bound cleanup without broad kills.
Borrow the account bus; never kill or replace it. Real fault injection showed
that a GTK App can exit itself after private D-Bus loss: retain the service
cause and report failure, not a user exit. IBus/Unicode-only failures preserve
the live App and raw input; no transparent service replacement is promised.

The test matrix, fixed measurement thresholds and clean-cutover procedure are
in [the release design](session-services-release.md). UAT remains pending.

## 2026-09-13 — Replace legacy service compatibility with a clean cutover

Status: proposed, not locked or implemented. Operator clarified that the
session-services train must not maintain the old internal architecture. This
supersedes the legacy/Core launch branch and old pinned-runtime support in
the earlier proposal below; it does not change accepted historical releases.

Revise SVC-007/009/010 to use one mandatory Core-owned launch path across all
seven packages. Stop the old system, preserve persistent App data and managed
configuration intent, retire old runtime state only after its processes exit,
and switch the complete Core/package set before launching new runtimes.
Do not promise old runtime IDs, sessions or Viewer connections survive this
architecture transition. No force stop or actual deployment is authorized by
this clarification. Within the new architecture, Manager restart/adoption and
version pins remain required; public API/SDK behavior remains the regression
baseline. Bwrap remains entirely excluded. See
[revised design and cutover](session-services-release.md#clean-cutover-not-dual-stack-migration).

## 2026-09-13 — Propose Core-owned session services without bwrap

Status: proposed, not locked or implemented. Operator requested requirements
and design, explicitly excluding bwrap. SVC-001–010 transfer input-service
ownership from Driver calls to a pinned Core supervisor inside the existing
session unit. This is independent of the broader sandbox TODO: no namespace,
mount, network isolation, relay, permission system or associated gate belongs
to this train. It does not claim a new security boundary.

Retain runMode and borrowed user-home D-Bus, canonical application identity,
App control/SDK contracts, graceful/blocked shutdown and Manager-independent
runtime pins. Observe App exit separately from service liveness. Input failure
must not silently restart an app or weaken adoption identity checks. Introduce
an explicit legacy/Core launch contract and keep old pinned runtime support;
do not change a live service topology through a mutable current helper path.
Separate service health from application state and retain existing host stop
policies. Exact compatibility fields and measured thresholds require review
before lock. See [requirements and design](session-services-release.md).

## 2026-09-13 — Viewer readiness presentation is separate from transport

SDK-005/006 and CON-011 add a default-on, per-Viewer connection curtain. Existing
`connected`/connect promises retain their transport semantics; current-generation
App readiness and an actual noVNC target-canvas paint additionally gate the mask.
Use a reviewed adapter outside upstream source, scoped callbacks, a bounded wait
and no pixel-content heuristics. Opt-out does not reconnect; cancel disconnects
only the Viewer. See [locked design](connection-mask-release.md).

This log records durable architectural choices and their rationale. Append a
dated entry when implementation changes an invariant, trust boundary, data
model, deployment topology, or lifecycle. Do not rewrite an accepted decision;
mark it superseded and link the replacement.

## 2026-08-28 — Canonical document ownership precedes LibreOffice lock cleanup

Status: implemented in driver 2.0.1; sandbox live validation complete.

Treat LibreOffice's `.~lock.<filename>#` as application state, not as the
cross-runtime ownership primitive. Before inspecting or removing that lock, a
session atomically creates a private lease directory keyed by the canonical
document path and records its driver PID. A live owner rejects a second
RemoteXApp launch; a dead owner permits bounded stale-lease recovery. `fuser`
also rejects a document held by an older driver or an external local process.

Cleanup removes a lease only when its recorded PID is the current driver and
removes a document lock only after this session acquired ownership. This avoids
the previous race where two starts could each remove the other's lock and where
a new driver could disturb an already-running pre-lease session. The readiness
loop retains a margin below the manager's deadline so these preflight errors
remain precise API failures. See LBO-009.

## 2026-08-28 — Temporary LibreOffice starts immediately and stops destructively

Status: implemented in driver 2.0.0; sandbox and formal isolated local live
validation complete, with human UAT pending.

Start the LibreOffice session as part of instance creation instead of waiting
for the first RFB attachment. The driver publishes distinct profile, input,
application, and document loading stages; creation completes only after the
exact document owns a visible window and responds through UNO. This keeps the
normal browser connection after the X11/Matchbox/application startup sequence.
It also makes create latency include application readiness (about nine seconds
in the five-run sandbox sample). Dynamic resize remains enabled.

Initialize a new ephemeral profile from a repository-versioned seed, but keep
only portable setup-complete and locale settings. Do not commit the complete
generated sandbox profile because it contains host-specific Java selection,
build markers, and bundled sample data. The measured full seed did not improve
startup time, so the seed is a deterministic first-run configuration rather
than a performance optimization.

Repeat exact-path file validation at session launch to cover changes between
allocation and execution, but never resolve the manager-authorized canonical
path to a new target. Reject final-component symlink replacement and open with
`O_NOFOLLOW`, then remove the exact LibreOffice lock or fail before starting the
application. Normal stop intentionally sends `SIGKILL` to the
pinned readiness PID and verifies lock removal. It never sends Ctrl+S or opens
a save prompt; callers must save through UNO before stop if changes matter.
This LibreOffice-specific decision supersedes only the native Alt+F4 shutdown
sentence in **Authorized file launch and loopback application control** below.
The common host-level blocked-shutdown policy remains unchanged for other
templates. The sandbox candidate used provisional version 1.1.0; the repository
uses 2.0.0 because destructive normal stop is an incompatible lifecycle
contract. Existing runtimes remain pinned until explicit stop/start. See
LBO-001 and LBO-004 through LBO-008.

An immediate driver can reject input before publishing its readiness PID. The
manager therefore treats only a driver `error` carrying the current session
generation as a terminal readiness result, preserves the driver's cause, and
stops the failed runtime without waiting for the outer 20-second deadline.
Readiness PID success takes precedence, and stale-generation status cannot end
a later startup.

## 2026-08-28 — Firefox automation uses native loopback WebDriver BiDi

Status: implemented in rc.20; automated local release validation complete.

Declare `webdriver-bidi` as a distinct application-control protocol rather
than disguising browser automation as generic TCP. The manager allocates one
collision-checked port, fixes its address to `127.0.0.1` and its path to
`/session`, persists the resolved endpoint with the runtime, and returns the
address, port, and complete WebSocket URL in both the instance and validated
driver status. Session and shutdown drivers receive the same control
environment as the rest of the locked launch contract.

Firefox starts with only `--remote-debugging-port`; do not add host, origin, or
system-access relaxation flags. Ready requires a visible PID-owned browser
window plus an actual WebSocket handshake and successful BiDi
`session.status` response. WebDriver BiDi has browser-level authority and no
independent authentication, so it remains a same-host interface and is never a
manager route or reverse-proxy target. See FFX-005 and FFX-006.

## 2026-08-28 — Long-vacant persistent Firefox uses an unmanaged singleton

Status: isolated local E2E passed in rc.18; pending human Firefox UAT.

Do not weaken the managed-instance invariant that a durable registration owns
a restartable server and therefore cannot select `stop-instance` as its idle
action. The shared Firefox requirement needs the opposite outcome: after six
detached hours, both server and application must end, while browser state must
survive. Model it as an anonymous singleton `firefox-esr` runtime with
`runMode: shared` and default profile `default`. The manager's existing durable
runtime manifest preserves restart adoption while active; vacancy removes the
manifest and complete runtime, and the next create receives a new runtime ID
that resolves to the same profile directory.

Singleton prevents two Firefox processes in this manager from concurrently
opening the profile. It does not create a tenant boundary: attached clients
share cookies and browser state and must trust one another. The template uses a
dynamic display, on-attach session, Matchbox, private session D-Bus/IBus, a
visible-window readiness gate, and the common bounded graceful-close protocol.
It sets Firefox's supported `MOZ_APP_REMOTINGNAME` runtime override so Ubuntu
packages cannot make the input allow-list depend on an ESR train suffix.
Complete instance stop always removes its runtime directory, regardless of
workspace mode, but removes HOME only for an ephemeral workspace. See FFX-001
through FFX-004.

## 2026-08-28 — Stable LibreOffice template identity

Status: implemented and deployed to the sandbox real-user service in rc.17;
pending human LibreOffice UAT.

Expose both the template ID and public template name as exactly `libreoffice`.
Downstream launch requests continue to use the ID, while catalogs and operator
interfaces may display `name`; keeping both stable prevents an integration from
depending on the former descriptive label. This refines LBO-001 without changing
the template's driver, display, lifecycle, file authorization, or UNO contract.

## 2026-08-28 — Authorized file launch and loopback application control

Status: implemented and deployed locally in rc.16; pending human LibreOffice
UAT.

Add a first-class `file` template parameter rather than treating a host path as
an unrestricted string. The manager resolves symlinks before allocating any
runtime resource, accepts only readable regular files below an
administrator-owned document-root allow-list, and persists the canonical path
with the launch snapshot. The default allow-list contains only
`STATE_DIR/documents`; `REMOTEXAPP_DOCUMENT_ROOTS` can select existing absolute
roots for an intentional deployment.

For templates declaring generic `control.protocol: loopback-tcp`, allocate and
persist one port per active runtime. Return the number in the instance and
validated application-status response so trusted same-host control code can
connect, but do not reverse-proxy or authenticate the application protocol.
The LibreOffice driver uses that generic resource for UNO. UNO permits powerful
application operations, so loopback and the manager's Unix-identity boundary
remain mandatory. Readiness proves both a visible window and that the exact
requested document is the active UNO component. A graceful Alt+F4 may preserve
an unsaved document indefinitely under host policy; after an explicit force,
the driver bounds TERM and kills only its own residual LibreOffice processes.
See LBO-001 through LBO-004.

## 2026-08-28 — Health-checked adoption from locked runtime manifests

Status: accepted; supersedes the cold-restart portion of the unified-manifest
decision immediately below.

Treat a runtime manifest as durable ownership of both the process identity and
its immutable launch snapshot. On manager restart, validate the exact recorded
units, X display, gateway health, readiness PIDs, Unicode socket, dependencies,
session state, and blocked-shutdown metadata. Adopt a complete healthy managed
or anonymous runtime without replacing its units or application session, reset
only transient client count, and reinstall lifecycle observers and timers.

If validation fails and no recorded application is alive, stop the exact units
and recreate the same runtime ID from the manifest's locked template and
components. Preserve a still-live session for graceful host policy. Do not use
the new manager catalog for recovery: a driver update still requires an
explicit stop/start transition. This preserves live applications across routine manager
and binary upgrades without adding a separate takeover database or weakening
the immutable driver boundary. Browser sockets still disconnect with the HTTP
manager and recover through the SDK reconnect policy. See RTM-007 through
RTM-009 and [`runtime-manifest-design.md`](runtime-manifest-design.md).

## 2026-08-28 — Unified active-runtime manifests and cold restart

Status: superseded by the health-checked adoption decision above. The unified
manifest, first-migration, durability, and cleanup decisions remain active;
only unconditional cold recreation is superseded.

Store every active managed and anonymous runtime in one schema-versioned,
mode-0600 JSON manifest directory. Keep managed registrations as desired state
and link them to the runtime by ID. Keep the former embedded managed snapshot
as a non-authoritative, one-release rollback projection for rc.15; new code
uses the manifest. Write the manifest durably before starting the first unit
and remove it only after successful explicit teardown.

Treat manager restart as the driver upgrade boundary. Stop the exact units from
each manifest and recreate the runtime with the same ID from the current
catalog; do not implement live process, session, or WebSocket adoption. On the
first restart, convert trustworthy embedded managed snapshots, stop and clear
pre-manifest anonymous runtime directories, preserve profiles, and let normal
autostart recreate configured services. This is the smallest deterministic fix
for issue #4 and avoids maintaining two persistence and recovery models. See
[`runtime-manifest-design.md`](runtime-manifest-design.md).

## 2026-08-27 — Keep obsolete PoCs in Git history only

Status: implemented.

Remove the frozen WebRTC, FFmpeg, go2rtc, raw WebSocket, browser input A/B, and
legacy deployment prototypes from the release branch once the noVNC product
path and regressions are accepted. Preserve measured tests and production
evidence under `tests/` and `docs/`; Git history remains sufficient for future
transport research without presenting obsolete code as a supported component.

## 2026-08-27 — Release as a self-contained Apache-2.0 artifact

Status: implemented; publication pending.

License the project under Apache-2.0 and retain complete notices and license
texts for code copied into the release. Both the archive and installed
immutable share release retain complete corresponding noVNC source. Publish a deterministic Linux archive
and checksum only from an exact `v<VERSION>` tag after metadata, build, test,
race, provenance, E2E, and human-UAT gates. Merging `main` does not publish.

The public browser dependency is the manager-served, same-origin
`/sdk/index.js`, not an npm package, copied SDK source, or generated hashed
asset. This keeps the SDK and its privately adapted noVNC graph matched to the
manager version. A reusable Go library is not part of the 0.1 contract; the Go
module path is canonical so source and future tooling identify the repository
unambiguously.

## 2026-08-27 — Split physical ASCII from committed Unicode in the browser

Status: accepted.

Route a reliably identified physical printable ASCII key through RFB and
prevent its browser default so the hidden IME textarea cannot submit a
duplicate. Keep native controls and shortcuts on RFB. Keep composition commits,
direct non-ASCII text, dead or unidentified key fallback, soft-keyboard input,
and paste on the existing Unicode/IBus channel. The browser owns this decision
because only it can distinguish physical keyboard events from committed text.
This restores input in secure widgets such as Polkit without asking the server
to infer event origin from characters. ASCII paste remains an explicit IBus
fallback because clipboard text has no reliable physical keycode or layout.

## 2026-08-27 — Non-root, single-identity managers

Status: accepted.

Root may install shared immutable files, but the manager and every application
run as one fixed non-root UID. Support either a locked `remotexapp` account or
an independent manager in an approved real user's systemd service manager.
Reject a privileged orchestrator that accepts a target user and calls `sudo` or
`su`: it would enlarge the trust boundary and complicate state, socket, and
process ownership. Separate mutually untrusted tenants by UID or container.

## 2026-08-27 — Reviewed noVNC vendoring with update PRs

Status: accepted.

Vendor the complete required source graph and provenance for a stable upstream
release instead of using a submodule, moving branch, or runtime download. One
RemoteXApp commit therefore determines the browser code exactly. A scheduled
workflow may open a draft update PR, but maintainers retain the compatibility,
license, regression, and UAT gate; updates never auto-merge. The detailed
boundary is in [`novnc-upstream.md`](novnc-upstream.md).

## 2026-08-27 — Defer the Go IBus rewrite

Status: accepted deferral.

Keep the current Python private IBus engine behind its narrow owner-only Unix
socket. A Go implementation appears feasible, but duplicating the IBus engine
integration would add substantial code, native binding, packaging, and
long-term regression burden without changing the external contract. Revisit
only with measured reliability, deployment, or resource evidence that exceeds
that cost.

## 2026-08-27 — One semantic version per driver bundle

Status: accepted.

Version the server driver, session driver, and shared helpers as one unit. This
keeps compatibility understandable and avoids a dependency solver for a small
driver surface. Driver version and RemoteXApp release version remain separate
because a release can change the manager without changing driver behavior.

## 2026-08-27 — Immutable side-by-side releases

Status: accepted.

Publish exact artifacts under `releases/<VERSION>` and activate them through
paired `current` symlinks. Reject changed content under an existing release
name. This gives operators deterministic staging and rollback without copying
over live files. The installer activates selectors but does not implicitly
restart the manager.

## 2026-08-27 — Snapshot at the runtime boundary

Status: accepted.

Resolve symlinks when the manager loads its catalog and components, then store
the full resolved template and component paths on each runtime. Merely storing
`driverVersion` would identify intent but could not reproduce exact behavior
after catalog changes. A digest was deferred because immutable release paths
already solve the immediate consistency problem with less machinery.

## 2026-08-27 — Explicit update, pinned recovery

Status: accepted; extended on 2026-08-28 to both managed and anonymous unified
runtime manifests by the health-checked adoption decision above.

A healthy runtime is adopted using its saved snapshot, and a failed runtime is
recreated using that same snapshot. Neither path upgrades automatically. A
managed stop/start is the update boundary and uses the current manager's
catalog. This prioritizes user-session continuity and makes rollout drainable,
observable, and reversible.

## 2026-08-27 — Persist private snapshots, expose version state

Status: superseded on 2026-08-28 by unified runtime manifests.

This decision originally made the managed registry authoritative for
`appliedSpec` and `appliedComponents`. The unified design moves authority to the
common active-runtime manifest. A non-authoritative copy remains for one
release so rc.15 rollback can read its former schema. Semantic
applied/available reporting and private host paths remain unchanged.

## 2026-08-27 — Fail closed for running legacy records

Status: superseded on 2026-08-28 by restart migration.

Do not guess missing anonymous launch data. The unified migrator converts
complete embedded managed snapshots, stops pre-manifest anonymous units, and
preserves profiles; a manager restart is sufficient.

## 2026-08-27 — Managed registration reserves autostart

Status: accepted.

Any managed registration, not only one with desired state `running`, suppresses
anonymous `server.activation=auto` for its template. The registration owns the
stable identity and display allocation; starting an anonymous runtime while it
is stopped would violate operator intent and can collide with fixed resources.

## 2026-08-27 — Manual retention before automated garbage collection

Status: accepted interim decision.

Keep the active release, previous release, and all runtime-referenced releases.
Deletion remains an audited operator task until the system can enumerate and
validate every reference. Automatic garbage collection without that proof
would risk breaking failure recovery.

## 2026-08-27 — Clean exit is an early idle transition

Status: accepted.

Do not add a second template action for user close/logout. A driver-confirmed
clean exit immediately reuses `idleAction`: `stop-instance` removes the runtime,
while `stop-session` and `keep` retain its server layer. This avoids conflicting
policy combinations and preserves the existing meaning of runtime retention.

## 2026-08-27 — Driver mechanism, host-owned shutdown policy

Status: accepted.

The versioned driver owns the application-native close mechanism because only
it understands save prompts and application APIs. The administrator owns grace,
warning, and optional force deadlines because these are resource-retention and
data-loss decisions. Templates and instance overrides cannot weaken them.
Blocked shutdown preserves the session and permits reconnection; force remains
explicit and observable. See
[`graceful-shutdown.md`](graceful-shutdown.md).

## 2026-08-27 — Native X11 close and deterministic managed force convergence

Status: accepted.

Application shutdown targets only visible windows and sends Alt+F4. Sending
`_NET_CLOSE_WINDOW` through `xdotool windowclose` destroyed Mousepad's hidden
GTK window under Matchbox and converted a normal exit into an X11 error.
Host-deadline force also completes managed desired-state reconciliation in the
same lifecycle critical section; cgroup events remain wakeups and are not the
sole correctness mechanism for durable convergence.

## 2026-08-27 — Session IPC belongs in the per-runtime user directory

Status: accepted.

Private D-Bus, IBus, and Unicode sockets use
`/run/user/<uid>/remotexappd/<runtime>/`. A session bus in `/tmp` is invisible
to a production manager with `PrivateTmp=yes`, even though its address can be
persisted. Keeping all session IPC in the existing runtime socket directory
preserves systemd hardening and makes version-pinned shutdown hooks reliable.

## 2026-08-27 — Readiness and hook deadlines include observable margins

Status: accepted.

Single-application drivers do not publish `ready` until `xdotool` observes a
visible PID-owned window. Shutdown hooks reserve one second inside the
manager-owned deadline so they can publish a precise blocked result instead of
racing the outer context timer. These margins are part of driver behavior and
therefore require a driver-version bump.

## 2026-08-27 — Terminal SDK state wins over reconnect

Status: accepted.

When a channel closes, the SDK checks the manager's instance state before
attempting another transport connection. A driver-confirmed terminal exit
emits one `sessionended` event and disconnects intentionally. The terminal
condition is keyed by instance and session generation so a normal exit cannot
be misreported as repeated reconnect errors, while a later generation remains
eligible for its own terminal event.

## 2026-08-27 — Trusted real-user environment is a template mode

Status: implemented; live UAT pending.

Use one `runMode` rather than independently configurable profile, D-Bus, and
Xauthority modes. `shared` and `isolated` preserve the profile-backed HOME,
private session bus, and profile Xauthority behavior. `user-home` atomically
selects the manager account's passwd HOME, `/run/user/<uid>/bus`, and
`~/.Xauthority`; the API cannot supply paths or select another identity. It
requires a fixed-display, persistent singleton managed instance, and active
ownership is unique within the manager.

The session reuses but never owns the user D-Bus. It still owns its IBus daemon
and Unicode engine, so generation cleanup cannot terminate unrelated user
services. `xauth add` updates only the fixed display record and preserves SSH
forwarding and other display cookies, allowing `DISPLAY=:1 app` from an SSH
login. Deleting the registration preserves both the Unix HOME and Xauthority;
`purge=true` is rejected before state changes. This provides a dedicated
real-account desktop without root orchestration or cross-user switching.

## 2026-08-27 — Trusted real-user environment accepted after UAT

Status: accepted.

Automated dedicated-account deployment, SDK/RFB/input reconnect, default user
D-Bus, and `~/.Xauthority` behavior passed, followed by human UAT acceptance.
The `user-home` mode and `xfce-user-desktop` template therefore satisfy the
release gate without changing their single-identity trust boundary.

## 2026-08-27 — Release confidentiality is a publication invariant

Status: accepted.

Release source and archives must contain neither credentials nor private
deployment identifiers, document names, or user content. Fast repository-
specific checks run locally and against the packaged archive; GitHub CI also
uses a dedicated scanner over full history. Recorded performance values remain
tracked, but hostnames and HOME paths are anonymized. A detected private value
blocks tagging, and an already-committed value must be removed from reachable
history before publication.

## 2026-08-27 — User-home desktop display policy is template-owned

Status: accepted after isolated browser validation and human UAT.

Only the default `xfce-user-desktop` template fixes its framebuffer at
1280×720 and disables TigerVNC desktop-size requests. The manager rejects
`geometry` and `allowClientResize` overrides for that template, while other
templates retain their existing override behavior. The SDK treats a resolved
server policy that disables resizing as authoritative even when a caller asks
for `resize: 'remote'`, so viewport changes scale rather than resize the fixed
framebuffer.

## 2026-08-27 — Automatic reconnect has an explicit per-cycle budget

Status: accepted after isolated browser E2E and human UAT.

SDK 0.12 adds `maxReconnectAttempts`, which is `Infinity` by default and
otherwise accepts a non-negative integer. Only scheduled automatic attempts
consume the budget; the initial connection does not. Success and explicit `connect()` or
`reconnect()` calls reset the cycle. Exhaustion is terminal for that cycle: the
SDK closes residual channels, stops timers, remains disconnected, and emits
one `reconnectexhausted` event. Intentional disconnect, destruction, and a
driver-confirmed clean session exit continue to bypass automatic retry.

## 2026-08-27 — Browser deployment prefix is inferred, not server-owned

Status: accepted after isolated nginx/browser E2E and human UAT.

The external reverse proxy may mount RemoteXApp below any same-origin path and
strips that prefix before forwarding to the manager's unchanged root routes.
SDK 0.12 infers the prefix from `import.meta.url`; the stable loader imports its
hashed bundle relatively, and API, assets, viewer, health, RFB, and input URLs
all use the inferred manager base. Built-in pages derive or preserve the same
browser-visible prefix. Explicit `baseURL` remains an override, and root
deployment remains the empty-prefix case. No forwarded-prefix header or CORS
policy is introduced.

## 2026-08-27 — Built-in web pages are optional exposure surfaces

Status: accepted after isolated deployment validation and human UAT.

Global administrator environment policy independently disables the built-in
console surface (`/`, console, and minimal example) and instance kiosk. Disabled
pages return 404, attach does not advertise a dead kiosk, and public instance
records omit `viewerUrl`. Stable SDK/type assets, control APIs, instance health,
and RFB/input/cursor channels remain available for downstream-owned viewers.
Both controls default to enabled behavior for upgrade compatibility.

## 2026-08-28 — rc.15 requirement-bundle automated gate passed

Status: accepted.

The full release and race gates passed, and the Linux artifact was packaged.
An isolated real XFCE/TigerVNC/noVNC browser held its framebuffer at 1280×720
while the viewport changed. Finite reconnect exhausted exactly once at its
configured limit and recovered after an explicit reconnect; unlimited retry
continued until intentional disconnect. A real nginx prefix mount carried the
SDK, assets, API, health, RFB, and input channels without an explicit base URL.
Separate live manager processes verified both web-surface switches together
and independently, including kiosk URL redaction while SDK/API/health remained
available. Machine-readable evidence is
`tests/go-live-validation/results/requirement-bundle-rc15-local.json`.

Human visual and interactive UAT was accepted by user confirmation on
2026-08-28. DEP-010 through DEP-012 and SDK-001 through SDK-003 therefore meet
the rc.15 publication gate.

## 2026-08-28 — Shipped driver executables are deployment prerequisites

Status: implemented; deployment verification passed.

The Mousepad and Edge session drivers execute `matchbox-window-manager`, so a
host without that binary cannot run every shipped template even when the
manager itself starts successfully. Deployment preflight now requires the
binary and names the Ubuntu `matchbox-window-manager` package as remediation.
The test-host-a user deployment installed and verified version
`1.2.2+git20200512-1build1` without changing its default XFCE window manager.

## 2026-08-28 — Primary-pointer position is the pre-caret IME fallback

Status: accepted in SDK 0.15; deterministic, isolated-stack, and port-1991
automated validation passed, with native candidate-window UAT accepted on
2026-08-29.

The hidden textarea starts and first receives focus at the browser's upper-left
corner. Although the current pointer path moves its DOM rectangle to every
click, focusing an already-focused element does not reliably refresh the native
IME candidate anchor. The guarded remote-caret path forces layout and renews
focus, which explains why the candidate UI can remain in the corner until that
caret arrives.

Before a fresh valid remote caret is available, use the most recent primary
mouse or equivalent touch/pen activation over the remote canvas as the native
IME anchor. Right and middle buttons do not imply a new insertion caret and
must not replace it. A fresh remote caret remains authoritative. Geometry is
renewed only when composition and queued/in-flight text permit a safe focus
transition; active composition must never be blurred or refocused merely to
improve popup placement.

The implementation forces layout and renews hidden-textarea focus immediately
for a safe primary pointer. Its fallback remains correlated beyond the 750 ms
recovery window, so a later fresh caret can still supersede it. SDK tests cover
mouse, touch, pen, excluded buttons, late caret, and unsafe text states. P15's
real Chrome/Mousepad/IBus path made the click anchor effective immediately and
replaced it with a fresh caret in 33.8 ms without changing focus during a
synthetic composition. Native candidate-window placement remains a human gate.

## 2026-08-28 — Remote resize is caller-scheduled and locally scaled

Status: accepted in SDK 0.15; P15 and port-1991 automated E2E passed, with
interactive resize-appearance UAT accepted on 2026-08-29.

noVNC 1.7 currently limits remote resize requests to one in flight and no more
than one every 100 ms. That is a fixed throttle, not a trailing debounce, so a
long window-resize gesture can repeatedly resize the remote X desktop and make
applications reflow, flash, or render transiently corrupted frames.

The stable SDK should add millisecond `resizeDebounce` and `resizeMaxWait`
options plus `flushResize()`. Zero debounce preserves compatibility. A positive
debounce submits after a quiet period; finite maximum wait permits periodic
progress during a long gesture, while `Infinity` sends only the trailing final
size. An embedding UI that observes gesture completion can flush immediately.
Initial connection and reconnection still negotiate the current size without a
delay.

The old framebuffer is locally scaled while a remote request is pending. The
scheduler must coalesce equal sizes, retain the newest size across an in-flight
request, and cancel stale timers at a connection-generation boundary. Fixed or
scale-only policy remains authoritative. Keep this integration outside the
vendored noVNC tree: the public contract belongs to `RemoteXAppClient` and the
declarative element, while any required private noVNC adaptation remains in the
guarded `assets-src/novnc-entry.js` boundary.

The implementation uses `assets-src/novnc-resize-bridge.mjs` as that guarded
boundary. `make novnc-check` validates every private field/method it consumes
against the pinned noVNC release, and application SDK code does not access
those fields directly. P15 proved default compatibility in 63.54 ms, held the
remote framebuffer unchanged through a four-step burst while scaling it
locally, made finite 400 ms maximum-wait progress at 440.20 ms, flushed before
the configured debounce, and performed immediate reconnect negotiation. Timer
ownership, in-flight convergence, fixed policy, and duplicate suppression are
covered deterministically.

## 2026-08-29 — Explicit managed force overrides a blocked shutdown

Status: implemented; automated regression and isolated live E2E passed.

A normal managed desired-stop preserves a `shutdown-blocked` session so the
user can reconnect and resolve unsaved work. Repeating that desired state with
`force: true` is an operator override, not a no-op merely because the durable
desired state is already `stopped`. The reconciler therefore preserves a
blocked runtime only for non-forced requests. A forced request follows the
existing durable stop-intent path, bypasses the application hook, tears down
the complete runtime, removes its manifest, and converges the managed record to
`observedState: stopped`.

On manager restart, a managed desired-stop with a blocked session remains
adoptable while its runtime manifest still says `desiredState: running`; that
combination means graceful shutdown blocked before destructive intent was
authorized. If the runtime manifest already says `desiredState: stopped`, a
force was durably committed and restart must finish cleanup instead.

## 2026-08-29 — Proposed test-host-a-only experimental status commands

Status GET remains a durable, side-effect-free snapshot. A proposed, separately
flagged POST under the status namespace would accept structured argv and execute
it with the exact active application session environment, returning one bounded
transient result without changing the durable status revision. The initial host application
consumer would run only `/usr/bin/env -0` to discover graphical environment
values before composing an Agent task.

This is intentionally characterized as same-UID remote execution. Direct argv
avoids implicit shell parsing but does not prevent a caller from choosing a
mutating executable. The experiment therefore defaults off, is limited to
test-host-a, binds every execution to a live session generation, caps time and
output, kills the complete transient scope, and forbids command/output logging
or persistence. Broader deployment requires a new security checkpoint and a
decision to remove it, isolate it as operator tooling, or replace it with named
schema-validated probes. See EXP-001 through EXP-006 and
[`experimental-status-command-requirement.md`](experimental-status-command-requirement.md).

## 2026-08-29 — Accepted generic canonical environment process

Environment lookup must not reconstruct a session from manager fields or add
template-specific Go branches. Every template's existing
`session.readinessPid` now also identifies its canonical application or
session-owner process. The manager resolves that runtime-local file uniformly,
validates its live PID against the current generation, exact session cgroup and
non-root runtime UID, then treats `/proc/<pid>/environ` and `/proc/<pid>/cwd` as
the process's initial exec environment and working directory.

This keeps the template responsibility small: a driver publishes the stable
real application or session-owner PID, not an expendable launcher. It also
avoids persisting a secret-bearing environment snapshot. The contract does not
claim that Linux exposes environment mutations made inside a process after
exec. EXP-007 is required in the 0.1.0-rc.23 release train; the broader
free-form execution proposal in EXP-001 through EXP-006 is not included by
that scope decision. See EXP-007.

## 2026-08-29 — Accepted EXP-007 response contract

The rc.23 public surface for EXP-007 is the named read-only
`POST /api/instances/{id}/status/environment` operation and the SDK's
`getApplicationEnvironment()` method. A successful result contains the exact
instance ID, session generation, application state, complete environment map
and canonical process working directory. It contains no process ID, stdout,
stderr or exit code and does not execute `/usr/bin/env` or another program.

The environment is sensitive and atomic: success returns every initial exec
variable without filtering or truncation; an unreadable, unrepresentable or
oversized environment fails as a whole. Neither the manager nor SDK may log,
cache, diagnose or persist it. It is available only through authenticated
`trusted-header` mode or a loopback manager listener; unauthenticated public
development listeners reject it even when explicitly enabled. This named
response completes EXP-007 without
bringing the free-form execution proposed by EXP-001 through EXP-006 into the
rc.23 release train.

## 2026-08-29 — Manager shares the host mount namespace for EXP-007

Local rc.23 deployment showed that systemd filesystem isolation such as
`PrivateTmp`, `ProtectKernel*`, `ProtectHome` and `ProtectSystem` creates a
mount namespace from which Linux denies reads of a same-UID sibling session's
`/proc/<pid>/environ`. The shell could read the same process, while the hardened
manager reproducibly received `EACCES`.

The shipped manager units therefore no longer use mount-namespace hardening.
They remain non-root and retain `NoNewPrivileges=yes`, restricted address
families, `RestrictSUIDSGID`, `RestrictRealtime` and `LockPersonality`; the
system service also retains an empty capability set. This narrowly supersedes the
2026-08-27 assumption that manager `PrivateTmp` remains enabled; the earlier
decision to keep session IPC under `/run/user/<uid>/remotexappd` remains valid.
Deployment checks reject reintroducing a manager filesystem namespace because
it would silently break EXP-007.

## 2026-08-29 — Shipped templates use the stable session owner for EXP-007

Six-template live validation found that Microsoft Edge overwrites its initial
environment memory with a process title. Its browser PID consequently exposed
one non-environment procfs entry and correctly caused the atomic EXP-007 lookup
to return `422`.

All shipped session drivers now publish their own stable shell PID through the
existing configured `session.readinessPid`; this process receives the exact
manager-provided template environment and remains alive while supervising the
application. Application PIDs move to private `*-process.pid` files used only
by readiness and application-specific shutdown drivers. The manager remains
fully generic and never knows these private filenames. Driver versions are
bumped because the readiness/shutdown bundle contract changed.

## 2026-08-29 — Explicit insecure-public opt-in applies to EXP-007

The rc.23 test-host-a deployment exposed a configuration contradiction:
`auth-mode=none` on `0.0.0.0:1991` already required the administrator to set
`allow-insecure-public`, but EXP-007 ignored that explicit opt-in and always
returned `403`. The manager and SDK versions were correct and the route was
present, so the sandbox's real gateway path could not use the release's named
environment operation.

Rc.24 makes the existing opt-in authoritative for EXP-007. The default remains
closed: a non-loopback unauthenticated configuration without the flag is
rejected at startup and the environment operation also rejects such a manager
in direct tests. With the flag enabled, the operation is available like the
rest of the unauthenticated API. This does not authenticate a caller or make
the topology production-secure; the surrounding sandbox firewall and gateway
become the access boundary for the complete secret-bearing response. This
narrowly supersedes the rc.23 decision that EXP-007 ignores
`allow-insecure-public`; all PID, UID, cgroup, generation, atomic-response and
no-persistence checks remain unchanged.

## 2026-08-29 — Lock the narrowed independent App Package major train

Status: accepted and scope-locked; version not assigned. This
decision refines the initial proposal after primary-source extension-system
research and a direct review of host application Browser, File Editor, Desktop, and its
RemoteXApp release lock.

The original template/driver goal is stronger than keeping application names
out of one Go switch: an ordinary App must be installable after the core is
built, without recompiling or editing the manager, gateway, status helper,
browser SDK, global preflight, or unrelated templates. Current protocol-
specific control handling, scalar-only status, the `xfce-user-desktop` policy
branch, fixed readiness deadline, global dependency list, and application-aware
manager tests violate that boundary. Current managed lifecycle restrictions
make the locked Edge policy awkward, but do not prevent independent package
installation and therefore do not belong in this train.

The next major train therefore introduces a trusted immutable App Package with
one `apiVersion: remotexapp/v1` boundary. Packages are deterministic `.tar.gz`
artifacts verified by SHA-256; runtime manifests pin their ID, version, digest,
and canonical installed path. The manager validates a small strict core schema
but passes optional `driver.config` JSON without interpreting it. This follows
the useful parts of CNI-style versioned JSON/executable contracts and OCI-style
content identity without adopting a new plugin process or registry.

V1 allocates only named loopback TCP ports, not arbitrary generic resources.
Drivers own application launch, window/protocol readiness, control metadata,
exit, and cleanup. Bounded JSON status carries opaque CDP, BiDi, or UNO
information. Override permissions and readiness budgets become declarative;
dependencies are limited to executable and Python-module capability checks.
RemoteXApp never solves or installs operating-system packages.

The original proposal coupled this package boundary to a full managed/
anonymous lifecycle redesign. That work is now deferred as APP-008. V1 retains
the existing lifecycle meanings and coherent `isolated`, `shared`, and
`user-home` environments; Edge may use the existing anonymous singleton-
persistent pattern. RPC/gRPC plugins, OCI registries, mandatory signatures,
arbitrary resource registries, hot reload, and a full JSON Schema engine are
also outside V1.

Manager restart remains the catalog activation boundary. Microsoft Edge is the
reference package and must prove dynamic loopback CDP plus visible-window/
protocol readiness without a core protocol branch. Firefox, LibreOffice,
Mousepad, and both XFCE templates then migrate. The host application receives one coordinated
breaking envelope migration but keeps its application-specific BiDi, CDP, and
UNO adapters; Desktop remains generic. Future packages affect host application only when it
intentionally adds application-specific behavior. The build-once synthetic-
package test is the defining release acceptance criterion. See APP-001 through
APP-013 and
[`app-package-major-release.md`](app-package-major-release.md).

The user accepted and locked APP-001 through APP-013 on 2026-08-29. APP-008
remains explicitly deferred. The host application migration guide is a required APP-006 and
APP-013 deliverable, not a new duplicate requirement. Any material scope change
requires explicit unlock approval and a new dated decision.

## 2026-08-29 — Implement App Package ABI v1 as an immutable local extension boundary

Status: implementation candidate for `0.2.0-rc.1`; final local deployment,
coordinated host application acceptance, and human UAT remain pending.

The implementation keeps one in-process catalog but moves all six shipped Apps
under `apps/<id>`. Installation verifies the deterministic archive checksum,
strict `remotexapp/v1` manifest, canonical package-local paths, immutable
version directory, owner/mode boundary, declared dependencies, and a content
seal before atomically changing an enabled selector. Runtime manifests pin the
exact package ID, version, path, archive/content digests, resolved policy,
allocated resources, and immutable core-helper directory. Manager restart may
therefore adopt an old healthy runtime without consulting the new selector.

Only named `loopback-tcp` resources are allocated in V1. Public instances
always expose a generic `resources` object, while driver-owned bounded JSON is
returned through current-generation application status. Protocol-specific
public control fields are removed. The manager neither synthesizes URLs nor
recognizes BiDi, CDP, or UNO. Compatibility code may read the generic shape of
an already persisted rc.24 runtime, but the new public projection never returns
its legacy fields and no new package uses the legacy control schema.

The override validator now reads only each manifest's allowlist. Readiness
budgets and executable/Python-module dependencies are package policy. Shared
input/status/window/server helpers form the immutable core ABI and are passed
through a pinned private path. The user installer now mirrors system releases
with immutable side-by-side core selectors; App selectors remain independent.

Two lifecycle defects surfaced in build-once acceptance and were fixed at the
generic boundary: dynamic port selection uses a real loopback bind so a
`TIME_WAIT` socket is not selected, and a previously blocked shutdown converges
when its application exits before host enforcement. These are core corrections,
not application exceptions. Official V1 tooling deliberately provides no
package-removal operation; disabling a selector affects only new instances,
and every version referenced by a runtime manifest must be retained.

## 2026-08-29 — Preserve core selector rollback across the V1 unit transition

Status: implementation candidate for `0.2.0-rc.1`; exact local rollback
verification is required before UAT.

The V1 catalog root, enabled-selector root, and immutable core-helper path are
systemd environment defaults rather than new `ExecStart` arguments. The V1
manager accepts the same values as explicit flags for development and tooling,
but installed services keep the pre-V1 command-line surface. A retained pre-V1
binary therefore ignores the new environment variables and can start after
both central `current` selectors are repointed. This closes the major-upgrade
rollback gap without a version-aware launcher or mutable release directory.

## 2026-08-29 — Separate gateway liveness from package-port bindability

Status: implemented for `0.2.0-rc.1` after local deployment exposed an
immediate-restart failure.

Core-owned RFB and gateway listeners support immediate rebinding, so their
collision check asks whether a listener is currently reachable. A connection
left in TCP `TIME_WAIT` is not a live listener and cannot block a fixed-display
restart. In contrast, an ordinary App Package resource may use a driver that
does not enable address reuse; named resource allocation therefore retains its
stricter plain-bind test and skips `TIME_WAIT` ports.

## 2026-08-30 — Manage RemoteXApp and host application as a frozen provider/consumer pair

Status: accepted for the App Package ABI V1 release train.

RemoteXApp owns the generic ABI, SDK, immutable provider artifact, fixtures,
and the complete handoff tuple. The host application owns protocol adapters, user-facing
behavior, its integration branch, and the exact consumer lock. Ordinary App
Package changes that preserve V1 and add no host application-specific behavior remain
independently deployable; new specialized protocols require a coordinated
adapter task, while breaking ABI/SDK changes require a paired-major release.

The provider tuple is frozen before downstream evidence begins and includes
all source, artifact, SDK graph, API, template, protocol, and fixture
identities. Any tuple drift invalidates affected host application evidence even if the
version label is unchanged. Floating branches, `latest` artifacts, runtime
downloads, and copied provider source are prohibited dependency mechanisms.

For a breaking pair, both artifacts are installed side by side first. The host application is
stopped or quiesced while RemoteXApp is selected and verified, then host application is
selected and started. Rollback uses the same stopped-consumer boundary,
restores both old selectors, and starts RemoteXApp before host application. Local
acceptance must prove rollback and restoration in both directions before any
explicitly approved test-host-a action. This prevents a public mixed-ABI window
without adding a permanent compatibility layer or a third coordination
repository. The host application classifies this breaking dependency transition as
`staging-required`, allocates its immutable managed tag before the first live
activation, and treats test-host-a staging and production as separately approved
checkpoints.

## 2026-08-30 — Separate system release staging from paired activation

Status: accepted for `0.2.0-rc.4`; supersedes only the activation behavior in
the 2026-08-27 immutable-release decision.

Publishing candidate bytes must not move `current` while an old manager is
running: later session creation could otherwise load new shared files before
the paired consumer is stopped. A dedicated system stager now publishes and
validates immutable core trees and shipped App Packages without changing core
or App selectors, administrator configuration, units, or service state.
Existing package versions must match their recorded archive digest and pass a
content/dependency validation through a disposable selector directory.

The first-install workflow may still activate a reviewed release because no
old pair exists. Every upgrade of a paired deployment instead stages both
candidates first, stops the consumer, and uses the fail-closed core selector
inside the cross-repository transition. Rollback uses the same boundary. This
keeps normal installation simple while preventing a mixed-ABI window.

## 2026-08-30 — Use sealed content as the idempotent App Package identity

Status: accepted for `0.2.0-rc.4`; supersedes the archive-digest equality
detail in the system-staging decision above.

An App Package archive previously inherited the latest repository commit time,
so an unrelated core-only commit changed its transport digest despite identical
App content. Packages now use a canonical zero timestamp unless a reproducible
build supplies `SOURCE_DATE_EPOCH`. The sealed content digest—not tar metadata—
decides whether an existing `id@driverVersion` is the same immutable package.

Restaging identical sealed content is idempotent and retains the originally
installed archive digest for runtime provenance. Reusing a driver version with
different content remains forbidden. This supports one-time adoption from
pre-canonical archives while making future unchanged package artifacts stable
across unrelated core releases.

## 2026-08-30 — Make the pre-upgrade state snapshot the major downgrade boundary

Status: accepted for the App Package ABI V1 paired release.

A real rc.24 rollback rehearsal showed that its strict decoders correctly
reject V1 runtime fields. Immutable selectors can restore code, but cannot make
an older manager interpret state written by an incompatible newer schema. A
breaking paired downgrade therefore stops the consumer and manager, restores
the exact pre-upgrade root/Home state snapshot, and only then selects and
verifies the old provider before starting the old consumer. State accepted
after the snapshot is explicitly outside the downgrade guarantee.

The core selector now requires a health URL whenever selection starts the
manager. It verifies the exact target and verifies the previous version after
automatic restoration, preventing systemd's asynchronous restart behavior from
being reported as a successful activation. This decision does not change
same-version runtime adoption or compatible driver rollback semantics.

The first paired local transition then showed that recovery of stopped locked
Firefox and XFCE runtimes can legitimately exceed the former fixed ten-second
health loop. Selection now defaults to a bounded 120-second health budget and
accepts an explicit 1–600 second operator value. Timeout still fails closed and
uses the same budget to verify restoration.

## 2026-08-30 — Supersede the Edge template identity without changing core

Status: EDGE-001 through EDGE-004 scope-locked as `edge@1.0.0` on 2026-08-30;
implementation, local verification, and test-host-a production are authorized,
while every other sandbox remains excluded.

The public Microsoft Edge App Package and template identity will be exactly
`edge`. The existing `edge-browser` package already proves the required shared
singleton, persistent `default` profile, six-hour detached stop, dynamic
loopback CDP allocation, visible-window readiness, and bounded control status.
The next train therefore migrates that proven behavior into the new package ID
instead of adding Edge branches to the manager or SDK.

The old and new IDs must never be enabled concurrently because their drivers
use the same persistent Edge profile. Migration stops and disables the old
runtime before activating `edge`, preserves the profile, restarts only the
manager, and proves old runtime/port cleanup. Since the core derives the
profile root from the template ID, the stopped profile directory is atomically
renamed from `edge-browser/default` to `edge/default`; the migration fails
closed when both exist instead of merging mutable browser state. The host application owns the
small consumer-side adapter-key migration if it adopts the new ID. This is
coordinated application delivery, not a breaking RemoteXApp ABI pair.

## 2026-08-30 — Deploy Edge identity independently on test-host-a

Status: EDGE-001 through EDGE-004 implemented; test-host-a production automated
acceptance passed. No other sandbox was changed.

The deployment installed the checksummed package without activating it, proved
zero Edge runtimes and clients, stopped only the production manager, replaced
the single selector, and restarted the manager. The old and new persistent
profile paths were both absent, so the fail-closed migration performed no move
and deliberately retained the unrelated historical `temporary` profile. Both
pre-existing runtimes were adopted with unchanged unit PIDs. Real viewer/CDP
acceptance and a second manager restart left no active or durable Edge test
runtime. This validates independent App delivery: the core remained rc.4 and
no core, gateway, status-helper, SDK, host application, staging, or other sandbox artifact
was replaced.

## 2026-08-30 — Separate release-runner inventory from dependency contracts

Status: implemented after the first unpublished rc.4 tag workflow failed before
artifact publication.

Repository source-package tests and offline immutable-staging tests validate
manifest contracts and package mechanics, so they now provide hermetic
fixtures only for executable and Python dependencies explicitly declared by
the tested manifests. The Python fixture recognizes only the manager's exact
isolated-module probe and delegates every other interpreter invocation. This
does not weaken runtime enforcement: installed catalog loading and live
preflight still resolve every executable and Python module on the real host.
The GitHub workflow installs `ripgrep`, and the sensitive-data script now fails
closed if `rg` is unavailable instead of allowing shell fallback behavior to
mask an incomplete scan.

## 2026-08-30 — Publish core and independently versioned Edge from one commit

Status: released as `v0.2.0-rc.4` and `edge-v1.0.0`.

The core release and independent Edge App Package tag resolve to the same
accepted source commit, but retain distinct artifacts and version namespaces.
The core prerelease publishes the complete Linux distribution and checksum;
the stable Edge release publishes only its deterministic App archive and
checksum. The full distribution embeds the exact Edge archive rather than
repackaging different bytes. Future independent App releases use annotated
`<app-id>-v<driverVersion>` tags and declare their compatible App Package ABI
and core version; they do not require a core rebuild when that ABI remains
compatible.

The final GitHub workflow passed only after repository and offline-staging
tests stopped treating a generic release runner as a desktop application host.
Hermetic fixtures remain confined to tests, while live catalog loading and
preflight keep strict dependency enforcement. The failed rc.4 tag attempts
never published a Release or assets; only the final tag is immutable.

## 2026-08-30 — Promote the formal core and Edge release to follower sandboxes

Status: accepted on test-host-c, test-host-d, test-host-h, and test-host-k after
explicit operator authorization; test-host-a was not changed.

Each follower had the same `0.2.0-rc.4` version directory from the earlier
unpublished candidate, so immutable publication could not overwrite it. With
zero clients, deployment stopped every active runtime, retained both candidate
core trees under a commit-qualified name, installed the published core
artifact, replaced `edge-browser` with the byte-identical `edge@1.0.0` release,
and recreated the managed Desktop. Existing host application deployments, user files, and
persistent profiles were not replaced. test-host-k's detached Firefox runtime
was stopped through the API and its persistent profile retained for later
on-demand creation.

Every host then passed a real Edge viewer/noVNC/RFB run, dynamic resize,
reconnect, visible/CDP readiness, cleanup, closed-port verification, and final
manager-restart adoption. Fleet audit found the exact formal commit and App
seals, six expected templates, one active Desktop, zero clients, zero active
Edge runtimes/control ports, and zero warning-level manager journal entries.
The build host could not route to these remote LXD private addresses; direct
container loopback was used, without production-gateway or network-policy
changes.

## 2026-08-31 — Keep managed recovery on one durable runtime identity

Status: RTM-010 scope-locked and implemented for `0.2.0-rc.5`; local and
test-host-a automated production acceptance passed. Human UAT and formal GitHub
publication remain pending. Supersedes the runtime-ID-change allowance in the
2026-08-27 driver lifecycle decision without changing explicit stopped-to-
running update behavior.

Issue #5 proved that in-process managed reconciliation stopped an unhealthy
runtime, removed only its in-memory entry, and created a new ID while the old
manifest remained authoritative on disk. The running process used the new
record, but the next startup rejected both manifests before opening its HTTP
listener and systemd retried indefinitely.

Managed recovery now keeps the old runtime ID and locked snapshot across
teardown and recreation. Cleanup errors prevent creation, and creation errors
remain bound to that identity for deterministic retry. This makes every normal
crash window converge through the existing restart-recovery path and avoids a
cross-file replacement transaction.

Startup additionally repairs legacy duplicates deterministically. A unique
live application has priority over all metadata; otherwise the managed foreign
key, unique full-health result, and newest recoverable record are used in that
order. Ambiguous multiple live applications and pointerless multiple healthy
runtimes fail closed. Stale exact-name units and runtime directories must be
cleaned before their manifest is removed, while persistent profiles are
preserved.

## 2026-08-31 — Promote rc.5 to the four authorized follower sandboxes

Status: automated deployment and runtime-restart acceptance passed on
test-host-c, test-host-d, test-host-h, and test-host-k. Human UAT and formal GitHub
publication remain pending.

The operator separately authorized the exact rc.5 artifact and restart of all
RemoteXApp application runtimes on the four followers. test-host-c and test-host-d
were healthy controls. test-host-h and test-host-k were real pre-rc.5 failure
cases: their managers had entered restart loops with three and two Desktop
manifests respectively. Activation was allowed to run RTM-010 repair without
manual manifest deletion; each durable managed pointer won, stale exact state
was retired, and test-host-k's anonymous Firefox and Edge records survived.

Every runtime was then intentionally recreated so its locked core components
use rc.5 while its template, profile, parameters, and overrides remain. A
second manager restart adopted the new records. Acceptance requires one
manifest per API runtime, all runtimes server-ready with stopped sessions and
zero clients, `NRestarts=0`, no warning after the final restart, and unchanged
App selectors and network policy. test-host-h remains always-on and its LXD
container was not restarted. The unavailable build-host private-IP path is an
external network dependency, not a reason to broaden UFW or use the production
gateway for batch validation.

## 2026-08-31 — Publish rc.5 and align the five sandboxes to formal bytes

Status: GitHub prerelease `v0.2.0-rc.5` published and checksum-verified formal
alignment accepted automatically on test-host-a, test-host-c, test-host-d,
test-host-h, and test-host-k. Human UAT remains pending. This supersedes only the
pending-publication status of the two preceding rc.5 entries.

The tag points to accepted source commit `8c03c485adc5`. GitHub's clean
go1.22.12 workflow passed the history secret scan and full portable release
gate, then published archive SHA-256
`f31ef87b9a845c9cc88e1fe86a64f3ab69f959eefc8462fa1d637e0ded622ccb`.
The earlier same-commit candidate used go1.22.2 and also contained untracked
empty driver directories, so immutable same-version replacement was required;
overwriting an existing release remained forbidden.

Each host stopped zero-client runtimes, retained both old core trees as
`0.2.0-rc.5-candidate-8c03c485adc5`, installed the downloaded formal archive,
and recreated launch intent before a final adoption restart. test-host-a's XFCE
session exercised the host policy: graceful logout returned
`shutdown-blocked`, then the explicitly authorized deployment enforced that
Desktop stop; both browser runtimes stopped normally. Fleet acceptance matched
all three formal binary hashes, six App selectors, profiles, parameters,
configuration, and fixed Desktop policy. Every runtime has one manifest, all
sessions are stopped with zero clients, every manager reports `NRestarts=0`,
and no warning followed the final restart. The production gateway was not
used.

## 2026-08-31 — Align local port 1991 to the formal rc.5 release

Status: accepted automatically after the five-sandbox formal alignment; Human
UAT remains pending.

The operator extended formal deployment to local port 1991. One client was
attached to the user-home Desktop, so alignment used the normal graceful
protocol and proceeded only after it completed without force. The candidate
trees were retained, both managed and anonymous XFCE launch intents were
recreated against the formal core, and a second manager restart adopted them
with one manifest each.

Local catalog audit also found the superseded `edge-browser@2.0.0` selector.
With no Edge runtime or clients, the manager was stopped and the supported App
management interface activated `edge@1.0.0`; rollback protection retained the
old selector until the new catalog passed. The local formal acceptance now
matches all three binary hashes and all six App selectors used by the five
sandboxes, while preserving the local listener and trust-boundary settings.

## 2026-08-31 — Propose one unified console with a separate service-control boundary

Status: proposed; target version unassigned; scope not locked.

The root page, SDK console, minimal example, and per-instance kiosk currently
duplicate browser-page responsibilities. The proposed CON-001 through CON-009
train replaces them with one generated application and shared components. The
existing URLs remain compatibility entries into explicit dashboard, launch,
or viewer modes. DEP-011 base-path behavior and DEP-012's independent console
and kiosk exposure controls remain invariants; a shared implementation does
not grant shared authority.

The console will consume generic template metadata, resources, and bounded
application status rather than adding App-specific branches. Runtime restart
is a new server-side, generation-qualified lifecycle operation over durable
launch intent and the locked snapshot; it is not an upgrade and is not rebuilt
from browser form state.

Manager-service restart is a different trust boundary. It is disabled by
default and requires an independently supervised, non-root helper that accepts
only the exact RemoteXApp user-service action. Neither the manager nor browser
may select an arbitrary unit or command, and the operation is unavailable on
an unauthenticated public listener. This preserves the no-root-orchestration
decision while letting an authenticated operator request restart and observe
health, version, adoption, and recovery afterward. EXP-007 environment data is
never part of automatic console polling or persistence.

The complete proposed scope, exclusions, and acceptance matrix are recorded in
[`unified-operator-console-release.md`](unified-operator-console-release.md).
No implementation or sandbox deployment is authorized until the train is
explicitly scope-locked.

## 2026-08-31 — Lock the unified console train to rc.6 and local-only deployment

Status: CON-001 through CON-009 scope-locked for `0.2.0-rc.6` with SDK
`0.18.0`. Implementation, complete local release validation, and deployment to
local port 1991 are authorized; no sandbox deployment is authorized.

One hashed console bundle now owns operator, launch, and viewer behavior. The
root, former SDK console, former minimal example, and per-instance kiosk paths
remain stable entry routes, but no longer carry independent application logic.
Kiosk mode has no lifecycle or service controls, and DEP-012 exposure flags
remain independent server-side policy.

Runtime restart is one generation-qualified manager transaction over the
durable manifest. It records running restart intent before application
shutdown, retains the runtime ID, creation time, parameters, profile,
overrides, locked App/core snapshot, allocated display and loopback ports, and
monotonic session generation, and leaves a retryable running manifest if
recreation fails. It is explicitly not an App upgrade.

Manager-service restart uses the independently supervised
`remotexapp-operator-helper`. The owner-only Unix protocol exposes only ping,
fixed-manager restart, and opaque operation status; same-UID peer credentials,
idempotent IDs, rate limiting, trusted operator identity, origin protection,
and a required confirmation header fail closed. It accepts no unit or command.
The feature defaults disabled, is rejected with `auth-mode=none`, and is not
offered for the dedicated system service because non-root code cannot safely
restart that system unit. Local 1991 finishes in its requested unauthenticated
wide-test mode, so the helper capability remains disabled there after its
separate authenticated real-systemd acceptance test.

## 2026-08-31 — Reject rc.6 locally and supersede it with rc.7

Status: rc.6 candidate rejected by local runtime-restart E2E; locked console
scope unchanged and retargeted to `0.2.0-rc.7`.

The generation-qualified restart correctly recorded running intent, stopped
all runtime units, and retained the exact locked manifest. Re-creation then
mistook the same singleton's `restarting` in-memory record for a conflicting
runtime and returned it without starting server units. A normal manager
restart proved the crash contract by recovering that manifest under the same
runtime ID, generation, display, ports, profile, and App/core snapshot.

Recovery and API restart now ignore only the existing record whose ID exactly
matches the durable `RuntimeID` being replaced. Every other singleton,
user-home owner, display, and port remains a conflict. Because rc.6 was already
staged into the immutable local release store, its bytes are not replaced;
rc.7 carries the fix and repeats the complete release and local acceptance
gate. No sandbox deployment is authorized.

## 2026-08-31 — Reject rc.7 browser loader and supersede it with rc.8

Status: rc.7 candidate rejected by real Chrome E2E; locked scope unchanged and
retargeted to `0.2.0-rc.8`.

The common shell correctly recognized root-mounted `/sdk/` and
`/remotexapps/` routes, but represented their valid base prefix as an empty
string. A later fallback confused that value with “no compatibility marker was
matched” and constructed a nested loader URL. Static route tests proved only
that each path returned the same shell and therefore did not detect execution
failure.

The shell now tracks marker presence separately from the prefix value. Its
inline resolver is executed by the test suite against root, SDK, kiosk, and
reverse-prefixed variants. rc.7 remains unchanged in the immutable local
release store; rc.8 repeats browser, runtime, service-restart, and release
acceptance before becoming the final local 1991 candidate. No sandbox is in
scope.

## 2026-08-31 — Reject rc.8 helper framing and supersede it with rc.9

Status: rc.8 candidate rejected by authenticated real user-systemd E2E;
locked scope unchanged and retargeted to `0.2.0-rc.9`.

The helper's strict decoder reads through EOF to prove that the request
contains exactly one JSON object. The manager wrote that object and immediately
waited for the response without terminating its write stream, while the helper
waited for EOF before replying. Startup correctly failed closed when its helper
probe timed out, and the test restore trap returned local 1991 to
`auth-mode=none` with the helper inactive.

The manager now half-closes only the Unix socket write side after encoding its
request, leaving the read side available for the response. A real Unix-socket
test requires request EOF before emitting the fixture response. rc.8 remains
unchanged in the immutable local release store; rc.9 repeats the full helper
abuse matrix and recovery test. No sandbox is in scope.

## 2026-08-31 — Complete rc.9 automated local acceptance

Status: CON-001 through CON-009 implemented; automated local release gate
passed; Human UAT pending.

The exact `0.2.0-rc.9` artifact at commit `1d0fddb31692` passed repository,
race, deterministic package, real Chrome/X11, and real user-systemd gates. One
console bundle executed in operator, launch, and viewer modes. A real operator
page launched parameterized Edge and restarted its runtime; managed user-home,
anonymous singleton, unsaved Mousepad blocked/force, crash-window recovery,
input, resize, status, named resources, and browser reconnect all passed. The
independent helper restarted only the manager while retaining all runtime
PIDs, and rejected missing confirmation, cross-origin, arbitrary-unit, and
rate-limit cases.

The final local deployment remains the explicitly requested
`0.0.0.0:1991`, `auth-mode=none` test configuration. Consequently service
restart is not advertised, and its helper is disabled and inactive. The two
pre-existing XFCE runtimes are server-ready with stopped sessions and zero
clients; all test runtimes were removed. No sandbox was changed. Evidence is
[`unified-console-rc9-local-1991.json`](private-history.md).

## 2026-09-01 — Reject rc.9 flat navigation and lock CON-010

Status: Human UAT correction accepted; rc.9 superseded by rc.10; SDK remains
0.18.0; local port 1991 only.

The rc.9 operator sidebar exposed managed registrations and the same managed
runtimes as peer cards because it independently rendered the two stable API
collections. Its launch form also hid anonymous runtime creation and durable
managed registration creation behind one `Launch type` selector. Although the
backend ownership model was correct, the browser presentation made one managed
application look like two applications and obscured the difference between
creation and viewer attachment.

CON-010 makes ownership the navigation invariant. One managed application owns
one optional current runtime, which is shown only as nested technical detail.
The standalone runtime list contains only anonymous runtimes. UI actions name
their transitions explicitly: open an anonymous runtime, create a managed
application, start a stopped managed application, connect to an existing
runtime, or reconnect the current viewer. No manager API, persistence model,
SDK contract, App Package, or sandbox deployment changes.

## 2026-09-01 — Complete rc.10 navigation acceptance on local 1991

Status: CON-010 implemented; automated and real-browser local gates passed;
Human UAT pending.

The exact rc.10 artifact at commit `7edefeec6ba5` preserves SDK 0.18.0 and
changes only the unified console, generated asset, release metadata, tests,
and design records. Unit classification proves that every runtime carrying a
`managedInstanceId` is absent from standalone navigation. Source guards prove
the old flat headings and launch-type selector are gone and that App-specific
coupling has not returned.

Real Chrome rendered one `ubuntu-desktop` managed card with its current runtime
only under `Runtime details`, plus one unrelated standalone runtime. Their
runtime IDs did not overlap. A stopped managed fixture exposed `Start and
connect`; the running managed application exposed `Connect`; real RFB attach,
disconnect, and `Reconnect` succeeded. The fixture and Chrome profile were
removed. Final health reports two active runtimes, zero clients, no warning
journal entries, and no service restarts. The helper remains disabled under
the requested unauthenticated listener, and no sandbox changed. Evidence is
[`unified-console-rc10-navigation-local-1991.json`](private-history.md).

## 2026-09-01 — Accept Unified Console Human UAT

Status: CON-001 through CON-010 complete and accepted.

The operator accepted the rc.10 ownership hierarchy and action vocabulary
after direct Human UAT. This closes the Unified Operator Console train without
authorizing a sandbox deployment or changing the separately pending Firefox,
LibreOffice, or stable `0.2.0` release gates.

## 2026-09-01 — Lock the 0.2.0 stable release train

Status: STB-001 through STB-009 scope-locked; target core `0.2.0`, SDK
`0.18.0`, and App Package ABI `remotexapp/v1`.

The first stable 0.2 train is a maturity transition, not a feature train. It
freezes the existing API, SDK, ABI, templates, drivers, and App Package
identities. Only defects discovered while satisfying the locked acceptance
gates may change implementation. Experimental and deferred requirements do
not become stable merely because their code or documentation is present.

Stable publication requires explicit Firefox and LibreOffice Human UAT,
candidate recovery evidence and closure for GitHub Issues #4 and #5, accurate
stable support/trust-boundary documents, host application contract compatibility without a
forced downstream release, clean release and confidentiality gates, immutable
local upgrade/rollback acceptance, and separately approved production-like
test-host-a acceptance. Tagging and publication follow only afterward, and the
downloaded formal artifact must be verified and aligned as a new immutable
release. Follower sandboxes and new functionality are outside this train.

The scope lock authorizes preparation and testing only. It does not authorize
test-host-a staging or production mutation, a Git tag, GitHub publication, or
formal deployment. Those steps retain their explicit approvals and ordering.
The full contract is
[`stable-0.2.0-release.md`](stable-0.2.0-release.md).

## 2026-09-01 — Complete the stable positioning and incomplete-work audit

Status: STB-002 implemented; no deployment or publication authorized.

The stable target is now stated consistently as RemoteXApp core `0.2.0`, SDK
`0.18.0`, App Package ABI V1, and the six frozen App identities on Linux amd64
with Ubuntu/systemd/X11 deployment tooling. A source `VERSION` or stable wording
does not constitute a release: only the immutable tag, successful publication
workflow, downloaded checksum verification, and formal alignment do so.

The repository distinguishes stable software support from an operator's
production readiness. TLS and identity termination, one UID/container per
mutually untrusted tenant, backup, monitoring, capacity, privacy, legal, and
incident-response controls remain external deployment decisions. Historical rc
identifiers remain intact where they prove an artifact, deployment, test, or
rollback fact.

The 2026-09-01 GitHub audit found only Issues #4 and #5 open. Both correspond to
implemented runtime recovery requirements but remain release blockers until
the exact stable candidate repeats their abnormal paths and the issues are
closed with evidence. Deferred DRV-013 through DRV-015, APP-008, and IME-002;
proposed EXP-001 through EXP-006 and IME-004; and implemented but experimental
EXP-007 remain outside the stable compatibility promise. Firefox and
LibreOffice remain implemented but await explicit Human UAT.

## 2026-09-01 — Accept provider compatibility without a host application release

Status: STB-005 implemented; host application remains independently releasable.

The accepted downstream baseline is RemoteXApp `v0.2.0-rc.4`, SDK `0.17.0`,
App Package ABI `remotexapp/v1`, and host application v2.0.91. Comparison to the stable
source found no App Package parser/test change and no source change in any of
the six frozen Apps. SDK 0.18 preserves SDK 0.17 exports and the viewer/input
client bytes while adding manager-only version, health, runtime-restart, and
restricted service-restart operations.

The isolated port-21991 build-once E2E installed and launched a neutral V1 App,
adopted it across manager restart, activated a new App version without changing
core binaries, retained the old runtime pin, selected the new version for a new
runtime, then disabled and rolled back the App. This is sufficient provider
evidence because neither the V1 envelope nor an existing host application-consumed method
changed. It deliberately did not build, modify, or release host application. The host application updates
its exact provider lock and reruns affected flows only when it independently
chooses to adopt `0.2.0`.

## 2026-09-01 — Freeze the automated stable candidate

Status: initial STB-006 automation passed at `7430689f05cb`; final repeat still
required after evidence-only commits.

The clean stable target passed both the host-aware `make release-check` and
portable `make release-ci` on Ubuntu 24.04 linux/amd64. This covered metadata,
confidentiality, noVNC provenance, generated assets, performance records,
Go/SDK/App tests, vet, race, deployment architecture, immutable staging,
preflight, archive contents, and checksums. Repackaging produced the identical
archive digest
`8c6574c0abab565f3b08bbcd305522ed15d0fa64924c4cec689e3d65a589238c`,
and all six embedded App archives verified independently.

This digest identifies the candidate used for local upgrade, rollback, and
application acceptance. Subsequent commits may record evidence only; any
runtime, generated web asset, App, dependency, or build-input change invalidates
the candidate and restarts the gate. Because documentation changes still alter
the formal source commit and embedded build identity, the final clean evidence
commit must repeat `make release-ci` before an annotated tag is allowed.

## 2026-09-01 — Accept the stable candidate locally

Status: STB-007 implemented; Issues #4/#5 locally verified but not closed;
Firefox and LibreOffice Human UAT pending.

The exact `0.2.0` candidate at `7430689f05cb` was staged immutably and selected
on local port 1991. The rc.10→candidate→rc.10→candidate sequence verified both
version and commit on every start. Two existing runtime identities, session
generations, states, and all seven child unit PIDs remained unchanged across
each manager replacement.

Real and isolated browser tests covered every shipped App, fixed scaling,
dynamic resize, input, generic status, Edge CDP, Firefox BiDi, LibreOffice UNO,
finite/unlimited/manual/automatic reconnect, manager adoption, XFCE Logout and
generation-2 relaunch, blocked and forced shutdown, vacancy, profile
persistence, and cleanup. The console and reverse-prefix gates executed over
the same accepted rc.10 web bytes.

The Issue #4 test removed an anonymous fixed-display manifest while exact units
survived on isolated display `:13`; startup stopped the old units, removed stale
runtime state, preserved the profile, and created one healthy replacement
without looping. The Issue #5 test stopped the gateway of the logged-out
managed Desktop; in-process recovery retained runtime ID and creation time,
kept one manifest and the same manager PID, and left `NRestarts=0`.

Final local state remains the requested unauthenticated wide-test listener with
two expected runtimes, zero clients, zero warnings, and no test residue. This
configuration is not a production-security claim. test-host-a was not changed,
and its separate approval gate remains authoritative.

## 2026-09-01 — Make release content requirements version-aware

Status: DEP-015 implemented; replacement stable candidate required.

The first approved test-host-a stable staging attempt exposed a rollback defect:
the new selector required `remotexapp-operator-helper` in every target release,
but retained rc.5 correctly predates that optional binary. The selector failed
before changing rc.5 selectors; the already-running candidate was restored to
rc.5 by an explicit stopped-service, atomic two-selector transition. Runtime
identity, creation time, session generation, and all four child-unit PIDs were
preserved.

Newly staged releases now contain a strict `release-manifest.json` naming the
exact required executables. The selector validates that schema and every named
binary. A retained release without the manifest is deliberately classified as
legacy and validated against the historical three-core-binary contract. This
keeps new release integrity fail-closed without making a newly introduced
optional component retroactively mandatory for rollback.

A focused local rc.5 selection then exposed the matching launch-contract issue:
the new shared unit passed `-enable-service-restart`, which rc.5 does not know.
Current user-mode managers now read that optional policy from their existing
environment; the CLI remains available, but shared units do not pass it.
Dedicated mode uses `UnsetEnvironment=REMOTEXAPP_ENABLE_SERVICE_RESTART` to
retain its hard prohibition. Because the stager, manager, units, and release
archive changed, the earlier `7430689f05cb` candidate and its local acceptance
are historical evidence only; all automated, local, and sandbox candidate gates
must restart.

## 2026-09-01 — Accept the replacement candidate locally

Status: STB-007 implemented again; test-host-a replacement staging not approved.

Clean commit `ca1d0b26bf8f` passed both release gates and produced reproducible
archive SHA-256
`a6f3baae356bd45c5d45fcee3cf937d0295ec4ec3384bc6c1cd757536c901cfd`.
The actual local shared unit then started rc.10, the replacement, legacy rc.5,
and the replacement in order. Runtime identities, creation/generation state,
eight unit records, and all seven active child PIDs were unchanged.

The replacement also passed the four disposable/persistent App browser paths,
authenticated environment-owned service-restart policy, malformed-policy
rejection, fixed framebuffer, finite/unlimited/automatic reconnect, and the
Issue #4/#5 abnormal recovery paths. Final port 1991 state is healthy with two
runtimes, zero clients, zero warning entries, and no temporary listener, unit,
or browser residue. The old test-host-a staging tree remains inactive and rc.5
remains selected; a new explicit staging approval is required.

## 2026-09-01 — Publish stable 0.2.0 and align the local formal artifact

Status: GitHub publication and local formal alignment accepted; test-host-a
formal alignment remains pending separate approval.

Annotated tag `v0.2.0` points to `9ef470c01399`. Both the main Verify workflow
and tag Release workflow passed after the Verify job gained its missing
`ripgrep` dependency. GitHub published a normal Latest release whose downloaded
archive and `SHA256SUMS` verify at
`7d8665d5e477542ecea79cc4c20dac23797fa8f3c82b78022408a4d55a3e0123`.
The asset embeds the exact tag commit and passed sensitive-data inspection.

Artifact identity is environment-specific until the Go patch toolchain is
pinned identically: GitHub used Go 1.22.12, while the separately reproducible
local gate used Go 1.22.2 and produced
`bb392e0a089da0216afb6b6211dddf33870eed45fc0eaf315305931e344208d2`.
The GitHub Release notes distinguish these hashes, and the attached formal
`SHA256SUMS` is authoritative for deployment. The tag was not moved or reused.

Local port 1991 retained the candidate as
`0.2.0-candidate-ca1d0b26bf8f`, staged the downloaded artifact as a new
canonical immutable `0.2.0`, and restarted only the manager. Runtime identity,
generation, state, and every child PID remained exact; Apps and listener policy
were unchanged. A disposable Mousepad proved the new formal component paths
and complete cleanup. A final adoption restart removed its in-memory stopped
record, retained the original runtimes without PID churn, and left no warning.
This gate does not authorize or perform test-host-a formal alignment.

## 2026-09-01 — Complete stable 0.2.0 on test-host-a formal production bytes

Status: STB-009 accepted; stable 0.2.0 release train complete.

Under a separate explicit production approval, test-host-a retained candidate
`ca1d0b26bf8f` under a commit-qualified immutable directory and selected the
checksum-verified GitHub `v0.2.0` artifact at `9ef470c01399`. Because the
candidate and formal artifact share version `0.2.0`, the documented collision
procedure required a zero-client stop and recreation of `primary-desktop`; it
did not overwrite either immutable tree. The final runtime is server-ready,
has one durable manifest, and survives manager restart under the same identity.

The initial attempt restored the candidate automatically when its validation
incorrectly expected REST attach to start an on-attach session. REST attach is
not an RFB client attachment: a zero-client Desktop is healthy at server-ready,
and its application session starts only after a viewer establishes RFB. The
corrected gate verified this invariant plus exact running and installed formal
hashes, App selectors, fixed display policy, routes, configuration, child-unit
states, `NRestarts=0`, and an empty warning journal.

Validation stayed on container loopback. The build host remains outside
test-host-a's existing UFW allowlist, so direct private HTTP timed out; the
firewall and production gateway were deliberately unchanged. Exact evidence is
[`stable-0.2.0-formal-test-host-a-production.json`](private-history.md).

## 2026-09-01 — Align follower sandboxes after the stable train

Status: separately approved post-train production rollout accepted.

The stable train explicitly excluded follower deployment. After it completed,
the operator separately authorized test-host-c, test-host-d, test-host-h, and
test-host-k to select the same checksum-verified `v0.2.0` GitHub artifact. This
did not reopen STB-001 through STB-009 or change release scope.

Each target started from formal rc.5 with zero attached clients and no stable
version directory. The complete artifact passed its attached checksum and
central-user preflight before selection. Two manager restarts adopted the one
managed Desktop without changing runtime identity, creation time, generation,
state, or any child PID. The final running manager bytes and four installed
binary hashes match the formal asset; App selectors and sandbox policy did not
change. Rc.5 remains an immutable rollback target, and adopted runtime
components deliberately remain rc.5-pinned until natural recreation.

All four targets ended with one runtime and manifest, zero clients,
`NRestarts=0`, and no warning. test-host-k retained its running Desktop session
while its manifestless stopped history was cleared normally. test-host-h's
always-on configuration was untouched. Existing UFW allowlists still block
build-host private HTTP; no firewall or production-gateway action was taken.
Exact evidence is
[`stable-0.2.0-formal-followers-production.json`](private-history.md).

## 2026-09-02 — Propose a breaking catalog simplification as 0.3.0

Status: accepted and scope-locked for implementation, complete automated and
local E2E validation, and local port-1991 UAT deployment. Sandbox deployment,
tagging, and publication remain separately approved actions.

Firefox ESR is the only shipped App still using a 24-bit framebuffer. The next
train proposes `firefox-esr@2.1.0` with depth 16 while preserving every other
accepted Firefox behavior. It also retires `xfce-desktop`; the operator
confirmed that no external or downstream system uses that template, so an
alias, deprecation interval, and migration to `xfce-user-desktop` would add
complexity without preserving a real consumer.

Template removal still needs an explicit safe-retirement rule because a prior
shipped selector can survive an upgrade. The installer may remove only the
named retired shipped selector, must fail closed on runtime or managed-instance
references, and must not derive deletions from the absence of an App directory.
This preserves independently installed packages. Historical documents and the
retained `0.2.0` release remain audit and rollback evidence. Because a public
template ID disappears, the core target is `0.3.0`; SDK 0.18.0 and App Package
ABI V1 do not change. See
[`template-catalog-0.3.0-release.md`](template-catalog-0.3.0-release.md).

The paired transition normally stops the manager before changing any selector.
Therefore `select-system-release.sh --start` now treats the requested final
running state, rather than only the entry state, as the rollback obligation: a
failed target start or health check restores, starts, and verifies the prior
release even when the operator had already stopped the manager.

## 2026-09-02 — Complete the 0.3.0-rc.1 local UAT gate

Status: CAT-001 through CAT-007 implemented; CAT-008 implemented with Human UAT
pending.

The exact code candidate `cfddd717e14d` passed both release gates and the full
five-App real-X11/browser suite. The local paired transition then exercised
formal `0.2.0` → rc.1 → `0.2.0` → rc.1. Retirement occurred only after the
old anonymous `xfce-desktop` runtime was confirmed detached and explicitly
stopped. No selector or durable record references the retired ID afterward.

The existing managed user-home Desktop retained its runtime identity and four
child PIDs through normal selection, rollback, final upgrade, an injected
commit-health failure, and the final clean manager restart. This confirms that
the catalog transition changes new-runtime selection without disrupting an
already locked compatible runtime. Firefox on final port 1991 proved an actual
depth-16 VNC process, live BiDi, resize, reconnect, Unicode input
acknowledgement, and cleanup. Human UAT is now the sole remaining local
acceptance action; sandboxes, tagging, and publication remain unauthorized.
Exact evidence is
[`template-catalog-0.3.0-rc.1-local-1991.json`](private-history.md).

## 2026-09-02 — Accept 0.3.0 Human UAT and authorize formal publication

Status: CAT-001 through CAT-008 accepted; formal `v0.3.0` publication
authorized; sandbox deployment remains unauthorized.

The operator explicitly accepted Human UAT on the exact local rc.1 behavior.
The final stable commit may change only version metadata, acceptance evidence,
and current support documentation; any runtime, web, App, dependency, or build
input change would invalidate this acceptance and require the candidate gate
again. The formal tag must pass the complete portable release workflow and its
downloaded archive/checksum must be independently verified. Exact Human UAT
evidence is
[`template-catalog-0.3.0-rc.1-human-uat.json`](private-history.md).

## 2026-09-02 — Publish stable RemoteXApp 0.3.0

Status: formal release complete; sandbox deployment remains unauthorized.

Final commit `c719df9bb88c` changed only version metadata, acceptance evidence,
and current support documentation from the accepted runtime candidate. Local
release gates, GitHub main Verify, and the tag-triggered Release workflow all
passed. Annotated `v0.3.0` is the normal Latest release, and the downloaded
formal archive passed its attached checksum, sensitive-data scan, embedded
commit check, and exact five-App catalog audit.

The formal Go 1.22.12 archive differs from the same-source local Go 1.22.2
artifact, so the attached GitHub `SHA256SUMS` is authoritative. Publication
does not imply deployment: local port 1991 remains on the accepted rc.1 bytes,
and no sandbox was changed. Exact evidence is
[`template-catalog-0.3.0-formal-publication.json`](private-history.md).

## 2026-09-02 — Propose one bidirectional rich clipboard train

Status: CLP-001 through CLP-015 proposed; target version unassigned and scope
not locked.

The earlier injection-only draft is expanded into one clipboard subsystem with
explicit `toRemote` and `toLocal` directions. The Manager remains the
authenticated, generation-qualified external control plane; the existing
per-runtime gateway becomes the X11 data plane through a private Unix control
socket. Streamed multipart carries bounded content, while the existing
per-Viewer WebSocket carries only ordered metadata. The candidate X11
implementation is the pure-Go `github.com/jezek/xgb` protocol and XFixes
extension, without moving template or App-protocol logic into core.

Remote X11 clipboard changes are authoritative session events and must be
broadcast to every Viewer on the current generation, including view-only
Viewers. One transient snapshot backs a non-consuming offer that each Viewer
accepts or dismisses independently. A Viewer-originated remote selection is
also broadcast; an opaque source Viewer ID suppresses only the source's
sync-back prompt, and non-persistent fingerprints prevent local feedback
loops. Sequence gaps and reconnects reconcile through the pending-offer API.

The SDK owns manual, prompt, and explicitly enabled automatic policy behind one
`client.clipboard` namespace. The required prompt UI is optional SDK
presentation: translucent full-width messages stack from the top with newest
first, Yes/X actions, no content preview, and no remote-focus theft. Local
clipboard checks use supported change events plus debounced top-level
focus/visibility reconciliation; internal Viewer or IME focus is never a
clipboard trigger, and focus alone never raises a new browser permission
prompt.

The Unified Console is the reference integration and UAT surface, not a second
clipboard implementation. It must configure the public `client.clipboard`
surface, show both direction/mode selectors and manual actions, render the
standard prompt stack, and expose only bounded capability, permission, offer,
and result metadata. Enabling monitoring is an explicit per-client action and
is deliberately absent from URLs, browser persistence, launch parameters,
runtime state, and Manager configuration so a test choice cannot silently
become production policy.

The train retains the four-times limits already selected for plain text, HTML,
RTF, PNG, and aggregate content, and continues to exclude files and URI lists.
The new public Manager/SDK surface should receive a minor release when the
operator later locks scope. This proposal itself authorizes no implementation,
release, or deployment. The normative draft is
[`rich-clipboard-requirement.md`](rich-clipboard-requirement.md).

## 2026-09-02 — Lock the bidirectional rich clipboard train

Status: CLP-001 through CLP-015 scope-locked for RemoteXApp `0.4.0-rc.1`
and SDK `0.19.0`; App Package ABI V1 and all App/template contracts remain
unchanged.

The lock authorizes implementation, complete automated and local real
X11/browser E2E, and deployment only to local `0.0.0.0:1991` for Human UAT.
It does not authorize any sandbox change, GitHub tag, or GitHub Release. A
material API, format, quota, trust-boundary, Viewer-broadcast, persistence, or
browser-permission change requires explicit unlock approval and a superseding
dated decision.

## 2026-09-02 — Implement and locally validate the rich clipboard train

Status: CLP-001 through CLP-015 implemented; Human UAT pending.

The Manager now owns authenticated, generation-qualified multipart offer APIs,
while each pinned Go gateway owns one private X11/XFixes data plane over a
mode-0600 Unix socket. The implementation supports bounded plain text, HTML,
RTF, and PNG alternatives, normal Selection transfers and `INCR`, reliable
metadata fanout, non-consuming multi-Viewer acceptance, terminal offer state,
and generation-scoped cleanup without App-specific core branches.

SDK `0.19.0` exposes independent manual, prompt, and permission-dependent auto
policy in both directions. The Unified Console and declarative element use the
same public SDK, including source-Viewer suppression, reconnect reconciliation,
permission degradation, newest-first prompts, and expiry events. App Package
ABI V1 and all five App contracts remain unchanged.

Candidate `17d559ebe813906a1055445e7d543d667a7c10917b4ff46c96d8832c2bef6b1b`
passed release-ci, 59 SDK tests, Go race/vet, uncached Xvfb normal and `INCR`
transfers, isolated browser tests for Edge, Firefox ESR, LibreOffice and
Mousepad, and full two-Viewer XFCE testing on local `0.0.0.0:1991`. The local
generation transition rejected stale requests and replayed no offers; the
owner-only socket, installed licenses, zero payload-pattern journal matches,
and test cleanup were verified. Exact payload-free evidence is
[`rich-clipboard-0.4.0-rc.1-local-1991.json`](private-history.md).
No sandbox, tag, or GitHub Release was created.

## 2026-09-02 — Supersede clipboard expiry ownership for rc.2

Status: CLP-016 implemented for RemoteXApp `0.4.0-rc.2`; complete local
validation and renewed Human UAT pending.

Human UAT rejected rc.1 after a local text selection was followed by a PNG:
roughly one offer lifetime later the PNG disappeared and XFCE Clipman restored
the older text. Isolated Xvfb reproduction proved that Clipman had requested
the PNG, but the gateway's expiry path released X11 ownership to `WindowNone`;
the same path also made repeat paste fail in templates without Clipman.

CLP-016 supersedes only CLP-007's rule that offer expiry or metadata eviction
must destroy the active X11 selection. API offer bodies still expire after 60
seconds and never become durable, but the bridge retains at most one bounded,
memory-only current selection until replacement or lifecycle cleanup. A clean
cancel or generation cleanup wipes its data while retaining an empty owner;
this prevents stale clipboard-manager replay without blocking a real
application from taking ownership. The behavior is core-owned and identical
for XFCE, Mousepad, LibreOffice, and browser Apps. SDK `0.19.0`, public APIs,
App Package ABI V1, quotas, and sandbox authorization are unchanged.

## 2026-09-02 — Validate and locally deploy clipboard rc.2

Status: CLP-001 through CLP-016 automated/local validation passed; renewed
Human UAT pending.

Candidate `5ebef8a7a7c1977c2a3986417fd809ccf2c77fa3c8e593c02893986a062fefb4`
passed release-ci, all 59 SDK tests, Go race/vet, immutable staging, all four
isolated application E2E paths, X11 normal/`INCR`, no-Clipman repeat paste and
generation cleanup, and three consecutive real Clipman stale-replay runs. The
Clipman regression also closes the gateway after tombstone clear and proves
that old text is not restored. It exposed and then verified the correction of
an immediate X11-request/offer-response data race.

Local `0.0.0.0:1991` now selects rc.2 and reports the exact candidate identity.
The managed Desktop was cleanly recreated so its runtime pins rc.2. Two real
Chrome Viewers passed the complete clipboard matrix; after a real wait past the
60-second TTL, the offer API was empty while the current PNG remained exact and
pasteable and the old text target remained absent. Explicit cancellation left
only the empty tombstone, test Viewers were removed, the Manager had zero
restarts and warnings, and clipboard payload patterns were absent from its
journal. Existing rc.1 evidence remains as the rejected-candidate audit record.
Exact payload-free evidence is
[`rich-clipboard-0.4.0-rc.2-local-1991.json`](private-history.md).
No sandbox, tag, or GitHub Release was created.

## 2026-09-02 — Extend the clipboard train with explicit browser authorization

Status: CLP-017 implemented for RemoteXApp `0.4.0-rc.3` and SDK `0.20.0`;
repository validation passed; real-browser authorization UAT and deployment
pending.

The operator explicitly approved reopening the browser-permission surface after
rc.2 UAT. SDK consumers can now call side-effect-free `checkAccess()` to inspect
the secure context, document focus, current user activation, capability, and
browser-reported read/write permission. A direct click or tap may call
`requestReadAccess()`, which starts one actual read before its first asynchronous
wait and then discards the returned handle/content without decoding, exposing,
fingerprinting, uploading, or persisting it.

RemoteXApp deliberately provides no dummy write or read-then-write probe. Such
a probe can lose unsupported representations, race and overwrite a newer user
copy, mutate clipboard history, and generate feedback. A write is verified only
when `syncToLocal()` has real, user-approved remote content. Expected permission,
focus, activation, capability, and secure-context failures are structured SDK
state rather than hidden retries. The Unified Console uses only these public
methods. App Package ABI, Manager/gateway protocols, X11 selection ownership,
formats, quotas, lifecycle, and sandbox authorization are unchanged.

`make check` passed with sensitive-data and deterministic asset checks, all 68
SDK subtests, all Go and App tests, `go vet`, and deployment architecture
validation. Focused tests prove inspection performs no read/write, the explicit
read starts before any permission query, returned ClipboardItem data is not
decoded, no Manager transfer occurs, successful real writes are marked
verified, and secure-context, focus, activation, unsupported, and denial
failures remain structured. The local service still runs rc.2.

## 2026-09-02 — Accept clipboard rc.3 UAT and authorize GitHub publication

Status: CLP-001 through CLP-017 accepted; formal `v0.4.0-rc.3` GitHub
publication authorized; no deployment authorized.

The operator explicitly accepted Human UAT and ordered formal GitHub release.
Before tagging, the exact `d6373f083257` rc.3 build passed `make release-check`,
`make release-ci`, and an isolated real-Chromium check at loopback port 21991.
The browser test preserved an exact clipboard marker across both
`checkAccess()` and a real button-click `requestReadAccess()` call; the latter
reported read state `granted` with `verified=true`. The temporary manager and
its systemd-owned XFCE/VNC runtime were stopped and removed afterward.

This acceptance uses the existing complete rc.1/rc.2 X11, application,
multi-Viewer, expiry, Clipman, and port-1991 evidence for the unchanged data
plane and the exact rc.3 browser check for CLP-017. It does not claim that rc.3
was installed on port 1991: that service remains rc.2. The publication approval
does not authorize local replacement or any sandbox deployment. Evidence is
[`rich-clipboard-0.4.0-rc.3-human-uat.json`](private-history.md).

## 2026-09-02 — Publish RemoteXApp 0.4.0-rc.3

Status: formal GitHub prerelease published and independently verified; no
deployment performed.

The clean accepted commit `e66a7273aa87` passed the local release gates and the
hosted Verify workflow. Annotated tag `v0.4.0-rc.3` (`b74ec647ad95`) points
exactly to that commit, and the tag-triggered Release workflow published the
candidate as a prerelease. The independently downloaded linux/amd64 archive
matched its attached `SHA256SUMS` at
`fa99973cb0fc25011ddd2a8f61f9a98544e7b762216932bd94942a4ac5cea454`.
Its sensitive-data scan, embedded Git revision, SDK `0.20.0` assets, and all
five App Package checksums passed. The formal Go 1.22.12 archive differs from
the same-source local Go 1.22.2 gate archive, so the attached formal checksum
is authoritative.

Publication did not install or activate the release. Local port 1991 remains
on rc.2 and no sandbox changed. Exact evidence is
[`rich-clipboard-0.4.0-rc.3-formal-publication.json`](private-history.md).

## 2026-09-02 — Promote accepted clipboard rc.3 to stable 0.4.0

Status: stable `v0.4.0` publication authorized; no deployment authorized.

The operator approved promoting the accepted and published rc.3 behavior to a
normal stable GitHub Release. The immutable rc.3 tag and prerelease remain as
the candidate audit record. Stable promotion uses a new `v0.4.0` annotated tag
and may change only RemoteXApp version metadata, stable acceptance evidence,
and current support/release documentation. SDK `0.20.0`, App Package ABI V1,
the five App Package versions, generated web assets, source code, dependencies,
and behavior must remain exact. Any other change invalidates the promotion and
requires renewed validation and UAT.

The stable commit must repeat local and hosted release gates; the downloaded
GitHub archive and checksum must be independently verified. Promotion itself
does not authorize local port-1991 replacement or any sandbox deployment.
Acceptance evidence is
[`rich-clipboard-0.4.0-stable-acceptance.json`](private-history.md).

## 2026-09-02 — Publish stable RemoteXApp 0.4.0

Status: stable GitHub Release published and independently verified; no
deployment performed.

Stable commit `292a20ba5d7e` changes no runtime, SDK, App, generated asset,
dependency, deployment script, or build input from the accepted rc.3 behavior.
It passed local `make release-check`, `make release-ci`, and hosted Verify.
Annotated tag `v0.4.0` (`7d0b50e60e8d`) points exactly to that commit; its
tag-triggered Release workflow published a normal, non-prerelease Latest
release.

The independently downloaded linux/amd64 archive matched its attached
`SHA256SUMS` at
`c12ccf4db75ee693ef27142786439086f22b6209ad63f8be0e21c5a7d114d871`.
Its sensitive-data scan, embedded Git revision, SDK `0.20.0` assets, and all
five App Package checksums passed. The formal Go 1.22.12 archive differs from
the same-source local Go 1.22.2 gate archive, so the attached formal checksum
is authoritative. Local port 1991 remains on rc.2 and no sandbox changed.
Exact evidence is
[`rich-clipboard-0.4.0-formal-publication.json`](private-history.md).

## 2026-09-02 — Deploy stable RemoteXApp 0.4.0 to the approved fleet

Status: complete; eight endpoints aligned to the formal stable manager and
catalog without restarting existing production runtimes.

The operator authorized the post-publication rollout to local ports 1991 and
2991, test-host-a production 1991 and isolated test 2991, then test-host-c,
test-host-d, test-host-h, and test-host-k production 1991. Every target used the
independently downloaded GitHub archive whose SHA-256 is
`c12ccf4db75ee693ef27142786439086f22b6209ad63f8be0e21c5a7d114d871`.
All endpoints report stable `0.4.0` commit `292a20ba5d7e`; installed and running
manager bytes match the formal asset, the expected four- or five-App catalog
is entirely 16-bit, and post-activation warning journals are empty.

The isolated 2991 managers are loopback-only, disable console, retain kiosk,
and contain no runtime. Production sandbox configuration remains public
no-auth only under the existing controlled boundary, with document roots
`/home/appuser`, `/srv/example-documents`, and `/srv/example-storage`. test-host-h's always-on
configuration and durable managed registration were checksum-identical before
and after activation.

No production runtime was restarted. Each healthy runtime was adopted with
the same identity and remains component-locked to its creation release until
its next explicit stop/start. This preserves the accepted live-upgrade
contract and means manager/catalog activation must not be interpreted as an
implicit runtime component replacement. Exact evidence is
[`rich-clipboard-0.4.0-fleet-deployment.json`](private-history.md).

## Related specifications

See [`driver-version-lifecycle.md`](driver-version-lifecycle.md),
[`graceful-shutdown.md`](graceful-shutdown.md), and
[`requirements.md`](requirements.md).

## 2026-09-03 — Propose Client-owned active clipboard detection

Status: CLP-018 through CLP-024 proposed for an unlocked future release train;
no implementation, version, deployment, UAT, or publication authorized.

Review of the stable 0.4.0 SDK showed that every configured local-to-remote
clipboard controller listens to top-level focus and clipboard signals even
when its embedded Viewer is not the user's input target. In a multi-window
consumer this can create prompts in inactive Firefox and Edge Viewers before
the user opens them, allowing the 60-second offer to expire unseen.

The proposed replacement makes real per-Client input focus authoritative.
Each `RemoteXAppClient` keeps its prompt configuration but reads and
fingerprints local content only while its own input host is active. Activation
performs one immediate reconciliation; inactive signals do not mutate that
Client's fingerprints. Browser focus provides mutual exclusion, so a second
The host application-level clipboard coordinator or shared active-Viewer registry is rejected.
An embedding window manager only performs its normal focus handoff through
`client.focus()` when activation happens outside the remote canvas. The SDK
must prevent automatic RFB connection focus from claiming clipboard activity.

Loop suppression remains per Client, not per page. When A accepts a
remote-to-local offer, A suppresses the browser write it performed, but B may
detect and offer the same content after B becomes active. Existing
`sourceViewerId` suppression remains source-only. The accepted remote-to-local
gateway snapshot, all-Viewer runtime broadcast, independent acceptance,
60-second lifetime, reconnect, and security behavior are explicitly unchanged.
The Unified Console is added as the reference multi-Client surface: its
operator and launch workspaces retain multiple independently focusable Viewer
windows, each with one Client and prompt controller, while preserving the
existing lifecycle hierarchy and single-Viewer kiosk boundary. Console window
activation is normal Client focus handoff, not clipboard coordination; close
and runtime stop remain separate operations.
The complete proposed scope and acceptance matrix are in
[`client-active-clipboard-release.md`](client-active-clipboard-release.md).

## 2026-09-03 — Lock the Client-active clipboard release train

Status: CLP-018 through CLP-024 scope-locked for RemoteXApp `0.5.0-rc.1` and
SDK `0.21.0`.

The operator authorized implementation, complete automated and local
real-browser/runtime validation, and deployment to both local environments on
ports 1991 and 2991 for Human UAT. The lock does not authorize a sandbox
change, GitHub tag, Release, or final acceptance. Manager and gateway protocol
behavior, App Package ABI V1, App packages, templates, and drivers remain
outside the change.

## 2026-09-03 — Implement and locally validate per-Client clipboard activity

Status: implemented in RemoteXApp `0.5.0-rc.1` / SDK `0.21.0`; Human UAT
pending.

`RemoteXAppClient` now distinguishes real input ownership from its internal
connection-completion focus. Viewer pointer/keyboard input and public
`focus()` activate that Client, while focus elsewhere, top-level suspension,
`blur()`, disconnect, view-only transition, and destruction stop its local
clipboard monitor. Activation schedules one debounced reconciliation without
requesting permission. The clipboard object cancels delayed work when it loses
activity and exposes the result as `snapshot().inputActive`. No coordinator or
cross-Client fingerprint was introduced, and remote-to-local delivery was not
gated on focus.

The Unified Console replaced its single global Client/screen with an ephemeral
map of independent Viewer windows. Same/different-runtime windows each own
their Client, prompt stack, controls, state and diagnostics; task selection and
`Ctrl+F6` use normal Client focus. Viewer close destroys only that Client, while
runtime stop remains a separate confirmed operation. A real three-Viewer
Chrome test proved focus isolation, delayed inactivity, background-connect
safety, A-only rebound suppression followed by B forwarding, remote fanout,
move/minimize/switch, scoped disconnect, and Viewer-only close. Both local
environments run the candidate and passed their configured Console/kiosk
boundaries. Exact evidence is
[`client-active-clipboard-0.5.0-rc.1-local.json`](private-history.md).

## 2026-09-03 — Accept client-active clipboard UAT and authorize publication

Status: CLP-018 through CLP-024 accepted; formal `v0.5.0-rc.1` GitHub
prerelease publication authorized.

The operator explicitly accepted Human UAT after testing the exact locally
deployed candidate and ordered formal GitHub publication. The release tag must
remain immutable, the hosted workflow must repeat the release gate, and the
downloaded archive must be checked against the published checksum and its
embedded release, SDK, App Package, and source identities. This approval does
not authorize any sandbox deployment. Exact acceptance evidence is
[`client-active-clipboard-0.5.0-rc.1-human-uat.json`](private-history.md).

## 2026-09-03 — Publish and independently verify 0.5.0-rc.1

Status: annotated `v0.5.0-rc.1` published as a GitHub prerelease; both hosted
workflows and independent artifact verification passed.

The immutable tag points to accepted commit `b3d4018a68d1`. The hosted release
workflow repeated the complete portable gate and published the linux/amd64
archive plus `SHA256SUMS`. A fresh GitHub download matched the published
checksum, passed the sensitive-data scan, reported the tagged release and
commit through a temporary loopback Manager, exposed SDK `0.21.0` and the
expected generated assets, and validated all five embedded App Package
archives, seals, ABI identities, and 16-bit templates. Stable `v0.4.0` remains
Latest. No local formal-artifact deployment or sandbox change was made. Exact
evidence is
[`client-active-clipboard-0.5.0-rc.1-formal-publication.json`](private-history.md).

## 2026-09-03 — Promote the accepted rc.1 behavior to stable 0.5.0

Status: stable `v0.5.0` publication and the enumerated formal-artifact rollout
authorized; no functional change allowed.

The operator clarified that the final release must be a normal stable release,
not a prerelease, and approved promoting the accepted `v0.5.0-rc.1` behavior to
`v0.5.0`. Only core version metadata, stable acceptance evidence, and current
support/release documentation may change; SDK `0.21.0`, App Package ABI V1,
all five App versions, generated assets, and runtime behavior remain exact.
After hosted publication and independent download verification, the same
formal bytes are authorized for local 1991/2991, test-host-a 1991/2991, and
test-host-c/03/07/10 production 1991. No other host is in scope. Evidence is
[`client-active-clipboard-0.5.0-stable-acceptance.json`](private-history.md).

## 2026-09-03 — Publish and deploy stable RemoteXApp 0.5.0

Status: normal Latest `v0.5.0` published, independently verified, and deployed
to all eight explicitly authorized endpoints.

The annotated tag points to `639e3d599ad5`. Both hosted workflows passed, and
a fresh download matched SHA-256
`7427ffcbbaa6ccceadf201806716ec1db1ae70b6bf71c05e145f0350915fce94`,
the embedded source identity, SDK `0.21.0`, five App archives, seals, and
16-bit catalog. The release is neither draft nor prerelease and is GitHub
Latest. Exact publication evidence is
[`client-active-clipboard-0.5.0-formal-publication.json`](private-history.md).

The same formal bytes now run on local 1991/2991, test-host-a 1991/2991, and
test-host-c/03/07/10 production 1991. Production managers passed two restart and
adoption checks without replacing active runtimes; runtime IDs and creation
times remained stable, active manifest counts matched, and test-host-h's
environment and durable managed record checksums were unchanged. Both 2991
managers remain loopback-only with Console disabled, SDK enabled, four Apps,
and zero runtime. All warning journals were empty. Build-host HTTP to the LXD
private addresses remained blocked by the existing network boundary, so no
firewall or production gateway change was made. Exact rollout evidence is
[`client-active-clipboard-0.5.0-fleet-deployment.json`](private-history.md).

## 2026-09-03 — Recreate the legacy test-host-a desktop for clipboard support

Status: test-host-a remediation complete; follower runtime replacement remains
outside the approval scope.

Post-deployment use proved that manager/catalog alignment does not imply a
live adopted runtime has newly introduced gateway capabilities. The existing
`primary-desktop` was correctly pinned to the 0.2.0 gateway and had no rich
clipboard socket. Its capabilities endpoint therefore returned HTTP 409.
Restarting that runtime preserved the pin by design and could not repair it.

The operator approved ending the zero-client XFCE session and recreating only
test-host-a's managed desktop. Graceful logout was attempted first and reported
`shutdown-blocked`; the already disclosed session-loss boundary was then
enforced with scoped `force:true`. The old manifest and socket directory were
removed before desired state returned to running. New runtime
`xfce-user-desktop-EXAMPLE` pins all core components to 0.5.0 and exposes
the clipboard socket. A temporary loopback Edge Viewer passed SDK capabilities,
plain/HTML/RTF/PNG browser-to-X11 transfer, and XFixes remote-to-browser
delivery, then detached cleanly. No other runtime lifecycle API was called.
The remaining follower desktops still pin pre-clipboard gateways and require
separate destructive-recreation approval. Exact evidence is
[`client-active-clipboard-0.5.0-test-host-a-runtime-remediation.json`](private-history.md).

## 2026-09-03 — Propose clipboard prompt host-safety hardening

Status: CLP-025 through CLP-029 proposed for an unlocked future release train;
no implementation, version, deployment, UAT, or publication authorized.

A downstream LibreOffice Viewer exposed an integration failure in which a
wildcard direct-child height rule stretched the optional SDK prompt root over
the complete framebuffer. The downstream rule remains defective and must be
narrowed, but a reusable standard prompt should also explicitly own its normal
top/content-height geometry so an ordinary host sizing rule cannot turn one
bar into a full-screen input-blocking overlay.

The proposed train therefore adds bounded geometry resilience and a documented
contract that embedding applications size the supplied Viewer container while
treating SDK-created descendants as SDK-owned. This is protection from
accidental CSS, not isolation from hostile same-page code: `!important`, DOM
removal, arbitrary JavaScript mutation, MutationObserver repair, Shadow DOM
migration, and Viewer subtree redesign are excluded. Clipboard protocol,
payload, focus, lifetime, Manager/gateway, App Package, template, and driver
behavior remain unchanged. Acceptance requires the exact wildcard-CSS
regression in a rendered real browser plus unobscured framebuffer hit testing,
stacking, long-text, accessibility, Console/kiosk, cleanup, and generated-asset
checks. The complete proposal is
[`clipboard-prompt-reliability-release.md`](clipboard-prompt-reliability-release.md).

The operator then accepted a direction-specific prompt treatment as CLP-028.
Local-to-remote uses high-contrast orange-red, an upward arrow, and explicit
`Local → Remote` text; remote-to-local uses blue, a downward arrow, and explicit
`Remote → Local` text. Success becomes briefly green, failure becomes dark red
without losing direction, and expiry becomes gray. Because color alone is not
an accessible identifier, the arrows and text are mandatory, as are WCAG AA
contrast, visible focus, accessible control names, and keyboard operation. The
more opaque bars should avoid heavy framebuffer blur.

The operator also accepted CLP-029 after a same-Viewer rebound was observed in
LibreOffice. The stable SDK fingerprints every representation in the remote
offer before writing, but Chromium does not support `text/rtf`; its successful
write and subsequent read therefore contain only plain text and HTML. The
different fingerprint creates one false local-to-remote prompt. That prompt's
creation records the actual local fingerprint, explaining why approving it
does not continue looping. A deterministic SDK-path reproduction confirmed
this exact three-format-to-two-format sequence, and real Chrome confirmed plain
text, HTML, and PNG support while RTF is unsupported.

The proposed correction is explicitly generic rather than an RTF or
LibreOffice exception. It records the successful write path, serializes
reconciliation with the browser write, and uses a canonical post-write readback
when read authority already exists. It must not request new clipboard-read
permission solely for suppression; a bounded successful-write receipt covers a
later authorized comparison. MIME ordering is irrelevant, and any allowed
representation may be omitted, reduced to fallback, reordered, or normalized.
Tests must prove the correction across every allowed format, multiple browser
capability shapes, read/write timing, missing read authority, reconnect, and a
genuine local change during or after the write. CLP-021 remains unchanged:
suppression belongs only to the writing Client, and another Viewer may prompt
after becoming active.

## 2026-09-03 — Lock and implement clipboard prompt reliability candidate

Status: CLP-025 through CLP-029 scope-locked for RemoteXApp `0.5.1-rc.1` and
SDK `0.21.1`; implementation and local 1991/2991 validation/deployment
authorized, with Human UAT, sandbox rollout, tags, and publication excluded.

The SDK now owns explicit content-height prompt geometry and uses redundant
direction text, arrows, and high-contrast state colors. The browser write path
returns a generic receipt containing only successfully submitted
representations. Reconciliation waits for an in-flight write, fingerprints are
MIME-order independent, and the Client retains bounded subset fingerprints for
browser omission or fallback. When read authority already exists, an immediate
plausible post-write readback adds the actual browser representation set; this
does not request new permission. A genuinely different clipboard clears the
receipt, while the existing per-Client boundary continues to allow another
Viewer to detect the same value.

The acceptance path extends the existing real-browser App Package E2E rather
than adding a separate application-specific implementation. Its full mode now
checks a rich plain/HTML/RTF/PNG write on a browser without RTF support, absence
of same-Viewer rebound, a subsequent genuine local change, and rendered prompt
geometry under the exact wildcard-child CSS regression. LibreOffice runs that
full two-Viewer path in addition to Mousepad. No Manager protocol, App Package
ABI, template, driver, or server process behavior changes.

Candidate commit `b6e6b2fb19e4` subsequently passed `make release-ci`, the
isolated four-App real-browser harness, and the full two-Viewer clipboard path
inside both Mousepad and LibreOffice. Both local managers were then activated
on the exact candidate. Port 1991 retained `0.0.0.0:1991`, Console and kiosk;
its existing `xfce-user-desktop-EXAMPLE` remained generation 1. Port 2991
retained loopback-only, Console-disabled, kiosk-enabled policy. Each deployed
environment independently passed rich transfer, omitted-RTF no-rebound,
genuine-change prompting, XFixes fanout, view-only, reconnect, permission,
wildcard-CSS geometry/hit testing, and reload cleanup. Temporary runtimes and
browsers were removed and warning journals were empty. The candidate is ready
for Human UAT; sandbox deployment, tagging, and publication remain excluded.

## 2026-09-03 — Accept clipboard prompt reliability UAT and authorize publication

Status: CLP-025 through CLP-029 accepted; formal `v0.5.1-rc.1` GitHub
prerelease publication authorized.

The operator explicitly accepted Human UAT on the exact locally deployed
candidate and then ordered GitHub publication. The annotated tag must remain
immutable, the hosted workflows must repeat the release gate, and the
downloaded archive must be verified against its attached checksum plus its
embedded release, SDK, App Package, generated-asset, and source identities.
This approval does not authorize any sandbox deployment. Exact acceptance is
recorded in
[`clipboard-prompt-reliability-0.5.1-rc.1-human-uat.json`](private-history.md).

## 2026-09-03 — Publish RemoteXApp 0.5.1-rc.1 prerelease

Status: annotated `v0.5.1-rc.1` published and independently verified; no
sandbox deployment authorized or performed.

Acceptance commit `d1d1fab8fc75` passed the clean local `make release-ci` gate,
the hosted Verify workflow, and the tag-triggered Release workflow. The
independently downloaded linux/amd64 archive matched its attached checksum at
`cd75801f468cc1b3a71e62b90a87330b560dbe086423d54b5a4f039b833078c2`,
reported the exact tag commit and SDK `0.21.1`, passed the archive
sensitive-data scan, validated all five App Package checksums and seals, and
started with five expected templates plus healthy `/healthz` and `/readyz`.
The served SDK and Console assets matched the committed generated bytes. Exact
evidence is
[`clipboard-prompt-reliability-0.5.1-rc.1-formal-publication.json`](private-history.md).

## 2026-09-03 — Promote 0.5.1 and define the formal alignment process

Status: stable `v0.5.1` publication and the enumerated eight-endpoint rollout
authorized; no functional change permitted.

The operator accepted the published `v0.5.1-rc.1` behavior as the stable
release and authorized local 1991/2991, test-host-a 1991/2991, and
test-host-c/03/07/10 production 1991 only. SDK `0.21.1`, App Package ABI V1,
package versions, dependencies, templates, drivers, and generated assets must
remain identical to the accepted candidate. Exact acceptance is
[`clipboard-prompt-reliability-0.5.1-stable-acceptance.json`](private-history.md).

This rollout and future explicitly approved fleet rollouts use the documented
[对齐流程](release-alignment-process.md): independently verify one GitHub
artifact, stage without selection, activate transactionally one endpoint at a
time, preserve endpoint policy, and prove exact version/commit/hash plus
runtime adoption and no drift. Manager alignment does not rewrite the
immutable components pinned to an existing runtime; runtime recreation remains
a separate, user-impacting action requiring its own authorization.

## 2026-09-03 — Publish and align stable RemoteXApp 0.5.1

Status: stable release and eight-endpoint alignment complete; drift none.

Annotated `v0.5.1` at commit `48b9da84a351` passed the hosted Verify and
Release workflows and became the normal Latest release. The independently
downloaded linux/amd64 archive matched its attached checksum at
`1dbfa4dd3747572bb8970c5c88d5df26cd9c289a8207845790efbd7b22c60eb5`,
passed the sensitive-data and isolated startup checks, and retained the exact
accepted SDK `0.21.1` plus five App Package identities and seals. Exact
publication evidence is
[`clipboard-prompt-reliability-0.5.1-formal-publication.json`](private-history.md).

The same formal bytes now run on local 1991/2991, test-host-a 1991/2991, and
test-host-c/03/07/10 production 1991. Production Managers adopted all existing
runtimes with unchanged ID, creation time, and session generation; runtime
components stayed locked to their creation releases. All endpoints passed
repeat health/readiness, exact running-binary, SDK, catalog, route, listener,
policy, service-UID, and warning-log checks. The two isolated environments
also passed a temporary on-attach kiosk smoke and were cleaned afterward.
Existing LXD network policy continued to block build-host private HTTP, so
container loopback was used; no firewall or production-gateway state changed.
Exact evidence is
[`clipboard-prompt-reliability-0.5.1-alignment.json`](private-history.md).

## 2026-09-04 — Adopt measured test tiers and build-once release promotion

Status: implemented in unreleased RemoteXApp `0.5.2-rc.1`; repository and
local verification changes only, with no deployment, UAT, tag, or publication
authorized.

The development audit found that the ordinary check was already fast (5.28
seconds), while the real four-App E2E took about 73 seconds. Twenty repeat runs
were stable, but Go unit coverage was 56.8%, no fuzz targets existed, only 10
of 57 tracked shell scripts received syntax checks, and historic GitHub runs
showed 20 failures in 64 Verify runs. Evidence records also used many unrelated
top-level shapes. These results favor layered gates over making every edit run
the complete deployment matrix.

The more serious release finding was identity drift. Published `0.5.1`
binaries were built with Go 1.22.12; the exact source call graph reported 35
reachable standard-library vulnerability findings. Go 1.26.8 produced zero
binary findings and passed the complete shipped-App E2E. Historic workflow
data also showed the same `v0.2.0-rc.4` tag running at four different commits.

Consequently, Go `1.26.8` is an exact source/build invariant, source and all
four binary vulnerability scans fail closed, and Actions are full-SHA pinned.
Fast CI adds baseline coverage floors. Scheduled CI owns race, shuffled repeat,
and bounded fuzz checks. Candidate acceptance retains the synthetic ABI and
target-like real-App E2E, including user-home only in a dedicated disposable
account.

Publication changes from rebuild-at-tag to build once and promote. A manual
candidate workflow creates one archive, checksum, and v1 evidence bound to the
full commit. Target-like E2E and Human UAT must use that archive. An annotated
tag on the same commit may publish only those unchanged bytes after verifying
the hash, evidence, exact Go version, embedded VCS revision, clean-build bit,
tag/version match, and absence of historic same-tag runs at another commit.
The tag workflow never recompiles.

New evidence uses `remotexapp/evidence/v1`; accepted historic evidence is not
rewritten. A generated current-state page reads canonical version, SDK, App,
ABI, toolchain, and noVNC metadata but never guesses live deployment state.
The repository's private GitHub Free plan cannot enable branch protection or
rulesets, so required reviewed PRs remain an explicitly documented external
administrative gap rather than a control the code claims to enforce. The full
process and measurements are in
[`development-quality-process.md`](development-quality-process.md).

## 2026-09-04 — Keep the X11 integration suite inside the coverage baseline

Status: implemented after the first hosted Verify run for `0.5.2-rc.1` exposed
an environment mismatch; no runtime, deployment, or release behavior changed.

The initial workflow run at `bcb57ad99cea` passed `make check` but reported
53.2% Go coverage instead of the locally measured 56.9%. The detailed report
showed every X11 clipboard bridge function at zero. This was not platform
rounding: the hosted dependency step omitted Xvfb, xclip, D-Bus, and Clipman,
so the existing integration tests correctly skipped. Lowering the threshold
would have institutionalized less testing in CI.

Verify, candidate, and nightly jobs now install those explicit dependencies
and retain the measured 56.8% floor. The failed run is preserved as v1 audit
evidence in `tests/evidence/v1/hosted-coverage-dependency-gap.json`; the
replacement workflow must prove that the integration tests execute and the
original floor passes before any candidate run is dispatched.

The replacement run then exposed further fixture defects around Clipman. The
test did not use the production `--sm-client-disable` argument, allowed only
five seconds for the first GTK/Xfconf startup on a fresh runner, and killed the
`dbus-run-session` wrapper without killing its private D-Bus and Clipman
children. A second hosted run proved that the production argument alone was
insufficient: Clipman remained alive but had not acquired `CLIPBOARD_MANAGER`
within the old deadline. The fixture now uses the production launch mode, a
bounded 20-second cold-start allowance, and an isolated process group that is
fully reaped. These are test-environment corrections, not product behavior
changes.

## 2026-09-04 — Keep scanner output outside the candidate source identity

Status: implemented after candidate run `33893261401`; no runtime behavior
changed.

The first hosted candidate passed `make release-ci`, source and binary
vulnerability scans, race tests, staging tests, packaging, and generated-source
cleanliness. Final verification nevertheless rejected every binary as
`vcs.modified=true`. An exact clean-clone reproduction of the same commit
produced `vcs.modified=false`. The remaining hosted-only input was Gitleaks'
fixed `results.sarif` file in the repository root: although it is a scan output,
Go correctly treats an untracked file as a modified VCS worktree.

`/results.sarif` is now an explicit ignored scanner artifact. The verifier
continues to require the exact full commit and `vcs.modified=false`; no bypass
or post-build rewriting is allowed.

The next candidate completed successfully and thereby exposed a separate
runner annotation: the pinned `actions/upload-artifact@v4.6.2` still declared
Node 20 and GitHub had to force it onto Node 24. Before selecting a UAT
candidate, the workflow moved to the current official `v7.0.1` commit, whose
action metadata declares Node 24. This preserves full-SHA pinning and removes a
known platform-compatibility fallback from the publication path.

The first v7 candidate attempt exposed a separate race-stage defect. Three X11
integration tests chose a display by scanning Unix socket paths before starting
Xvfb. The third test selected `:118`, but Xvfb then reported that the server was
already running. The fixture now uses Xvfb's `-displayfd` protocol, which
atomically selects, binds, and reports the display. This removes the
scan-then-bind race while retaining real X11 integration coverage.

## 2026-09-04 — Accept the development-quality candidate and promote 0.5.2

Status: Human UAT accepted for exact `v0.5.2-rc.1`; stable `v0.5.2`
publication authorized, with deployment separately controlled.

Candidate commit `2e0dbbd87629` and archive SHA-256
`41ec9cbd58a09b0306c2bdca7d911a08fff8bc08b0803c6a4f5eb6ef8b04ae35`
passed hosted Verify and Candidate workflows, independent identity and
sensitive-data verification, synthetic App Package ABI E2E, and the Edge,
Firefox ESR, LibreOffice, and Mousepad shipped-App E2E. The operator accepted
that exact behavior and authorized stable promotion. The promotion changes
version/release records and release automation only; Manager, gateway, SDK,
App Package ABI, Apps, templates, drivers, and generated browser assets remain
unchanged. Exact UAT and promotion authorization is recorded in
[`development-quality-0.5.2-stable-acceptance.json`](private-history.md).

## 2026-09-04 — Make the release verifier's native dependency explicit

Status: gate-discovered release-automation correction included before stable
publication; no product or deployment behavior changed.

The `v0.5.2-rc.1` Release run verified the candidate evidence, checksum,
embedded commit, Go version, and clean-build bit, then failed before
publication because `scripts/check-sensitive-data.sh` correctly requires
`ripgrep` but the minimal Release job did not install it. Candidate and Verify
jobs already installed the dependency. The accepted candidate was published
unchanged only after the same fail-closed check passed locally and the
published assets were downloaded and reverified. The failure is preserved in
[`release-ripgrep-dependency-gap.json`](private-history.md)
and the recovery publication in
[`development-quality-0.5.2-rc.1-publication.json`](private-history.md).

Stable release automation now installs `ripgrep` explicitly, and the workflow
source test prevents its accidental removal. The release metadata gate accepts
the current version in either the active `Unreleased` target or its finalized
version section, so a stable candidate need not falsely claim released content
is still unreleased. The immutable prerelease tag is not moved or reused;
stable `v0.5.2` receives its own candidate and annotated tag.

## 2026-09-04 — Join the cgroup observer reader during shutdown

Status: gate-discovered stable-candidate correction; no API, SDK, App Package,
template, driver, or deployment contract changed.

Hosted Verify run `33899661776` passed `make check` and then lost a cgroup
session event during the coverage run. This was not a hosted-only timeout:
200 repetitions in one local Go process reproduced four failures, three
separate 50-repeat batches all failed, while 30 fresh-process runs had zero
failures. The process-lifetime correlation showed that `Close()` returned
after closing the inotify descriptor without reliably waking and joining its
blocked reader goroutine.

The observer now polls its nonblocking inotify descriptor together with a
private wake pipe. `Close()` marks the observer closed, signals the pipe,
joins the reader, and only then closes all descriptors. This corrects a real
manager resource-lifecycle defect rather than increasing the test deadline.
The replacement passed 500 same-process repetitions and 100 race-enabled
repetitions without a lost event.
Exact failure and reproduction evidence is
[`hosted-cgroup-observer-shutdown-gap.json`](private-history.md).

## 2026-09-04 — Align the approved eight-endpoint fleet to 0.5.2

Status: completed from the exact formal GitHub artifact after separate operator
deployment approval.

The deployment used archive SHA-256
`0f8ce1756a89b6e32a855bc6b557722d21c9e4dfe52b385c8867827353210a83`
and commit `815eae926ef7`. Local 1991/2991, test-host-a 1991/2991, and
test-host-c/03/07/10 production 1991 were selected transactionally, one endpoint
at a time. Every endpoint passed two version, health, and readiness checks;
running Manager hashes, SDK assets, App catalogs, selectors, routes, and
per-endpoint policy matched their expected values.

Existing singleton runtime IDs and session generations were preserved and no
runtime-pinned component was replaced. All endpoints had zero attached clients
at activation, all production manifest counts remained one, and the
post-activation RemoteXApp warning count was zero. The deployment used direct
LXD private connectivity only; `zerotrust-gw` was not exercised. Exact evidence
is
[`development-quality-0.5.2-alignment.json`](private-history.md).

## 2026-09-07 — Plan Firefox interactive focus compatibility with BiDi

Status: proposed, FFX-007 added to the next draft release train; not implemented.

The local same-profile false/true/false experiment ties normal editable-field
IBus failures to Firefox's automation `focusmanager.testmode` preference.
Explicitly disabling that one preference restored all six ASCII/Chinese
submissions in both positive rounds while BiDi navigation/evaluation remained
functional. See the [experiment](../tests/experiments/firefox-sendtext-2026-09-07/README.md).

Place the proposed correction in the Firefox App driver-generated profile,
not Manager/SDK routing or the generic IBus engine. Retain BiDi and other
recommended preferences, require actual application readback in regression
tests, and preserve password/direct-keyboard-only rejection as the existing
`sendText()` contract. Ship an immutable App patch and explicitly recreate
pinned runtimes only under later approval. The
[draft train](firefox-ime-fix-release.md) records required lifecycle/focus/BiDi
tests and separates scope lock, implementation, UAT, publication and deployment.

## 2026-09-07 — Lock and implement FFX-007 for local 1991 UAT

Status: scope-locked and implemented; packaged-candidate validation and UAT pending.

The operator authorized `0.5.3-rc.1` with Firefox App `2.1.1`, through local
1991 deployment only. The driver explicitly restores native focus mode on
each launch, including reused profiles. SDK runtime behavior and ABI remain
unchanged; existing `sendText()` restrictions are documented. Driver tests
execute the preference-generation block against fresh/stale fixtures. Real
Firefox tests assert DOM insertion across fields, tabs/windows, native chrome
focus return and Viewer reconnect, with profile recreation/runtime restart
coverage in the shipped-App harness. Separate approval remains necessary for
UAT acceptance, any other deployment and publication.

## 2026-09-07 — Approve RTM-017 pinned control-port recovery

Status: operator approved expanding the FFX-007 train; implemented, validation
pending. This supersedes only that train's original Manager-change exclusion.

Fresh App allocations continue to require a plain bind. Pinned recovery uses
the same immutable driver and endpoint and probes with `SO_REUSEADDR`, never
`SO_REUSEPORT`. Linux requires the prior socket to have enabled address reuse
as well; this distinguishes reusable TIME_WAIT from non-reusable sockets while
still rejecting live listeners. See [socket(7)](https://man7.org/linux/man-pages/man7/socket.7.html).
Ownership checks still exclude every runtime except the one being recovered.
The probe is not a reservation or proof of App readiness: normal driver
readiness remains mandatory and fails closed on races or launch errors.
No Firefox/CDP/BiDi recognition or manifest capability expansion is needed.

The gate keeps tests for immediate Firefox restart, same control endpoint,
profile continuity and actual text insertion; it does not wait out TIME_WAIT
or silently allocate a different port. Tests also cover non-reusable sockets,
live listeners and other runtime ownership. Approval remains limited to local
1991 UAT deployment, not publication or any other environment.

## 2026-09-07 — Complete local 1991 candidate acceptance for FFX-007 / RTM-017

Status: automated acceptance and local deployment completed; Human UAT pending.

The exact clean-clone candidate at `2c3c962b44e8` passed portable, kernel/race,
synthetic ABI and real four-App gates. Local 1991 now runs those same archive
bytes. The prior desktop identity/generation/profile and configuration remain
unchanged; only the dedicated Firefox UAT runtime was created and restarted.
The restart retained its control endpoint and incremented generation, with
actual input readback in both sessions. Neither local 2991 nor any sandbox
was deployed. See [acceptance evidence](private-history.md).

Candidate provenance verification rejected the linked-worktree build because
this Go toolchain recognizes a `.git` directory, not that worktree's `.git`
file. A normal clean local clone of the same commit produced all required VCS
stamps; no verifier was weakened. The post-deployment test harness accepts an
explicit local Xauthority path so verification does not require exposing host
paths through the deployed Manager. This changes test tooling only.

## 2026-09-08 — Accept Firefox IME UAT and authorize stable 0.5.3

The operator accepted local 1991 UAT for FFX-007 and RTM-017 and requested
formal publication. Promote the accepted runtime behavior using stable version
metadata only; retain SDK 0.21.1 and Firefox App 2.1.1. A hosted stable candidate
must pass exact-artifact acceptance and then be published without rebuilding.
This authorization does not align local or sandbox deployments. See
[Human UAT](private-history.md).

## 2026-09-08 — Publish immutable stable 0.5.3

Status: published, normal Latest release; no deployment performed.

Annotated `v0.5.3` identifies `1e4b32e54598`. Hosted candidate 34183500632
passed portable validation and exact downloaded-archive local E2E. Release
34183810815 uploaded that archive unchanged; independent download, embedded
VCS and checksum validation passed. Runtime source is unchanged from accepted
rc.1, Firefox App 2.1.1 bytes match UAT, and SDK remains 0.21.1. Local 1991
stays on rc.1; other environments were not accessed. See
[publication evidence](private-history.md).

## 2026-09-09 — Local deployments remain IPv4 loopback-only

Status: accepted operational policy, DEP-016.

The operator revoked the historical local wide-testing listener exception.
Local production and test now bind to `127.0.0.1:1991` and `127.0.0.1:2991`.
All future local deployments, upgrades, rollbacks, and alignments preserve
these bindings; any other local Manager port also uses `127.0.0.1`. Sandbox
listener settings must not be copied into local configuration. A future
non-loopback exception requires new explicit approval.

Actual socket inspection and both readiness endpoints passed on stable 0.5.3;
the production Manager restart preserved desktop identity and generation.
No SDK, App Package, authentication, or sandbox configuration changes are part
of this decision. The [alignment process](release-alignment-process.md)
requires actual listener inspection, not only a successful loopback request.

## 2026-09-09 — Proposed clipboard empty-content normalization

Status: proposed, CLP-030 through CLP-034; not locked or implemented.

A valid zero-byte text/plain multipart part reproduces the reported Manager
EOF error. Empty representations must be distinguished from read failures,
whitespace, and explicit clearing. The proposed train normalizes valid offers
before deduplication and mutation, treats all-empty content as a no-op, and
preserves atomic destination updates. It does not silently discard nonempty
formats to rescue a failing offer. Existing HTML/plain fallback requirements
remain; clear rejection for missing nonempty fallback is proposed for approval
before lock, along with exact public no-op outcomes. See
[the train](clipboard-empty-content-release.md) for scope and acceptance tests.

## 2026-09-09 — Lock empty clipboard semantics and atomic capture

Status: implementation in progress for CLP-030 through CLP-034, superseding
the proposed decision above. Candidate Core `0.5.4-rc.1` / SDK `0.22.0`.

The operator locked implementation and local 1991/2991 deployment. Supported
zero-byte formats normalize away, whitespace survives, and all-empty transfers
return `{skipped:true,reason:"empty-clipboard"}` without destination mutation
or sync-success events. Nonempty HTML without nonempty plain fallback rejects
the whole offer. Duplicate/unsupported formats and read failures remain errors.
Core streaming validation and gateway full-offer validation must finish before
X11 ownership changes; no partial commit is permitted.

X11 capture previously omitted invalid representations or removed HTML without
fallback. It now aborts those captures, retaining zero-byte omission only, and
reports content-free `clipboard-error` events bound to the capture's session
generation. SDK forwards current-generation enabled-direction errors via its
existing clipboarderror surface. No new MIME type or clear API is included.

## 2026-09-10 — Candidate local acceptance and explicit test-port change

The operator's latest instruction selects local 1991 and 2992, superseding
the earlier local test port 2991 in DEP-016; loopback-only binding remains.
The exact hosted `0.5.4-rc.1` artifact passed four-App E2E and was selected
at both local endpoints. New Mousepad/LibreOffice runtimes passed two-Viewer
clipboard and actual application paste/readback. The live desktop retains
its generation and old gateway pin; no forced logout or sandbox change occurred.
See [evidence](private-history.md).

Short-vacancy tests now prewarm the same-origin browser renderer and SDK
before allocating the runtime. A listening CDP port alone proved insufficient;
this changes test preparation, not App vacancy policy. Human UAT is pending.

## 2026-09-10 — Empty clipboard train accepted for stable publication

The operator explicitly accepted Human UAT and closed CLP-030 through CLP-034.
Stable `0.5.4` publication is authorized without functional changes; SDK stays
`0.22.0` and App Package identities are unchanged. Stable version metadata
requires a same-commit hosted candidate and exact-archive acceptance before
tagging. Publication does not authorize further deployment or runtime recreation.

Stable `v0.5.4` was subsequently published from the exact tested same-commit
candidate. Independent download matched its checksum and bytes, embedded
identity verified, and the archive passed the sensitive-data gate. It is the
normal Latest release. See [publication evidence](private-history.md).

## 2026-09-10 — Proposed Mousepad document-launch train

MPD-001 records optional `filePath` and a proposed alignment of Mousepad's
activation, FPS and vacancy with LibreOffice. This is not a locked decision:
shutdown data-loss policy and same-document concurrency are explicitly listed
for confirmation. Reuse generic App Package file parameters; no new control
protocol or Manager application branch is proposed. Do not copy LibreOffice
lock-file cleanup into another application. See
[the proposed train](mousepad-document-release.md). No runtime code changed.

## 2026-09-10 — Mousepad destructive stop requirement confirmed

The operator selected forced exit without saving, superseding the preceding
graceful-close recommendation for MPD-001. Manager-initiated and idle stops
must not send Ctrl+S or wait for save confirmation; unsaved changes are lost.
Manual saving remains available before stop. Tests must prove original-file
preservation and instance-scoped termination. This records a confirmed scope
decision, not implementation acceptance or authorization to deploy; the overall
train remains proposed and unlocked.

## 2026-09-10 — LibreOffice optional document requirement added

LOF-001 joins MPD-001 in the next proposed train. The operator requests an
optional LibreOffice `filePath`. Recommend Start Center with usable UNO and a
visible application window when omitted, rather than assuming a document type;
confirm that default at lock. File-backed validation/readiness and destructive
shutdown remain. No-file startup must skip initial-document lock/lease work,
and invalid supplied paths must not become blank startup. This is documentation
only; no implementation, deployment or publication is authorized.

## 2026-09-10 — Unified Agent connection information joins the proposed train

CONN-001 records the agreed boundary: RemoteXApp and its SDK describe runtime
connections; trusted local Agents execute protocol-specific control. Reuse
existing App control metadata and add protected environment/private Driver
descriptions rather than duplicating controls or adding a universal proxy.
User-home XFCE reports a user-shared bus, not runtime ownership of every service.
Explicit read authorization, generation/revision validity and private-metadata
non-disclosure are required. This supersedes the earlier claim that the entire
next train needs no Manager/SDK changes: document-launch requirements remain
package-focused, while CONN-001 is an additive platform/SDK change. The train
remains proposed, not locked; implementation and deployment are not authorized.
## 2026-09-10 — Lock optional documents and Agent connection information

The operator locked MPD-001, LOF-001 and CONN-001 and authorized development,
full tests and local 127.0.0.1:1991/2992 deployment only. Target Core 0.6.0-rc.1,
SDK 0.23.0, Mousepad 3.0.0 and LibreOffice 3.1.0. Mousepad uses immediate
activation, 10 FPS, 60-second vacancy and destructive no-save stop, without a
new document lease. LibreOffice no-file startup selects Start Center.

The new read capability is a separate owner-only 64-hex-character token file,
disabled by default and checked in addition to Manager authentication.
SDK credentials are per-call, not stored. Driver private metadata uses separate
bounded mode-0600 schema/status files and cannot appear in public status.
Ready public/private generations and revisions must agree, and canonical
process/cgroup identity and snapshots are rechecked. Descriptor revision is an
opaque content hash stable across Manager adoption; it is not a control lease.
See [the API](agent-connections.md). No control proxy or new Kate/KWrite package
is added. Existing runtime pins and unrelated working-tree changes are preserved.

## 2026-09-10 — Propose explicit runtime upgrade separately from restart

The local XFCE connection test demonstrated why ordinary restart cannot apply
new helper metadata: `restartRuntime` passes the existing resolved template and
component snapshot into recovery. Preserve that predictable recovery contract.
The operator requested a new train for explicit upgrade-and-restart with SDK
support, then added Console current/available runtime version visibility.

UPG-001–004 propose one server-owned transition using the locally deployed core
and enabled App selection, not automatic GitHub updates or a client-side
stop/start pair. Preflight and freeze the target, retain identity/persistent
launch data, advance generation, honor shutdown policy and recover durable
transition phases. Version UI must distinguish Manager identity from actual
runtime pins. No automatic rollback of App-mutated persistent data is promised.
See [the proposed train](runtime-upgrade-release.md). This does not unlock the
current `0.6.0-rc.1` UAT train or authorize implementation/deployment/publication.

## 2026-09-10 — Separate Kate and KWrite packages with discovered D-Bus control

The operator requested two templates, `kate` and `kwrite`, and verification of
how their control information is obtained and reported. Local 23.08.5 tests
proved distinct PID-owned service prefixes but the same
`org.kde.Kate.Application` interface. Kate requires `--block --startanon` to
avoid daemonized PID capture/reuse; KWrite runs foreground without those flags.
Four simultaneous test processes passed real file/text readback and existing
private status-helper submission. This supports CONN-001 integration without
App-specific Manager/SDK code. Do not advertise UNO-equivalent document editing
or assume dynamic Qt action paths are stable control APIs. See
[research](kate-kwrite-control-research.md); KTE-001/KWR-001 remain proposed,
with real App Package and lifecycle acceptance still pending.

## 2026-09-10 — Lock runtime upgrade and KDE editor train

The operator locked UPG-001–004, KTE-001 and KWR-001 for Core `0.7.0-rc.1`
and SDK `0.24.0`, with local 1991/2992 deployment after verification. This
supersedes the proposal-only state above, not the invariant that ordinary
restart retains pins. No sandbox or publication is authorized.

One private per-runtime manifest stores frozen target Package/component identity
and stopping/launching/completed/blocked/failed phase. A generation plus target
revision guards POST; no second database or client-side stop/start transaction.
Recovery reconciles intent before ordinary runtime adoption. Failed transitions
do not automatically fall back to older packages or retry managed creation.
Cancellation stops waiting, not an accepted server transition. Clients reconcile
after ambiguous errors instead of resubmitting destructive requests. The public
version projection contains identity hashes, not private component paths.

Both KDE packages verify the launched process's bus owner, control signatures and
visible window before publishing private descriptors. Their no-save policy also
applies to the session EXIT/TERM trap because a forced Manager stop bypasses the
graceful driver. Local real-App testing exposed KDE retaining modified documents
after SIGTERM; the trap must terminate its own editor with SIGKILL, not wait for
systemd's default 90-second stop timeout. This does not change other App policies.

The new semantic-version dependency uses `golang.org/x/mod v0.40.0`, not the
previous indirect v0.39.0. The source scanner did not find reachable vulnerable
calls, but the stripped-binary gate rejected v0.39.0. Both Go advisories identify
v0.40.0 as fixed: [GO-2026-6179](https://pkg.go.dev/vuln/GO-2026-6179) and
[GO-2026-6180](https://pkg.go.dev/vuln/GO-2026-6180). Keep both gates and ship
the dependency's BSD license in archive, system and user installations.

Final recovery review found that a pending startup upgrade could fail before
stopping the old session without registering its observer. Restore session exit
observation and existing host policy timers for a verified surviving session,
as already done when loading a previously failed/blocked record. Regression
tests cover target validation, shutdown veto and cleanup failure survivors.

## 2026-09-10 — Runtime upgrade candidate deployed locally

Exact hosted candidate `a3f4a2569d4f` (`0.7.0-rc.1`, SDK `0.24.0`) passed
the portable release gates and the full exact-archive acceptance suite, then
was deployed to local 2992 followed by 1991. Both endpoints passed actual
editor, private connection, browser resize/IME/reconnect and no-save checks.
Existing selectors were retained and independent Kate/KWrite selectors added.
Console DOM verification confirmed old desktop/current versus new available
identity without invoking either destructive action. Existing desktop pins,
loopback-only listeners, page policy and token files remain unchanged.
Live XFCE upgrade and native browser UX are not claimed as tested; Human UAT
is pending. No sandbox deployment or publication occurred. See
[evidence](private-history.md).

## 2026-09-10 — Proposed trusted Console connection inspector

CONN-002 records the approved direction for a read-only Connection info panel
using CONN-001, not a second API or protocol-control proxy. This proposal extends
the trusted consumer set to an explicitly authorized operator Console; ordinary
Viewers remain excluded. The Manager-wide capability is manually supplied and
kept only in panel memory, never automatically exposed by the server. The page
and same-origin scripts must be trusted. Lifecycle changes invalidate displayed
snapshots and late responses. Only existing descriptor fields are promised;
IBus connection discovery is not currently part of CONN-001. See the
[proposed next train](console-connections-release.md). Implementation and
deployment are not locked; existing candidate bytes and evidence remain unchanged.

## 2026-09-10 — Add IBus discovery to the proposed connection train

The operator approved CONN-003 alongside CONN-002. This supersedes the proposed
inspector's existing-fields-only scope for IBus, not its prohibition on guessing
addresses or executing controls. Source inspection confirms the shared input
helper starts a per-runtime IBus even with user-home's shared user D-Bus.
Record actual launch metadata and validate daemon/socket identity before adding
the optional private descriptor field and SDK support. Legacy missing metadata
remains unavailable; malformed/stale metadata fails closed. No lifecycle-layer
split, automatic runtime replacement, public exposure or new control service
is authorized by this requirement. See the [updated proposed train](console-connections-release.md).

## 2026-09-10 — Lock Console and IBus connection train

The operator locked CONN-002/003 for development, tests and local 1991/2992
deployment. Target Core `0.8.0-rc.1` / SDK `0.25.0`, unchanged App versions.
This supersedes the proposal-only authorization above. Existing runtimes and
page/token/listener policies remain intact; no sandbox or publication approval.
The private IBus launch record carries generation, PID and process start time;
the Manager checks session cgroup, socket ownership and Unix peer credentials.
The Console uses a separate read-only inspection model, not Viewer credentials
or diagnostics; close and lifecycle invalidation discard sensitive snapshots.

## 2026-09-10 — Console and IBus candidate deployed locally

Candidate `c64d1857da26` passed hosted gates and the full exact-archive suite,
including IBus protocol reads, browser Console checks and a disposable-UID
XFCE session. The latter used unchanged shipped drivers with only fixed display/
ports relocated to avoid the occupied desktop. Its cleanup initially exposed
an asynchronous user-service stop; the harness now waits for that service and
its processes before removing its unique account/home. Browser tests also found
and fixed the queued close-event/rapid-reopen race. Required hostile-text
assertions and managed legacy inspection were additionally verified against the
unchanged deployed candidate; those follow-ups change tests, not shipped code.

Local 2992 then 1991 were deployed without changing selectors, access policy,
token files or existing runtime pins. Both endpoints passed six real App IBus
queries and original SDK 0.24.0 compatibility. The existing desktop correctly
reports legacy IBus metadata absence; inspection does not retrofit or restart it.
No sandbox or publication occurred. Native permission UX and Human UAT remain
pending. See [evidence](private-history.md).

## 2026-09-10 — CONN-004 uses Manager authentication for connection reads

Supersedes the separate connection-read capability requirement in CONN-001/002.
At operator request, API, SDK and Console no longer require a dedicated token.
Normal Manager authentication and same-origin enforcement remain; metadata,
generation, process and socket validation are unchanged. No per-runtime access
is introduced: auth-mode=none makes descriptors readable to reachable callers.
The legacy token-file option is accepted but ignored to keep existing service
units startable; it no longer protects reads. No deployment is part of this edit.

## 2026-09-10 — Deploy token-free connection reads locally

The operator subsequently authorized both local deployments. New immutable
Core 0.8.0-rc.2 / SDK 0.25.1 candidate a96b7bd51435 passed clean-clone local
release-ci and full exact-archive acceptance. A stale token variable in a test
assertion was corrected and the entire E2E suite rerun against unchanged bytes.
2992 then 1991 passed six-App no-token reads, real IBus protocol queries and
SDK compatibility. Console DOM passed on the candidate and deployed 1991.
Existing desktop ID/generation/pins and service/App configuration were retained.
Legacy token configuration remains on disk but is ignored. No sandbox or GitHub
publication; Human UAT pending. See
[evidence](private-history.md).

## 2026-09-10 — CONN-005 binds Console to its build-matched SDK

The operator's failing Console produced no connections request and its default
SDK import was 0.24.0, while a cache-busted import loaded 0.25.1 and successfully
read the same instance. This proves a mismatched client graph, not a failing
Edge connection descriptor; it does not identify which cache served the old entry.
Inject the SDK bundle filename after its build and before Console bundling.
Resolve that immutable sibling relative to import.meta.url, preserving proxy
prefixes. Console content/hash now changes whenever its SDK filename changes.
Keep /sdk/index.js for external consumers; no fallback to a mismatched version.
This does not force already-open pages to reload or cure a cached Console entry.

Regression: check the manifest/bundle binding in make check. The live browser
test tests/app-package/check-console-sdk-cache.mjs primes an obsolete module
entry in the same document before loading the actual built Console, tests both
root and nested paths, and asserts a matching SDK fetch plus successful reads.
It requires Chrome and a local ready fixture runtime; only GETs reach its Manager.

## 2026-09-10 — rc.3 local deployment and singleton smoke-test incident

Both Managers now serve the rc.3 artifact and matched Console/SDK. Full candidate
suite coverage passed across runs after moving the cache test off a 60-second
editor fixture onto an independent six-hour browser fixture; shipped code did
not change. Manager deployment preserved both existing runtime IDs/generations.

The subsequent 1991 smoke script incorrectly treated a singleton create response
as a new test-owned runtime. It stopped existing edge-EXAMPLE at 09:32:17 UTC.
The operator was notified immediately after identifying this. The persistent
default profile directory remains, but no runtime recreation is authorized or
performed yet; unsaved browser state is not guaranteed recoverable. XFCE remains
running unchanged. Runtime-preservation acceptance is failed, not passed.
Future smoke tests must skip pre-existing singleton templates and independently
exclude every pre-existing ID from cleanup ownership. See the alignment runbook
and [failed alignment evidence](private-history.md).

## 2026-09-10 — Accept UAT and authorize stable 0.8.0 publication

The operator accepted rc.3 UAT and requested a formal GitHub release. Promote
the current combined document, upgrade/KDE and connection train to stable 0.8.0;
SDK remains 0.25.1 and App versions remain unchanged. Runtime source and built
browser assets must match the accepted candidate; stable version metadata and
the isolated cache-test fixture correction are not new product behavior.
Publish the exact successful hosted candidate after local archive acceptance,
without rebuilding it for tagging. No additional deployment, gateway change or
Edge recreation is authorized. The singleton-test incident and failed runtime
preservation evidence remain recorded, independently of Human UAT acceptance.

## 2026-09-10 — Publish stable 0.8.0 unchanged from its hosted candidate

Annotated v0.8.0 identifies c097bbcdb032. Hosted Verify 34472005167 and candidate
34472004424 passed. The downloaded candidate passed all exact-archive suites,
including isolated cached SDK root/subpath tests and disposable-user XFCE.
Release 34473201571 uploaded that same artifact without rebuilding. Independent
download, checksum/VCS/secret checks and byte comparison passed. GitHub reports
Latest, non-draft, non-prerelease. No local/sandbox deployment, gateway change or
Edge recovery occurred. See [publication evidence](private-history.md).

## 2026-09-10 — Align eight endpoints to formal 0.8.0

The operator subsequently authorized deployment to all environments. Local
1991/2992, test-host-a 1991/2991 and test-host-c/03/07/10 1991 now use the published
0.8.0 artifact and SDK 0.25.1. Two Manager starts per endpoint preserved all
active runtime identities, generations, session states and component/App pins.
Only Managers and enabled catalogs changed; no application was recreated.
Stopped in-memory history entries disappear normally on Manager restart;
they are not active runtime losses. Existing test-host-c stopped and test-host-d
shutdown-blocked sessions remain unchanged. Read-only running-session
connection checks succeeded. Direct private HTTP access remains blocked from
the build host; container-loopback checks passed. No gateway/firewall mutation.
See [alignment evidence](private-history.md).

## 2026-09-10 — Release stopped allocations during explicit upgrade (UPG-002)

The authorized sandbox runtime upgrade exposed a self-collision on fixed
display :1. PreserveRuntime leaves the record restarting after process cleanup;
ordinary restart excludes its own record via pinned allocation, but upgrade
allocates the new template without that exclusion. The old restarting record
therefore falsely reserves the display. test-host-c/03 stopped successfully but
failed to relaunch; the remaining sandbox upgrades were paused.

After successful cleanup only, mark the old runtime stopped and durably record
that state with the launching upgrade phase. Desired running intent and the
frozen target remain recoverable. Do not hide records, bypass real socket checks,
force shutdown, or change ordinary restart pins. Regression tests exercise the
actual allocator, durable state, foreign owners and live listeners; the local
managed-editor E2E now uses a fixed display and verifies application readiness
and connection metadata after upgrade.

## 2026-09-10 — Authorize 0.8.1 hotfix publication and fleet recovery

The operator explicitly requested packaging, formal GitHub release, deployment
to all eight existing endpoints, then recovery and completion of sandbox runtime
upgrades. Scope is the UPG-002 fixed-allocation correction; SDK 0.25.1 and all
App Packages remain unchanged. This is direct hotfix publication authorization,
not a claim of new human UAT. Hosted candidate and exact-archive local E2E must
pass before publication. Preserve all deployment policies, stage immutable
0.8.1 directories, then resume failed upgrades through the generation/revision
guarded API. Do not force blocked sessions without additional authorization.

## 2026-09-10 — Publish/deploy 0.8.1 and recover failed fixed-display upgrades

Hosted Verify 34488317932, candidate 34488317268 and Release 34489759398
passed for 7c252209b250. Complete exact-archive local E2E passed, including
fixed-display managed upgrades and disposable-user XFCE. Published Latest
v0.8.1 was independently verified byte-identical to that candidate. All eight
Managers were aligned without configuration changes. The guarded upgrade API
then recovered test-host-c/03 to 0.8.1; real desktop/RFB/IBus/connection checks
passed. test-host-a XFCE refused graceful shutdown, so the remaining runtime
batch was paused without force. This is a shutdown-policy blocker, not another
allocation failure. See [evidence](private-history.md).

## 2026-09-10 — Complete sandbox runtime upgrade with explicit force approval

The operator authorized force after test-host-a's graceful shutdown blocked.
Guarded upgrade requests with force=true upgraded test-host-a XFCE/Firefox and
test-host-h/10 XFCE to 0.8.1. Already-current test-host-c/03 were skipped. All six
runtimes are running/ready with completed upgrades and no remaining errors;
the four restarted applications passed actual RFB/IBus/connection verification.
Profiles and IDs remain unchanged. Host forceAfter policy and local runtimes
were not changed. See [completion evidence](private-history.md).

## 2026-09-10 — Propose package-owned actions and browser openUrl

The operator requested adding the agreed direction to the next release train;
this records requirements only, not implementation or a locked release. Add a
generic Manager/SDK invocation contract while App handlers own Firefox BiDi
and Edge CDP operations. This extends the earlier Agent-only control design
for declared bounded actions; CONN-001/getConnections remains read-only and
raw socket proxying remains excluded. Existing singleton create/startUrl
behavior is unchanged. Default new-tab navigation requires an already-ready
session, generation validation, lifecycle coordination, bounded execution and
explicit external BiDi ownership handling. No automatic retries, forceful
controller takeover, generic shell API or new Driver HTTP service. Core/SDK/App
versions and ABI compatibility are not yet locked. See
[ACT-001–007 and proposed train](app-actions-release.md).

## 2026-09-10 — Add Console action testing to the proposed train

The operator added ACT-008: a template-neutral Console panel discovers pinned
actions, collects parameters and invokes the public SDK with explicit user
intent. Show safe structured results/errors, pending and ambiguous outcomes;
guard against duplicate clicks and stale multi-window/lifecycle responses.
This supersedes the initial train's exclusion of a Console action input UI,
but does not authorize package editing, arbitrary commands or kiosk controls.
Console-disable and Manager auth policies remain unchanged. The train is still
proposed, not locked or implemented. See [updated train](app-actions-release.md).

## 2026-09-10 — Lock and implement generic package actions

The operator locked ACT-001–008 for local 1991/2992 UAT only. Core 0.9.0-rc.1,
SDK 0.26.0, Firefox 2.2.0 and Edge 1.1.0 implement optional App Package V1
actions. This supersedes the proposed status above, not accepted earlier
lifecycle decisions. Old packages remain valid; old Managers reject new fields.

Capability discovery uses the runtime pin. Execution validates sealed content,
generation and the canonical connection descriptor; declared handlers receive
bounded JSON directly, with a small graphical environment and no shell or
caller-supplied endpoint. Shared actions affect every viewer. Same-UID trusted
package code remains outside a hostile-code sandbox. Process-group cancellation
and join precede lifecycle replacement; ambiguous outcomes never auto-retry.
Firefox owns and releases only the BiDi session it created. The Console uses
the public SDK and clears transient input/results on close or target change.

Real repeated Edge calls exposed Python's imported-helper bytecode cache
altering the sealed package after the first call. Disable bytecode creation in
the action environment and browser handlers; keep content verification strict.
See [contract and verification](app-actions-release.md). Existing user runtime
pins and sandbox services are outside this deployment authorization.

## 2026-09-10 — Bound input reads and allow owned protocol cleanup

ACT-005 review found that reading a request body under the lifecycle lock
would allow a slow upload to block unrelated operations. Read the bounded body
with a five-second HTTP deadline before taking that lock; a blocked-reader
regression proves other action discovery remains responsive.

A real Firefox experiment confirmed WebSocket disconnection does not itself
end a BiDi session. Cancellation therefore sends SIGTERM with a four-second
cleanup allowance before force kill. Firefox's handler ends only the session
associated with its own WebSocket, including interrupted session.new replies;
it never cleans a foreign controller. Parent death also signals the handler.
Real injected-delay tests cover cancellation, Manager crash and successful
subsequent action; a TERM-ignoring process group tests forced enforcement.
Cleanup is bounded best effort if the browser itself is unresponsive, not an
authorization to steal sessions or restart the application automatically.

## 2026-09-10 — Accept App Actions and authorize stable publication

The operator accepted local rc.1 UAT after separately authorizing forced
XFCE/Edge runtime upgrades, then requested formal `0.9.0` publication.
Promote without functional changes: SDK `0.26.0`, Firefox `2.2.0`, Edge `1.1.0`.
Stable metadata requires a new exact candidate and archive E2E before tagging;
publish those same verified bytes. Acceptance does not authorize deployment
or sandbox/runtime changes. The earlier pin-preservation evidence remains
historical, not a claim that the later approved upgrades preserved old pins.
See [human acceptance](private-history.md).

## 2026-09-12 — Keep idle RFB transport alive independently of input

test-host-k observations measured two RFB WebSocket closures after approximately
125 seconds without RFB data while the separate input connection remained
active. A later passive capture showed cloudflared closing its nginx connection
before nginx closed the origin connection. Cloudflare's internal terminating
component remains unconfirmed; its HTTP proxy timeout setting alone is not
proof of the WebSocket policy.

Implement RFB-001 in both Go RFB relays: send protocol Ping every 30 seconds,
with a five-second WriteControl deadline. Gorilla permits control writes
concurrently with the data writer; browsers answer Pong without SDK code.
Control frames do not enter the RFB stream or application byte counters. Join
the heartbeat worker on relay exit and close both endpoints on a failed Ping.
Do not introduce read/Pong deadlines: the relay's bounded queues can backpressure
the reader, so delayed Pong processing is not sufficient evidence of failure.
This is idle keepalive, not a new peer-liveness enforcement policy.

Preserve queue capacity, ordered lossless data, lifecycle policy and SDK retry
semantics. No application-specific activity or fake mouse input is used.
Local automated tests use an accelerated cadence and an idle read deadline,
covering repeated Ping/Pong, unchanged data and both endpoint shutdown paths.
Real Cloudflare validation requires a separately approved deployment; no
production services or gateway configuration were changed for this fix.

## 2026-09-16 — Propose LightView as a shared App Package

Status: LTV-001–006 proposed; target versions unassigned; train not locked or
implemented. The requested template follows Edge/Firefox's shared singleton,
persistent `default` profile, on-attach and six-hour vacancy policy, while using
LightView's native Unix JSON control socket rather than a generic TCP resource.

Keep the package boundary intact. The Driver chooses a private runtime-local
socket, verifies the visible window and a PID-matching native `status` response,
and publishes `{protocol,transport,socketPath}` through existing bounded private
CONN-001 application metadata. `getConnections()` already projects this opaque
descriptor for a current ready generation, so Core and SDK must not gain a
LightView-specific branch or socket proxy. A bounded `openUrl` action is public;
raw `eval` remains direct same-UID local-Agent control because it can access
signed-in page state.

The review used LightView 0.1.0 source documentation and ran its six real
Xvfb/WebKit integration tests successfully. This supports feasibility, not
RemoteXApp acceptance. Package, lifecycle, recovery, security, exact-candidate
and human-UAT gates remain required. See
[the proposed release design](lightview-app-package-release.md).

Operator follow-up locks low-memory behavior within the proposed template:
every Driver launch includes `--low-memory`, with no caller/instance override.
The current 384 MiB WebKit per-process pressure target is not a whole-runtime
hard cap; its image/media/WebRTC/WebGL/canvas feature reductions are accepted
and must be verified explicitly. This refines LTV-002 without authorizing the
train or changing the existing LightView installation.

The operator then locked LTV-001–006 for development and production-quality
local UAT. The train is App-only: `lightview@1.0.0`; Core `0.12.2` and SDK
`0.28.0` remain unchanged. Authorization covers package-only deployment to the
two loopback local environments after all gates pass, but not publication,
sandbox deployment or replacement of unrelated runtimes.

Implementation and local deployment completed the same day. Package-only
installation produced one immutable archive and activated identical bytes on
loopback 2992, then 1991 after the isolated smoke passed. The complete release
gate, 20-run shuffled soak, fuzz targets and LightView's 14-scenario real E2E
passed. Deployed checks proved Viewer/RFB/input, Unicode text, resize, private
connection metadata and bounded `openUrl`. The existing XFCE runtime was adopted
without changing its ID, generation, component processes or manifest digest.
Both local services retain their pre-existing Core `0.12.0-rc.2`; this proves
App ABI compatibility but is not a Core alignment. Human UAT is pending.

The local container blocks WebKitGTK's bubblewrap sandbox. For local UAT only,
the user manager supplies WebKit's explicit unsafe sandbox override plus
software rendering. This is an environment qualification, not App policy: no
override is present in the package, and production deployment requires a host
where the normal WebKit sandbox works. Publication and sandbox deployment remain
unauthorized. See [the durable evidence](private-history.md).

The operator accepted UAT and authorized formal release. Follow the existing
independent-App path: annotated `lightview-v1.0.0` on the accepted source commit,
with only the deterministic App archive and checksum as assets. The App tag must
not move the existing Core `v0.12.2` tag, replace the RemoteXApp Latest release,
or imply sandbox deployment. Verify downloaded bytes and manifest identity
before recording publication complete.

Formal publication completed through annotated tag `lightview-v1.0.0`, peeled
to accepted source commit `422cb0a2c12d`. GitHub serves only the deterministic
archive and checksum; independent download, checksum, byte comparison and
manifest identity checks passed. The App Release is neither draft nor
prerelease, and the repository's Latest Core release remains `v0.12.2`. No
sandbox deployment occurred. See
[publication evidence](private-history.md).

## 2026-09-12 — Accept heartbeat UAT and align every live runtime

The operator accepted local heartbeat UAT and explicitly authorized formal
0.9.1 publication, all eight established endpoints, and forced upgrades of
every live runtime including Edge. Publish the unchanged hosted artifact after
exact-archive tests; preserve SDK 0.26.0 and App Package identities. Manager
alignment remains distinct from runtime pin replacement. All seven live
runtimes were subsequently force-upgraded, attached and verified ready with
formal gateway bytes and periodic Ping/Pong; no stopped history was relaunched.
The two test endpoints had no live runtime. Existing network restrictions were
preserved. See [evidence](private-history.md)
for the temporary-account cleanup retry and resize-aware verifier correction.

## 2026-09-12 — Lock Viewer-local clipboard consistency (CLP-035–038)

Core 0.10.0-rc.1 / SDK 0.27.0 follows three rules: genuinely changed content,
one latest valid prompt per direction with revalidated consent, and explicit
choice for independent two-sided changes. This supersedes replaying every
unexpired offer on recovery; first observation is a manual baseline, while
unseen newer revisions can recover after reconnect. Apps remain unchanged.

Use SHA-256 identities across all supported representations and a session-bound
observed remote sequence, not cross-machine timestamps or a shared coordinator.
The additive upload sequence precondition and stale-accept check reject HTTP
409 before transferring outdated offers. Asynchronous native captures are
scoped to their session/owner epoch. New guarded SDK approvals require upgraded
runtime gateways; Manager selection alone cannot change an old runtime pin.

These are observed-state checks, not atomic OS compare-and-swap. Explicit
write-only manual transfer can replace an unknown local clipboard; automatic
transfer cannot infer authority from unreadable or unknown state. Required
read failures preserve the clipboard. See the [locked contract](clipboard-prompt-consistency-release.md)
for consent, race bounds and host application compatibility. Only local loopback 1991/2992
deployment is authorized; development/verification are in progress, with no
GitHub publication or sandbox rollout.

## 2026-09-12 — Validate and deploy clipboard consistency locally

Exact candidate `a8569d1e92de` passed clean-clone release-ci, all six
exact-archive E2E suites and post-deployment two-Viewer Mousepad/LibreOffice
checks on both loopback endpoints. The earlier worktree build lacked VCS
metadata and was rejected. E2E exposed explicit supplied uploads overwriting
the browser observation baseline; a further unit repro exposed old consent
surviving a generation update before socket closure. Both were corrected and
the final archive reran all gates before selection.

Stage both endpoints before selecting; verify two Manager starts, exact bytes
and unchanged config/App selectors/runtime pins. Existing XFCE generation 7
remains on 0.9.1 because restart/upgrade approval was not granted. Test-created
runtimes were stopped; new instances use 0.10.0-rc.1. Human UAT remains pending,
with no GitHub push/publication or sandbox mutation. See
[evidence](private-history.md).

## 2026-09-12 — Clipboard success receipts (CLP-039)

Successful notices are non-actionable, auto-dismissed receipts, not a second
consent prompt. Keep existing direction, expiry and retry semantics. SDK
`approve()` and `syncToLocal()` add an ephemeral `summary:{types,preview}`
to successful results, derived from uploaded items or actual browser write
receipts (including fallback), not advertised offer types. Bound plain-text
samples to 80 Unicode code points plus ellipsis, collapse whitespace/control
characters and render with textContent. Never interpret HTML/RTF as a sample
or add clipboard previews to offer events, snapshots or diagnostics. This is
a source follow-up; the already-tested/deployed rc.1 artifact is unchanged.

## 2026-09-12 — Clipboard receipt size and PNG dimensions (CLP-040)

Extend the ephemeral SDK transfer summary with `totalBytes` and
`representations:[{type,bytes,width?,height?}]`, derived from actual upload or
browser-write receipts. Sizes count encoded payload bytes per format, including
UTF-8 bytes rather than character counts. Read only PNG signature/IHDR metadata
(33 bytes), never decode a full image for a notice. Omit unavailable dimensions;
metadata is descriptive, not a substitute for existing image validation.
No payload or preview is added to offer broadcasts, snapshots or diagnostics.
Existing direction, consent and three-second notice duration remain unchanged.

## 2026-09-12 — Pre-consent clipboard previews (CLP-043, locked design)

Extend the locked clipboard icon train with preview-before-approval in both
directions. Unlike CLP-039/040 success receipts, previews describe offered content,
not a completed transfer. Keep samples and image data Viewer-local and ephemeral;
do not extend payload-free broadcasts or diagnostics. Existing permissions,
payload limits and source/destination consent revalidation remain mandatory.
Bind preview retrieval to the offer revision, discard stale results, bound text
and image resources, release object URLs, and never render HTML/RTF markup.
Unavailable previews must be explicit, not inferred from unrelated content.
Implementation and local 1991/2992 deployment are pending; no sandbox change or
publication is authorized by this amendment.

Implementation follow-up: reuse the existing repeatable, generation/revision-
guarded `/clipboard/offers/{id}/accept` payload retrieval for remote previews.
Despite the historical name, that endpoint does not write a browser clipboard
or consume the offer; keep actual writes in the existing consent path. Local
previews use the already captured offer payload, not another browser read.
PNG thumbnail decoding is capped at 16 MiB encoded / 4,194,304 pixels. Keep
metadata for larger images without decoding them. Permit blob images in the
shipped CSP for ephemeral object URLs; do not add blob script permission.
Embedding hosts must allow data/blob image sources to use the standard UI.

## 2026-09-16 — Formally align LightView 1.0.0 on local and test-host-a/01

Deploy the immutable public `lightview@1.0.0` App archive to local loopback
1991/2992 and test-host-a/01 production 1991. The initially installed Lightview
0.1.1 dependency was rejected before selector activation because it changes
the locked `--low-memory` media policy. Install the formal Lightview 0.1.0 host
release instead; do not weaken the Driver's version gate or silently broaden
LTV-002.

Stage the App without activation, switch each production selector under a
Manager-only restart and retain rollback state. Real Viewer startup, visible
ready status, same-UID Unix control, `openUrl`, cleanup and final Manager
adoption passed on every endpoint. Existing XFCE runtime identity, generation
and process IDs survived. Local listeners remain loopback-only. test-host-a 2991
was not authorized, its selector remains absent, and the container was not
rebooted. See the [deployment evidence](private-history.md).

## 2026-09-16 — Supersede the LightView host dependency pin with 0.1.1

Lightview 0.1.1 corrects the low-memory policy after real YouTube Music use
showed that disabling media APIs could crash WebKitGTK. LightView App Package
1.0.1 replaces the 1.0.0 driver pin with an exact 0.1.1 pin. Keep media,
MediaSource, encrypted media and WebAudio enabled; retain disabled automatic
images, WebRTC, WebGL and accelerated 2D canvas. This supersedes the earlier
0.1.0 dependency decision while preserving the exact-version fail-closed gate.

## 2026-09-16 — Advance the LightView host dependency pin to 0.1.2

Real pointer acceptance exposed a separate WebKitGTK 2.52 native fault when a
YouTube Guide entry performs user-gesture navigation. Lightview 0.1.2 routes
trusted YouTube link clicks through programmatic navigation. App Package 1.0.2
replaces the exact 0.1.1 pin with 0.1.2; all other lifecycle, control-socket and
low-memory requirements remain unchanged.

## 2026-09-16 — Align restricted-container sandbox state for LightView 0.1.3

Longer real-pointer acceptance after YouTube Guide navigation exposed a delayed
WebKitGTK native fault. The local container requires WebKit's sandbox override
because it cannot create the user namespace used by bubblewrap, while Lightview
still explicitly enabled sandboxing on its WebKit context. Lightview 0.1.3 makes
the context state follow that process override. App Package 1.0.3 advances the
exact host dependency gate from 0.1.2 to 0.1.3; browser policy, lifecycle and
the private control contract remain unchanged.

## 2026-09-16 — Move YouTube navigation into Lightview's UI process in 0.1.4

Extended acceptance showed that the 0.1.3 page-side redirect could still hit a
delayed WebKitGTK fault after several successful Guide navigations. Lightview
0.1.4 passes trusted YouTube link targets over a native script-message channel
and starts the replacement load from the GTK UI process. App Package 1.0.4 pins
that exact host version. Three real-pointer Guide → Music → Home cycles and a
45-second idle period passed with the existing persistent desktop profile.

## 2026-09-16 — Select shared-memory WebKit rendering for Lightview 0.1.5

Matched WebKitGTK debug symbols identified the video crash as a null dereference
in `AcceleratedBackingStore::update()`. The local environment used
`WEBKIT_DISABLE_DMABUF_RENDERER=1`, which leaves WebKitGTK 2.52 without a buffer
transport when YouTube creates its first composited video layer. Replace it with
`WEBKIT_DMABUF_RENDERER_FORCE_SHM=1`. Lightview 0.1.5 also translates the legacy
setting internally, and App Package 1.0.5 pins that exact host version. Real
pointer playback advanced beyond 60 seconds at ready state 4 without error.

## 2026-09-16 — Make shared-memory rendering and web codecs deployment defaults

Sandbox acceptance found that clean sessions inherited no renderer override, so
Lightview 0.1.5 could still choose the unusable container DMABUF path. Lightview
0.1.6 defaults to `WEBKIT_DMABUF_RENDERER_FORCE_SHM=1` while preserving an
explicit operator value. A second live check showed that the sandbox player
stayed alive but rejected a stream because only the GStreamer base/good plugins
were installed. App Package 1.0.6 pins Lightview 0.1.6 and adds
`gstreamer1.0-plugins-bad` plus `gstreamer1.0-libav` to the Ubuntu host package
list. Acceptance requires video time to advance, not only successful page load.

## 2026-09-16 — Propose fail-closed Edge stale-profile-lock recovery

One sandbox could not start Edge because its persistent profile retained
Chromium singleton links naming a different sandbox host, a stale PID and a
missing `/tmp` socket. The affected sandbox had no such PID, socket, profile
user or Edge CDP listener.
Moving only those three links to a private quarantine restored a real Viewer,
visible Edge readiness, CDP 1.3, connection metadata and `openUrl`; cookies and
the remaining profile were untouched. This establishes the incident cause but
is not yet a product implementation.

Add proposed EDGE-005 to the next release train. Cleanup belongs in the Edge
Driver because Chromium profile-lock semantics are App-specific. Require three
independent stale signals—invalid owner identity, unavailable socket and no
exact profile user—before quarantine. Never treat age, hostname difference or
PID absence alone as sufficient. A proven live owner fails closed. Core and SDK
remain generic, and implementation, release and deployment stay separately
gated.

## 2026-09-16 — Add reviewed latest-release catch-up for Lightview

Add proposed LTV-007 to the next train. “Latest” is resolved only when the train
is locked, then converted into an immutable exact tag and checksum; production
never follows a moving release pointer or accepts arbitrary higher versions.
GitHub currently resolves to formal Lightview v0.1.6, whose public notes cover
shared-memory WebKitGTK rendering for restricted containers while retaining the
native navigation and sandbox-state fixes. The RemoteXApp target is therefore
`lightview@1.0.6` pinned to host Lightview 0.1.6, subject to full review and
acceptance rather than automatic compatibility.

Existing local commits already contain a 1.0.6 candidate and dependency notes,
but they are ahead of remote main and are not a formal RemoteXApp App release.
The train must independently verify the public upstream artifact, reconcile the
changed low-memory media contract, prove required codecs and sustained playback,
rerun the complete package lifecycle matrix and obtain human UAT before any
publication or deployment.

## 2026-09-16 — Lock EDGE-005 and LTV-007 for local UAT

The operator locked the App-only train for implementation, production-quality
testing and deployment to local loopback 1991/2992. Targets are `edge@2.0.2`
and `lightview@1.0.6` pinned to formal Lightview 0.1.6. Core and SDK remain
unchanged. EDGE-005 uses serialized, mode-0700 quarantine, retains the newest
four validated Driver-owned records, and fails closed for live or ambiguous
owners or unknown quarantine content. LTV-007 verifies exact upstream
release provenance plus the full existing browser/control/lifecycle contract
and sustained media playback. Human UAT is the terminal goal; publication and
all sandbox deployment remain unauthorized.

## 2026-09-16 — Qualify the local EDGE-005 and LTV-007 UAT candidate

The App-only candidate is installed on both loopback environments with exact
selectors `edge@2.0.2` and `lightview@1.0.6`; no Core or SDK bytes changed.
Deterministic packaging, the complete source regression suite, real browser
actions and the full LightView lifecycle matrix passed. Both deployed Apps
returned ready connection descriptors and completed `openUrl`.

A deployed Edge test seeded a foreign-host singleton trio while three retained
records already existed. Pre-launch recovery quarantined the residue, CDP
became ready, and post-exit cleanup rotated the oldest structurally validated
record while retaining exactly four. This exposed and corrected an earlier
fail-after-four design before UAT. The pre-existing desktop runtime survived
the Manager restart without a runtime restart. The candidate is ready for
human UAT; publication and sandbox deployment remain separately gated.

## 2026-09-17 — Accept EDGE-005 and LTV-007 for formal publication

The operator accepted the local UAT candidate and authorized formal GitHub
publication. Publish Edge 2.0.2 and LightView 1.0.6 as separate immutable App
Package releases from one accepted source commit, using annotated App tags and
the exact locally qualified archive bytes. Core 0.12.2 and SDK 0.28.0 remain
unchanged, so no Core tag or Latest change is part of this train. Publication
does not authorize sandbox deployment.

## 2026-09-17 — Publish Edge 2.0.2 and LightView 1.0.6

Formal independent App releases `edge-v2.0.2` and `lightview-v1.0.6` were
published from the shared accepted source commit. Each annotated tag publishes
only its deterministic App archive and checksum. Fresh GitHub downloads match
the UAT bytes and manifests, neither release is a draft or prerelease, and the
Core Latest marker remains on `v0.12.2`. Publication makes no deployment or
runtime-upgrade claim.

## 2026-09-17 — Align the formal Edge and LightView App releases

The operator authorized fleet alignment and required affected RemoteXApp
runtimes to restart after upgrade. The exact formal Edge 2.0.2 archive was
staged and transactionally selected on both local endpoints, test-host-a
production/test and test-host-b/02/03/07/10 production. LightView 1.0.6 was
verified only on its existing local and test-host-a/01 footprint; no new
LightView footprint was created.

Every changed Manager passed two starts and durable adoption. Selector
activation alone does not replace a retained singleton pin, so the sole old
Edge runtime was explicitly upgraded and restarted without force. Its real
RFB attachment reached ready state and returned valid CDP metadata; `openUrl`
also passed. Unrelated runtimes were not restarted. Local listeners stayed on
loopback, sandbox policy stayed unchanged, no container reboot occurred and
remote storage functional tests remained skipped during maintenance. See the
[alignment evidence](private-history.md).

## 2026-09-17 — Transfer sandbox deployment ownership

The operator superseded the repository's previous deployment workflow. The
RemoteXApp project now ends at project-owned test validation, immutable GitHub
publication, and a complete release handoff. The sandbox project exclusively
owns sandbox deployment, runtime restart/upgrade, rollback, alignment, and its
deployment evidence.

Accordingly, “align” or “对齐” is no longer an executable instruction in this
repository. It requires a clarifying question about why alignment is needed,
the intended result, target set, release identity, and owning project. This
prevents publication approval from being mistaken for infrastructure-change
approval and keeps product release evidence separate from sandbox operations.

## 2026-09-17 — Add exact Lightview 0.1.7 compatibility

The operator requested Lightview 0.1.7 support. Because `lightview@1.0.6` is an
already-published immutable App Package and its version gate intentionally
fails closed, the replacement is `lightview@1.0.7`, not an in-place edit or an
open-ended range. It accepts exactly host Lightview 0.1.7.

The reviewed one-commit upstream delta keeps images enabled under
`--low-memory` and adds prompt-free, conflict-safe downloads to the runtime
user's standard Downloads directory. This behavior does not add a RemoteXApp
Manager action or expose the private control socket. The formal upstream
archive and installed local binary match their recorded SHA-256 identities.
Core and SDK are unchanged. Local test-environment UAT, publication, and the
sandbox project's deployment remain separate later gates.

## 2026-09-17 — Accept LightView 1.0.7 for formal publication

The exact upstream archive, tag and installed binary identities were verified.
The deterministic App archive, complete source suite, Go race and vulnerability
checks, 14-scenario isolated RemoteXApp Viewer/control/lifecycle E2E and all
seven upstream integration tests passed. The first upstream integration attempt
correctly exposed this build container's known bubblewrap restriction; the
documented local-only WebKit sandbox override then passed every test, including
images under low-memory mode and conflict-safe automatic downloads. The App
Package contains no such override.

The operator explicitly authorized immediate formal GitHub publication without
a separate interactive UI-UAT claim. Publish annotated `lightview-v1.0.7` with
only the deterministic archive and checksum. Core, SDK and endpoints remain
unchanged; sandbox deployment belongs to the sandbox project.

## 2026-09-17 — Publish LightView App Package 1.0.7

Annotated tag `lightview-v1.0.7` peels to accepted source commit
`ba0f5e53e617`. The formal GitHub release contains only the deterministic App
archive and checksum. An independent fresh download passed its checksum, was
byte-identical to the tested archive, and reported `lightview@1.0.7` with App
Package ABI V1. The release is neither draft nor prerelease; Core `v0.12.2`
remains GitHub Latest. Publication did not deploy or upgrade any endpoint. See
the [publication evidence](private-history.md).

## 2026-09-18 — Lock exact Lightview 0.1.8 compatibility

The operator requested alignment with the newest formal Lightview release and
immediate formal publication after validation. Create immutable
`lightview@1.0.8`; do not broaden or rewrite 1.0.7. The Driver accepts exactly
host 0.1.8 and makes its new WebKit recovery state part of readiness: engine
state must be ready, generation positive, low-memory pressure target 384 MiB,
and last-resort WebKit-process threshold 3072 MiB.

Keep the RemoteXApp boundary deliberately narrow. Upstream soft/hard reset,
mode switching, detailed telemetry, version dialog and raw automation remain
same-UID Unix-socket capabilities. `openUrl` remains the only Manager action,
and Core, SDK, descriptor schema, template identity, persistent profile and
six-hour detached lifecycle remain unchanged. Acceptance must prove reset
preserves the LightView main PID, socket inode and profile while page state is
discarded. GitHub publication is authorized after the exact-artifact and full
release gates; endpoint deployment remains with the sandbox project.

## 2026-09-18 — Accept LightView App Package 1.0.8 for publication

The exact upstream annotated tag peels to `8810098d2f68`; its public archive,
checksum, LightView binary and reported WebKitGTK identity match the reviewed
candidate. Contract and deterministic-package tests, all repository source,
race, coverage and vulnerability gates, and 15 isolated real Viewer/control/
lifecycle scenarios passed. Soft and hard reset preserved the LightView PID,
socket inode and persistent profile while incrementing WebKit generation.

The upstream download test was intentionally audited rather than waived. Its
file-exists-only assertion intermittently read the destination between file
creation and write completion. The race reproduced independently; two focused
runs passed and one failed at zero bytes. In a temporary uncommitted test copy,
waiting for the browser's own `downloads_active=0` signal made the complete
nine-test integration suite pass with exact content verification. This changes
no shipped source. The evidence supports product acceptance while retaining the
test-race limitation in release records. Formal App-only GitHub publication is
authorized; no endpoint deployment follows from it.

## 2026-09-18 — Publish LightView App Package 1.0.8

Annotated tag `lightview-v1.0.8` peels to accepted source commit
`9e92c5d66a63`. The formal GitHub release contains only
`lightview-1.0.8.tar.gz` and its checksum and is neither draft nor prerelease.
A fresh download is byte-identical to the accepted candidate, verifies SHA-256
`8af626a664bf335481ad8b7094b0d3f98e18dd6acfa948b17abcc89f5aedbcb7`,
and reports App content seal
`deb929ce4ed3a2c333827dba268543aa2c3863e27c0b55f3ddb5fad0d02f42e2`.
Core `v0.12.2` was restored as repository Latest after GitHub's automatic
selection considered the newer App release. Publication made no endpoint or
sandbox change.

## 2026-09-18 — Plan runtime idle lease and single-server Coordinator

The operator requested recording the discussed design in the next train, with
later features in release pending. IDL-001–004 and RTC-001–004 are planned,
not locked or implemented. An explicit runtime lease extends the effective
vacancy deadline without RFB attachment, synthetic activity or a Driver hook.
Existing stop/exit/managed-state/upgrade authority remains intact. Renewal must
fence timer callbacks and generation changes; it must not append a second
timeout after expiration or revive a stopped App.

RemoteXAppCoordinator is an optional SDK owner of runtime observation and
keepalive interests for one server and multiple Viewers/same-origin Tabs.
Observation does not imply keepalive; RFB disconnect does not release an
explicit interest. Release/destroy affects owned interests only. Keep current
Manager/Client standalone behavior and CLP-018 Viewer-local clipboard logic.
Namespace records by server/base-path/login identity for future growth.

The host application currently needs one server. Multiple concurrent servers (RTC-005), reliable
external background ownership (RTC-006) and server/user-scoped shared audio
(AUD-001) remain pending. Audio eventually shares one bidirectional connection
per server/client scope rather than following runtime generation. Do not
implement audio routing or microphone ownership in this train.

Cross-Tab leadership and short claim TTLs alone cannot guarantee survival of
browser freezing. Finalize bounded stale-interest retention, capability
fallback and cadence before lock; document the crash/freeze tradeoff and test
actual suspension. No guarantee of indefinite browser-background keepalive is
made. See [train design](runtime-coordinator-release.md) and
[release pending](release-pending.md). This records planning only and changes
no version, deployment, runtime or publication state.

## 2026-09-30 — Lock standalone/runit selected-user release train

The operator authorized the next Core train for an explicit standalone/runit
backend, deployment as an existing non-root selected UID, and host-controlled
default-XFCE fixed display/RFB/gateway allocation. This does not change the
current 0.13.1 publication train. Existing `install-system.sh --user` already
selects a real account, but depends on its systemd user manager; Core lifecycle
and manifest adoption still encode systemd units and `/run/user/<uid>` paths.
The new backend cannot be a runit service wrapper alone. Runit normally
restarts an exited `run` process, whereas RemoteXApp must distinguish natural
App exit, stop-session and crash. Preserve Manager-crash adoption, process
identity, shutdown refusal/enforcement and pinned upgrade semantics behind a
backend interface; keep systemd as the default and API/SDK unchanged.

On standalone test host, `sandbox` (selected non-root UID) is non-sudo, and the runit-supervised account
D-Bus answered a same-UID protocol request on 2026-09-30. The platform's X
display `:1` is occupied; do not stop it or remove its lock. A fixed alternate
allocation must be controlled by the administrator, not the instance caller.
The standalone test host project owns packages, account-bus/platform supervision and host
preparation; this repository owns the release and exact-artifact qualification.
See [locked design](standalone-runit-release.md). No implementation, package
installation, service change or deployment is claimed by this entry.

## 2026-10-01 — Retire session leaf before terminal state

standalone test host RC.4 qualification showed that a natural Mousepad exit published
`sessionState=stopped` and App status `exited`, but left an empty standalone
session cgroup for more than 20 seconds. It held a descendant-quota slot until
the whole runtime was forced to stop. RC.4 was rejected and host activation
rolled back. Explicit stop already removed the leaf; the observed-exit path
skipped that cleanup. The replacement path now stops the exact session
component and removes its stale runtime/IPC files before publishing clean or
failed terminal state. It preserves the Driver's `exited` status for clean
exit and does not stop the server for a `stop-session` policy. If cleanup
fails, it records a failed session rather than falsely reporting a completed
clean exit. Blocked shutdown continues through its existing completion path.
This supersedes only the observed-exit cleanup behavior in the 2026-09-30
standalone decision; API, App ABI and systemd defaults remain unchanged.

## 2026-10-01 — Reconcile managed state after standalone server loss

RC.5 standalone test host fault injection killed the exact owned server-Driver cgroup.
The standalone component monitor stopped the runtime and removed every
component leaf within about 2.4 seconds, but the managed registration kept
`observedState=running` and exposed a stopped runtime for over 25 seconds.
Its cgroup observer watches VNC/gateway, not the server Driver; the remaining
five-minute safety sweep was the only reconciliation trigger. RC.5 was
rejected and host activation rolled back. After scoped teardown, the
standalone monitor now reconciles the associated managed registration while
holding the existing lifecycle lock. A desired-running registration can
recover its pinned runtime promptly; failed teardown durably reports a failed
managed state instead of false health. Anonymous runtime behavior is
unchanged. This extends RUN-005 without changing the public API or App ABI.

## 2026-10-07 — Pin Go 1.27.1 for the Core 0.14.5 train

The locked [Go toolchain train](go-toolchain-0.14.5-release.md) supersedes only
the exact Go 1.26.8 build invariant in the 2026-09-04 development-quality
decision. Source, CI and all four candidate binaries must use Go 1.27.1.
Retain the Go 1.26.0 minimum directive and unchanged SDK/App versions.
Source and binary vulnerability gates, build-once candidate identity and
exact-artifact E2E remain mandatory. Human UAT is pending; this decision
authorizes development and project-owned local UAT preparation, with formal
publication and downstream deployment separately recorded.

## 2026-10-21 — Supersede the Go 1.27.1 build pin with Go 1.27.3

The required vulnerability gate found 11 reachable standard-library issues in
Go 1.27.1. The highest required fix is Go 1.27.3 (GO-2026-6809). Supersede only
the exact compiler pin in the 2026-10-07 decision: current source, workflows
and candidate verification use exact Go 1.27.3. Retain the Go 1.26.0 minimum,
SDK/App versions and fail-closed source/binary scans. Preserve historical
qualification facts; require a fresh candidate and renewed human UAT before
Core 0.14.5 publication. This prerequisite changes no deployment or runtime
restart authorization.

## 2026-10-21 — Track development through Issues and pull requests

Use [Issues and PRs](development-workflow.md) for work state and review, with
Milestones grouping release scope. Short-lived branches replace direct main
development pushes. Main requires PRs, an up-to-date GitHub Actions check and
resolved conversations, without mandatory external approval. Technical
contracts remain versioned in the repository. Design-only PRs do not close
implementation Issues. Qualification, human UAT, publication and downstream
deployment remain distinct outcomes. Preserve build-once promotion and verify
the exact post-merge candidate identity. This process decision changes no
runtime or deployment behavior.

## 2026-10-21 — Select the managed desktop self-recovery design train

Select [MSR-001–007](managed-desktop-self-recovery-release.md) for Core 0.15.0
design and implementation through Issue #2 and linked PRs. Replace indefinite
failed-state retention with typed, bounded background recovery only where
resource ownership and user intent permit it. Preserve live/unknown processes,
locked components and generation fencing; re-evaluate trusted cross-boot
failures. Keep durable budget/deadline and human-visible blocked reasons.
This entry records selected scope, not implemented behavior: RTM-020–022 and
BR-003 remain effective until superseding implementation lands. Durable-record
format, retry defaults and rollback must be verified before acceptance. Release
Issue #3 retains candidate, human UAT and publication gates. No deployment or
live incident operation is included.

## 2026-10-21 — Persist legacy recovery admission before cleanup

Issue #9 implements the first slice of MSR-001/002. Centralize typed admission
for failed managed user-home sessions and reject explicit stop, unresolved
shutdown/upgrade and unusable runtime/generation state. Retain the protected
process and attached-Viewer guards. Supersede only the old cleanup-before-write
ordering: persist the charged existing recovery counter while still failed,
then clean, then persist stopped before normal startup. A storage failure must
not authorize cleanup; a cleanup/stopped-write failure cannot refund the
charged attempt. Schema 2 and the two-field legacy counter remain unchanged.
No background scheduling, boot eligibility, public API or live deployment
behavior is enabled. Use 0.15.0-dev.1 on the implementation branch to separate
this lifecycle work from the uncompleted 0.14.5 toolchain publication.

## 2026-10-21 — Persist schema-3 background managed recovery deadlines

Issue #11 supersedes the on-attach-only part of RTM-021 for statically eligible
same-boot managed user-home failures. One Manager-owned deadline loop shares
lifecycle admission with attachment, imports legacy budget conservatively and
persists root schema-3 recovery metadata before actions. Schema-2 records remain
readable and unchanged until eligible migration; the old counter is a
non-authoritative compatibility projection. Unknown formats fail closed and
older Cores require scoped stop/recreate or a state-snapshot rollback.
Preserve live/unknown components, attached Viewers, explicit stop and unresolved
shutdown/upgrade operations. Same-boot resource verification precedes cleanup;
changed or untrusted boot remains blocked until the separate reconstruction
slice. Recover charged cleanup without another charge; reconcile ambiguous
launches without duplicate external starts. Use 5/15/60-second relative delays,
then one probe per ten-minute cooldown. Only observed continuous health resets
the budget; Manager restart, time changes and observation gaps cannot waive it.
No live deployment, actual reboot, human UAT or publication is claimed.

## 2026-10-21 — Schedule verified failed managed cross-boot recreation

Issue #13 supersedes BR-003 only for desired-running failed managed user-home
desktops with verified changed boot identity. Use the schema-3 deadline/budget
and a charged recreating phase; retain sourceBootId in that same private record
until successful reconstruction. Carry it and the charged budget into the new
runtime manifest before launching. This avoids losing transaction authority
when retiring the old directory. Existing interrupted cleanup is not recharged;
new failed attempts back off, including across repeated restarts. Retain live
or uncertain components, occupied resources and user stop/shutdown/upgrade
intent. Restore on-attach servers without imposing immediate App activation.
Schema-3 rollback restrictions remain; older Core cannot consume these records.
Actual reboot and human UAT are distinct from boot-marker simulation.

## 2026-10-21 — Register gateway XFixes decoders once per process

The release race gate exposed concurrent reads and repeated writes to xgb's
global event decoder map during multiple clipboard connections. Register the
first XFixes layout before selecting any clipboard events. Later connections
only set their local extension opcode under the existing connection lock;
reject incompatible event/error bases without mutating the global registry.
A gateway owns one display, so this preserves production behavior and avoids
a dependency fork. Repeated real-X11 race tests and a layout-rejection regression
verify the initialization boundary.

## 2026-10-21 — Fence Viewer epochs and expose guarded recovery controls

Issue #15 supersedes the attached-client blanket veto only for channels whose
Manager-owned runtime/generation is registered. Cover pending upgrades as well
as upgraded transports; atomically retire ownership/counts before cancellation
and resource replacement. Late upgrades fail closed and old detaches cannot
affect the next generation. Unknown counts and live/uncertain processes remain
protected. Serialize input/RFB activation because the SDK opens both together.
Keep old descriptor/offer generation guards and deactivate clipboard state before
cleanup. A health observation timer is not a failure cooldown across reboot.

Expose only an additive phase/reason/fixed-message/budget/deadline/last-success
projection. Add SDK 0.30.0 retryRecovery and Console controls, guarded by current
generation and desired-running state. Explicit recheck expedites blocked safety
probes only; waiting/cooldown, charges and shutdown/upgrade boundaries remain.
Schema-3 lastSuccessAt is private authority; downgrade still requires scoped
stop/recreate or a compatible pre-upgrade snapshot. UAT/publication are pending.

## 2026-10-21 — Defer standalone observation to pending boot transactions

Issue #18 was found by repeated real isolated-container reboot qualification.
A previously recovering running record can wait with missing old components
while its schema-3 sourceBootId transaction preserves a cooldown. The ordinary
two-second standalone component monitor must skip that recorded transaction,
rather than force retirement and write stopped intent. The shared recovery
controller retains sole ownership until successful reconstruction clears the
source boot field. Ordinary same-boot component-loss retirement is unchanged.
A single-pass monitor regression covers waiting/cooldown/recreating phases and
normal component loss. Reject the first candidate; the replacement source must
receive a fresh immutable build and repeated exact-candidate reboot validation.

## 2026-10-21 — Initialize compatibility recovery projection before creation

Issue #20 was exposed by exact-archive polling of an intermediate server-ready
recreation snapshot. The schema-3 budget was retained, but its legacy counter
projection was absent until the final controller result write. Derive that
projection from the authoritative record before the first creating manifest
and public state, using the same helper as later controller writes. The old
projection count cannot supply or reset the schema-3 budget; preserve its window
label only. Unmigrated schema-2 records retain their legacy counter across
recreation until eligible migration. Live acceptance must wait for the committed recovery phase, rather than
treating transient server-ready state as transaction completion. Qualify fresh
bytes after this correction; intermediate builds are not UAT acceptance.

## 2026-10-24 — Propose native Kasm architecture from frozen research

Status: proposed, owner architecture review pending. Issue #24 receives the
frozen KNP-BASELINE-20261024 research findings through the detailed
[architecture proposal](kasm-native-architecture.md). This is design work only;
it neither implements a provider nor accepts a new production default.

Preserve Manager/App ownership, user data, non-root separation, pinned runtime
identities, generation fencing, stop/veto and bounded self-recovery. Propose
native display/input/clipboard and a versioned SDK/host adapter instead of
requiring legacy IBus acknowledgements and method shapes. The new
`displayProvider` is distinct from the existing lifecycle `backend` field.

Propose complete WSS with optional per-Viewer UDP through deployment-owned
non-NAT container proxies; combine trusted pre-container metadata filtering
with separate session authorization, credential retirement and bounded
revocation. Audio remains a separate scoped mux connection. AUD-002 proposes
session domains, same-session multi-Tab controls and explicit multi-target mic,
superseding AUD-001's mixed-user/single-target scope only after owner review.
Connection timing and isolation choices are explicit review decisions.

KNA-001–010/AUD-002 record proposed requirements. Historical 0.15.0 decisions
remain accepted. Natural 8-hour transmission checks support development, but
overall resource qualification, current combined-candidate UAT, clean
distribution, real host integration and product lifecycle remain gates.
No running runtime migration, deployment, version bump or release follows from
this design PR; record accepted choices before starting scoped implementation.

## 2026-10-25 — Accept audio connection lifetime only

Status: R3 design accepted by the owner; implementation and qualification
pending. This supersedes only the connection-timing choice left open in the
2026-10-24 [native architecture proposal](kasm-native-architecture.md#audio-model).

Within one server/client coordination scope, establish the shared audio
connection when at least one Remote App's speaker or mic is enabled. Additional
App audio subscriptions reuse it; disabling one App does not close it while
another remains enabled. Release the connection and capture devices when all
speaker/mic controls are off. Merely launching an App does not connect, and an
enabled but silent App does not cause disconnect/reconnect cycles. Display,
keyboard and clipboard connections remain independent; device permission and
authorization requirements still apply.

The owner confirmed this rule after the two-App example. This does not accept
R1/R2/R4/R5/R6, the entire AUD-002 proposal, implementation, UAT, a default switch
or deployment. Keep PR #29 in draft for the remaining architecture review.

## 2026-10-28 — Approve the bounded D1 WSS implementation scope

The owner approved Issue #30 after review of its Mousepad and managed XFCE
scope, nine acceptance groups and isolated test/rollback boundary. D1 may
implement an opt-in paired Kasm WSS provider, provider-specific durable state,
authenticated generation-bound Viewer/minimal SDK and existing Manager
adoption/recovery semantics. Preserve current App shutdown contracts, data,
live/unknown processes and default provider; qualify both lifecycle backends
including actual disposable-container reboots.

This accepts the R1 native-provider/minimal-SDK and R6 first-slice scope needed
for D1, not every later SDK or host integration detail. R3 remains accepted;
UDP, audio isolation/ownership, default switching and publication remain their
own decisions and gates. The design PR can retain these proposed sections as
future guidance; implementation uses a separate linked Draft PR. No further
scope confirmation is needed for the already approved D1 work.

## 2026-10-28 — Implement the bounded native WSS provider contract

D1 / Issue #30 selects `display-provider=kasm` explicitly; lifecycle backend
remains independent. This refines KNA-001/002/005/007/009 from the
[native proposal](kasm-native-architecture.md). It does not accept the later
UDP/audio/host gates or qualify a production release.

New Kasm runtime records use schema 4 and pin a manifest containing server,
client, source and member digests. Schema 2/3 always mean the legacy provider.
Unknown records, missing or altered components fail closed. Ordinary upgrade
cannot switch providers. Scoped stop and compatible state/data snapshots are
required for migration and rollback; no live X-server adoption is implied.

The existing Core supervisor owns native sessions and D-Bus. Native service
records explicitly name their input provider; they neither launch nor require
IBus/Unicode. Borrowed account buses and populated application components keep
their existing protection. Existing class/App shutdown semantics still apply.

Native preparation is an authenticated POST with expected session generation.
It returns the started generation without fabricating a Viewer attachment.
Native WSS requires that running generation and uses existing owned-channel
fencing; arbitrary upstream management paths and legacy input routes are
unavailable. The minimal native SDK reports ready only after both current App
readiness and an actual painted update; disposal owns only its Viewer.
Legacy clients reject Kasm descriptors. Unsupported clipboard/programmatic
text/audio/UDP capabilities are explicit. D1 keeps the existing authenticated
single-account trust model; it does not introduce a multi-tenant ACL service.

Native descriptors also expose a non-secret component digest. Preparation and
asset/Viewer routes check it; the SDK includes it in the module URL to prevent
the browser's module cache from retaining an old client after a paired upgrade.
Only WebSocket protocol headers reach the Kasm server; site-specific identity,
credential and forwarding headers stop at the trusted gateway. Clipboard is
disabled in both directions in the initial server launch and client adapter.

Focused automated boundary checks are in progress alongside real disposable
App/lifecycle verification. Neither a passing unit test nor these implementation
choices complete the nine D1 acceptance groups.


## 2026-10-28 — Preserve user-home descendants after leader loss

D1 fault injection exposed a gap beneath the accepted populated-session guard:
Driver death made the supervisor clean its process group, then systemd's default
main-process lifetime removed remaining applications before Manager could
classify the component. This supersedes the D1 assumption above that retaining
the existing supervisor alone preserved this invariant.

For both display providers, a user-home Driver exit without explicit supervisor
stop or a current-generation `exited` App report retains its descendant group
and publishes `driver-exited-unexpectedly`. Owned input helpers may stop; the
borrowed account bus remains untouched. Systemd user-home session units use
`ExitType=cgroup` so even supervisor loss cannot imply descendant teardown.
This requires systemd 250 or newer; unsupported systems fail the launch rather
than silently weakening protection. Standalone keeps its existing populated
cgroup ownership. Manager's readiness-process observation reports failure and
its populated/unknown guard blocks replacement. Normal logout and explicit
stop retain their cleanup semantics; isolated/shared disposable Apps retain
their existing policy.

Reference: [systemd service lifetime](https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html#ExitType=).
Regression coverage distinguishes unexpected Driver death, clean logout and
explicit stop with real child processes; actual systemd/standalone fault and
cleanup results remain part of D1's live qualification.


## 2026-10-28 — Drain complete native protocol messages

D1 repeated reconnects exposed a connected-but-blank Viewer. The pinned client
returned no completion value after consuming codec/Unix-relay control messages,
so its receive loop stopped with complete coalesced messages still queued.
Variable codec lists also rewound an incomplete message by an incorrect amount.

The component now returns completion explicitly and parses codec capabilities
without committing bytes until the entire bounded payload is present. D1 does
not subscribe to printer/smartcard Unix relays. Tests cover every byte split,
coalesced messages, maximum count fields and the actual patched upstream methods.
No input replay, polling refresh, false first-paint signal or protocol-version
change is introduced. The new component digest requires renewed live evidence;
prior component results remain historical.

Kasm's client encoding preferences can mutate shared server rendering settings.
D1 starts the server with `IgnoreClientSettingsKasm=1` to preserve the class's
frame-rate policy across all Viewers. Resize authorization remains the separate
class-derived `AcceptSetDesktopSize` setting. Browser preferences are not an
authority for shared runtime policy.

The completed bounded D1 automation is recorded in
[the dated native qualification evidence](../tests/kasm-native/README.md):
real Apps, both lifecycle backends, actual container reboot, generation
retirement, prior-Core rollback and owned cleanup. PR #31 / Issue #30 retain
the review and merge boundary; D2–D5 qualification is not implied.

## 2026-10-28 — Native input and explicit text clipboard checkpoint

The owner requested continuing until human testing is required after D1 merge.
Issue #32 selects keyboard policy and bounded text/plain clipboard for the next
D2 UAT. Remaining rich formats, programmatic text and actual host application workflows
retain their separate qualification gates; this is not full D2 acceptance.

Browser-OS routing remains inside the pinned component. SDK configuration,
focus and blur are supported adapter methods. Linux starts unknown and requires
an explicit profile/custom binding. Physical OS IME/shortcut acceptance cannot
be inferred from synthetic CDP events or historical PoC UAT.

The separately pinned `kasm-wss-text-v1` component supports text clipboard.
Manager `-native-clipboard` defaults off; enabled policy is snapshotted with the
runtime and included in its identity. Old components cannot adopt text policy;
old schema-4 records with no policy keep clipboard off. The server validates
one text/plain representation, UTF-8 and 64 KiB before allocation/mutation,
and filters outgoing formats/sizes. The browser parser is transactional and
bounded. Malformed wire data closes that Viewer. This corrects the upstream
size check, which happened only after allocating the payload.

Per-Viewer browser consent defaults off on reconnect. Every OS clipboard action
requires a focused user gesture. No focus polling, background overwrite or
legacy clipboard bridge runs. Empty reads are no-op; Clear is explicit. Both
Viewer epoch and a separate consent revision fence pending reads, including
disable/re-enable in one generation. An already-started browser write cannot be
cancelled; retirement/timeout reports uncertainty and never replays it. Native
submission is not an App readback acknowledgement. Status contains no text.

HTML/PNG/RTF/files, passive synchronization, read-only role grants and
programmatic text with target/ack semantics remain unsupported. The existing
selected-UID/trusted-ingress model applies; browser consent is not server
authorization. Real host application business acceptance remains distinct from a host harness.

Live D2 inspection found upstream INFO logging of dynamically mapped Unicode
keysyms. Patch 0009 removes that content-bearing success log and makes ordinary
mapping errors content-free; explicit debug diagnostics remain a private,
authorized activity. The new component has its own digest.

Simultaneous Viewers selecting a stopped on-attach session exposed a benign
prepare conflict after the first Viewer advanced its generation. ID-based
initial connect may re-read and retry exactly once only when the same runtime
is now running at generation +1, with unchanged provider, component, clipboard
policy and Core digest. Explicit descriptors, already-running recovery, changed
pins/policy and second conflicts remain rejected. No user input or pending
clipboard action is replayed. This narrows initial connection behavior without
weakening the Manager's generation checks.

## 2026-10-31 — Native pointer initialization and input evidence correction

Physical UAT reported unusable pointer control and arrow keys. A separate
synthetic document reproduced browser exceptions on pointer events: the native
adapter omitted the mouse-button mapping normally installed by Kasm's full UI.
The adapter must initialize DOM-to-X11 left/middle/right/back/forward mappings
before input starts. This is owned by the pinned component, without importing
the full upstream UI or changing native input ownership.

Earlier click-then-type checks observed browser focus and saved text, but did
not prove remote pointer delivery. Those historical assertions are insufficient
for pointer acceptance. The new gate requires remote coordinates/button events,
actual caret or desktop focus, navigation-key readback, and no browser exceptions
in standalone and embedded Viewers. Arrow-key transport passed an isolated
editor reproduction; desktop focus must also be validated after pointer repair.
The original UAT candidate remains unaccepted and is superseded by a new
component digest after verification. Existing populated sessions keep their
original pins until a controlled replacement; input is never replayed.

The new live pointer matrix also exposed a separate multi-Viewer paint failure:
captured native payloads contained truncated JPEGs before browser decoding. The
upstream shared encoding cache had a comparator that violated strict weak
ordering and replacement kept an old key's length while changing its allocation.
Patch 0015-server uses lexicographic rectangle/codec keys and atomically replaces
the stored length/allocation, freeing the previous allocation. Clearing and
destruction own the remaining allocations. Applied-source tests reject the old
ordering and stale-length behavior and check permutations, growing/shrinking
replacement and ownership with sanitizers. This refines KNA-001's actual-paint
gate; a successful socket or a single painted Viewer is insufficient. The fix
does not enable new codecs, UDP or automatic input replay.

The same live matrix exposed a separate initial-connection race: one Viewer
resized while a joining Viewer had received ServerInit but had not sent
SetEncodings. The server interpreted unknown resize capability as a refusal.
Patch 0016-server retains the ServerInit dimensions until the first capability
message, then publishes the current size using the negotiated capability.
A first framebuffer request also completes this window for clients that omit
SetEncodings and use RFB defaults. Actual lack of resize support remains a
refusal; no user input is queued or replayed. A real browser test delays the
capability packet, resizes through another Viewer, and checks positive and
unsupported/omitted-capability outcomes. This extends KNA-001's connection gate.


## 2026-10-31 — Read-only native Viewer connection statistics

KNA-005 now includes a local snapshot contract for actual connection evidence.
The pinned component owns cumulative WebSocket payload counters and existing
paint callbacks; the SDK whitelists numeric counters and adds connection state,
actual transport and an epoch. No payload contents, browser clipboard access,
server polling or perpetual sampling loop are introduced. Unsupported older
components remain connectable and explicitly report unavailable metrics.

The same-origin native kiosk offers a read-only snapshot function for embedding
hosts. The UAT page derives rates with one visible-page timer and independent
Viewer baselines. Disconnect, reload, epoch change and counter rollback invalidate
old rates. A hidden panel is distinct from a disconnected Viewer. This adds no
UDP behavior or server-wide traffic claims; source bytes and actual painted
updates are deliberately distinct from wire bandwidth and configured FPS.

## 2026-10-31 — Separate static Core portability from native graphical dependencies

Issue [#34](https://github.com/woodegg/remotexapp/issues/34) extends RUN-007 with
an experimental Alpine candidate. Static Core binaries and standalone process
ownership are separate claims: verify ELF dependencies for the former and
actual cgroup placement, adoption and cleanup for the latter. Keep the existing
non-root UID, immutable component/App pins and lifecycle invariants unchanged.
Kasm is rebuilt for musl as a separate component; system graphical libraries
remain explicit target dependencies. The default Ubuntu build stays intact.

Use distinct Openbox test App Packages and an edge-restricted disposable UAT
proxy. This does not replace shipped App definitions or add production ingress
authentication. A tunnel move preserves the existing Access policy and changes
only the requested hostname; shared connectors and unrelated apps are retained.
See the [Alpine experiment](../tests/kasm-native/ALPINE.md) for build boundaries
and qualification gates. No deployment or release acceptance follows from
this design entry alone.


## 2026-10-31 — Select bounded native IPv4 UDP UAT

The owner approved implementation and live tests of [Issue #36](https://github.com/woodegg/remotexapp/issues/36).
The [bounded contract](native-udp-uat.md) supplements the earlier D1 WSS boundary:
keep WSS complete, add deployment-owned non-NAT endpoint slots, a separately
pinned UDP component, trusted pre-container filtering, and one-use Viewer grants
with 90-second expiry and 20-second authenticated renewals. Retire both channels
on control loss or generation change. Preserve old WSS artifacts and App data.

For slot reuse, the authenticated negotiation and old component termination are
the authority boundary: residual host proxy tuple routing grants no access.
Verify late old credentials/datagrams cannot reach a new display identity and
retain reservations when termination/ownership is unknown. This refines the
architecture's proxy-mapping cleanup prerequisite for static infrastructure proxies
without giving Manager a privileged host-control API. It requires explicit live
reuse/replay evidence; no production or unrestricted-public-UDP acceptance follows.


## 2026-10-31 — Keep idle UAT control channels alive

Live testing of Issue #36 observed idle WebSocket disconnects while App processes
remained healthy. Authenticated HTTP grant renewals do not exercise that socket.
Add a separate trusted-edge Ping/Pong owner (20-second ping, 60-second pong
deadline), retired with the bridge. Browser-native replies remain independent
of JavaScript background scheduling. Do not forward these control frames to
the App or count them as user activity. Record the initial disconnects and the
subsequent idle/fault observations separately; this mitigation does not assert
a proven root cause for every upstream network closure.


## 2026-10-31 — Preserve native stream framing after edge validation

Issue #36 live clipboard qualification exposed the pinned native decoder's
continuation-frame incompatibility. Complete-message validation remains mandatory
before forwarding any input message. The trusted edge now sends the validated
stream in independent binary messages of at most 16 KiB, with a matching upstream
write buffer so the WebSocket library does not emit continuation frames. This
also stays below the native decoder's 65535-byte frame limit. A raw-frame bridge
regression verifies the complete 64 KiB clipboard and subsequent control bytes,
rather than relying on a WebSocket receiver that silently rejoins fragments.


## 2026-10-31 — Add explicit per-Viewer latency diagnostics

The owner requested UDP and WebSocket ping on UAT (Issue #36). Extend the
existing passive statistics contract with a separate explicit sampling method.
WebSocket probes use correlated native RFB Fence echo over the current connection
to Kasm; UDP samples use the current selected ICE pair's STUN RTT. Do not label
these ICMP ping or input-to-paint latency, and do not substitute HTTP timing.

Allow at most one sample per five seconds and one outstanding request per
mechanism. Five-second timeouts, ten-second freshness, peer identity and Viewer
epoch retirement prevent hung or delayed work from publishing misleading values.
Known late Fence echoes are ignored without disconnecting a healthy Viewer;
unrelated Fence responses retain the native parser's rejection behavior.
Expose numeric RTT/age and bounded status only. The UAT/native page initiates
sampling only while visible; SDK construction and getStats remain passive.
Native Fence processing does not update user-activity timestamps or App leases.
The pinned server binary can be reused, but the changed client belongs in a new
immutable component manifest; never edit an installed component in place.

## 2026-11-01 — Observe UDP display-block loss without changing the transport

KNA-005 gains a passive per-Viewer delivery-loss estimate using the existing
32-bit block ID and fragment index/count. This extends the latency diagnostics
accepted on 2026-10-31; it does not change keyboard/audio routing or native wire
format. A block is one sender UDP application message, not an IP packet or frame.

Count a block received when all unique fragments arrive. A sequence gap or
incomplete block becomes lost after a two-second reorder allowance; later data
does not reverse that decision. Handle modular ID wrap and ignore duplicates.
Project counts over ten one-second buckets; an idle stream becomes stale after
ten seconds. Initial leading loss and wholly unseen trailing loss are unknown.
Large sequence jumps, inconsistent metadata or observation capacity overflow
make the affected ten-second window unavailable. Never infer a zero or 100%
network-packet loss rate from the absence of samples.

Keep at most 512 incomplete/absent blocks and 8192 fragment bits per block.
Diagnostics retain no payload, send no traffic and do not alter reassembly,
paint or fallback policy. Snapshot reads only project state, including expired
pending blocks; they create no timers and do not renew activity. A new UDP
assembler/negotiation or explicit close resets the observation. SDK output is
capability-gated and validates its content-free counters. UAT labels the unit
and denominator explicitly instead of presenting this as IP packet loss.

## 2026-11-01 — Architecture-specific native build qualification

The owner requested the same development UAT on an ARM64 host. Reuse the
pinned runtime sources and patches, but build distinct native artifacts and
verify their ELF machine type. Core/component provenance records the target
architecture; deployment receipts retain independent artifact hashes.

A fresh Alpine ARM64 build reached the native ownership tests, then failed to
link GCC's unavailable ASan/UBSan libraries. `KASM_TEST_CXX` now selects only the
native test compiler, allowing Clang/compiler-rt while preserving the sanitizer
and leak-detection flags. Record that compiler separately from the server's
compiler. This extends KNA-010 qualification and the [Alpine build procedure](../tests/kasm-native/ALPINE.md);
it does not change runtime transport, input or lifecycle behavior. An ARM64
build alone does not imply target UAT or production acceptance.

## 2026-11-01 — UAT workbench presentation and asset rollout

The owner requested a more usable test surface with diagnostics visible during
App interaction. The viewport now reserves space for the remote surface and a
separately scrollable stats rail. Focus A/B and comparison modes retain the
existing iframe nodes and connection epochs. Fullscreen includes the rail;
local text/clipboard tools expand inside the workbench. No global keyboard
shortcuts or new remote-input handlers are introduced. Counters, RTT and block
loss retain the existing measurement and stale/unavailable semantics.

Embedded Viewer styling hides duplicate header statistics only inside this UAT
page; the standalone Viewer and pinned SDK/component remain unchanged. This
presentation-only update is deployed as a separately hashed edge asset bundle,
with the old SDK/component files and executable copied without modification.
A second loopback edge listener permits the protected route to move while the
preceding listener retains existing WebSocket clients. Runtime/App pins and
saved documents are preserved; the prior listener/config remains available
for rollback and later retirement after its clients disconnect.

Observed cutover limitation: the US editor lost its last Viewers just after
the tunnel route update and stopped after its one-minute vacant timeout.
Retaining the old listener preserves rollback, but does not guarantee tunnel
connection continuity. The [workbench record](../tests/kasm-native/UAT-WORKBENCH.md)
retains this result; future cutovers must account for vacant-session cleanup.

## 2026-11-01 — Return to D3 audio integration after bounded native UAT

The owner abandoned the separate multi-container UDP Host Agent proposal
(#42/#43/#44), then asked for the next step in the original plan including audio.
[Issue #45](https://github.com/woodegg/remotexapp/issues/45) tracks D3 preparation
and implementation acceptance. The [integration plan](native-audio-integration.md)
records the actual merged D1/D2/Alpine/bounded-D4 status and preserves their
artifact-specific limits. It does not revive the abandoned host automation or
make it an audio dependency.

The frozen audio PoC demonstrates bounded mux/SharedWorker ownership and known
waveform routing across two UID/Pulse domains. Its fixed backend registry and
coordinator namespace do not establish product session ACLs. Choose same-UID
domain/lifecycle verification as the first implementation checkpoint, followed
by Manager-owned registry and generation-qualified authorization, shared SDK
audio interests, then combined product/browser/device and embedding-host qualification.
Routing isolation within one UID is not a malicious-tenant boundary.

Retain the accepted R3 connection rule: first enabled speaker/mic connects,
all off releases, enabled silence stays connected. Domain readiness before App
launch is a separate lifecycle/cost decision to measure. Do not infer finalized
R4/R5 protocol, codec, lease or isolation choices from historical PoC UAT.
This entry and preparation PR change no runtime capability, deployed service or
release artifact; native audio remains unsupported until implemented and tested.


## 2026-11-01 — Audio UAT preparation and local probe ownership

Issue #47 extends the existing native workbench for AUD-002 preparation. A and
B retain separate target descriptors so B can attach to the configured test
desktop, or return to A, without recreating A. Choosing the desktop when A is
already that runtime must report the same runtime. Target selection is serialized and API waits are bounded to 15 seconds. An
explicit Viewer close/recreate fences late selection responses; it does not
claim to stop an App already started by the Manager. Manager-observed identity and
Viewer connection state are reported separately from future audio-domain identity.

The local speaker/mic probes require explicit clicks. They run one at a time,
never record/upload audio, mute local microphone monitoring, bound permission
waiting to 15 seconds and capture to 30 seconds, and stop on panel close, page
hide/retirement or device loss. Late permission/resume callbacks cannot resurrect
capture; acquired tracks and AudioContexts are released. This short local probe
policy does not supersede the future persistent audio-interest/workspace model.

The current native SDK still advertises audio:false. No remote audio switches,
connection counts or successful remote test results are synthesized. Exported
JSON separates local manual observations and measured local levels from remote
cases blocked on integration. The single HTML artifact remains compatible with
the existing UAT ingress/edge; no extra asset routes or runtime changes are needed.
See the [workbench procedure](../tests/kasm-native/UAT-WORKBENCH.md).


## 2026-11-01 — D3 private audio domains and scoped PCM transport

Issue #45 / PR #49 implement AUD-002 after the owner requested complete audio
integration followed by one end-to-end UAT. This supersedes the preceding
preparation entry's product-unavailable state only as each qualified artifact
is delivered; it does not reinterpret earlier local checks as remote acceptance.

An opt-in native runtime pins the audio protocol and durable schema 6. Its Core
session supervisor prepares a private Pulse server before App launch and passes
explicit PULSE configuration/runtime/state/cookie paths without changing HOME or
the App's account bus. The domain loads only virtual speaker and microphone
modules. Empty App audio preparation does not create a browser connection.
Same-UID routing is not a malicious-tenant isolation boundary. Audio-only faults
replace the domain ID at the same App endpoint with bounded retries; input and
the App remain alive. Old runtime generations and audio domain IDs are fenced.

The first protocol is PCM16LE, 48 kHz, 20 ms frames: stereo speaker, mono mic.
Go stays statically buildable; Pulse tools remain explicit distribution runtime
dependencies. No codec is imported. Non-silent payload costs 1.536 Mbit/s per
speaker and 0.768 Mbit/s per shared mic, before framing/TLS. Exact digital silence
uses a short marker while the enabled channel remains connected. Queues and
stream counts are bounded; actual WAN delay/quality require measurement.

A separate authenticated cookie epoch scopes one audio WSS. One-use connection
and route grants bind authenticated principal, scope, runtime generation and
private domain identity. HTTP leases expire after 30 seconds without renewal;
audio traffic is not authorization renewal or App keepalive. SharedWorker
coordinates per-session switches/references, one playback owner and one explicit
microphone capture. Server arbitration permits one writer per target and visible
explicit takeover. Owner loss or failure never silently reacquires a microphone.
The trusted selected-UID service authorization model remains unchanged.

Full protocol, failure, compatibility and verification limits are maintained in
[native audio](native-audio.md). Historical PoC results are research inputs;
product, target architecture, resource and physical-device checks remain distinct.


### 2026-11-01 — Audio failure retirement and explicit controller recovery

D3 fault qualification extends the [native audio contract](native-audio.md):
worker liveness is independent of serialized permission/network operations.
A ten-second active-page watchdog releases capture and retires an unresponsive
controller, with a grace period after page suspension. Reconnect refreshes the
server context before requesting a grant; a service/account epoch change retires
old references. The UAT offers explicit controller recreation with audio off.
These safeguards implement the accepted no-silent-microphone-reacquisition rule;
they do not renew App lifecycle leases or change display UDP ownership.


### 2026-11-01 — Reconcile audio after final server-side retirement

Supersedes the incomplete cleanup trigger in the initial [native audio
contract](native-audio.md), without changing its first/last-demand invariant
(AUD-002). Full ARM64 lifecycle testing found that normal App retirement stopped
all readers, writers and microphone capture but retained an empty WSS: the
coordinator tick only synchronized when a desired route remained. It now also
reconciles an existing connection, releasing it when the server has retired the
last enabled route. A two-App regression checks that retiring the first App
preserves the other route and retiring the last closes the channel.


### 2026-11-01 — Match shared playback credits to bounded speaker queues

Supersedes the fixed aggregate playback allowance in the initial
[native audio contract](native-audio.md), retaining its bounded-memory invariant
(AUD-002). Two enabled speakers previously shared eight credits even though each
worklet stream has an eight-frame queue. [P17](../tests/performance/native-audio-burst/README.md)
reproduces dropped ordinary bursts and selects eight credits per enabled speaker,
with a 64-frame maximum and a shrinking allowance when routes turn off. Packet
format, per-stream worklet queues, microphone credits and capture privacy remain
unchanged. Partial WAN observations that exposed the issue do not qualify the
repaired candidate; it requires its own artifact-bound resource run.


### 2026-11-01 — Isolate unavailable audio routes from the shared channel

The [native audio contract](native-audio.md) requires failure isolation between
cooperative App domains (AUD-002). A deterministic regression found that a
single route's HTTP 409 during domain recovery reached the shared connection's
error handler, closing healthy routes and their microphone capture. Handle that
specific unavailable-domain response within the affected route, revoke its old
subscription, turn off its microphone target, and retry requested speaker
recovery. Authentication errors and shared-channel failures still fence every
route. Real-browser tests hold one domain unavailable while verifying the other
domain's actual speaker and microphone readback over the unchanged connection.


## 2026-11-01 — D3 standalone automated qualification, physical UAT pending

[Candidate 7926949](../tests/native-audio/qualification-7926949.md) binds the
AMD64/ARM64 builds, three dedicated standalone UATs, real waveform and App
lifecycle/fault checks, natural thirty-minute resource observation and cleanup.
Earlier aborted observations are retained as development findings, not passes.
Local queue/underrun counters remain separate from packet loss and acoustic
acceptance. The owner receives one complete physical end-to-end UAT after these
automated gates. This does not change the accepted provider default, publish a
release, qualify a merged commit or accept the actual embedding host adapter.


## 2026-11-01 — Owner accepts the standalone audio UAT

The owner reported the current audio UAT passed and requested continuing PR
#49. [The candidate record](../tests/native-audio/qualification-7926949.md#owner-uat-acceptance--2026-11-01)
records that human decision for source `7926949`, separately from the existing
waveform/resource evidence. No runtime code, protocol, dependency or deployed
artifact changes in this acceptance update. No per-case export or final
device/browser/region matrix was supplied; those details are not inferred.

This supersedes the preceding qualification entry's pending human-UAT status
only for the current standalone integration. It does not establish an
intermittent-sound root cause, broaden measured resource/acoustic guarantees,
accept an actual embedding host or approve a release. The next gates are
review/merge and qualification of the exact post-merge candidate. Native
automatic clipboard requirements in Issue #50 / PR #51 remain independent.


## 2026-11-01 — Refresh D3 delivery status after owner UAT

The owner reported the current standalone audio UAT passed and requested
continuing PR #49. Refresh the preparation document and release-plan status
to distinguish the implemented `7926949` candidate from the original research
checkpoints. Keep those historical steps and their evidence limits; do not
repeat the original unsupported-product description as current candidate state.
The design/workbench/implementation chain is #46, #48, #49. Review/merge, exact
post-merge qualification, publication and actual embedding-host acceptance remain
separate. This documentation-only update changes no deployed artifacts.

## 2026-11-01 — Bound the full repeated-test package budget (#52)

The Nightly `soak-check` used Go's implicit ten-minute timeout for all twenty
repetitions of each package. Existing lifecycle fixtures deliberately wait for
readiness failures and descendant-preservation windows; a passing supervisor
package run at `9c97e80` took 48.389 seconds. The observed ten-minute package
alarm therefore does not establish a deadlock. Supersede the implicit budget
with an explicit `SOAK_TIMEOUT` default of twenty minutes, while preserving
production timeouts, all test assertions, twenty repetitions, bounded fuzzing
and the workflow's 35-minute limit. The [test process](development-quality-process.md#repeated-test-time-budget)
records interpretation and override rules. Completion of the complete gate,
including the separate clipboard finding, remains required by
[Issue #52](https://github.com/woodegg/remotexapp/issues/52).

## 2026-11-01 — Qualify clipboard clearing by current ownership (#52)

The original Clipman clear regression assumed that a PNG-only offer stayed
owned by the gateway. Hosted Ubuntu 26.04 with Clipman 1.6.6/libxfce4ui 4.20.2
reproduced eighteen failures out of twenty attempts; each failure already had
an external owner before `Clear`. The upstream image-persistence path in
[`owner_change`](https://gitlab.xfce.org/xfce/libxfce4ui/-/blob/libxfce4ui-4.20.2/libxfce4ui/xfce-clipboard-manager.c)
copies image-only representations and installs a GTK selection owner.

Supersede the unconditional stale-replay guarantee in CLP-016's original
wording with an ownership-qualified contract: install an empty tombstone when
the gateway still owns the selection; preserve an external owner even when
its bytes match the former gateway selection. Never infer deletion authority
from content equality or purge external history. This clarifies the existing
runtime behavior, which is unchanged.

Use a rich PNG-plus-text selection to verify retained-ownership expiry,
explicit clear, empty tombstone and text/image readback after gateway exit
with a real Clipman. Separately verify deterministic takeover by an independent
owner for both identical PNG content and new application text, including
repeated clear and gateway exit. Keep all readback assertions; do not make the
previous failure pass by accepting stale data in the retained-owner case.
[Issue #52](https://github.com/woodegg/remotexapp/issues/52) and its PR retain
exact source, environment, reproduction and final gate evidence.

## 2026-11-01 — Register native automatic clipboard as a separate follow-on

The owner requested adding Kasm native bidirectional automatic clipboard to
RemoteXApp requirements. [Issue #50](https://github.com/woodegg/remotexapp/issues/50)
and [KNC-001–008](native-clipboard-integration.md) separate this feature from the
manual D2 checkpoint in Issue #32 and native audio in Issue #45 / PR #49.
This entry selects requirements work; no runtime behavior or acceptance changes.

The upstream full client offers seamless clipboard, but the embedded component
disables it and the SDK requires explicit browser actions. Integration must
reuse the native data path with supported consent, direction, active-target and
lifecycle policy. It must not restore the legacy XFixes/offer bridge. Multiple
Viewers/tabs require independent consent, no background local overwrite and no
cross-session fan-out; audio ownership does not select the clipboard target.

This is a prospective extension of the 2026-10-28 per-transfer-gesture rule for
explicitly opted-in automatic mode after implementation and qualification.
The original manual checkpoint and its evidence remain intact. Default-off,
64 KiB plain-text bounds, explicit clear versus empty no-op, generation/consent
fencing and uncertain-write handling remain. Rich formats and files require
separate qualification. The current SDK documentation remains manual-only.

A documentation-only PR records the requirement with `Refs #50`; it does not
close implementation acceptance. A later implementation PR owns the native
adapter/SDK, workbench and tests. Complete automation before consolidated human
UAT, and distinguish actual embedding-host acceptance, immutable candidate
qualification, publication and deployment. No App restart, UDP provisioning or
audio deployment is required to register this requirement.

## 2026-11-02 — Proceed with native automatic clipboard implementation

The owner approved continuing the #50/#51 sequence after audio integration
and the #52 reliability fixes were merged. Review and merge the requirements
against current main, then use a separate implementation PR for KNC-001–008,
including the existing UAT workbench. Complete automated qualification before
one consolidated physical end-to-end UAT. This supersedes only the earlier
requirements-only work selection; it does not imply feature acceptance,
publication or actual embedding-host qualification. Preserve the independent
consent, active-target, native-transport and lifecycle boundaries in
[native clipboard integration](native-clipboard-integration.md).

## 2026-11-02 — Select native clipboard consent and input ordering

The #50 implementation uses independent off/manual/auto directions, public
requested/effective state, explicit permission requests and one active Viewer.
Automatic browser writes check fresh local state for conflicts; activation
establishes a baseline without replaying inactive remote offers. A bounded native
paste gate orders a fresh local read/submission before the paste keys and cancels
stale input on lifecycle retirement. The native text wire remains unchanged;
upstream browser access is delegated to the SDK policy instead of running two
clipboard systems. See the [implementation contract](native-clipboard-integration.md).
This records the implementation decision, not qualification or acceptance.

## 2026-11-02 — Preserve remote selection during native clipboard paste

Live #50 browser testing found that a fresh clipboard submission immediately
before paste replaced X11 PRIMARY ownership: Kasm defaults `SetPrimary` to
true. The remote editor lost its selected range, so paste inserted text instead
of replacing the selection. Native launch now explicitly disables SetPrimary
and SendPrimary; only CLIPBOARD crosses the browser boundary. Keep PRIMARY
and remote middle-click selection local. The regression must verify selected
text replacement by reading the saved remote document, not just clipboard
submission or connection status. This supersedes the implicit native launcher
default for PRIMARY; it does not alter the legacy provider.

## 2026-11-02 — Require the UAT editor's window manager to be ready

Native clipboard qualification exposed a pre-existing Alpine Mousepad fixture
error: Openbox accepts `--config-file`, not `--config`. Package 1.0.2 corrects
the option and checks the window manager before launching the editor. A visible
unmanaged window must not satisfy the intended maximized-editor fixture setup.
Install the new immutable package for new test Apps; preserve existing runtime
pins and documents. This changes the test fixture, not production App packages.

## 2026-11-02 — Avoid synchronous content-click grabs in the single-App fixture

This supplements the preceding window-manager readiness decision. A single
network batch containing pointer press/release and Ctrl+A exposed a second
fixture issue: X11 key events retained Button1 despite the browser releasing it.
Draining the Kasm input queue did not fix it; removing Openbox in an owned
diagnostic did. Openbox's [content bindings](https://github.com/danakj/openbox/blob/master/openbox/mouse.c)
use a synchronous pointer grab while its [grab implementation](https://github.com/danakj/openbox/blob/master/openbox/grab.c)
leaves the keyboard asynchronous. An omitted mouse section inherits bindings.

Alpine Mousepad package 1.0.3 explicitly clears these bindings with `<mouse/>`.
Its single-App configuration retains window management and new-dialog focus;
test batched real editor replacement and return from dialogs. Do not add sleeps
to hide the race, weaken clipboard ownership, or claim this qualifies arbitrary
desktop window-manager policies. The unsuccessful native patches are excluded;
Core and the paired Kasm component remain unchanged. Install a new immutable
App package and preserve existing Apps rather than modifying a pinned package.

## 2026-11-02 — Select a separate native rich clipboard increment

The owner requested every format supported by the pinned Kasm browser path,
with a 2 MB limit and no file/directory copy. Issue #55 selects text/plain,
text/html and image/png, with an explicit 2 MiB aggregate content limit per
transaction. This prospectively supersedes KNC-005's initial text-only limit
only for new rich-capable component pins; old Apps keep their existing contract.
Preserve consent, focus ownership, conflict handling and generation fencing.
Browser normalization and complete X11 selection transactions require new tests.
Keep the new work in a separate Draft PR dependent on #54 so text qualification
and rich implementation remain independently reviewable. See the
[rich clipboard contract](native-rich-clipboard.md); no implementation, UAT,
merge, deployment or release acceptance is established by this selection.

## 2026-11-02 — Stage complete native rich clipboard transactions

Issue #55 implementation selects new immutable `kasm-*-clipboard-v2` paired
components and the `rich-v1` runtime descriptor. Core, gateway and SDK recognize
the new pin; existing text-only Apps retain their old component and 64 KiB limit.
Both directions validate all representations against a 2 MiB aggregate bound.
The trusted edge buffers a whole bounded client transaction before forwarding.

The X11 sender replaces time-based per-format aggregation with an owner-revision
snapshot: a fresh private requestor window fences late responses, bounded INCR
chunks support large selections, and a five-second deadline retires incomplete
work. Publish only a complete validated snapshot; unsupported file selections,
oversize or failed formats leave the destination unchanged. Text conversion uses
explicit lengths and new PNG-only selections cannot inherit previous text targets.
Browser readback after a rich write establishes the actual normalized baseline,
preventing HTML sanitization or PNG re-encoding from creating a feedback loop.
This is an implementation decision, not candidate or UAT acceptance.


## 2026-11-03 — Native host workflow qualification

The owner authorized [NHI-001–010](native-host-integration.md) and Issue #57
through UAT readiness. This extends the native architecture with a public-SDK
reference host that simulates downstream windows, workspaces, template calls
and task/control handoff. Functional behavior and lifecycle ownership are the
compatibility target; old SDK method shapes are not. Actual downstream code
and deployment remain outside this train. The simulator and SDK evolve
together, and its evidence cannot stand in for actual downstream acceptance.

## 2026-11-03 — Explicit native ownership, input and read-only grants

[NHI-002–005](native-host-integration.md) are implemented through a host service
and per-window/task session ownership. Preparing an on-attach runtime precedes
binding its positive generation; releasing one owner does not stop the App.
Bounded reconnect may reattach only the same running component/generation,
never activate a stopped App or replay input/actions. Optional stop generation
is checked under the lifecycle lock before any shutdown/idle mutation.

Native programmatic input shares Kasm's key transport and returns a submission
receipt, not the old input bridge's acknowledgement. It rejects human input or
IME/paste overlap and never uses clipboard as a fallback. Resize remains a
template permission; hosts select one resize owner for a shared framebuffer.

Core grants now cover WSS-only as well as UDP-capable native components. An
immutable read-only grant selects a bounded server-side RFB filter: no exclusive
client initialization, keyboard, pointer, clipboard or desktop resizing. Display
negotiation, per-client video resolution limits, statistics and optional UDP are
allowed. This protects the attachment, not a new account role or separate audio
and Manager operations. Old Core/component pairs cannot silently downgrade a
requested read-only attachment. The [migration guide](native-host-migration.md)
records host changes and the remaining downstream responsibilities.

## 2026-11-03 — Combined host qualification and explicit fixture scope

[Native host qualification](../tests/kasm-native/NATIVE-HOST.md) exercises
NHI-001–010 through public SDK operations on eight formal Ubuntu App templates
and regional static Alpine candidates. Lifecycle evidence distinguishes Manager
adoption from runtime replacement, retains populated failed sessions, honors an
explicit veto, and verifies two actual reboots plus a scoped prior-Manager
rollback. These results do not accept the downstream product or change the
legacy default provider. Human acceptance remains one consolidated UAT.

The complete-template fixture and regional transport fixtures have different
catalogs and transport scope. Neither is presented as cross-distribution proof.
The older standalone UAT page's App creation deadline is extended to 60 seconds,
covering server/application startup budgets rather than the ordinary 15-second
API deadline. This is fixture behavior; it does not extend server readiness
budgets or replay a possibly completed launch.

## 2026-11-03 — Route user-home catalog choices through managed registration

An Openbox UAT report exposed an NHI-001 reference-host gap: the template form
sent ordinary instance creation for `runMode=user-home`, correctly rejected by
Core with HTTP 409. The earlier formal-template probe used `managedId` directly,
so it did not cover this catalog-button path. The workbench now resolves the
current registration and attaches its unique running target. A missing or
ambiguous registration is explained; stopped or unhealthy registrations require
explicit managed controls. This supersedes the workbench's indiscriminate
catalog-create behavior without changing Core's HOME ownership or stop intent.

## 2026-11-03 — Prepare the accepted native host integration for Core 0.16.0

The owner accepted the reference-host UAT and authorized ordered merge and
formal release in Issue #59. Core 0.16.0 / SDK 0.31.0 retain the existing default
provider and runtime pins. The Core archive now carries native setup, ownership,
audio/clipboard/UDP migration guides and the pinned component source recipe;
it does not bundle or silently install Kasm/PulseAudio/application binaries.
Exact post-merge archive checks and publication identities remain distinct from
the earlier PR candidate and owner-reported functional UAT. Downstream deployment
and automatic multi-container UDP orchestration remain separate work.

## 2026-11-03 — Discard previous-Manager Viewer counts before restoration

Release qualification found that the managed boot-recovery branch bypassed the
attachment-count reset already performed during healthy adoption (RTM-007).
A manifest saved while a Viewer was attached could then block an otherwise
safe recovery as `viewer-attached`, although the new Manager owned no socket.
Issue #62 extends that existing startup invariant to every manifest restoration
branch. This does not grant authority to fence unregistered live channels:
in-process ownership checks, retained retry deadlines/budgets, live-process
protection and component pins are unchanged. A failing regression and the
unchanged disposable-UID boot simulation cover the original failure boundary.

## 2026-11-20 — Separate unavailable session observation from confirmed exit

Issue [#65](https://github.com/woodegg/remotexapp/issues/65) corrects the
observation boundary of MSR-001/004. A disposable real XFCE session reproduced
the defect: one failed `systemctl --user is-active` query made the Manager
record a terminal failure although the original App, VNC and gateway remained
alive. This demonstrates a failure mechanism; it does not establish the exact
trigger of any earlier incident whose query result was not recorded.

Classify observations as alive, exited or uncertain. A verified canonical
process is stronger liveness evidence than an unsuccessful unit query.
Unavailable readiness/process/ownership evidence preserves the running session
and is retried. Polling keeps its original PID/start-time identity; queued exit
notifications are rechecked under the lifecycle lock and polling resumes if
the recheck cannot confirm exit. Positive process exit still enters the
existing graceful/descendant-protection path. An empty component can establish
exit only with corroborating inactive-unit evidence when readiness is missing.

Restoration, duplicate selection and upgrade/boot recovery must preserve an
uncertain session instead of authorizing resource retirement. Uncertainty is
not successful readiness or upgrade completion. This supersedes only the
binary observation interpretation in the October managed-recovery decisions;
the October 28 surviving-descendant guard, stop/veto/upgrade fences and durable
retry budgets remain authoritative. Historical failed states are not silently
relabelled running: their cause and any surviving application require the
existing guarded recovery process.

Diagnostics record static reason changes per scope and generation, including
observation recovery, rather than logging every 500 ms poll. They are ephemeral;
the persisted schema, SDK and provider selection are unchanged. See the
[local reproduction protocol](../tests/session-services/README.md#session-liveness-observation-fault)
for the failing baseline and same-session full-frame checks. Source validation
does not imply human UAT, release qualification or sandbox deployment.

## 2026-11-20 — Pin Go 1.27.4 after a failing baseline vulnerability gate

Validation of #65 found GO-2026-6859 in the pinned Go 1.27.3 standard library.
The scan also fails on unchanged main, so this is a pre-existing security gate
failure, not an effect of the observation correction. Issue
[#67](https://github.com/woodegg/remotexapp/issues/67) supersedes the October 21
build pin with Go 1.27.4, the patched 1.27 version listed in the
[Go vulnerability record](https://pkg.go.dev/vuln/GO-2026-6859). Align CI,
current instructions, Alpine builds and candidate evidence verification; retain
historical release records and the existing Go language directive. Rebuild
and rerun the affected live experiment plus portable, race, coverage and
source/binary vulnerability gates. No dependency-module upgrade, publication
or downstream deployment is implied by this toolchain correction.

Go 1.27.4 rejects the dynamic gateway's old `-l:SONAME` cgo flags. Use normal
`-lXtst -lxdo` names and declare their development packages on build/CI hosts;
do not weaken cgo's flag validation with an allow-list override. Runtime
library requirements and the existing Alpine static linker flags are unchanged.

## 2026-11-20 — Recover transient native Viewer lease failures

Issue [#68](https://github.com/woodegg/remotexapp/issues/68) refines KNA-005/007
without changing the server grant lifetime or trust boundary. The local fault
campaign demonstrated that a failed HTTP renewal was reported as `grant-expired`
and left the Viewer permanently failed even after authenticated requests worked
again. The original 20-second renewal / 90-second grant lifetime stays intact.

SDK 0.31.1 separates transient network/service errors from explicit terminal
API rejection using the existing reconnect error policy. A ten-second HTTP
deadline bounds each renewal. On recoverable loss, close the owned display,
retire its grant and clear connection/clipboard state, then use the existing
bounded reconnect controller if enabled. It must read current authenticated
App state, retain the same generation/component, and prepare/acquire a fresh
one-use grant. The old token is never reused or locally extended. This
supersedes the all-errors-are-expiry interpretation of native lease failure;
it does not loosen authorization, server expiry, stop/veto or runtime fences.

HTTP 400/401/403/404/409/422 and terminal capability/identity failures retain
the terminal path. Fresh authentication denial during retry stops recovery.
Disconnect, dispose, runtime invalidation and synchronous state listeners fence
pending/late work. Retry exhaustion requires an explicit new connection.
Input/actions are never replayed; clipboard consent resets, and audio interests
and microphone consent remain separately owned. Direct native clients still
default to no automatic retry; the host's configured policy controls recovery.

Qualification requires the previously failing real browser HTTP lease-outage
case, short connection outage, Manager crash, fresh frame/input/file readback,
and deterministic auth/cancellation/stale-generation/budget tests. Earlier
failed evidence is retained. No physical-device UAT, release publication or
sandbox deployment follows from these checks alone.

## 2026-11-20 — Simplify recovery ownership and require fault qualification

The owner requested simpler client adaptation, updated design documentation,
then comprehensive fault injection to establish whether the design works.
[Issue #70](https://github.com/woodegg/remotexapp/issues/70) owns REX-001–007 and
[the recovery experience contract](native-recovery-experience.md). This selects
an extension for implementation and validation, not an already shipped API.

A stable high-level window binding and SDK-owned panel will project current
state/actions; ordinary hosts keep container/window, launch-target and login
responsibilities. The SDK retains bounded connection recovery and observation;
the Manager retains authoritative lifecycle/permission/ownership checks.
NHI-003 same-generation retry, NHI-002 ownership, MSR blockers/cooldowns and
SVC borrowed-bus protection remain unchanged. Recheck is not forced recovery.

This extends the presentation/adaptation parts of NHI-007/010 and the migration
guide instead of replacing their accepted lifecycle contracts. Existing
low-level APIs remain available. Replacement binding needs an explicit action
or the verified result of that view's confirmed restart. A stable view may own
a new Session handle; a generation-bound Session never mutates into a new one.
Retry cannot turn into restart, a stale confirmation cannot retarget, and an
uncertain lifecycle response must not be replayed. Component hot repair is not
made available by a new button.

The SDK and project-owned UAT/Console simulator must exercise the new contract
before actual downstream host adaptation. The [fault matrix](../tests/kasm-native/RECOVERY-EXPERIENCE.md)
separates recovery, protected refusal, degraded preservation and untested
scope, including multi-Tab races, second faults and UI/readback/resource checks.
Prior lease and broad system tests remain their original artifact's evidence.

## 2026-11-20 — Fence transport replay of native host launches

Fault injection for [Issue #70](https://github.com/woodegg/remotexapp/issues/70)
found that a single SDK fetch can cause multiple wire POSTs when the browser
receives no response headers. This supersedes any interpretation of the earlier
recovery decision that an SDK no-retry policy alone prevents duplicate launch.
Generation fencing already rejects replayed restarts; new launches need their
own intent reservation. REX-008 adds a principal-scoped, hashed disk reservation
before side effects, 24-hour retention and a capacity limit of 8,192. Duplicates
report uncertainty; they do not replay results, relaunch or silently reattach.
Storage failure rejects launch. Unkeyed legacy calls keep their existing
semantics. See [the contract](native-recovery-experience.md#launch-response-loss-and-transport-retries).
The qualification matrix must count SDK calls, wire attempts and successful
lifecycle effects separately, and check reservation survival across restart.

## 2026-11-20 — Qualify component retirement beyond SDK owner counters

The #70 repetition experiment returned SDK View/handle counters to their
baseline, yet twenty released Viewers retained 300 DOM nodes and 240 listeners
after diagnostic GC. Clearing console records did not change this. Heap
retainers identified a native BroadcastChannel message listener retaining the
retired RFB and its display/input DOM. This supersedes the interpretation that
zero SDK owners alone proves full Viewer cleanup (REX-009).

Patch 0025 closes each RFB control channel and the display's owned broadcast and
screen channels during disconnect/dispose, removes omitted global blur/mouseover
listeners and cancels gesture/resize timers. The channels-only probe still failed
the DOM/listener gate; a second heap snapshot identified Window listeners as
an independent retainer. Other Viewers keep their channels;
repeated cleanup is safe. A new immutable component is required; never change
files under an existing pin or claim that a Manager/SDK-only update repairs it.
Client-only reconstruction may reuse a hash-verified parent server when all
server source archives/patches are identical, retaining parent provenance and
explicitly recording that the server was not recompiled. Qualify actual paint,
input, isolation, reconnect, UDP and repeated resource release on the new pair.

## 2026-11-20 — Record bounded recovery qualification and local UAT handoff

The [dated recovery results](../tests/kasm-native/RECOVERY-EXPERIENCE-20261120.md)
qualify Core source `89697ec59743` with the new immutable native component.
They supersede the initial pending qualification status, while preserving all
failed attempts and separating automatic recovery from explicit action and
protected refusal. [P18](../tests/performance/native-viewer-retirement/README.md)
records the resource comparison and forty-cycle confirmation. The isolated
fault resources are cleaned up and the pair is installed in project-owned local
UAT. Existing runtime pins required a separate guarded upgrade of the empty
test desktop; Manager restart alone did not change them. The original non-test
Manager/display remained untouched. Human UAT, untested fault variants,
downstream deployment and publication remain separate gates.

## 2026-11-21 — Allocate Kasm UDP listeners automatically and support TURN

[Issue #78](https://github.com/woodegg/remotexapp/issues/78) extends the
[Kasm UDP design](kasm-native-architecture.md#udp-design) with the
[routed mode contract](native-webrtc-routing.md). New runtimes use off,
direct, or TURN policy and an automatically assigned local listener.
Direct may use a same-port range mapping. TURN keeps the session
listener on a bounded private network and centralizes public relay
ingress. The trusted edge signs short-lived TURN credentials after
Viewer authorization. Retire manually configured UDP runtimes before
switching the deployment. Schema 7 fences readers that lack the new
routed lease contract. Actual UDP paint, authenticated fallback and
multi-container independence are qualification gates.

## 2026-11-21 — Discover the TURN backend address during runtime allocation

The [routed mode contract](native-webrtc-routing.md#deployment-configuration)
now discovers one eligible private IPv4 on active non-loopback interfaces,
or limits discovery to the configured interface. An absent or ambiguous
address leaves new sessions on WSS. Resolve again for each new lease so
new runtimes observe address changes. Keep the selected address in each
existing lease. Edge routing and relay peer authorization remain deployment
inputs and must follow the workload address.

## 2026-11-21 — Preserve WSS-only Kasm snapshots during routed UDP upgrades

[Issue #80](https://github.com/woodegg/remotexapp/issues/80) preserves valid
Kasm schema-5 and schema-6 snapshots whose previous Manager wrote
`endpoints-not-configured` with no UDP lease. The new Manager adopts these
sessions on WSS with their existing component and generation. Legacy
configured UDP leases still require the
[stopped-runtime migration](native-webrtc-routing.md#migration-and-rollback).

## 2026-11-21 — Scope native mouse capture to its owning canvas

[Issue #83](https://github.com/woodegg/remotexapp/issues/83) extends REX-009.
Runtime-qualified module URLs preserve authorization and component pins.
They can also evaluate the same Kasm client more than once in a document.
The old component used one document capture target and overlay with separate
module listeners and observers. The first module could therefore clear
another module's target and leave callbacks holding stale state.

Patch 0026 gives each document one active capture, tied to the canvas that
started the gesture. Loading another module leaves that capture active.
The browser captures the gesture before queuing RFB input. The last button
release or owner disconnect retires the listener, observer and overlay.
A sibling Viewer cannot release that ownership. The cursor uses the same
owner when deciding where its fallback image belongs. Existing runtimes
need a new immutable Kasm component through the normal rollout.

## 2026-11-21 — Fit the Kasm canvas to its embedded viewport

[Issue #86](https://github.com/woodegg/remotexapp/issues/86) extends NHI-005.
The native Kasm client owns the measured viewport, canvas scaling and pointer
coordinate conversion. Its ResizeObserver watches the viewport box measured by
the renderer. Both viewport and browser-window resize notifications share one
local layout frame per Viewer. The frame skips detached and zero-size boxes.
Connection setup schedules the initial fit. Disconnect cancels the observer and
any pending frame.

A viewport observation performs clipping and scaling only. Browser-window
resize retains its screen registration and existing remote resize path. The
public configuration and explicit remote flush keep their current capability
and policy checks. A new component includes the fix. Host integrations continue
to use the existing SDK entry points.


## 2026-11-23 — Reconcile native audio after interruption

[Issue #94](https://github.com/woodegg/remotexapp/issues/94) refines AUD-002.
Keep the SDK interest with the live page and runtime generation. Recover
transport via the existing shared worker, new Manager grants and current
generation validation. The authenticated reverse proxy can prove login
continuity independently of short-lived audio scopes. A new login, explicit
logout, retired generation or released interest fences old intent. With
unavailable proof, the user can authorize a new speaker action. Worker
replacement starts with audio off and rebinds on a fresh action. Interrupted
capture always loses its previous intent. Browser events prompt reconciliation
and server leases bound loss detection when the browser cannot run.


## 2026-11-23 — Preserve healthy channels and coordinate audio worker recovery

This supersedes the worker-replacement portion of AUD-002's earlier recovery
entry. Recover a requested speaker through a shared worker name after a
verified same-login rebind. Select an alternate name under a browser lock
only after an initialization timeout, and preserve the server's single
connection owner while a replacement waits. Microphone recovery remains
an explicit action. A temporary Viewer lease failure can retry the existing
grant twice within its remaining window. Terminal replies and expiry fence
the old channel. The Manager sends a 30-second browser-facing WebSocket Ping
for native viewers, independent of App activity and HTTP authorization.
Keep one recent reason and recovery duration per transport in SDK snapshots.


## 2026-11-23 — Schedule native Viewer Fence keepalive

KNA-011 adds a browser SDK keepalive to the existing per-Viewer Fence
echo. The Viewer attempts a probe every 15 seconds while its event loop
runs and can configure the interval or opt out. Reuse the component's
bounded correlation and rate limiter. Each connection owns its timer.
On browser wake, try one overdue probe and schedule from that point.
Measure without input injection, App activity or grant renewal. The
prior visibility rule remains for host-driven diagnostics.

A routed Edge experiment observed three TCP resets at a 30-second probe
cadence, zero disconnects with 78 replies at a 15-second cadence, and
seven EOF closes with automatic probing off. Each phase lasted 20 minutes.
The off-phase closes followed roughly 125 seconds since the last incoming
frame. Packet traces showed the public gateway closing toward the
Manager first. This supports a shorter default and further qualification
on the public path. It leaves the source of the TCP resets open.

Keep the Manager's transport-level WebSocket Ping independent. Its
public behavior and the SDK default need validation together on the
exact release candidate.


## 2026-11-23 — Proposed continuity for native integrations

KNC-010–011 and AUD-003 describe the requested follow-on. Separate user
intent from connection grants. The live SDK Viewer and audio interest keep
the user's choice within a verified login and runtime generation. The Manager
rechecks login, runtime generation and route ownership before binding a new
channel. Clipboard focus pauses work, then acquires a fresh baseline; the
latest transport, permission and actual activity belong in separate host
status fields. Clipboard bytes and audio awaiting transport at the moment of
interruption are retired.

Reuse the shared audio channel and existing speaker recovery. A short audio
transport interruption may resume an explicitly enabled live microphone
track for its current owner after fresh route authorization. Ended capture,
revoked permission, released ownership and changed login or runtime require
an explicit action. This supersedes the blanket microphone re-enable rule
for that short, verified recovery case once implemented and qualified.

For file-marked X11 selections, permit only a supported inline PNG and omit
file references and alternate text or HTML. Enforce the 2 MiB aggregate cap at
transfer boundaries and use a separately bounded local comparison for browser
clipboard normalization. Preserve genuine source conflicts. Real X11 and
browser tests must exercise the mixed selection and the normalized PNG
followed by a new text copy. See the
[rich clipboard follow-on](native-rich-clipboard.md#clipboard-faults-and-recovery-follow-on).


## 2026-11-23 — Pin the 10 MiB clipboard boundary to the component pair

KNC-010 now selects 10 MiB of aggregate transmitted content. New Kasm build
protocols advertise the larger bound. The Manager issues a matching runtime
clipboard descriptor, and the SDK verifies the adapter agrees. Existing
2 MiB rich and 64 KiB text pins keep their original transfer bounds. The
new X11 snapshot may request inline PNG from a file-marked selection and
keeps file references and alternate text or HTML out of the transport.

Allow a browser readback up to a separate 32 MiB comparison budget. Keep only
private per-representation digests if the item exceeds the transmission
budget. A stable oversized baseline can accept a new remote copy. A changed
local item facing a concurrent remote copy still requires a manual source
choice. An oversized keyboard upload reports the size rejection and keeps
the old remote clipboard.


## 2026-11-23 — Lock and implement same-session integration recovery

KNC-011 and AUD-003 keep user intent within the current Viewer or audio
interest and the verified login. Native Viewer grants carry an opaque
login binding and check it on claim and renewal. Matching runtime and
component identity permits clipboard recovery after a fresh focus
baseline. Keep browser permission checks and drop all previous offers.

A live microphone has a 12-second transport recovery window. Clear its
delivery identifier while the channel or target route is unavailable.
The capture worklet discards partial old frames and uses a new identifier
after the route acknowledgement. The browser retains the previously
authorized track only while ownership and device state remain eligible.

## 2026-11-24 — Recover native integration intent through current ingress access

Issue #98 and [integration intent recovery](integration-intent-recovery.md)
supersede the mandatory login-continuity-header condition in the 0.17.4
clipboard/audio recovery decisions. Ingress owns authentication. The live SDK
owner preserves intent across transient channel replacement and uses fresh
Manager grants for the same runtime generation and component. Optional existing
identity metadata can fence a change. Explicit logout, release and generation
retirement cancel recovery.

Expose requested microphone state separately from eligible capture and actual
routing. Retire expired or ended capture while preserving the requested setting
and reporting that a user action is required. Existing mic fields remain
compatible. Worker protocol v5 prevents sharing v4 recovery behavior in one
coordinator. Validate in a project-owned loopback fixture without a login header
using real clipboard and audio readback plus independent transport faults.


## 2026-11-25 — Separate buffered microphone arrival from shared audio lifetime

Issue #102 supersedes the binary arrival-rate disconnect in the native audio
reader. Ordinary 50 fps capture can arrive as a burst after network buffering;
the previous 100-frame arrival window closed speaker and microphone together.
The owner selected removal of that limit without a replacement traffic limiter.
Keep per-frame format/sequence checks and current scope, lease, writer and runtime
authorization. Reuse the existing five-frame drop-oldest Pulse writer queue;
media pressure discards stale microphone data without growing a backlog or
retiring the shared connection. Control-message limits and WebSocket read bounds
remain unchanged. No wire-format, SDK API, heartbeat or queue-size change is needed.

Regression must fail on the old reader and pass for full and silence bursts,
subsequent control/renewal and retained scope. Invalid/replayed or unauthorized
frames must still be rejected. Verify real Pulse routes and browser speaker
continuity during buffered ingress, then natural foreground/background soak.
A controlled reproduction does not alone attribute every historical WAN cut.


## 2026-11-26 — Retire audio processors before closing their Context

Issue #104 adds AUD-004. Track stop, node disconnect and Context close do not
alone establish native Worklet retirement in the affected Edge 157. Send a
terminal message to both processors, clear queued/frame state, await their
render acknowledgement and false return, then disconnect nodes, close ports
and await Context close. Audio and Host disposal share one completion Promise.
Stop capture and fence late permission results synchronously before waiting.

Capture-only stop retains only a terminal silent processor while its Context
is suspended; the next user-initiated resume drains it. Final disposal first
mutes the owned output gain and stops all tracks, then may resume the existing
graph solely to let terminal processors finish. It never obtains a device,
restores a route or creates a Context. A one-second final ACK deadline still
closes ports and Context on failure and rejects incomplete retirement. No
ordinary background visibility change triggers this terminal path. Preserve
protocol v5, PCM queues and ingress-owned continuity. Native heap diagnostics
and no-periodic-GC natural resource measurements remain separate experiments.


## 2026-11-27 — Bound native audio Worker clients and verify clipboard receipts

Issues #110/#111 and PR #112 supersede the port-only owner lifetime and the
unproven rich normalization baseline. SDK 0.37 uses worker protocol v6. Reuse
one native SharedWorker bootstrap per document, canonical Manager base and
worker generation; transfer a fresh MessageChannel for each logical audio
owner. Bootstrap ports have no routes or capture authority. Retiring an owner
closes its logical peer while other owners keep their shared media connection.
A document-lifetime inert bootstrap is an explicit bounded cache, not a claim
that every Worker must vanish after the last Host. Audio processor/Context
retirement from #104 remains awaited and separate. Named v5 peers cannot join
the new bootstrap protocol. Native Worker errors invalidate their cached hub
before dispatching peer errors so reentrant recovery cannot reuse that handle.

A resolved clipboard write is browser admission, not verified delivery. For
automatic rich writes, atomically include a bounded random browser-local custom
MIME receipt when the browser supports it. Accept normalized readback only with
that receipt, nonempty content and preserved representations/plain text; exact
content equality also proves delivery without custom-format support. A distinct
local copy that replaces the receipt is not a normalized remote baseline.
Retain the old baseline, report uncertainty and require an explicit source
choice rather than replaying the old write. Do not read after consent/focus is
retired, and never turn on new read permission just to verify a manual write.
Manual admission without existing read permission returns write-accepted.

Receipt metadata stays in the browser clipboard only, is stripped before X11
submission, and is excluded from user content size and state/diagnostics. It is
not an authentication token. SDK versions predating this receipt reader can
reject that custom representation; retire old SDK owners during adoption.
The API cannot cancel an OS write already started or guarantee clipboard
content remains unchanged after the verified observation. A browser API that
silently fails to update the OS is surfaced honestly; SDK retries cannot repair
that environment safely. No specific external writer or Wayland root cause is
inferred from a no-SDK empty/stale readback alone.

## 2026-11-27 — Retire native adapter input listeners before DOM removal

Issue #115 extends the Viewer retirement boundary without replacing P18's
accepted channel/global-listener decision or #110's bounded audio bootstrap.
A supplied-browser heap exposes another non-weak root: the document animation
controller retains a detached keyboard input, whose adapter-owned anonymous
blur listener shares the constructor's `rfb` lexical context. The retired RFB
then retains frame flags and decoder buffers even with zero native audio
objects and one Worker bootstrap. DOM removal and owner counters are
insufficient evidence of resource retirement.

Keep the adapter's blur callback identity and unregister it before RFB
teardown/input removal. Preserve live blur cancellation, unrelated input
listeners and other Viewers. Do not terminate a shared Worker or clear another
owner's event listeners to release this display. Ship a new immutable native
client/server pair with verified unchanged server provenance; do not modify
installed components or reinterpret ordinary adoption as component upgrade.
Qualify actual backing-store/RFB retirement independently from Worker/audio
counts, and retain failed or partial resource observations. This decision
does not attribute or repair the separate no-SDK native clipboard readback
failure in #111.


## 2026-11-28 — Reconcile live integration intent through recoverable faults

The owner selected systematic repairs and one complete UAT after qualification
in [#119](https://github.com/woodegg/remotexapp/issues/119). The
[self-recovery plan](native-self-recovery.md) prospectively supersedes the
2026-11-24 rule that every ended mic capture needs another click. Under a live
participating owner, current granted browser permission and fresh runtime
access, SDK recovery may reacquire a device without prompting. Off/logout,
permission revocation and identity/runtime fences still stop old delivery.

Use shared switch epochs and bounded owner participation metadata to prevent a
stale page resurrecting audio after another tab's off/on or Worker replacement.
This metadata is not a grant, content, device fingerprint or persisted capture
permission. A fresh document starts off. Bounded retry, proper native retirement
and separate eight-hour natural/ninety-minute combination-stress gates are
required; implementation is not qualified merely by the policy change.

For #117, remove uploaded-payload equality as a permanent remote-offer veto.
A new remote A after B is valid even when A was uploaded before. Current local
value/baseline comparison handles no-op echoes and concurrent local conflicts.
Development unit and real Chrome/X11 old/new controls pass; final-candidate
qualification remains outstanding. Kasm already fences stale X11 snapshot owners
and revisions; no second legacy clipboard path is introduced by this repair.

## 2026-11-28 — Separate native-cookie refresh from ingress-principal replacement

Under #119, a same-service native-cookie scope change must not permanently
discard valid audio intent merely because the browser forgot that cookie.
Add an opaque principal correlation to the context/Worker binding, derived
from the existing authenticated request principal and stable Manager namespace.
Fresh cookie scopes and service epochs can then reconcile under the same
observed principal. Changed or lost previously observed principal/login bindings
still retire old interests, including across service restart. Older servers
without correlation retain conservative same-service scope-change behavior.

This supersedes only the scope-equality inference in the earlier recovery
contract. It does not create an authentication credential or a new required
login header, distinguish a new login of the same account, or infer an identity
that ingress never supplied. Explicit host logout and fresh request/grant
authorization remain necessary. Development-mode correlation describes its
configured trust domain, not a Cloudflare account.

Repeated forgotten cookies can otherwise strand new contexts at the 64-scope
cap for twenty-four hours. At capacity evict the least recently used inactive
scope with no unexpired grant; protect every active channel and reservation.
Exhaustion of genuinely reserved capacity remains a quota error. Focused
backend/SDK tests cover scope refresh, principal isolation, old-server fallback,
grant rejection and pressure boundaries; end-to-end and full self-recovery
qualification remain separate gates.

## 2026-11-28 — Keep source lifetime independent from a disconnected transport lease

The twelve-second capture retirement rule is superseded for an already live
source whose owner remains responsive and mic targets stay requested. An audio
WSS/service interruption fences delivery and disables the source track; it does
not by itself invalidate that device or require a new permission operation.
Fresh connection/runtime authorization and a new delivery nonce permit reuse.
Do not replay old PCM. Explicit off/logout, owner loss, failed authorization and
genuinely ended capture retain their own fences; this transport repair does not
authorize a replacement device or a new Worker owner by itself.

The [real transport control](../tests/native-audio/results-retained-source-20261128.json)
checks the source/processor identity and actual speaker/mic data across a long
cut and genuine background interval. A valid background test must first prove
visible/hidden transitions without forced-focus emulation or scheduling
overrides. Keep failed visibility/cleanup attempts separate; an extended
disconnection control is not the natural soak, combined stress, physical-device
acceptance or whole-process allocation review required by #119.

## 2026-11-28 — Reconcile ordered audio intent before reporting effective delivery

SDK 0.38 / Worker 7 carries bounded journal switch epochs into the live audio
owner and coordinator. An emergency cancellation removes only that owner's
participation; a committed global off is ordered by its actual journal revision.
Never borrow a later on's revision for an older off, or allow a late on to cross
the latest off/on epoch. Independent module copies in one document share the
notification registry. A fresh document does not inherit capture authority.

Reserve the current runtime writer before acquiring a device. A server route ACK
is authorization, not proof that a browser source or processor is sending.
Require source readiness and the processor's fresh delivery ACK before effective
mic/PCM; reject stale ACKs/frames. Domain loss and speaker-only route changes
must not reset a healthy peer's delivery fence. Ended-source recovery needs live
participation, current granted permission and fresh routing. Initial permission
can prompt only in the explicit enable path; off/logout/revocation fence late
acquisition and a valid source can instead be rebound to a new Worker token.

Audio interest initialization no longer waits for a Manager HTTP context.
Temporary access rejection stops capture and parks intent; fresh accepted access
must still match the previously observed binding. Changed identity and explicit
logout remain terminal for old interests. This supersedes the earlier treatment
of every context rejection as permanent interest retirement, and adds no new
credential or required login header. Model regressions do not close repeated
silent Worker exit, real browser, native retirement or long-duration gates.

## 2026-11-28 — Bound native probes by confirmed Worker incarnation

The Worker 7 real Chrome control recovered the first `self.close()` but blocked
on the second with no live Worker and a healthy backend. A cached native
bootstrap cannot deliver a new logical port to a silently terminated global.
This supersedes the fixed lifetime replacement limit, retaining its purpose of
bounding native SharedWorkerClient retention. Worker 8 first retries the cached
logical channel, then probes a fresh native bootstrap under the same name. A
random ephemeral init `workerId` confirms a new incarnation before its probe
budget resets; same or unknown IDs and native errors do not reset it. Competing
probes reuse the newest bootstrap, stale init completions are rejected and two
nonresponsive names bound native clients to four. A permanently unresponsive
pair reports blocked instead of creating unlimited names. No new authentication
or server authority is attached to that correlation ID.

Live-source hints prefer an already held source only among currently authorized
participants. They do not authorize capture. Existing watchdog/wake callbacks
reconcile preferred-name changes; a responsive unselected owner retires its held
source after another capture becomes ready. A local off and its committed shared
switch remain successful with no Worker; returned inactive state claims no
remote delivery. Models cover repeated silent exits, budget and cancellation.
Real repeated-exit, multi-document, native-retainer and full production gates in
[native-self-recovery.md](native-self-recovery.md) remain incomplete.

## 2026-11-28 — Preserve source intent while replacing an unusable audio graph

The actual-SDK graph baseline reproduces cached failed module loading, reuse of
closed Contexts and source retirement on temporary suspension. These are graph
lifecycle faults, separate from Worker replacement. SDK 0.38 now fences PCM on
suspension, resumes under valid intent and isolates failed processors before considering complete graph replacement.
Retain an authorized live source; current permission/intent/writer checks and a
fresh processor delivery ACK still precede capture delivery. Processor callbacks
are graph-qualified; late old errors cannot retire a replacement. Explicit off
fences late construction and capture. A server route ACK without ready playback
is no longer `actualSpeaker`; local graph diagnostics are additive.

A native module/resume/close timeout does not cancel the native operation. Track
and join bounded flights, permit one real-gesture retry of an earlier automatic
resume and quarantine unresolved work rather than allocate endless graphs. A document/Manager quarantine pool gates
new owners after two unproven retirements, preventing Host recreation from
bypassing the native operation bound; healthy existing graphs remain usable.
Late settlement must wake even during another reconciliation. Final disposal
bounds close, detaches owner callbacks and reports incomplete native work; late
closed-graph settlement releases its record. A measured whole-Context control rejects using closed state as terminal
processing evidence: twelve native Contexts survive despite functional recovery.
Healthy processors must terminate before SDK-owned close; already-closed Context
cleanup remains unresolved. Native processorerror permits isolated failed-node
replacement without closing its healthy sibling. A missing render ACK remains
an error, not a successful native retirement. Keep eight recent retirement errors plus a
total count. This supersedes unconditional source stopping on Context suspension
and indefinite close waits; cancellation/identity/runtime fences are unchanged.
Model passage does not accept real native cleanup or the full production gates.

## 2026-11-28 — Give the audio graph an owned execution lifetime

Closing a Context while healthy Worklets still hold active-lifetime roots does
not retire native objects. The failed full-graph control retains12/14/12 even
with sound recovery. A matched six-cycle mechanism instead returns0/0/0 when the
SDK owns and retires the graph's same-origin execution realm. Use this measured
boundary in SDK 0.38: create Context and WorkletNode in an inert owned child while
parent intent, Worker transport, permission state and live MediaStream persist.
No new origin, login header or host recovery loop is required.

Graceful retirement keeps terminal render acknowledgement and muted drain.
Already-closed or stuck graphs may retire their owned execution environment;
this proves a different lifetime boundary rather than claiming `closed` or a
native Promise timeout was a render ACK. Drop obsolete Context/controller
references from callback scopes and detach owner waits only after that boundary
is retired. Late native completion cannot affect a replacement. Observe graph
document identity/connection rather than relying solely on a destroyed child's
events. Parent track callbacks use a separate scope without child graph objects.
This supersedes the failed Context-only full-graph path; isolated processor
errors still preserve their healthy sibling and current Context.

Scoped headed SDK/Kasm/Pulse now passes repeated Context and processor faults
with one parent capture and native retirement. Policy/activation, pending native
operations/cancellation and complete production gates remain separate evidence.

## 2026-11-28 — Propagate terminal runtime retirement to document intent

A Worker-only retired flag does not revoke a document's replay journal. Worker
replacement could reconstruct that obsolete interest and try the old target
again. Generation-retired push and route HTTP 410 now share a terminal route
transition: fence speaker/microphone ref intents, reject stale commands and
ACKs, and notify every participating document owner for that exact target.
Documents synchronously release matching handles and replay flags, remove their
journal participation and fence pending device results. Another live target
retains its intent and usable capture source; a domain outage or replacement
is not runtime-generation retirement. No new host recovery loop or server
authentication boundary is introduced. This completes the local half of the
existing terminal-runtime invariant; real faults remain a separate gate.

## 2026-11-28 — Classify retained stopped audio targets as terminal

The new-Manager browser control proves a second half of this boundary: actual
stop correctly pushes generation retirement, but a subsequent old-target acquire
gets recoverable HTTP 409 because the stopped record still holds that generation.
Return HTTP 410 for stopped/stopping runtime or session records. A later explicit
start allocates a new generation; old audio authority must not wait for it to
advance. Preserve recoverable domain/endpoint failures and graceful shutdown
review rather than treating every unavailable domain as terminal. This refines
the backend classification supporting the existing terminal-runtime invariant;
the failed browser attempt and red HTTP cases remain separate evidence.

## 2026-11-28 — Compare clipboard destination revision at native admission

Select [KNC-013 destination ordering](native-clipboard-ordering.md) for the
separate unannounced-remote/concurrent-upload defect. A last-offer SDK check or
transport round trip cannot prove that X11 ownership stayed unchanged. Compare
the observed destination revision atomically before any native clipboard-buffer
or selection mutation, preserving the complete staged transaction on conflict.
Advance revision before asynchronous snapshot discovery, including unsupported
selections; content equality is not a revision. Keep consent/focus/permission,
verified local delivery, format/size bounds and explicit source choice. Require
an honest capability/manual fallback on old components. This selects the
invariant, not a completed wire implementation or qualified native component.

## 2026-11-28 — Implement bounded native clipboard revision admission

Implement KNC-013 through a versioned private Fence exchange around the existing
staged rich upload. Reject stale admission before clearing connection buffers or
taking X11 ownership. Keep one fixed-size armed transaction, correlated replies
and finite client waits; a missing revision cannot mean unconditional write.
Accepted completion requires revision advance and actual X11 clipboard ownership.
Coalesce owner-change metadata with one timer and bind cached outgoing snapshots
to their generation revision. Parent SDK baseline/consent fences remain distinct
from native destination ordering. Preserve explicit source choice on old pairs,
but report passive upload as manual there; automatic download remains supported.
New immutable v4 pairs retain rich-v2 runtime format/10 MiB bounds. Portable
model and native admission tests do not qualify the complete component or actual
X11 concurrency; those gates remain open before long-duration acceptance.

The same development exchange bounds metadata by one unacknowledged revision
notification per connection; a single timer/coalesced counter cannot accumulate
while a document is frozen. Native transfer observation scales with the bounded
payload (10–50 seconds) rather than inheriting the five-second browser I/O limit.
Paste remains bounded by 128 queued input events/120 seconds across an existing
and a fresh transfer. Check elapsed deadlines before accepting results or keys,
even when browser suspension delayed timer callbacks. Freeze retires clipboard
work and a still-focused resume acquires a fresh baseline. These are selected
lifetime/backpressure invariants, not proof of native slow-link qualification.

## 2026-11-28 — Yield during incomplete native rich clipboard uploads

The real split-body control in KNC-013 blocks unrelated X11 owner changes until
its tail arrives. Synchronous staging protects atomicity but cannot protect
shared-desktop responsiveness. Supersede that staging mechanism with one
incremental bounded transaction per connection: check availability without
waiting, yield on partial input, then validate and compare/mutate only after the
whole body arrives. Propagate incomplete processing to the native dispatch loop
so buffered partial headers cannot spin. A fifty-second absolute native deadline
and connection-owned timer close incomplete transfers without resetting on
progress; completion/disconnect releases staging. Preserve clipboard permissions,
10 MiB bounds, correlated admission and old-pair fallback. Native reproduction,
repair proof and complete performance gates remain distinct requirements. Small
upstream message readers are outside this bounded replacement.

When incremental native staging yields, format/byte policy may change. Revalidate
current policy immediately before admission, in the same final event-loop turn;
parsed earlier headers are not lasting permission. Mid-transfer policy rejection
must leave the prior destination and connection cache untouched.

## 2026-11-28 — Retire recovered audio reasons at effective delivery

The current-pair headed Chrome/Pulse permission control restores fresh mic and
speaker data but retains `microphone-permission-required` on the active route.
Treat that reason as a current failure, not a substitute for disconnect history.
Clear a nonterminal target's reason only after all its requested effects are
effective: playback has an eligible graph and mic has its current delivery ACK.
Keep another pending/retired target's reason; clear the shared failure only
when all connected routes have settled. Never infer physical audibility or
silence recovery from the flags alone. This refines AUD-006's honest state
contract without changing capture permission, retries, intent or authority.

## 2026-11-28 — Detach retired public audio handles from logical ports

The current-pair resource control retains an extra native MessagePort through
`integrationUAT.interest` and its private bound-port field after Host disposal.
This is distinct from the permitted inert document bootstrap. A caller may keep
a released handle for terminal status; requiring the caller to delete it would
move SDK cleanup into host code. Refine AUD-005: clear bound-port, applied intent
and local replay state synchronously at every handle retirement boundary. Send
any necessary release using the previously checked current binding, without
closing another live interest's shared logical channel. Recheck retirement and
binding after asynchronous explicit/replay acknowledgements before recording
application state. Retained terminal metadata must carry no replay or capture
authority. Six red regressions reproduce the old behavior; actual native-resource
and final qualification remain separate from these model checks.

## 2026-11-28 — Stop capture before document suspension handoff

Actual background-then-freeze inspection shows two Chrome RecordStreams while
the original document is frozen: its delivery-disabled source remains open and
the eligible peer has acquired a second source. The old coordinator stop message
cannot run in a frozen document. Refine AUD-003 suspension handling: synchronously
stop local capture in the document's freeze/persisted-pagehide handler, then
notify the coordinator. Retain requested intent and existing permission rules;
resume or another participating owner can obtain currently authorized delivery.
A merely hidden, running tab does not enter this suspension path. Delivery
fencing with source retention still applies to transport/Worker disruption while
the owner remains responsive. Count actual Chrome capture streams separately
from the synthetic Pulse remap module's own source-output; do not count that
filter as a second browser capture. The real old-pair diagnostic and red model
regression are distinct from repaired native and long-duration qualification.

## 2026-11-28 — Reconcile a locally fenced capture after delayed scheduling

Actual access-recovery testing restores nonzero microphone packets briefly,
then the document disables its track and clears its token while the coordinator
still reports delivery. A deterministic delayed-watchdog control reproduces the
same native failure with a valid synthetic input and both remote mic targets
silent. Sending the missing capture-failure notification and wake restores both
new markers with the original source and one device request.

Refine AUD-003: detecting a delayed document timer may fence local delivery, but
must also notify the coordinator using its current capture/pending token before
wake. The coordinator then retires the old delivery authority and obtains a
fresh delivery nonce. Reuse a still-valid source under current intent, permission
and route authorization; do not stop the device merely to repair scheduling.
Local epoch invalidation without shared reconciliation cannot be recovery.
Explicit off and a late pending device acquisition remain cancellation fences.
This differs from actual document freeze, which must stop the old source before
another document takes ownership. Native counterfactual proof is diagnostic;
new immutable-artifact and natural/stress gates remain separate.

## 2026-11-28 — Separate playback media from document control scheduling

The actual same-Context crossover keeps SDK transports, capture and processors
live while switching only the audible source. A 240 ms document task leaves the
native oscillator complete but starves the SDK playback relay; normal-load and
post-fault SDK windows recover fresh sound. Earlier direct-port diagnostics with
the same queue bounds remove the observed UI-related relay drop bursts. A
separate no-SDK duplex failure prevents attributing all output gaps to this one
mechanism. Preserve every failed window and the [scoped evidence](../tests/native-audio/results-speaker-scheduling-20261128.json).

Refine AUD-006 prospectively for development Worker 9: transfer playback PCM and
consumed credits through a separately owned Worker/Worklet MessageChannel. The
parent keeps intent, permission, graph/device ownership and terminal processing
acknowledgements. Bind/reset epochs fence old callbacks, frames and credits;
replacement, per-App off and retirement must not affect healthy peers or leak
ports. Do not increase the accepted P17 eight-frame/per-speaker and 64-credit
aggregate bounds. This supersedes the parent playback-relay mechanism only when
new artifact and full qualification pass. Microphone media needs corresponding
source/delivery fencing; that part and final acceptance remain incomplete.

## 2026-11-28 — Bind duplex media to capture delivery and observable progress

Supersede only the playback-only Worker 9 implementation checkpoint with
Worker 10 duplex media. The parent retains browser permission, the live source,
track controls, graph ownership and terminal ACKs; direct PCM/credit traffic is
not source authority. A fresh capture binding, token and delivery ACK gate mic
transmission. Rebinding fences partial data and old credit epochs without a
new device or shared WSS. Revoke/fence/retire closes media endpoints and cannot
be undone by a late response or an old statistics message.

Actual MessageChannel controls expose silent close without messageerror: eight
credits can exhaust forever. Recover using existing PCM/consumed-credit progress
and bounded capture statistics, with three-second/150-frame starvation thresholds,
current binding/delivery checks and no extra network ping. A second red control
shows that bypassing the UI also needs an explicit stale-owner check: media must
not renew the document heartbeat, and an unresponsive owner cannot keep sending.
Publish pending mic during rebind rather than retaining a stale effective flag.
Source and graph policy, P17 bounds and the original full qualification gates
are retained; model passage does not accept a native artifact or long soak.

## 2026-11-28 — Select an owned realm for native bootstrap retirement

An exact Worker 10 artifact passes seven actual recovery cases, then retains two
native bootstrap clients/ports after owner disposal. Heap paths reach two
registry recovery-name entries; closing/dropping the idle unconfirmed handle
alone leaves native clients alive. A separate parent-vs-child native control
shows that destroying the candidate's child owner realm does retire that client.

Prospectively refine AUD-005/006 with SDK-owned bootstrap realms, analogous to
the accepted graph-owner boundary. Keep one reusable healthy bootstrap and
retire only exhausted/superseded idle native owners; active clients remain
usable. Preserve incarnation/probe budget tombstones without native handles so
retirement cannot turn timeouts into an unlimited namespace. This is the next
implementation target. The original failed native attempt, counterfactual and
mechanism proof stay separate; no new artifact is qualified by the mechanism.


## 2026-11-28 — Implement bounded native bootstrap realm ownership

Implement the prospective owner-realm decision above with registry v9. Only the
native SharedWorker constructor belongs to the SDK child realm; the parent keeps
logical channels, device consent, capture source and graphs. Confirming a new
bootstrap marks other same-URL owners obsolete, but their active logical peers
remain usable until release. Before a same-name probe, retire an unused old
realm. Keep one reusable healthy bootstrap and retain bounded lineage/probe
metadata when obsolete or exhausted native owners are removed. Released or
superseded confirmations cannot resurrect a selection. This changes browser
resource ownership, not media wire protocol 10 or caller intent semantics.
Regression models cannot replace the new native/repeated-resource and complete
long-duration gates; the preceding failed experiment remains a failure.


## 2026-11-28 — Own diagnostic snapshots as well as native audio endpoints

Refine AUD-005/006 after the complete registry-9 fifty-retirement/twenty-five-exit
control. Native audio objects retire but 52 Documents remain after diagnostic
GC. Strong paths from retained released interests reach `playbackStats`, its
foreign object shape/native context and the retired graph Window. A separate
four-owner diagnostic control drops Documents from six to two by changing only
those scalar statistics to parent-owned objects; native media APIs are unchanged.

Copy statistics at the ownership boundary before controller retention and public
observation. Do not clear only a disposed controller's field, require hosts to
forget released handles, or treat zero audio counters as proof of document or
whole-process retirement. Preserve scalar values, intent and protocol semantics;
new product, repeated resources and the original long-duration gates remain.


## 2026-11-28 — Separate acknowledged bootstrap failure from unknown liveness

A real first Worker-script HTTP 503 leaves Host acquisition rejected even after
the script returns HTTP 200: the Host awaited the obsolete low-level ready
Promise before entering acquisition. A separate actual Worker exit and fifty
seconds of module HTTP 503 spends both names' unknown probe budgets; restored
assets remain blocked rather than recovering. Preserve these failed controls.

Refine AUD-006: acknowledged native handle failure permits its same reserved name
to be replaced with bounded backoff. Do not spend or reset the unknown-incarnation
budget; this is not a new Worker-ID acknowledgement. A live or unknown hung pair
retains its strict two-name/four-bootstrap bound. Acquisition owns the retry and
cancellable demand, including cleanup of uncertain remote registration. Host
Sessions delegate to acquisition with their lifetime signal. A second disruption
while replay is pending remains in the same recovery flight; model tracing and
a deterministic red regression exposed that overlap. Off and terminal authority
fences still win over any late completion. This supersedes treating every native
error replacement as an unknown-liveness probe; it does not change wire protocol
10, capture permission or the original complete qualification gates.


## 2026-11-28 — Separate retained handles from acquisition transaction scope

The new cancellable-acquisition native control recovers a first module failure
and fresh audio, but fails retirement with two MessagePorts rather than one.
The actual strong path is host-held interest → setSpeaker closure → acquisition
context → uncertain-registration port. Clearing the interest's bound-port field
cannot clear another variable in the same context. Create returned interest
closures in a separate scope; keep exact-port uncertain-registration cleanup
local to the pending transaction. This refines AUD-005 without changing the
public intent, cancellation or Worker protocol contract. Preserve the failed
native attempt and require a new exact-artifact retirement proof.


## 2026-11-28 — Own cached failure stacks and cancel abandoned probes

Real pending Session release cancels script retries with no capture or media WSS,
but its cached rejected ready Promise still roots a native Worker and two ports.
The heap path reaches ErrorStackData raw call-site frames, including the original
Worker error callback receiver. A no-SDK mechanism control reproduces native
Worker1/port1/Documents2 for synchronous rejection creation; a separate queued
rejection factory produces Worker0/port0/Documents1 after the callback returns.
This is mechanism evidence, not new product qualification.

Create request-rejection errors outside the native callback stack in a dedicated
scope; preserve synchronous fences, diagnostic codes and Promise rejection.
A second red model shows final-owner release during unknown initialization still
creates three abandoned probe clients. Recheck demand before probing and again
before fallback, including inside and after a queued document lock. A separate
red lock-contention model reproduces a late name allocation after cancellation.
Retained failure evidence and safe terminal cleanup are part of
AUD-005/006; neither functional cancellation nor realm removal alone proves
native retirement. New exact-product and full long-duration gates remain.


## 2026-11-28 — Publish cancellation throughout replacement initialization

An actual off-during-module-repair control fails its returned snapshot check:
a replacement logical port exists while init is pending, so the no-port-only
snapshot reconciliation is skipped. Deterministic single/dual-document models
reproduce old requested-on flags after off returns. Treat pending rebind like
a disconnected port for cancellation snapshots; publish after local journal
commit and peer cancellation. Do not infer readiness from port existence or
change healthy remote acknowledgement semantics. This refines AUD-006 status
honesty while retaining the current media, permission and retry contracts.


## 2026-11-28 — Separate route configuration cache from subscription cleanup

The current served-SDK routing regression reproduces an off target receiving
fresh PCM after another target automatically resumes microphone capture. The
controlled trace shows no unsubscribe for the off slot; its real Pulse writer
survives while the SDK reports requested/actual microphone false. Two model
regressions reproduce the omitted unsubscribe for owner-off and device-loss/off.
This is not explained by an initial drain window or by the host UI.

`_stopCapture` invalidates `applied` to force fresh grant reconciliation. Treating
an empty cache as proof that the server has no subscription loses the cleanup
obligation. The unavailable-domain branch has the same cleanup requirement after
cache invalidation. Keep a separate possible-subscription bit, set before subscribe,
which survives source invalidation and failed control acknowledgements. Off
unsubscribes that slot; only acknowledgement or connection retirement clears
the bit. Preserve the existing serial control flow, source permission, per-target
intent and healthy mux. No new host API, manual resume or extra network channel
is introduced. This refines AUD-006; real browser, exact-artifact and complete
fault/resource/long qualification remain separate from model passage.


## 2026-11-28 — Separate cached failure diagnostics from native ownership

The incompatible-Worker HTTP200 control fails after disposal with one permitted
bootstrap Worker but two MessagePorts. The extra strong path is public
`audio.ready` → rejected Error → VM ErrorStackData → initialization callback
closure → logical port. Independent controls without the constructor observer
reproduce it for both direct modules and the default minified SDK. Replacing
only the cached error with equivalent scalar diagnostics changes ports 2→1,
with the same blocked state, message, code, name and stack string.

A separate nine-real-App quota control retains the rejected public acquisition
Promise/error after disposal and reproduces ports 2→1 under the same scalar-only
counterfactual. RPC reply errors are still created on the native reply stack;
timer errors have the same ownership risk. These controls establish mechanism,
not a repaired-product pass. A failed profile removal in one counterfactual is
kept in its raw result; independent ownership/process audit completes only its
own profile cleanup.

Use one queued error factory that receives parent-owned scalar diagnostics.
Map initialization failures before caching ready; generate reply/timeout errors
after the event callback returns. Preserve common error types and diagnostic
text, including the original stack as a primitive string, while discarding raw
frames and arbitrary ownership references. Read getters once before validation.
Do not manufacture success or erase diagnostics by clearing public promises.
This extends the earlier native-error callback decision for AUD-005/006; new
immutable native, fault/resource and long-duration qualification remain required.

## 2026-11-28 — Extend scalar audio failures to public graph operations

A real HTTP 503 for the bundled SDK's Worklet module reproduces another lifetime
boundary: after disposal, the original rejected public `setSpeaker` Promise/Error
retains one native Context, Worklet proxy and extra graph document. Replacing
only that error with identical scalar diagnostics releases those objects. The
earlier initialization/RPC boundary therefore does not cover every public graph
operation and is superseded in that respect.

Normalize public speaker, microphone and release rejections with the existing
queued scalar factory. Preserve diagnostic type, name, message, code, status and
primitive stack string; never publish raw causes or arbitrary ownership fields.
Do not move capture fencing into an asynchronous callback or require host cleanup
workarounds. Focused foreign-realm errors cover all three public methods; real
unchanged-caller failure retention, native snapshots and full qualification are
separate gates and remain required before a release claim.

## 2026-11-28 — Partition audio authority by the public Manager base

Two actual Manager audio services with identical internal state/listen settings
choose the same legacy cookie selector. A shared browser-style cookie jar ignores
ports: visiting B overwrites A, and refreshing A overwrites B. Actual established
WebSockets then fail renewal with 403 despite an unchanged authenticated principal.
Distinct selectors are the positive control. This proves the backend defect;
it is not attribution of any historical host incident.

Supersede the internal-config-only partition assumption for the new paired SDK.
The coordinator sends its existing canonical public base as bounded namespace
metadata on every audio HTTP request and checks the exact context echo before
accepting authority. Scope cookies use a namespace-derived selector and escaped
public path; lookup and principal correlation bind the namespace. Upgrade derives
its expected selector from the existing one-use grant's scope. Wrong metadata
cannot borrow or retire a different scope. Existing ingress identity, cookies,
login correlation, generation/domain and revocation boundaries remain intact.
No extra login header, operator uniqueness setting or persisted random identity
file is introduced; cloned state would defeat the latter in any case.

Worker 11 uses fresh names; bootstrap registry 10 also isolates the new contract
from old Worker 10 registry-9 reservations. A concrete model reproduces capacity
failure if both old reserved names are inherited by the new implementation.
Do not close old owners implicitly or reset incarnation budgets within a protocol.
Legacy empty-namespace clients retain their API, not the new multi-Manager
isolation guarantee; a new SDK requires the paired Core. Distinct public bases
remain distinct owners rather than silently transferring microphone permission.
Service/model tests cover shared-origin paths, ports, live renewals, namespace
forgery/missing cookie/replay/account change and restart. Actual cross-Manager
fresh-media/native/long qualification remains required before adoption.

## 2026-11-28 — Do not turn status observation failure into App retirement

A real soft-FD exhaustion control fails recovery on the immutable namespace pair.
The Manager preserves both live Apps and their generations, but every browser
runtime handle is invalidated, releasing all audio and clipboard intent. A
separate actual keepalive HTTP control captures the chain: before/during/after
status is ready/error/ready with the same running runtime generation. The middle
error is synthesized solely because the status file cannot be opened. SDK
coordination treats `applicationStatus.state: error` as terminal. Eighteen actual
allocation-failure log entries and the original failed test remain preserved;
restoring OS limits alone cannot recover deleted user intent.

Supersede the earlier synthetic-error projection for unavailable application
observations. Core emits a Manager-only `unavailable` status for unreadable,
malformed/invalid or generation-mismatched driver status. Keep the current runtime
generation and bounded diagnostic codes, omitting invalid payload/private paths.
This state is never a writable/persisted driver status. SDK snapshots carry it
without converting it into runtime retirement; subsequent valid observation
restores metadata under the same owner. No host recovery loop, auth exception,
new capture permission or replacement runtime is introduced. Actual current
App error/exit, runtime stop/replacement and access/identity revocation remain
terminal. Existing stopped legacy and cached missing-file behavior is unchanged.

Five desired regression cases fail on the baseline and the current driver-error
control passes. The SDK model additionally requires unavailable metadata to
survive sanitized observation, then recover before a genuine current error still
invalidates. The exact repaired artifact must repeat the real pressure/fresh-data
and cleanup proof; model passage does not close resource, long or final UAT gates.

## 2026-11-28 — Keep requested source lifetime separate from pending delivery

The observation-state repair restores real Viewer/audio connectivity after FD
exhaustion, but the unchanged source-preservation assertion fails: the SDK makes
another device request. A corrected passive control captures both requested mic
routes becoming ineligible with `domain-retired`, followed by `stop-capture` with
`network-disconnected`; the same owner later receives another capture command.
A focused production-coordinator model reproduces the same sequence. The
interrupt predicate tests current `route.mic`, even though unavailability can
set every route's delivery eligibility false while `micRequested` remains true.

Refine the earlier short-outage source lifetime rule: retain an otherwise valid,
ready source for still-requested microphone routes. Keep existing owner liveness,
permission/off/release fences and the transient-only recovery classification.
Disconnect still invalidates delivery; retaining the local source grants no
permission to send to an unavailable target. Fresh route grants and delivery
nonce/acknowledgement remain necessary. A genuine access rejection still stops
even a requested valid source. No host device/retry loop or Worker wire-format
change is introduced. The original uninstrumented FD control and corrected
passive reproduction are distinct; an earlier observer that omitted transfer
arguments is excluded as a harness failure. Full exact-artifact fault/resource
and long-duration qualification remains required.


## 2026-11-28 — Accept bounded X11 INCR Append chunks (#119)

A matched real native control accepts a 512 KiB INCR source using Replace but
leaves the old browser value when the same source uses Append. An independent
X11 reader receives the latter value and a subsequent Replace owner restores
automatic synchronization without reconnect. This locates the loss before a
native transferable offer, separately from the repaired A-B-A echo comparison.
The applied Xorg function reproduces the rejection in a focused regression.

Supersede the source collector's Replace-only property admission from the rich
clipboard implementation. Accept Replace and Append while retaining requestor,
owner, target and format checks. On Append, validate the combined existing and
incoming property units before calling Xorg; otherwise individually bounded
appends could allocate an unbounded property. Preserve the aggregate payload
limit, deadline, validation-before-publication and destination revision/CAS
rules. This is native source compatibility, not a host retry or SDK auth change.
It requires a new immutable component and exact-product qualification; the
baseline reproduction and portable repair do not establish production readiness
or prove any historical application's incident attribution.


## 2026-11-28 — Scoped native INCR Append artifact verification (#119)

The immutable recipe containing patch 0031 builds and passes all 89 component
tests. A complete actual headed Chrome/X11 run verifies eight checks, including
32 KiB Append chunks at 64 KiB, 512 KiB and 10 MiB, independent readback, oversize
browser-destination preservation and fresh subsequent Replace synchronization.
An independent audit verifies the default four binaries, all81 native files,
served SDK modules and complete App/socket/helper/profile retirement. See the
[scoped result](../tests/kasm-native/results-clipboard-append-fixed-20261128.json).
Two fixture failures remain separate and excluded. This records the repaired
source-compatibility case; the remaining complete fault/resource/long-duration
and final candidate/UAT gates are unchanged.


## 2026-11-28 — Classify retired Viewer leases separately from access denial (#119)

Repeated actual eight-copy/10 MiB nonreader controls expose a race between the
bounded display transport shutdown and HTTP renewal. A healthy peer receives
the exact new sources and X11 remains responsive. If the browser first sees
transport closure, SDK recovery runs; if renewal first sees the removed grant,
the old API returns403 and the SDK permanently stops as for withdrawn access.
A passive native disconnect observer records the SDK's clean retirement after
`grant-expired`/403. An independent real-WebSocket Go regression exercises the
production15-second write deadline and reproduces the removed grant's403 while
the App and authenticated principal remain valid.

Supersede the generic forbidden response only for missing/expired Viewer lease
resources. Return410 from the lease endpoint; malformed credentials and known
identity/binding mismatches remain forbidden. The response renews nothing and
cannot authorize replay. Fresh grant issuance remains behind the existing
request authentication, generation/component and one-use channel checks. No
tombstone registry or new authentication header is introduced. A grant revoke
invalidates its token/channel; withdrawing future access remains the external
authorization boundary. Explicit client disconnect cancels desired recovery.

The SDK treats that lease410 as known retirement and skips pointless renewal
retries, then uses its existing reconnect policy to revalidate the App and obtain
new authority. Preserve requested clipboard directions with fresh permission,
focus and baseline checks; do not replay clipboard/input from an unavailable
interval. Leave audio target410 terminal and actual401/403/generation retirement
unchanged. Portable regressions cover new authorization, healthy peers and
cancellation; a new uninstrumented immutable product must repeat real backlog,
resource and remaining full qualification before final UAT.


## 2026-11-28 — Bound native output and coalesce pending clipboard snapshots (#119)

Repeated actual two-Viewer controls, each copying eight independent 10 MiB
sources, expose a separate native event-loop stall after the lease-retirement
repair. The healthy peer misses new content while an independent persistent
X11 round trip takes about eight seconds. Low-overhead kernel sampling locates
the native main thread in socket write-ready waits. The actual applied descriptor
stream reproduces the wait even when constructed nonblocking: buffer overrun
explicitly calls the waiting flush path. Its sanitizer regression fails on the
original source and passes with the bounded stream prototype.

Supersede synchronous native output, not the ordered RFB byte-stream contract.
Opt native Viewer sockets into nonblocking flush plus a grow-on-demand 64 MiB
outbox ceiling; leave other stream users unchanged. Preserve queued byte order
and length accounting, convert allocation/capacity failures to connection-local
stream exceptions, and never drop partial framed messages. The ceiling admits
ordinary large framebuffer updates as well as the 10 MiB clipboard limit.

Reserve a complete clipboard message and its Fences before framing. Hold one
in-flight snapshot and only the latest pending native selection cache per
connection. After the entire body, send a standard Fence Request/BlockBefore
with a monotonically increasing connection-local receipt. The existing paired
browser echoes it after parsing prior RFB messages. Only an exact current
response advances credit; stale/duplicate/future responses do not. This receipt
means native body parsing, not browser permission or OS clipboard-write success.
New unsupported or empty selections discard unsent data without recalling a
framed body. Repeated A-B-A content still represents fresh selections. Preserve
source revision and destination/CAS checks and configured DLP delay. Legacy
clients without Fence support defer new bodies while output is queued.

No new host loop, public SDK option, authentication state, custom browser
operation or protocol-ID change is needed. Build a new immutable native pair;
never rewrite an existing pin. Focused sanitizer success is not actual-product,
remaining fault, resource or long-duration acceptance.


## 2026-11-28 — Expire stalled clipboard delivery credit (#119)

The actual immutable output repair passes all ten nonreader cycles/80 exact
healthy-peer copies and real lease/principal boundaries. A separate fault-only
control drops exactly one selected standard Fence receipt, restores the stock
sender immediately and forwards all other calls. The selected Viewer stays
ready, X11 and the other Viewer remain healthy, but new clipboard content stays
pending for the complete ten-second observation. The source has no delivery
credit deadline. A bounded payload alone is not self-recovery from missing ACK.

Supersede indefinite credit wait with an absolute 120-second monotonic deadline
starting when a snapshot is framed. Leave room for slow large transfers while
bounding a declared Fence receiver that never acknowledges. New selections,
invalid/stale/future receipts and cache invalidation do not extend the deadline.
Only the exact timely current receipt stops it; a late receipt cannot revive
expired credit. On expiry close only that native connection, using the existing
SDK same-owner/current-generation fresh-authorization path. Do not resend the
old snapshot or change requested clipboard intent, authentication or healthy
peers. A real post-repair fault must wait the production deadline, prove renewed
fresh copy and complete cleanup; unit clock advancement is separate evidence.


## 2026-11-28 — Recover invalidated and expired clipboard observations (#119)

Actual immutable old-component fallback controls reproduce a selected Viewer
whose native cache and healthy peer both receive the exact39-byte new source,
while the local browser retains33bytes. Clipboard intent is still auto/auto but
the SDK is latched in clipboard-unavailable/conflict. Two ordinary controls
fail without a debugger. A separate caught-exception observer immediately resumes
execution and records Chrome InvalidStateError from ClipboardItem.getType:
Clipboard data has changed. The native transport delivered correctly; a browser
snapshot invalidated during asynchronous acquisition is not a destination conflict. A separate browser-only counterfactual, with no active SDK clipboard or Viewer, reproduces the same getType invalidation after native Clipboard API writes and preserves the new current value.

Supersede the generic permanent-conflict treatment for this read-only failure.
Track read stage, retain requested intent and retry a fresh normal observation
only when no write or explicit paste began and current lifetime/budget checks
allow it. Preserve pending valid remote offers and the existing baseline. Do not
parse localized error messages or automatically replay a manual source choice.

A read-only deadline must also discard its stale result without trapping a live
eligible integration forever. Keep the existing busy slot until the actual
browser call settles; timeout does not permit concurrent replacement reads.
Then schedule current intent, acquiring a fresh baseline instead of sending the
expired result. Off/blur/dispose/new-generation guards still decide eligibility.
An uncertain write or explicit paste timeout stays conflicted and is not replayed.
Clock-gap checks cover both fulfilled and invalidated late reads before the timer
callback runs. This is SDK observation policy, not a native wire or host API
change; actual repaired current/legacy pairs and combined/long qualification
remain required before final UAT.


## 2026-11-29 — Ignore late content for the observed clipboard baseline (#119)

A real two-Viewer Chrome/X11 negative control on immutable624 establishes a new
local baseline at destination revision3 while the source delays its data for
four seconds. The selected Viewer already observed the ownership change while
inactive. When the payload finally arrives at that same revision, the SDK
incorrectly overwrites the50-byte local baseline with49-byte preexisting remote
content. Both native Viewer caches and X11 agree, so this is SDK offer admission,
not lost native transport or the separate browser-invalidated-read defect.

Supersede offer acceptance by arrival time with equality against the observed
baseline revision. For a conditional-capable component, ignore the payload whose
revision is already captured by that baseline. Treat the revision as opaque:
no arithmetic, content hash, wall-clock inference or global payload history.
New remote selections advance revision and remain eligible, including A-B-A.
Old pins without revision metadata keep their explicit-upload fallback and
existing automatic-download capability; they cannot claim this ordering proof.
No host retry, UI API or native protocol change is required. Strict RED cases
cover both replay over an unchanged baseline and false conflict with a fresh
local copy. Actual repaired native and remaining combined/long gates are required.

## 2026-11-29 — Preserve valid native authority and committed off (#119)

An actual 45-second HTTP-control outage on immutable2cbb keeps existing WSS
traffic possible, but the selected SDK closes its Viewer with lease-unavailable
at19.883seconds. The initial grant is90seconds and both Viewers were freshly
connected. The fixed-count transient retries end before granted authority does.
Supersede the earlier fixed retry-count decision with single-flight delays of
1,2,5 and capped10seconds clipped to the last confirmed absolute grant deadline.
Only successful renewal advances that deadline. Preserve immediate access
rejection,410 fresh authorization, actual expiry, generation and cancellation
fences. Neither server grant TTL nor App vacancy policy changes.

A separate real Manager-stop/Worker-exit/mic-off compound control on the same
immutable product commits microphone off, then rejects the host operation with
audio-worker-unresponsive when the old Worker is detected lost. Extend the
existing committed-off cancellation guard across this asynchronous boundary:
accept only the still-current disabled journal epoch/operation on a live handle
whose attempted port retired. A live-port error, failed journal write, newer
intent, release or disposal remains excluded. This acknowledges desired-state
cancellation, not physical media delivery. Actual route/source state and fresh
recovery must still be measured. No automatic on replay or new host API is added.

Portable RED/green evidence and actual immutable positives are distinct gates.
Preserve failed compound evidence and the lifecycle retirement policy; require
same-controller positive, complete mixed injection and long resource review
before final UAT. See native-self-recovery.md for the qualification boundary.

## 2026-11-29 — Classify proven process exits in resource evidence (#119)

A complete mixed attempt stops after14rounds when the backend UID sampler treats
one actual ProcessLookupError/ESRCH from smaps as unreadable. The browser family
is readable; the failed raw attempt remains failed. An independent own-child
counterfactual opens its real smaps descriptor, exits/reaps the child, then reads
the descriptor and reproduces kernelESRCH. A second independent control reproduces
the same classification defect in the browser-family collector. This is an
accounting race, not evidence of an application memory-read permission failure.
The original sample has no after-identity proof, so its specific task exit is
not retrospectively proved and its failed attempt remains incomplete.

Supersede FileNotFoundError-only exit handling with PID/start/UID revalidation.
A proven absent/terminal task is explicit exit/churn; a replacement is identity
change. Denied/missing memory or ESRCH without exit proof on the same live task
remains unreadable and fails the gate. Identity-proof failure also remains
unreadable. Never fill unknown measurements with zero. Preserve original raw
samples, distinguish readable from stable membership, and exclude churn from
phase-matched budget comparisons while reporting excluded counts. Qualify the
collector before natural/stress intervals; do not reinterpret older failed runs
as accepted or count short counterfactuals as long-duration product evidence.

## 2026-11-29 — Prime each audio speaker against ordinary arrival jitter (#119)

A bounded input tap on the unchanged immutable SDK records complete ordered
speaker frames, no sequence gaps and no Worker drops while the rendered output
adds a 4 ms gap. Packet intervals reach 34.7 ms for 20 ms frames. The selected route
has valid playback credit, so aggregate credit starvation is not the cause.
Frozen relative arrival timings reproduce processor-inserted silence in a
deterministic render-quantum replay. Separate same-context native-tone controls
and an additional downstream-output observation remain recorded; this does not
assign every observed audio impairment to one cause.

Supersede immediate first-frame rendering with three-frame per-speaker priming
and re-priming after starvation. This provides about 40 ms lookahead, keeps the
existing eight-frame/64-credit bounds and never lets one waiting speaker block
another. No early consumption credits or stale media replay are introduced.
Route removal, reset/epoch and explicit off discard queued state as before.
The microphone plane, host intent API, authorization and connection recovery do
not change. Preserve the measured latency tradeoff and the pre-fix actual and
model failures. P22 remains pending repaired immutable/browser proof; natural
eight-hour, stress/resource and exact-candidate UAT remain separate gates.


## 2026-11-29 — Reserve audio control capacity in the existing FIFO

Refs #119 and [AUD-003](requirements.md). A deterministic real-WebSocket
regression fills the server's eight-entry output queue with admitted speaker
PCM, then submits a normal microphone-switch acknowledgment. The former shared
queue treats that acknowledgment as control overload and closes all shared
audio. This proves a pressure failure mechanism, not the cause of every native
audio impairment or a completed end-to-end qualification.

Keep one FIFO and limit queued PCM to eight frames, with sixteen additional
entries available for control (removal plus replacement state for all eight
routes). Return PCM admission capacity at dequeue, and
return it immediately if admission fails. Preserve bounded control-only
overload termination. Separate priority control/media queues are not selected:
reordering an off/rebind acknowledgment ahead of old PCM would weaken the
existing media boundary. No wire format, authorization, browser credits or host
intent API changes. This supersedes only the server's shared eight-entry
admission policy; previous media, epoch and retirement decisions remain.

Real-browser fault/data recovery, source-waveform diagnosis and the full
natural/stress resource qualification are still required. A short queue
regression is not acceptance of the development release.


## 2026-11-29 — Keep the current playback packet intact during overflow

Refs #119, [AUD-003](requirements.md) and
[P23](../tests/performance/native-audio-overflow/README.md). Layered native
controls with a coherent source expose changes between received and rendered
PCM under queue/credit pressure. A separate deterministic regression proves one
mechanism: evicting the partly rendered head skips its remaining samples at an
arbitrary render quantum. That observation does not assign every impairment
or credit-pressure loss to one mechanism.

Supersede partial-head eviction only for ordinary overflow: finish that packet
and discard the next complete older queued packet. An untouched head can still
be discarded whole. Keep eight queued packets, one returned admission credit
per retired packet and independent speaker mixing. A whole-packet drop can lose
more PCM than the old partial drop; no lossless or concealment claim is made.
Explicit off, removal, reset/epoch and retirement still discard media promptly.
The priming policy, wire format, authorization and host intent API do not change.

The pre-fix golden-output regression fails at its first resumed sample. The
repaired model retains the current packet's 832 remaining samples and matches
all following samples after dropping the older complete packet. Native rebuilt
artifact, combined fault, natural/stress/resource and final UAT acceptance are
still required.


## 2026-11-29 — Cache advisory version descriptions, not activation decisions

Refs #119, [UPG-004](requirements.md) and
[P24](../tests/performance/native-version-description/README.md). Native read-only
measurements expose a status hot path: each available-version description
reopens and verifies the entire pinned Kasm payload. The nine-runtime idle
fixture reads about130.8 MB and consumes about1.2 CPU seconds for one list.
The repeated reads are from pagecache. This demonstrates avoidable contention,
not a sole-cause explanation for every observed audio failure.

Replace repeated per-description verification with a Manager-local bounded64
entry advisory cache. Observe file/device/inode/owner/mode/mtime/ctime, supported
Core symlink targets and complete tree membership; exclude atime and irrelevant
ancestor directory timestamps. Unknown or changing snapshots cannot reuse a
last good result. Verify on a changed signature, check the signature again,
cache both verified and rejected descriptions, return copies and automatically
revalidate a repaired input. A dedicated singleflight mutex does not take the
audio or lifecycle lock. Existing helper digest reuse also gains inode/ctime
fencing and rejects a file changing during its read.

Only version descriptions use this cache. Launch, upgrade, pinned recovery and
Kasm symlink policy retain their existing verification entry points. The cache
is not persisted, carries no caller authority and never updates a runtime pin.
The response schema and SDK contract are unchanged. Core current-symlink
activation remains supported; Kasm symlinks remain rejected. This supersedes
only the repeated status-description verification mechanism, not the accepted
[upgrade target and lifecycle contract](runtime-upgrade-api.md).

The pre-fix real-file regressions reread12,585,819 bytes for three warm4MiB
fixture descriptions and reuse an obsolete same-size/mtime replacement digest.
Repaired filesystem/race controls pass. Portable read-cost comparison, rebuilt
native before/after measurement and full fault/resource/long-run qualification
are recorded separately; no short result is final release acceptance.


## 2026-11-29 — Bound microphone burst admission and prime native playout

Refs #119, AUD-003/AUD-006 and
[P25](../tests/performance/native-microphone-jitter/README.md).
Content-free native tracing observes inserted silence and queue drops during
an impaired microphone readback window with coherent source audio. Separately,
a browser pressure control rejects legal capture batches after two full frames.
Those particular observed browser rejections occurred outside the impaired
window; they are not its root-cause proof. Multiple scheduling/output failures
remain distinct until default rebuilt end-to-end controls pass.

Supersede only the five-frame immediate microphone writer policy: keep eight
complete frames, wait for three before playout and re-prime after real starvation.
Retain 20 ms pacing, drop-oldest overload, copied PCM and immediate cancel/retirement.
Request 60 ms native playback latency instead of a 20 ms buffer with no headroom for
the 20 ms writer. These are distinct changes; the P25 control isolates only priming
at identical eight-frame capacity. It removes an interior gap while delaying
initial output60ms in that replay. Native total delay/quality remains unqualified.

Align browser admission with one authorized eight-frame capture-credit batch:
15,424 pending microphone wire bytes, counting headers and compact silence
before sending. Pressure neither replaces a healthy source nor resets the shared
socket. Explicit off and fresh route/delivery fences remain authoritative. No
host API, durable state, protocol version or capture permission change. Model
passes do not qualify native freeze/device/overload, resources or long runs.


## 2026-11-29 — Retain bounded unsent playback through credit return delay (#119)

A bounded diagnostic shows coherent, sequence-contiguous active-speaker frames
reaching Worker11 while its available playback credits temporarily reach zero.
The coordinator immediately drops them. This is one observed speaker-loss
mechanism; separate microphone/native timing impairments are not attributed to
it. Numeric Context latency trials are not a complete fix and do not change
production latency defaults.

Supersede immediate drop at zero credits with one FIFO of at most eight
additional unsent stereo frames across routes, 30,720 PCM payload bytes. Keep
P17 per-speaker eight-frame Worklet queues and aggregate64 in-flight credits.
Drain only with actual credits; sustained overload drops the oldest unsent
whole frame and delivery older than200ms is rejected. This adds bounded
buffering and can increase latency; it does not promise lossless output.

Snapshot connection, playback owner/reset epoch, route object/domain and
speaker-intent revision. Off, retirement, domain replacement, disconnect and
media rebind discard pending sound. Reset/removal must traverse a bound direct
media port rather than relying on the parent relay. Fresh credits cannot
replay an earlier owner's audio. No new host API, permission, media version or
consent. [P26](../tests/performance/native-playback-credit/README.md) imports
hash-verified prior and current production source: twelve virtual packets,
eight ACKs delayed until180ms, one old drop versus zero candidate drops and
one20ms deferral. Model off/expiry/owner/epoch/route tests are separate from
rebuilt default native, privacy/retirement, resource and natural/stress gates.


## 2026-11-29 — Fence playback credits per route and frame (#119)

A paired production coordinator/Worklet regression isolates an admission defect.
With three enabled speakers and24 aggregate credits, a twelve-frame burst on
one route is admitted to its eight-frame receiver and drops four complete
frames. Another route's unused credits cannot enlarge that receiver. This is
an independent model proof; observed native capture and rendering impairments
are not all assigned to this mechanism.

Supersede Worker11 aggregate-only admission with Worker12 per-route windows:
at most eight outstanding frame IDs per route,64 aggregate. ACKs name the
playback reset epoch, route epoch and exact frame ID. Delete an outstanding ID
once to return one credit. Bound each set to eight entries; retain a scalar
sequence and fresh epoch per current route. Off/domain/owner/rebind/reset and
retirement discard pending sound and invalidate old credits. A slot reused on
the same connection gets a fresh route epoch. Duplicate/future/stale ACKs
cannot over-admit. Direct and parent fallback media preserve these fields.

Keep at most eight unsent complete frames/30,720 PCM payload bytes and the
monotonic200ms delivery-age cap. Drain FIFO within each route; skip a blocked
route so another can use its own credits. This prospectively supersedes P26's
global head-of-line draining; its single-route delayed-ACK result remains valid.
Keep three-frame priming and Worklet capacity unchanged. True pressure still
drops whole frames. No host intent API, capture consent, authorization or
backend PCM-wire change. The new Worker12 name/handshake isolates old peers;
hub registry10 already includes that name in its key and needs no schema change.

[P27](../tests/performance/native-audio-route-credit/README.md) preserves all
twelve burst frames in order. Targeted tests cover stale/duplicate credits,
same-slot reuse, independent routes,64/8 bounds and legacy relay metadata.
Rebuilt default/native faults, privacy/retirement, resource and natural/stress
qualification remain required; a diagnostic pass is not release acceptance.

Worker12 also keeps consumed-credit starvation progress per route. A healthy
route's ACK cannot hide three seconds of missing ACKs on another route with
continued current PCM. Quiet routes do not trigger that watchdog. Recovery
rebinds the existing playback graph/media; no new capture authorization or
transport heartbeat is introduced.

## 2026-11-29 — Check playback admission before unsent eviction (#119)

A paired production-code control independently reproduces one avoidable loss:
route A has eight outstanding and eight unsent frames; a frame on B has its own
available credits, yet enqueue-first evicts A's oldest waiting frame immediately
before sending B. B never needed waiting space. This is one queue defect, not
an explanation for every native capture/render impairment.

Supersede enqueue-before-admission with direct delivery when the current frame
passes the same owner/connection/epoch/route/domain/revision fences and scoped
credit limits and has no older pending frame on its own route. Both direct and
queued paths share credit allocation; queued paths retain their invalidation,
expiry and independent-route ordering. Do not enlarge any buffer or age cap.
Worker12/hub10, host intent methods, server PCM and Context latency remain.
[P28](../tests/performance/native-playback-admission/README.md) preserves all16 A
frames versus the previous15, while B/C each deliver8. Regression/model proofs
remain separate from default immutable native, fault, privacy/retirement,
resource, natural/stress and final UAT gates.

## 2026-11-29 — Preserve sound before explicit silence under pressure (#119)

Bounded private native diagnostics observed a current silent route packet
evicting another route's sound with other declared silent frames still waiting.
The active route's incoming PCM was continuous; actual delivered PCM then had
a missing frame and phase discontinuity. This is one directly observed loss
mechanism, not an explanation for all native speaker/microphone failures.
An independent paired production-source replay reproduces the same selection
defect without browser instrumentation.

Supersede oldest-only selection at the existing eight-frame unsent limit:
discard the oldest pending frame with the validated compact silence flag;
if none is pending, discard incoming declared silence rather than waiting
sound. All-sound overload still drops the oldest whole frame. Track missing
consumption progress even for discarded incoming silence so pressure cannot
hide a failed route. Account each discarded whole frame in existing counters.
Do not inspect PCM content for classification or enlarge any latency/memory
bound. Retained frames keep per-route order and all current owner, epoch,
connection, domain, revision, expiry and off/retirement fences. Worker12,
hub10, host intent APIs, capture permissions and Context policy stay unchanged.

[P29](../tests/performance/native-playback-silence/README.md) preserves all
sound in both incoming-silence and queued-silence cases while still dropping
one whole frame at the same capacity. Rebuilt default native quality, full
fault/boundary/platform, privacy/retirement, resource, natural/stress and final
UAT remain pending. The existing native microphone investigation is separate.

## 2026-11-29 — Render packet spans and declared silence (#119)

The [current native diagnostics](../tests/native-audio/results-playback-render-boundaries-20261129.json)
reproduce more than one loss boundary. A later
playback-owner stall fills the all-sound unsent FIFO and changes otherwise pure
ingress into impaired delivered/rendered audio. This does not assign every
earlier output or native input failure to the queue. Reduce avoidable rendering
work before enlarging buffers or changing native scheduling ownership.

Render contiguous spans within the current packet, returning its existing
credit only after the same960 samples. Preserve the order of route mixing and
Float32 assignments, clipping, three-frame priming and partial-head overflow.
Carry an optional `silent:true` hint only for a validated compact wire packet;
skip mixing those samples and retain only duration/credit metadata. Never
content-classify full PCM. Keep its3840-byte envelope: old Worklets ignore the
hint, and new Worklets render old unhinted frames normally. The legacy document
relay preserves a strict boolean hint. Worker12 and all existing wire, buffer,
age, authorization, capture and off/epoch bounds remain unchanged.

[P30](../tests/performance/native-playback-render-cost/README.md) measures fewer
structural reads and queued PCM references with identical stereo samples and
credit/statistics/terminal replies. Those counts are not native CPU or latency
measurements. The new source must still pass rebuilt default audio, faults,
privacy/retirement, resources, natural/stress and final UAT; microphone native
FIFO overruns remain a separate investigation.


## 2026-11-29 — Remove per-sample microphone channel iteration (#119)

The [rebuilt default diagnostic](../tests/native-audio/results-current-render-input-boundaries-20261129.json)
still fails audio quality. Its native input bridge can lose PCM before Worker
arrival without Worker drops or WSS backlog. Capture-thread small collections
are frequent in a matched native trace; this does not establish the trigger
for every native overrun or justify changing graph ownership or queue bounds.

Use indexed channel access in the per-sample capture loop, preserving the
same summation order, sample handling, averaging, clipping, rounding, complete
frames, eight credits, delivery resets, silent local output and disposal.
The regression fails on the old loop's1,920 iterator requests, then passes
without requesting an iterator. [P31](../tests/performance/native-capture-channel-cost/README.md)
compares actual sources across mono, multichannel clipping, silence, starvation
and pause/rebind. Exact PCM and all replies match. Structural request counts
are not native CPU/GC or audio-quality acceptance. No source, graph, Context,
queue, authority, Worker12, wire or recovery-policy change is selected. Rebuilt
default native, full faults/boundaries/platforms/privacy/retirement/resources,
natural/stress and final UAT remain required.


## 2026-11-29 — Bound native microphone deadline catch-up and scheduling reserve (#119)

Supersede the native writer wake accounting and60ms request in the earlier
microphone jitter decision; retain its eight-frame FIFO, three-frame prime,
oldest-complete-frame overload behavior and silence. A timer notification may
represent several elapsed deadlines. One write per receive underfeeds native
playback after repeated short process pauses, while coherent input fills and
eventually drops from the FIFO. Use one monotonic origin, catch up at most eight
20ms frames and account the whole elapsed interval, leaving no unbounded stale
replay debt. Check cancellation between writes. No SDK/Worker, capture,
permission, grant, wire, source or graph ownership contract changes.

[P32](../tests/performance/native-microphone-clock/README.md) separates the
controls. Actual production native source with a private811Hz Pulse source and
independent recorders reproduces impaired microphone readback under repeated
30ms helper pauses without a browser or network. Elapsed-clock accounting
removes queue drops, but60ms requested buffering still has native readback
phase jumps despite continuous, nonzero writes. Requesting100ms with the old
clock still drops and fails. The combined repair preserves continuity in the
instrumented control, a control with the observer removed, and the exact new
source control. Retain every failed result. This does not prove that every
previous browser or output failure has this cause.

Select100ms requested native buffering, a40ms increase in the request; Pulse
chooses actual buffering and hardware latency remains unqualified. The Go FIFO
and catch-up cap are not enlarged. Long pauses and sustained pressure may still
lose audio; off/retirement cancels the native child rather than draining stale
media. These short native controls are separate from immutable complete-product
qualification, all24 faults, privacy/native retirement, resources, natural8h,
independent90min/1000ops and final UAT. Those gates remain pending.


## 2026-11-29 — Request native callback reserve inside the owned audio realm (#119)

Supersede the `interactive` request for initial and replacement 48 kHz SDK-owned
AudioContexts. Keep graph realm ownership, healthy-context reuse, PCM framing,
SDK queues, credits, permission/source grants and off/retirement fences. Request
numeric 40 ms native latency, allowing the browser to select actual buffering.
Do not borrow a host execution realm or acquire another capture source. This
is an internal scheduling policy, not a new host intent API or Worker protocol.

With P32's native writer repair, the immutable default still fails microphone
quality in its fifth strict UI-stall window. Two fresh
[P33 controls](../tests/performance/native-audio-callback-headroom/README.md)
change only the owned Context constructor request; all twelve strict windows,
revocation/no-new-capture and natural native retirement pass. The repeat joins
resource sampling before intentional browser-root close, after all original
fault/control observations. Its active-window gates are identical. Preserve
all earlier failures. Constructor-proxy success is not the new source's default
artifact acceptance.

The production factory regression fails on the old request and verifies the
new request for creation/replacement, reuse, owned-realm retirement and zero
capture requests. Audited pinned Chromium source supports an input batching/
FIFO mechanism; more headroom can increase native buffering and memory. API
latency observations increase in the controls, but physical and end-to-end
latency are not qualified. No SDK PCM queue is enlarged. Rebuilt immutable
native/default, all faults/boundaries/platforms/privacy/retirement/resources,
natural eight hours, separate90min/1000ops and final UAT remain mandatory.

## 2026-11-30 — Bindability and dynamic Core listener allocation (#119)

Supersede the connect-only collision check for Core RFB/gateway allocation in
[the 2026-08-29 decision](#2026-08-29--separate-gateway-liveness-from-package-port-bindability).
Retain the distinction between Core reusable listeners and ordinary fresh App
resources, and retain RTM-017 pinned App control recovery. A connected or merely
bound client socket may not accept incoming connections but can still prevent
our listener from binding. Test Core ports with `SO_REUSEADDR`, never
`SO_REUSEPORT`; reusable TIME_WAIT remains valid. Do not kill an unknown socket
owner, silently move pinned endpoints or weaken X11/runtime ownership checks.

An independent stress run failed after fourteen completed rounds, during an
explicit new Mousepad launch following a full-network partition. Logs prove
that the surviving Edge recovered and the new gateway failed with address
already in use. The original conflicting socket owner was not sampled, so its
identity and timing are not inferred. A separate real old-artifact control
holds a non-listening client socket on the selected gateway port: the old
connect probe says free, the reusable bind refuses, and create fails with
gateway-readiness timeout. The two new kernel regressions fail on old source.

Move only new dynamic gateway defaults from `39000 + display` to
`22000 + display`, below Linux's usual ephemeral-client range and outside the
normal dynamic App-control pool. This avoids unrelated default ephemeral
allocation in the gap between probe and startup. Preserve pinned and fixed
endpoints. Bind probes are not reservations; custom kernel ephemeral ranges,
concurrent independent Managers and arbitrary port claimants still require
coherent deployment allocation and authoritative startup readiness. No new SDK,
Worker, audio/clipboard protocol, public route or automatic launch replay is
introduced. Full rebuilt native/fault/resource/natural/stress qualification and
one final UAT remain required; the failed stress run stays failed.

## 2026-11-30 — Reserve the entire per-runtime loopback TCP namespace (#119)

Complete the [Core listener allocation decision](#2026-11-30--bindability-and-dynamic-core-listener-allocation-119)
for custom App templates. A kernel bind probe cannot reveal an active runtime's
session-owned port before that session binds it. Core, legacy control and App
resources previously consulted separate ownership subsets. The current create
request also is not yet present in the runtime table. Actual manager allocation
regressions reproduce new gateway/custom-resource aliasing, an overlapping
legacy control/resource, and collisions with unbound reservations in both
directions. A mixed fixed/dynamic resource request can also be satisfiable but
fail solely because a dynamic resource consumed the later fixed requirement.

Consult one endpoint-ownership predicate for RFB, gateway, legacy control and
named loopback TCP resources of other active runtimes. Within create, honor
fixed Core/control requirements and every fixed named resource before choosing
dynamic named resources, then choose a non-overlapping control/display/gateway
allocation. All of this happens under the existing lifecycle serialization,
before units or profiles launch. Conflicting fixed requirements fail closed;
no arbitrary socket owner is stopped and no launch is replayed. Kernel bind
probes and authoritative startup readiness remain separate requirements.

Recovery/adoption retains valid pinned endpoints. Reject overlapping pinned
endpoint metadata instead of silently remapping it. Preserve strict fresh App
bind checks, reusable pinned/Core checks, stopped-runtime reuse and scope
isolation. This is an internal allocation correction, not another resource kind,
App-protocol recognition, manifest/SDK/Worker/media version or public route.
The current immutable candidate's running test remains untouched; model/native,
complete faults, resource and independent natural/stress qualification of the
follow-up source are still required before final UAT.


## 2026-11-30 — Separate microphone delivery reservoir from catch-up (#119)

Supersede only P25's eight-frame capacity and three-frame prime. Ordered capture
packets arrive in scheduling batches; correct deadline accounting does not
supply data that has not arrived. In the same content-free400-frame trace,
the prior production source fails all80 output-clock phases with inserted
silence and whole-frame drops. Capacity-only, priming-only and bounded-wait
controls do not jointly cover starvation and burst overflow. Native-clock-only
and larger Context request controls also failed; retain these counterexamples.

Use twelve complete input frames and prime six before reading/re-priming.
Bound Go FIFO payload to23,040bytes, versus15,360. Retain100ms behind the first
emitted frame instead of40ms; startup delay increases. Three-platform matching
buffer-policy controls remove sampled gaps/drops in normal/captured timing
trials, with lower startup and storage than16/10. This selects a bounded
tradeoff for the observed scheduling envelope, not a universal jitter guarantee.
No quality threshold is relaxed. See [P34](../tests/performance/native-microphone-reservoir/README.md).

Keep P32's catch-up cap independently at eight writes, elapsed monotonic
accounting and100ms native latency request. Do not enlarge catch-up when input
capacity changes. Keep oldest-complete-frame dropping, copied PCM, valid
silence and immediate cancellation; retain current SDK/Worker, frame protocol,
capture credits, route-control reservations and authority/epoch/off fences.
Hosts express the same intent and add no reconnect/capture/latency policy.

The80-phase production regression and short native buffer-policy controls
support this change. Native controls used explicitly patched prior source,
not the new immutable complete product. Short exact-source native pause controls also pass on all three platforms.
Further native faults, rebuilt browser duplex, all24 faults/privacy/retirement/resources, separate90min1000ops,
natural8h and finalUAT remain pending. Separate native browser input FIFO loss
and the unreproduced remainder of a past output gap remain unresolved. Preserve
the historical P25/P32 result/manifests and explicit8/3 benchmark references;
this entry supersedes their buffer defaults, not their scoped observations.

## 2026-11-30 — Reserve a pinned short application-control socket

[Issue #120](https://github.com/woodegg/remotexapp/issues/120) and
[LTV-014](requirements.md) supersede the socket-location part of LTV-003/004.
A valid long state directory can exceed the Unix socket path limit when a
package derives its control endpoint from `REMOTEXAPP_RUNTIME`. Core already
owns a short, private per-runtime socket root. New component pins reserve the
flat `application.sock` endpoint there and provide it as
`REMOTEXAPP_APPLICATION_SOCKET` to V1 package processes, actions and hooks.
The capability is part of Core identity. Older pins do not acquire it on
adoption, and their inherited environment value is cleared. A new package
requiring it fails before launch when it is unavailable.

Core retires only this known endpoint after the owned unit has stopped. This
also handles a killed package that cannot run its own cleanup. Unknown files
still block final directory removal; there is no recursive deletion or
LightView-specific Manager branch. The LightView 1.0.14 package keeps PID and
Viewer-policy state under its ordinary runtime directory while all native
control operations share the short endpoint. Older package snapshots and their
socket locations remain immutable. The browser SDK and native JSON protocol
are unchanged. Final real-artifact qualification is pending.


## 2026-11-30 — Keep Viewer policy storage independent of the socket directory

The unpublished LightView 1.0.14 candidate for [#120](https://github.com/woodegg/remotexapp/issues/120)
bound its short control socket but stopped creating the ordinary runtime
`lightview` directory used by Viewer hibernation-policy state. The composed
launcher/real-hook regression reproduces that first-attach failure. App Package
1.0.15 supersedes that candidate and creates both private directories before
launch. The pinned Core socket capability, cleanup rules and protocol above do
not change. Do not replace the frozen 1.0.14 archive or installed seal in place.

## 2026-11-30 — Reserve native microphone prebuffer independently (#119)

Supersede only the 100ms native target in P32/P34 with a 200ms request.
Keep twelve input frames, six-frame prime, elapsed deadlines and eight-write
catch-up unchanged. A stopped native reader is a separate scheduling boundary
from a stopped Go writer or delayed browser capture. The earlier 100ms target
negotiated about 50ms of prebuffer in a measured Pulse control. Controlled
reader stalls insert silence even though the actual Go output remains
continuous and its input queue drops no frames. Changing only the native
target repairs that scoped control; see [P35](../tests/performance/native-microphone-prebuffer/README.md).

This is a Core native-child policy, not an SDK reconnect, capture-authorization
or media-wire change. It adds native latency, whose actual negotiated and
physical value is not guaranteed. Off and retirement cancel the child without
draining old speech. No additional host retry loop is needed.

Preserve failed controls and distinguish native-only observations from the
complete artifact. A source-pause mechanism and its parameter counterfactual
do not establish all historical microphone/speaker causes. Rebuilt default,
platform, fault/privacy/retirement, resource, independent natural/stress and
final UAT gates remain open; no audio threshold is relaxed.

## 2026-11-30 — Pin the native publication build baseline (#122)

Supersede the floating `ubuntu-latest` choice only for the publication
candidate builder with Ubuntu 24.04 and explicit GOAMD64=v1. Newer-host
verification remains useful and continues separately. A hosted candidate's
CGO gateway failed to start on a baseline CPU, although its Go metadata said
v1: the linked ELF required-ISA note also demanded v2/v3. The exact earlier
gateway declared only baseline. Keep that failed archive and actual startup
failure; a passing hosted release gate was insufficient portability evidence.

Check all four packaged executables' native ELF required ISA during both
packaging and downloaded-candidate verification, retaining commit, clean
source and toolchain checks. Reject higher or unknown required bits and
malformed metadata. Do not reject an optional used-ISA hint as a requirement.
These checks complement the baseline build environment and target-like
execution; they cannot prove arbitrary unmarked instructions or every
dependency ABI. No SDK, media, identity or recovery semantics change. Rebuild
one new immutable candidate and qualify actual Viewer workflows on baseline
and newer hosts before resuming complete fault/resource/long acceptance.

## 2026-11-30 — Reserve the existing speaker credit window for render batches (#119)

Supersede only P22's three-frame priming/re-priming default with eight20ms
frames per speaker. Native callback batches can consume multiple quanta before
media-port tasks run; the actual coordinator/processor replay inserts3,840
silent samples with three frames and none with eight, with complete retained
order and no queue or coordinator drops. Pending media must go through real
per-route credits, preserving the existing eight-frame queue and64 aggregate
in-flight cap, eight unsent frames/200ms and all authority/off/epoch fences.

[P36](../tests/performance/native-playback-render-batches/README.md) records
about100ms more startup/re-prime lookahead than P22, not guaranteed native or
physical latency. Hosts keep the same intent API. Microphone capture, writer
and privacy are unchanged. Keep P22 and all prior source/native failures in
scope: a later six-frame browser trial fails, and eight-frame aggregate passes
still contain a downstream native gap. No claim of all audio causes repaired,
changed-artifact/full24/resource/natural/stress/UAT acceptance follows here.

## 2026-11-30 — Resolve Firefox's declared executable at the App boundary

Issue #124 adds FFX-008 under APP-001. Firefox App 3.0.1 declares a named
`firefox-esr` executable dependency but starts a fixed `/usr/bin` path. A valid
administrator-provisioned executable elsewhere on the runtime PATH therefore
passes dependency discovery and still cannot launch. App 3.0.2 resolves that
same named dependency once per session before starting children, then executes
the quoted result with literal arguments. The selected runtime account and its
administrator-controlled PATH remain the executable trust boundary; this adds
no client-selectable executable path or Manager-wide resolver.

Ship and qualify a separate immutable Firefox App package. Preserve loopback
BiDi readiness, native IME preferences, shared profile, browser flags and
shutdown behavior. Catalog reload remains a Manager restart, and existing
runtimes retain their pinned App version. Core/SDK and unrelated App packages
are not rebuilt for this fix. Driver process regressions demonstrate the old
failure and corrected PATH-with-spaces and missing-executable behavior; real
Viewer, BiDi/action, profile reuse and retirement remain target-like gates.


The independent Firefox App 3.0.2 archive was subsequently exercised alongside
the unchanged Core development candidate: real Viewer/BiDi/openUrl/shared
reuse, persistent state across two distinct graceful stop/recreate launches,
and native cleanup passed. The owned state marker was removed. Hosted CI
passed all portable checks. Issue #124 retains this App-scoped evidence;
overall Core/SDK stress, natural-duration, resource and release qualification
remain separate and are not implied by this App result.

## 2026-11-30 — Compose the qualified App fixes before final recovery qualification

The final recovery candidate under #119 must carry the same App packages that
its eight-template qualification actually exercises. Include the independently
scoped Firefox App 3.0.2 fix from #124 with the LightView 1.0.15, native recovery
and speaker-reserve changes in one candidate source. This does not change the
App resolver or the SDK integration-intent contract. Existing runtime pins are
immutable; install and select the candidate packages only on vacant owned QA
fixtures after active controllers and cleanup have ended.

Earlier Core artifacts and the independent Firefox control retain their own
scope. A new combined commit needs its own portable gate, immutable archive,
actual package identities and target-like verification before final stress,
natural duration or UAT. Do not attribute an independently installed App 3.0.2
result to the older archive containing 3.0.1, or switch a running qualification
controller to newly built source.

## 2026-12-01 — Capture Host Workbench clipboard intent before focus

Real mouse/keyboard selection in the reference Workbench reproduced a host
control ordering defect: moving focus to the Viewer synchronously emitted
clipboard state and rerendered the old dropdown values before the callback
read them. The callback completed but submitted the previous modes. This is
independent of native clipboard transport, conditional destination admission
and A-B-A echo handling.

Capture both selected modes before transferring focus, then submit that plain
snapshot through the existing SDK method. SDK requested/effective state stays
authoritative after the call; do not delay its events, bypass permissions or
introduce a second intent journal. Real direction selection and explicit-off
regressions complement actual clipboard transfer tests. This Workbench-only
change does not replace the immutable Core/SDK/native artifacts already under
long-duration qualification or extend their results to a different artifact.


## 2026-12-01 — Separate recovery acceptance from injected-fault audio continuity

Under #119 the owner directed that a small transient gap during deliberate
UI-thread blocking must not dominate or indefinitely block the entire recovery
qualification. Separate these quality observations from permanent failure,
intent loss, stale/unauthorized delivery, clipboard corruption and unbounded
resource retention. Those functional and safety obligations remain hard gates.
Natural recurrent or sustained audio degradation still needs review; this
choice is not an arbitrary gap-duration waiver or a physical-quality claim.

Preserve the original strict diagnostic results, thresholds, source references
and capture clocks. Do not relabel a failed or early-aborted run as a pass or
infer its unexecuted recovery checks. Future recovery lanes declare quality and
invariant outcomes before execution. Finish the same scoped 24-class audit,
combined stress, natural duration, native-resource and exact immutable candidate
qualification before one final UAT. The current Worker12 target and SDK-owned
recovery/authority architecture remain unchanged. See the acceptance refinement
in [native audio faults](native-audio-faults.md#recovery-acceptance-and-audio-quality).

## 2026-12-01 — Preserve native audio namespaces at the reference Edge

Current-pair qualification under #119 exposed a deployment adapter mismatch:
the `/rx` reference Edge retained only the legacy native audio cookie name.
Current SDK namespace-qualified context cookies were discarded on the response
and request paths. Viewer WSS readiness could therefore coexist with a rejected
audio scope. A failing real HTTP proxy regression reproduces the missing cookie
before changing the filter; this is distinct from the earlier QA-only omission
of the SDK's hashed asset route.

Accept only the existing name or its exact 32-hex namespace suffix, keep the
current cookie's `/rx` or `/rx/` mount, and reject unrelated names/paths. Continue
to exclude ingress account credentials and raw address headers. Legacy paired
clients retain the root cookie rule. This supersedes the reference Edge's
legacy-only cookie filter, not the Manager's accepted namespace design. It is an
operator-side adapter change: the immutable Core/SDK/native artifact under long
qualification stays unchanged. Bind subsequent browser evidence to the updated
reference Edge's source/binary separately; no whole-candidate or UAT acceptance
follows from the focused proxy regression.

## 2026-12-01 — Integrate the accepted recovery composition for publication

The owner accepted the assembled Core0.17.6/SDK0.38/native-v4 composition and
its independently served reference Edge/Host fixes, then requested formal
release. Integrate those source changes and adoption records through the release
PR; keep the accepted development archives and original diagnostics immutable.
The Core package now embeds the accepted fixed Host module rather than relying
on a private UAT overlay. That is a packaging/source composition change, not
permission to reuse the earlier archive's VCS or human-acceptance identity.

Build and qualify the exact final post-merge archive and bind its own acceptance
before tagging. Keep runtime/SDK/native file equivalence and original scoped
long/pressure evidence separate from final-archive verification. Publication
promotes the hosted artifact without rebuilding and does not deploy downstream
or change sandbox environments. See [release/adoption](native-0.17.6-release.md).

## 2026-12-01 — Normalize native source paths before public packaging

Publication inspection under #133 found absolute private builder paths in the
accepted development Xkasmvnc's assertion/source strings despite debug stripping.
Preserve that failed inspection and the earlier component identity. Apply GCC/
Clang file-prefix mapping to both CMake C/C++ and Xorg configure C/C++ builds,
using the stable public source root `/usr/src/remotexapp-kasm`. Corresponding
source/provenance records describe the policy without recording private paths.

Real C/C++ compiler controls reproduce the old disclosure and produce identical
normalized binaries from two distinct space-containing build roots. This is a
build-policy correction, not permission to patch already qualified binaries or
reinterpret the earlier UAT as acceptance of new bytes. Rebuild, inspect and
qualify the new component and final candidate before publication. Keep all source
and upstream patch identities, protocol and recovery/clipboard contracts intact.

## 2026-12-01 — Protect Firefox action cleanup before signal unwinding (#135)

Final archive qualification exposed intermittent Firefox control-session
readiness failures after Manager SIGKILL, alongside a separate defined action
admission `busy` rejection. Signal-only tracing on an isolated real browser
observed multiple SIGTERM deliveries to one handler during Manager death.
A deterministic Python signal control reproduces the old unwind window:
a second SIGTERM before `finally` prevents both owned `session.end` and socket
closure. Successful diagnostic retries alone do not establish why every prior
intermittent failure occurred; retain their original failed results.

Firefox App 3.0.3 ignores further SIGTERM at entry to the first termination
handler, before raising its cancellation exception. This supersedes the policy
that first protected cleanup inside `finally`; ownership, browser lifetime,
Manager grace and ambiguous-result rules remain unchanged. No browser-specific
Manager broker, foreign-session takeover or automatic action replay is added.
Unit and real-browser repeated-termination controls qualify the repair, with
fresh final-archive/platform qualification still required before publication.

The live fixture may explicitly resubmit only a bounded pre-execution `busy`
rejection and records the count. It preserves all negative assertions and never
replays `control-busy`, transport failures or unknown outcomes. This is fixture
coordination with the documented short lifecycle admission lock, not a new SDK
retry policy or permission to declare an ambiguous mutation successful.


## 2026-12-05 — Separate browser clipboard verification from compositor admission (#111)

Clarify KNC-014 without changing SDK 0.38.0 or the native component. Browser
write admission, browser readback, independent native delivery and later global
clipboard replacement are separate observations. Owned Wayland no-SDK and real
served-SDK controls each produced ten matching browser readbacks with empty
native reads and no selection-submission request. After one compositor-native
pointer event, ten per lane submitted selections with a nonzero serial and
matched native reads; five later native copies per lane remained authoritative.
See [the controls](../tests/kasm-native/WAYLAND-CLIPBOARD.md).

A browser-only SDK cannot independently inspect native compositor admission
or force it by pretending a CDP focus/click is physical input. Keep browser
verification and uncertain-write fencing; require the integration/test owner
to supply native input and actual destination paste/readback where relevant.
Do not add a second clipboard bridge, clipboard rewrite loop, native agent or
new authentication header. Preserve intent, consent, explicit off, concurrency
and privacy. The original supplied browser also had empty browser reads;
exclusive attribution of that original host remains unavailable, not disproved
or retroactively fixed by this distinct native-empty counterexample.

Real legacy-manager composition separately confirms that xfsettingsd-first
can persist an empty selection whereas Clipman-first may own the role without
confirming SAVE_TARGETS. This refines CLP-044's operational prerequisite; it
neither authorizes changing another process's history nor adds a new Manager
service. Preserve the failed portal-cleanup fixture attempt and the unsupported
negative controls. Final exact-candidate/UAT/publication gates remain separate.


## 2026-12-05 — Record measured native adoption with fidelity and client-memory tradeoffs (#28)

[P37](../tests/performance/legacy-native-display/README.md) completes the
previously deferred KVE-007/008 comparison using published0.15.0 and exact
native candidate a0f8902/Core0.17.7/SDK0.38, two independent guests and three
paired repetitions each. Keep common workload/geometry/depth/frame cap and
browser, but disclose that the whole released product paths, Go/SDK/session
services and provider encoding defaults differ. Do not attribute all measured
cost changes to an individual codec or assume equal image quality.

Retain the native adoption recommendation because its independently qualified
input/clipboard/audio/host capabilities and lower measured server CPU/bandwidth
support that architecture. Record its higher browser PSS and lower default
sampled static fidelity as explicit tradeoffs; input latency is similar. This
supersedes only the missing measured-decision record, not prior accepted safety,
provider-pin, generation or rollback decisions. There is no new provider switch,
new App template or SDK API in this experiment. Final exact-post-merge archive,
human UAT and immutable publication remain separate from research acceptance.

## 2026-12-08 — Scope native recovery shutdown veto to its generation

Issue [#140](https://github.com/woodegg/remotexapp/issues/140) reproduces an
ordinary WSS disconnect becoming terminal after an actual idle stop/start.
Core correctly retains the older shutdown record, but SDK reconnect and view
readiness treated all non-cancelled history as active. A reload could paint the
same App while the view still incorrectly projected display readiness.

Supersede only that unscoped SDK predicate: use one internal pure helper in both
reconnect and the recovery view. Ignore history only if both generations are
nonnegative safe integers and shutdown.generation is strictly less than the
fresh descriptor sessionGeneration. Current/future/unknown or malformed
non-cancelled history stays a veto; explicit cancelled history stays non-veto.
Automatic reconnect retains its original identity/generation/component checks;
manual reattach compares history against the fresh runtime, not the old Viewer.
Keep authorization, disposal, asynchronous epochs and lifecycle policy intact.

Do not erase Core history, introduce a redundant activeShutdown API or move
retry ownership to the embedding host. No new Core trust boundary, native
component or App revision is needed. [0.17.8 qualification](reconnect-0.17.8-release.md)
separates the reproduced old failure, committed regressions, real browser
faults, exact post-merge artifact acceptance and publication.


## 2026-12-08 — Construct replacement identity and bound hosted preparation (#145)

The ordinary-directory standalone fixture previously inferred a different
inode from remove/create plus an unrelated allocator "occupier". Supersede
that fixture policy with rename-and-retain: keep the original object allocated,
create a distinct replacement and verify the setup before asserting rejection.
Do not change the runtime identity record, cgroup lifecycle or adoption fences.
The historical runner did not record both inode values, so this correction
does not claim an exact reconstruction of that runner's allocator history.

Extract #143's bounded official Ubuntu preparation into shared CI profiles,
including Verify, Nightly and publication. Preserve each package set and all
compiler, architecture, OS, coverage, race, repeat, fuzz and immutable-release
checks. Bound npm fetches separately; a transport timeout is not a test retry
or evidence of a repaired product hang. Configuration tests use private trees
and recording peers, leaving the development machine's package configuration
unchanged. This changes build/test infrastructure only; no SDK/Core contract,
release identity, deployment or downstream host operation is included.


## 2026-12-09 — Bind distributed dependency notices to selected module versions (#147)

A maintenance-release review found that the informational third-party notice
versions lagged the actual compiled Go module selections. Keep the dependency
and runtime contracts unchanged; correct the notices and reject future
notice/go.mod drift in the existing release metadata gate. Compare the four
distributed license texts with their exact verified modules. XGB's prior
reflowed notice has the same normalized terms; retain upstream's exact text
instead. No license terms, permissions or component distribution boundary are
changed. The Kasm notice describes its separately distributed, verified default
provider rather than the obsolete experimental label.

The first 0.17.9 version-only candidate remains superseded before acceptance.
Qualify a fresh exact post-merge candidate that includes this metadata; never
modify its archive or reuse the older artifact after a source change.

## 2026-12-13 — Requalify current vulnerabilities at immutable promotion (#151)

The accepted0.17.9 candidate recorded passing vulnerability scans, but the
post-publication documentation CI reported five source-call advisories and the
fresh released binaries reported six linked-symbol findings. The official
advisory dates predate publication; do not infer a late disclosure or claim
exploitability of every deployment from scanner output. Historical candidate
evidence is not current vulnerability qualification.

Supersede only the promotion-time reliance on that historical scan: run the
pinned scanner against current source and each of the four archived executables,
using the official database and recording its metadata before and after.
Retain source/input hashes and bounded command logs; reject any finding,
transport/metadata failure, changing database or source/byte drift. Repeat at
the publication workflow after pre-tag qualification. Do not rebuild accepted
bytes, reuse a prior receipt or bypass required CI. Evidence is a separate
workflow artifact, not a mutation of the accepted archive or its evidence.

Pin Go1.27.5 and x/net0.64.0 for the new0.17.10 train, preserving the language,
SDK/App/native and deployment contracts. Extend QCI-002's release preparation
profile with the existing native development headers needed for source
analysis; this is not a production build or a change to the candidate OS/CPU
baseline. Existing runtime Core/gateway pins still require explicit supported
replacement; a Manager restart cannot silently patch them. 0.17.9 remains
immutable, with its known follow-up disclosed separately.


## 2026-12-28 — Native committed text uses an owned input context

[#154](https://github.com/woodegg/remotexapp/issues/154) separates text from
physical keys on the new native component. A browser composition transaction
commits once through the current writable Viewer grant and generation-owned
IBus service. RFB still carries ordinary keys. This supersedes the
composition-diff behavior on newer pins. The connection retires queued
transactions on blur or detach. Once the service admits a commit, cancellation
may leave the outcome uncertain and must not replay it.

The keymap recycling prototype eliminated allocator errors but delivered only
323 of 739 characters to a real GTK editor. The IBus feasibility control
delivered all 746 code points and kept the entire X11 keymap unchanged at
two empty keycodes. A verified parent component can supply the unchanged Kasm
server as the paired client is rebuilt. The protocol label identifies the
pinned client and Core contract.

## 2027-01-01 — Admit confirmed text while local IME keys are held

[#161](https://github.com/woodegg/remotexapp/issues/161) showed that a browser
can confirm text before it reports keyup for a locally consumed `Process`
key. The programmatic neutral-state guard rejected the confirmed text before
the request reached the Manager. Browser-confirmed text can now overlap held
keys that the input policy consumed locally. Unresolved shortcut prefixes,
active composition, held pointer buttons and submitted raw keys still block
input.
Programmatic calls still require a neutral keyboard. The committed-text
transport retains its RFB ordering fence, writable grant, generation check
and cancellation behavior.

[#162](https://github.com/woodegg/remotexapp/issues/162) reproduced loss on
legacy RFB-synthesized Unicode after switching the active X11 keyboard from
XTEST to VNC. The browser sent the correct keysym in both attempts. Kasm added
the dynamic mapping to the master keyboard and the first VNC event triggered
Xorg to apply the VNC device's keymap to the master. An ordinary VNC key before
the commit made the first Unicode attempt succeed in all eight control trials.
In the same-character GTK control, the first event had no keysym and the
second had the expected Unicode value. Use the owned IBus path to avoid this
mapping dependency. Existing immutable
legacy pins require an explicit runtime upgrade to adopt the repaired
component. The originally reported downstream keyboard-device sequence
remains unverified.

## 2027-01-01 — Give local punctuation replacement one input path

The 0.17.12 candidate's human UAT reproduced missing punctuation in both GTK
and Qt editors. In Chromium/X11, libpinyin emitted an ordinary ASCII
punctuation keydown followed by a full-width browser text commit. Treating the
keydown as already-accepted raw input could send ASCII and refuse the final
text before any Manager request. Hold that candidate only in the focused
local-IME input. Matching ASCII, raw shortcuts and remote mode use raw RFB.
An IME replacement owns the pending stroke and commits through the existing
generation-qualified IBus path. Leaving focus retires an unresolved stroke.

## 2027-01-01 — Accept standalone confirmed text alongside raw Shift

The next 0.17.12 candidate reproduced [#161](https://github.com/woodegg/remotexapp/issues/161)
in Chromium/X11. Its local IME consumed Slash keydown. Chromium saw Shift
down, an unmatched Slash keyup, and confirmed full-width text while Shift
was still down. The browser refused the confirmed text before contacting
the Manager. This order can repeat while Shift stays held.

Treat Shift as compatible with a confirmed browser text commit. The ordered
IBus operation submits a string and does not interpret raw modifiers.
Preserve the Shift transition on the existing RFB path, so subsequent raw
keys still receive it. Keep the input guards for other raw keys, shortcut
prefixes, pointer actions, clipboard preparation and programmatic calls.
Run the recorded event order against the served component and verify exact
editor text alongside the earlier punctuation and keymap regressions.

## 2027-01-01 — Preserve the local IME default for Shift keydown

Repeating Shift+Slash in the same Chromium Viewer showed a second boundary
in [#161](https://github.com/woodegg/remotexapp/issues/161). The browser
only reported a Slash release for the first stroke when the Viewer
cancelled Shift keydown. A same-Viewer experiment toggled only that
cancellation. The first mark arrived in both uncancelled rounds and was
missing in both baseline rounds. Each confirmed mark still used IBus.

In the focused local IME textarea, leave an unchorded Shift keydown's
default action available to the browser while forwarding normal raw Shift.
The explicit remote mode, chord handling and Shift release keep their
existing behavior. The browser fixture checks the actual cancellation
flag with both Shift keys and verifies editor readback.
