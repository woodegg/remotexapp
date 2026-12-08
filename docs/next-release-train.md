# Release trains and future work

Source identity is maintained in [current-state.md](current-state.md). Earlier
candidate labels are historical. Deployment is owned by each target's operator.

## Selected Core 0.17.7 — clipboard reliability and qualification

On 2026-12-05 the owner requested resolving the remaining work in a new release.
[Issue #137](https://github.com/woodegg/remotexapp/issues/137) and
[Milestone 0.17.7](https://github.com/woodegg/remotexapp/milestone/11) own the
[scope and acceptance plan](clipboard-0.17.7-release.md). Investigate #111 and
#64 using positive and negative controls, complete #28's measured comparison,
and record #4's truthful superseded-release disposition. Completed #55 remains
a regression baseline. Core 0.17.7 now implements a bounded legacy clipboard
exit handoff; SDK 0.38.0 and the published native pair remain unchanged for
this correction. This supersedes the provisional compatible SDK 0.38.1 target.
Any subsequent browser API change requires its own recorded version decision.
The [measured P37 comparison](../tests/performance/legacy-native-display/README.md)
and [Wayland native-admission controls](../tests/kasm-native/WAYLAND-CLIPBOARD.md)
now complete the scoped performance/environment investigations. The latter
does not exclusively attribute the original host's failure or add a native
clipboard writer. Real manager-order tests define the supported legacy handoff
composition. Final PR review, exact post-merge artifact UAT and publication
remain pending; those engineering records do not imply acceptance/deployment.

## Published Core 0.17.6 / SDK 0.38.0 — integration recovery

The owner accepted the assembled SDK 0.38 composition and requested formal
publication on 2026-12-01. This includes #117/#119 automatic recovery and
clipboard ordering, #120 LightView control sockets, #122 baseline-amd64 builds,
#124 Firefox executable discovery, and the qualified reference Edge/Workbench
fixes. See the [release/adoption guide](native-0.17.6-release.md) and
[frozen engineering snapshot](../tests/native-audio/qualification-dc928fa.md).
Qualification Issue #106 owns the exact final post-merge archive, its human
acceptance and unchanged-byte publication; earlier candidate hashes cannot
substitute for it. The entries below are the chronological origins of this train.

## Earlier Core 0.17.6 / SDK 0.36.0 target — audio resource retirement

The owner locked [Issue #104](https://github.com/woodegg/remotexapp/issues/104)
for reproduction, implementation, regression and project-owned UAT on
2026-11-26. Reproduce the exact affected Edge 157 native retention before
repairing both Worklet processors and awaitable, idempotent public audio/Host
cleanup. Stop microphone tracks and invalidate capture authority synchronously
before asynchronous cleanup; qualify suspended contexts, capture-only retirement,
late permission, multi-owner and disposal races. Preserve ingress-owned access,
protocol v5, integration intent and explicit fresh microphone authorization.

Run six-cycle native heap controls, real Pulse/clipboard integration, then a
separate three-hour natural/fault lane followed by fifty retirement cycles and
an eighty-second live idle endpoint. [Qualification Issue #106](https://github.com/woodegg/remotexapp/issues/106)
tracks the candidate, UAT and later publication separately. Keep deployment identifiers and raw heaps
outside Git. A candidate does not imply human UAT or formal publication.

## Core 0.17.5 / SDK 0.35.0 — integration intent recovery

The owner selected SDK-owned recovery with ingress-owned authentication.
[Issue #98](https://github.com/woodegg/remotexapp/issues/98) and the
[architecture](integration-intent-recovery.md) cover clipboard, speaker and
microphone intent across transient faults without a separate login-session
header. Qualify the local fault matrix and report required browser actions.

## Core 0.17.4 — native audio recovery

[Milestone 0.17.4](https://github.com/woodegg/remotexapp/milestone/8) targets
Core 0.17.4 and SDK 0.34.1. [Issue #94](https://github.com/woodegg/remotexapp/issues/94)
owns stable audio controls and recovery after a Manager restart, audio transport
loss or browser suspension. Reuse the existing shared channel and fresh route
grants. Restore speaker automatically only when the Manager can verify login and
runtime continuity. Resume a still-live microphone after a short verified
transport interruption. Ended capture requires a new explicit action.

Keep a healthy Viewer during bounded transient renewal retries within its
server lease. Native Viewer Ping frames keep the browser transport active
without extending that lease. Preserve the latest content-free reason in
display and audio diagnostics after recovery.

Use a configurable 15-second SDK RFB Fence heartbeat on native Viewers.
Qualify it through the authenticated public path with Edge and a comparable
idle window, including recovery and foreground/background transitions.

Qualify real playback, microphone fencing, overlapping tabs, worker failure,
and user cancellation with fault injection in the local workbench. Formal
publication requires separate exact post-merge qualification and human UAT
under [Issue #96](https://github.com/woodegg/remotexapp/issues/96).

### Integration recovery follow-on

The scope is locked for local UAT on 2026-11-23. It includes automatic recovery of enabled clipboard, speaker and
microphone integrations within the same verified login and remote runtime
generation. SDK ownership persists across transient transport replacement.
Reuse the Manager's continuity and fresh grant checks. The host displays
requested and effective state and the recovery reason. It invokes a control
for a user action rather than re-enabling it on each reconnect.

The candidate adds a separate 10 MiB Kasm component pin, inline PNG from
file-marked X11 selections and bounded browser readback comparison.
The local Chrome/WSS matrix includes real Writer paste, exact limits,
normalization and focused clipboard ownership. See
[clipboard evidence](../tests/kasm-native/NATIVE-RICH-CLIPBOARD.md#10-mib-clipboard-candidate).

Qualify the implemented recovery boundaries in
[the rich clipboard follow-on](native-rich-clipboard.md#clipboard-faults-and-recovery-follow-on).
The candidate retains verified clipboard intent and live capture during short
transport recovery under KNC-010–011 and AUD-003.

## Core 0.17.3 — native recovery panel appearance

Starting from [Core 0.17.2](https://github.com/woodegg/remotexapp/releases/tag/v0.17.2)
and SDK 0.33.0, the owner locked Core 0.17.3 with SDK 0.34.0 on 2026-11-22. Let
embedding hosts choose the language, font size and colors of the SDK's native
connection and recovery overlay. Existing hosts keep the current default
presentation.

[Milestone 0.17.3](https://github.com/woodegg/remotexapp/milestone/7) and
[Issue #89](https://github.com/woodegg/remotexapp/issues/89) track REX-010 and
the [design and qualification gates](recovery-panel-appearance-proposal.md).
The train includes project-owned reference-host validation and an SDK
handoff for downstream integration.

<a id="proposed-core-0160--kasmvnc-integration-evaluation"></a>

## Core 0.16.0 development — native integration

The owner selected evaluating KasmVNC as the replacement for the current
TigerVNC/noVNC integration, including container audio and clipboard.
[Issue #24](https://github.com/woodegg/remotexapp/issues/24) and
[Milestone 0.16.0](https://github.com/woodegg/remotexapp/milestone/3) track the
[evaluation and acceptance gates](kasmvnc-0.16.0-evaluation.md), KVE-001–008.
The research direction now has bounded implementations merged through
#31, #33, #35 and #37: Kasm/WSS, native input/text clipboard, Alpine static Core
and optional IPv4 UDP/diagnostics. Source is Core 0.16.0-dev.3 / SDK 0.31.0-dev.3;
the published baseline remains 0.15.0 / 0.30.0. The default provider has not
changed, and the bounded #37 UAT does not qualify the full release.
The frozen research baseline feeds the
[native architecture](kasm-native-architecture.md), with remaining input/host,
audio and product qualification tracked separately. AUD-002's
connection timing (R3) was accepted as a design decision on 2026-10-25, without
full implementation acceptance at that time. Current standalone acceptance is
recorded below. AUD-002 explicitly proposes changes
to the original AUD-001 audio scope; KasmVNC and optional audio services remain
separate components. [D3 / Issue #45](https://github.com/woodegg/remotexapp/issues/45)
now has an implemented standalone candidate in PR #49 (workbench #48), Core
0.16.0-dev.4 / SDK 0.31.0-dev.4 at `7926949`. The owner reported its current
audio UAT passed on 2026-11-01; [evidence and limits](https://github.com/woodegg/remotexapp/blob/5c2a5f386e42f4529c206c2ed63e341b483d4830/tests/native-audio/qualification-7926949.md)
remain separate from actual embedding-host and release qualification. The
[original integration plan](native-audio-integration.md) retains the preparation
sequence; PR review/merge and exact post-merge qualification are next. The abandoned multi-container UDP Host Agent proposal
is not a dependency; current static deployment-owned UDP configuration remains.

## Separate release train: Core 0.14.5, Go 1.27.3

Historical selection, now superseded by the 2026-12-05 closeout decision above.
The old branch has been retired; #4 will retain the unperformed qualification
and publication boundary when its obsolete plan is formally closed.

The protected release/0.14.5 branch retains the reviewed pre-lifecycle-change
source for this train. Locked 2026-10-07 for implementation and local UAT. Upgrade the exact Go build
toolchain from
`1.26.8` to `1.27.3` and qualify newly compiled Core binaries. Core `0.14.5`
is the release target; SDK `0.29.1` and existing App Package versions remain
unchanged unless implementation reveals a separately reviewed change.

The [Go toolchain release plan](go-toolchain-0.14.5-release.md) defines the
implementation scope, acceptance matrix and rollback. REL-009 defines the
new exact build pin; REL-002–004 and REL-010–014
continue to govern qualification and immutable publication. Publication remains
pending fresh candidate qualification and human UAT. The 2026-10-07 Go 1.27.1
qualification remains historical; the 2026-10-21 security update requires
Go 1.27.3 and renewed acceptance.

## Completed Core 0.15.0 — managed desktop self-recovery

MSR-001–007 shipped in Core 0.15.0 / SDK 0.30.0. Implementation Issue #2,
release Issue #3 and Milestone 0.15.0 are complete. Exact-archive qualification,
six actual container reboots and owner UAT passed; formal release downloads
match the accepted candidate. See the
[qualification and publication record](managed-recovery-0.15.0-qualification.md).
The separate 0.14.5 train remains pending; publication does not deploy it.

## Included technical trains

| Train | Stable requirement IDs | Contract and qualification |
|---|---|---|
| Managed session recovery, Core 0.14.2 | RTM-019–021 | [Bounded recovery](managed-session-recovery-release.md); retain surviving user processes and durable attempt limits. The real-host leader-exit test exercised an empty cgroup; the populated branch has controlled fixture coverage. |
| LightView Viewer wakeup, Core 0.14.1 / App 1.0.13 | LTV-013 | [Viewer hooks](lightview-app-package-release.md); App requires Core 0.14.1 or later. Hibernation recovery is not a DOM/form-state checkpoint. |
| Standalone/runit, Core 0.14.0 | RUN-001–007, DEP-017 | [Backend contract](standalone-runit-release.md); explicit selected UID and delegated cgroup v2. Host reboot persistence was not certified at acceptance. |
| Startup failure diagnostics, Core 0.13.1 | RTM-018, EDGE-006 | [Requirements](requirements.md); bounded two-minute anonymous startup-failure retention, without changing healthy vacancy policy. |
| Idle leases and Coordinator, Core 0.13.0 / SDK 0.29.1 | IDL-001–004, RTC-001–004, RTC-007 | [Coordinator contract](runtime-coordinator-release.md); one server, explicit interests, best-effort browser background ownership. |

Earlier technical trains are recorded in [requirements](requirements.md), the
[design log](design-log.md) and [changelog](../CHANGELOG.md). Accepted decisions
remain in force unless a dated replacement explicitly supersedes them.

## Deferred scope

[Release pending](release-pending.md) records multiple concurrent servers
(RTC-005), reliable external lease owners (RTC-006) and shared playback/microphone
integration (AUD-001). These are proposals, not shipped features. AUD-001 is included in the
KasmVNC evaluation above as historical scope. Its AUD-002 replacement now has
a standalone implementation and owner UAT decision in #45/#49; it remains
unpublished and does not qualify deferred multi-server work.

## Selecting a new train

Record the problem, stable IDs, component owner, compatibility impact,
acceptance matrix, rollback and deferred scope. Update requirements and the
changelog; append a design decision when invariants or trust boundaries change.
Run focused checks and `make check`, then qualify the exact immutable candidate
and record human UAT. [Release policy](release-policy.md) and
[release process](release-process.md) govern publication. A feature proposal or
publication does not authorize an operator's deployment or runtime restart.

### #119 valid-grant and committed-off follow-up (2026-11-29)

Lock retry lifetime to the last confirmed native grant deadline, retaining a
healthy channel across temporary control-plane failure without extending its
authority. Lock committed off against an obsolete Worker RPC failure while
preserving newer intent, lifecycle and live-port error fences. Require the same
real 45-second control-outage baseline/positive, Manager-stop plus Worker-exit
plus mic-off baseline/positive, complete mixed fault preflight, independent
90-minute/1000-operation stress and natural eight-hour resource review. A
longer all-network fault must exceed the actual authorization and configured
vacancy windows before asserting default App retirement. Do not change the
lifecycle policy or count explicit fresh App launch as automatic recovery.
