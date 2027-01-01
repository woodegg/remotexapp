# Product requirements

> Historical technical record. Dated status and validation statements describe
> their original scope; they do not identify a current deployment. See
> [current source versions](current-state.md). Host labels and runtime IDs in
> historical examples are anonymized.

## Native host workflow integration

### Recovery experience extension — selected 2026-11-20

Issue [#70](https://github.com/woodegg/remotexapp/issues/70) tracks the
[design](native-recovery-experience.md) and
[fault qualification](../tests/kasm-native/RECOVERY-EXPERIENCE.md).
The owner selected simpler client integration and comprehensive fault injection.
Core 0.16.1 and SDK 0.32.0 carry the extension with a new immutable native
component. [Bounded local development qualification](../tests/kasm-native/RECOVERY-EXPERIENCE-20261120.md)
records the tested development pair. The release qualification binds acceptance
to the exact archive. NHI-003/007/010 retain their
accepted safety semantics and gain these presentation/adaptation requirements.

| ID | Contract | Required evidence |
| --- | --- | --- |
| REX-001 | Give native hosts a stable high-level view binding, default recovery panel and one content-free state/action model. Existing low-level attach readiness/ownership remains unchanged. | Initial failure, readiness/paint, default/custom UI parity and minimal host integration |
| REX-002 | Reuse bounded SDK reconnect and host observation; no duplicate retry loops, hidden leases, implicit activation/restart or uncertain input/action replay. Reconnect and readiness/action projection share one shutdown rule: ignore non-cancelled history only when both generations are valid nonnegative safe integers and the record is strictly older than the fresh runtime generation. Current/future/unproven shutdown remains a veto; automatic reconnect still requires the original generation/component. Retain Core history. | Exhaustion, cancellation, chained faults, hidden windows, resource bounds and [#140 generation-history regression](reconnect-0.17.8-release.md) |
| REX-003 | Offer only current scoped actions; refresh/recheck acceptance is not successful repair. Manager owns authoritative permission, generation, ownership and lifecycle admission. | Stale/duplicate/concurrent actions, failed targets, auth/stop/veto/cooldown negatives |
| REX-004 | Disruptive restart needs single-use, expiring, exact-target confirmation and fresh admission. No force escalation; ambiguous responses are not replayed. | Confirmation cancel/expiry, multi-Tab race, veto and lost-response injection |
| REX-005 | Replacement binding is explicit or follows this view's verified confirmed restart. Retire old handles/input/consent/audio authority; never guess a target or change pins implicitly. | Changed-generation/identity tests, real reattach/readback and permission/isolation gates |
| REX-006 | Native unsupported IBus and intentionally disabled features are not faults. Expose truthful partial degradation without claiming unavailable component hot repair. | Provider capability matrix; legacy helper/bus/gateway preservation versus repair |
| REX-007 | Validate through the SDK and reference UAT/Console before downstream host work. Fault results distinguish automatic recovery, explicit repair, protection and untested scope. | Full fault matrix with exact artifact, real frame/input/data, independent runtime and cleanup evidence; one later consolidated human UAT |
| REX-008 | Suppress browser transport replays of keyed launches with an identity-scoped disk reservation before side effects; bounded retention/capacity, fail closed on storage failure, explicit uncertainty on duplicate. | Lost response headers, one SDK call versus multiple HTTP attempts, Manager restart, concurrent duplicates, identity isolation, capacity/storage/expiry negatives |
| REX-009 | Retiring a native Viewer closes its component-owned window channels and releases detached display/input DOM without affecting sibling Viewers. A document has one Kasm mouse-capture owner even if its Viewers import the component through different runtime URLs. Only the capture owner can release its browser capture. SDK owner counts alone do not qualify cleanup. | Browser tests for same- and different-runtime Viewers, late module import and disconnect during drag; applied lifecycle and repeated mount/release DOM/listener assertions; new immutable component identity |

### Native panel appearance — selected 2026-11-22

| ID | Contract | Required evidence |
| --- | --- | --- |
| REX-010 | Let an embedding host choose and update each SDK-owned connection and recovery panel's locale, font size and colors. Preserve the default and disabled panel modes, window independence, accessible controls, and all existing recovery authority and state. | Served-browser locale and theme switching across two Views, focus and confirmation preservation, narrow-pane and zoom checks, unchanged Viewer and request counts, and exact-candidate reference-host UAT. [Proposal and validation](recovery-panel-appearance-proposal.md) |

### Accepted native host baseline

On 2026-11-03 the owner authorized implementation through a complete UAT
handoff in [Issue #57](https://github.com/woodegg/remotexapp/issues/57).
[NHI-001–010](native-host-integration.md#stable-requirements) define the native
SDK, reference host, template workflow and migration acceptance. Functional
continuity is required; legacy SDK method compatibility is not. The reference
host simulates downstream behavior without modifying the downstream project.
NHI-008 control discovery accepts native `unsupported-provider` IBus absence
while retaining descriptor generation and consistency validation.
NHI-005 requires native local scaling to follow the actual embedded viewport,
including fixed and read-only displays. Local layout notifications must keep
the framebuffer and remote resize authority intact. Disconnect retires pending
layout work and its observer.
NHI-001 catalog launch resolves a `user-home` template to its unique running
managed registration. It must not call ordinary instance creation, guess among
multiple registrations, or change a stopped registration's desired state.
Status: implemented with [bounded combined qualification](../tests/kasm-native/NATIVE-HOST.md);
the owner accepted the consolidated reference-host UAT on 2026-11-03 in #57.
Exact post-merge release qualification is tracked in #59. Eight-template Ubuntu workflows,
regional Alpine transport, recovery and scoped rollback have separate evidence;
none establishes actual downstream product acceptance.

## Proposed Core 0.16.0 — KasmVNC evaluation

The owner selected feasibility investigation on 2026-10-21. KVE-001–008 in
[the evaluation matrix](kasmvnc-0.16.0-evaluation.md#acceptance-matrix) are stable
evaluation requirements; none is implemented or accepted by this planning PR.
[Issue #24](https://github.com/woodegg/remotexapp/issues/24) tracks evidence and
go/no-go. The [2026-10-24 interpretation](kasmvnc-0.16.0-evaluation.md#2026-10-24--move-from-research-to-architecture-review)
distinguishes historical API compatibility constraints from preserved safety
semantics. Accepted 0.15.0 runtime behavior is not superseded by this proposal.

The dated [P37 adoption record](../tests/performance/legacy-native-display/README.md)
now completes KVE-007's deferred measured comparison and records KVE-008's
conditional native recommendation. Provider defaults retain different image
quality and client-memory costs; exact candidate/functional/UAT/publication
qualification remains separate from that retrospective evaluation.


## Default KasmVNC provider

| ID | Requirement | State | Qualification |
| --- | --- | --- | --- |
| DP-001 | Default new runtimes to KasmVNC. Require a verified immutable bundle and actionable startup failure for missing configuration. Allow service environment configuration and an explicit CLI override. Open the matching Viewer in the built-in Console. | In development | Default launch, component validation and explicit TigerVNC live checks in [Issue #76](https://github.com/woodegg/remotexapp/issues/76) |
| DP-002 | Preserve existing provider and component pins on adoption, ordinary restart and recovery. Keep unsupported cross-provider runtime upgrade fenced. Leave clipboard, audio and UDP policy explicit. | In development | Pinned TigerVNC adoption under a Kasm Manager and native regression |
| DP-003 | Qualify the exact candidate against the published LightView v0.1.13 Ubuntu 26.04 host archive and deploy to project-owned UAT. Record artifact and component identities. | In development | Ubuntu 26.04 Viewer and App integration, exact-candidate and UAT evidence |

<a id="proposed-native-architecture--owner-review-pending"></a>

## Native architecture — staged implementation

[Architecture detail](kasm-native-architecture.md) accepts KNP-BASELINE-20261024
as research input, not production qualification. Requirements below are delivered
by bounded checkpoints, not accepted as one complete feature set. AUD-002's
connection-lifetime clause was accepted as a design decision on 2026-10-25 (R3).
D1 implementation and its bounded automated matrix are recorded in
[the native qualification results](../tests/kasm-native/README.md); they do not
qualify the remaining architecture. Stable IDs support subsequent
implementation Issues; KVE-001–008 remain evaluation/qualification gates.

On 2026-10-28 the owner approved the bounded D1 implementation scope in
[Issue #30](https://github.com/woodegg/remotexapp/issues/30): opt-in Kasm WSS,
Manager lifecycle and a minimal native SDK, with Mousepad/managed XFCE fixtures
and nine acceptance groups. Applicable provider, generation, persistence and
recovery requirements are selected for D1; complete host integration, audio,
UDP and publication are not accepted by that scope approval.

D1 implements the WSS parts of KNA-001/002/005/007/009 with explicit
`display-provider=kasm`, a separately installed manifest-pinned pair and
schema 4. Legacy schema 2/3 remain TigerVNC. Native Viewer preparation and
attach require current generation; readiness requires App ready plus paint.
The native session retains the Core supervisor and D-Bus, with no mandatory
IBus/Unicode service. Ordinary upgrade cannot change display provider.
Real App, both-backend reboot, recovery, cleanup and scoped rollback evidence
is recorded in the D1 results; Issue #30 and PR #31 own acceptance/merge.
Issue #32 develops the first D2 physical-input checkpoint: native keyboard
policy and explicit text/plain clipboard, opt-in in Manager and Viewer. Rich
formats, programmatic input, real host application workflows and later transports remain
unqualified.

On 2026-10-31 the owner approved implementation and testing of the bounded
IPv4 UDP slice in [Issue #36](https://github.com/woodegg/remotexapp/issues/36).
[Its contract](native-udp-uat.md) selects KNA-002/005/006/007/009 for this
standalone UAT; it does not accept production UDP, audio or remaining D4 gates.
The [bounded live evidence](../tests/kasm-native/UDP.md) records its exact
artifacts, functional checks, short resource observations and remaining human
UAT/long-duration scope.

As of 2026-11-01, #31/#33/#35/#37 are merged and the owner accepted #37's
bounded UAT against its recorded artifacts. Remaining D2/D4 and release scope
are not implied. [D3 / #45](https://github.com/woodegg/remotexapp/issues/45) now has
an implemented standalone candidate in PR #49, including private domains,
Manager authorization/lifecycle and shared SDK audio. The owner reported its
current UAT passed on 2026-11-01; see [candidate acceptance](https://github.com/woodegg/remotexapp/blob/5c2a5f386e42f4529c206c2ed63e341b483d4830/tests/native-audio/qualification-7926949.md).
The [integration plan](native-audio-integration.md) preserves the original steps.
Review/merge, actual embedding-host and post-merge release qualification remain separate.

| ID | Proposed requirement | Acceptance boundary |
| --- | --- | --- |
| KNA-001 | Pair and pin Kasm server/client behind a distinct display provider. Preserve Manager/App ownership, UID, HOME and App contracts; do not require legacy SDK method shapes. | WSS vertical slice with a single App and managed desktop; dependency/App audit and explicit SDK versioning; server-enforced class rendering/resize policy; multiple Viewers paint valid frames across resize and reconnect, with matching cache payload lengths |
| KNA-002 | Extend generation/connection fencing to Viewer, UDP, clipboard and audio. Preserve explicit stop, shutdown veto, recovery budgets, populated-process protection and borrowed-bus ownership. Unexpected user-home Driver/supervisor loss must not trigger descendant cleanup; systemd retains populated units with `ExitType=cgroup`, while explicit stop and current-generation clean logout retain cleanup. | Both lifecycle backends, Manager restart, fault/race tests and actual reboot; no adoption of unknown resources |
| KNA-003 | Use one native human-input path, OS-local IME shortcut policy and explicit programmatic text outcomes. No uncertain-input automatic replay or silent clipboard fallback. | Physical IME/focus/modifier matrix; native pointer motion/buttons and actual target focus/caret readback with no browser exceptions; target/order/cancel/permission and disconnect tests |
| KNA-004 | The initial D2 text checkpoint requires explicit browser actions/consent, 64 KiB UTF-8 text, server bounds before allocation/mutation, continuation-free bounded native WebSocket framing after complete edge validation, no passive OS clipboard access, no ordinary input-content logs and generation/consent fencing. Use native clipboard with honest format capabilities, consent, bounded data and generation/source fencing. Follow-on KNC-001–008 specify opted-in native automatic text synchronization; the initial manual checkpoint remains a compatibility contract. | Text/HTML/PNG as qualified; clear versus no-op, multi-Viewer, denial and unsupported RTF/files explicitly tested; [native automatic clipboard](native-clipboard-integration.md) requires separate implementation and qualification |
| KNA-005 | Make WSS complete and UDP optional, with actual transport status and bounded retry/fallback. Support explicit off, direct and TURN modes with automatic session listener allocation and no manual endpoint entries for new deployments. TURN discovers its private IPv4 by default and falls back to WSS if it cannot select one unambiguously. A Manager upgrade must adopt otherwise compatible legacy Kasm manifests reporting WSS fallback without a UDP lease. The UAT workbench must keep key per-Viewer metrics visible during App interaction, including fullscreen, and preserve connection identity when changing layout. Native Viewer statistics must be per connection, content-free and read-only; report measured payload/paint counters rather than configured frame rate, reset rate baselines across reconnect, and mark missing data unavailable. Explicit RTT sampling reports selected-pair UDP ICE RTT and WebSocket Fence echo to Kasm separately, at most once per five seconds; hide expired data, pause host-driven diagnostics on hidden pages and retire pending work on disconnect. KNA-011 governs the automatic keepalive. Probes must not count as user activity or renew App idle leases. UDP loss diagnostics must identify receiver-observed display-block estimates, handle duplicates/reordering/wrap with bounded tracking, reset per negotiation, and show idle or unobservable intervals without fabricated percentages. UDP failure must not restart the App. The trusted UAT edge keeps idle WSS alive with native Ping/Pong, retires unresponsive peers, and does not count heartbeat traffic as App activity. Transient native lease-renewal network/service errors must preserve a healthy channel within its last confirmed absolute authorization deadline, using single-flight retries at 1, 2, 5 and capped 10-second intervals clipped to the remaining lifetime. Only a successful server renewal extends that deadline. At actual expiry or a lost display, an enabled reconnect policy uses generation-fenced fresh authorization; ten-second renewal HTTP deadlines prevent indefinite pending requests. A missing or expired native Viewer lease returns HTTP 410 and requires fresh authenticated same-generation/component authorization; the SDK must not confuse that connection-resource retirement with access denial or retry the obsolete credential. Explicit authorization rejection, logout/dispose and exhausted budgets must stop automatic recovery; old grants and input/actions are never replayed. | Actual frame evidence, including complete-message draining and transactional split-message parsing; loss/MTU/NAT/idle/reconnect tests; no reliable-control data dropped as frames |
| KNA-006 | Use deployment-owned non-NAT host proxy endpoints plus trusted pre-container metadata filtering for the qualified IPv4 container privacy profile. | Container/host observations, SDP/header leak negatives, concurrent clients and unsupported topology rejection |
| KNA-007 | Bind all transport permissions to principal/runtime/generation/Viewer/epoch; authenticate UDP independently of Access and revoke on expiry/logout/control loss. | Wrong/missing/retired credentials, replay, cross-account/generation and bounded revocation tests; deployment quotas |
| KNA-008 | Separate host window/workspace references, Viewer lifetime, audio interests and App keepalive. | Real host hidden/closed/recreated window, multiple Tabs, login change and last-reference tests |
| KNA-009 | Version provider-specific durable state and lock resources before launch; migrate/rollback only with scoped stop and preserved data. | Old/new format rejection/adoption, write failures, duplicate-port prevention and paired SDK/Core rollback rehearsal |
| KNA-010 | Qualify exact product artifacts, clean distribution inputs, resource/performance and host integration separately from research/UAT history. Rebuild for each target architecture, record machine/compiler identity, verify ELF architecture/linkage and preserve native sanitizer gates when selecting another test compiler. | Fixed candidate plus workload/baseline/thresholds, corrected harness, target-side native checks, actual cleanup, physical UAT and publication gates |
| KNA-011 | On a ready Fence-capable native Viewer the browser SDK schedules one periodic RFB Fence probe over the existing WSS. Default to 15000 ms per Viewer. Accept 0 to disable and positive integer browser timer intervals of at least 5000 ms. Retire timers on channel replacement, disconnect or disposal and attempt at most one overdue probe when a visible document resumes. This transport work consumes no App activity, audio intent or grant renewal. | Per-Viewer option, default and opt-out, passive stats, hidden/wake behavior, generation replacement/cleanup, older components, and real routed WSS followed across reconnect |
| KNA-012 | Native Viewer retirement removes adapter-owned input listeners before detaching the input. A browser-retained detached input must not retain the retired adapter/RFB through that listener, and cleanup must preserve unrelated listeners and live peers. Existing component pins remain immutable; select a newly built pair for this repair. | #115: retained-input negative/positive controls, live blur cancellation and repeated disconnect, actual RFB/backing-store retainer review and new-component repeated Viewer/resource qualification. Worker/audio endpoint bounds alone do not qualify Viewer frame-buffer retirement. |
| KNA-013 | Commit only final native IME text using the bounded, generation-owned IBus service. Composition candidates and cancelled transactions stay local. Both IME commits and native programmatic text use the writable Viewer grant and deliver text without changing the X11 keymap or clipboard. A confirmed browser commit may precede keyup for keys consumed locally. When the browser offers ASCII punctuation and the local IME replaces that stroke, send the replacement once. A browser commit can also arrive without a terminal keydown while only Shift is forwarded. Preserve the unchorded Shift keydown default in the focused local IME input and retain raw Shift state for later keys. Other forwarded input, unresolved shortcuts and programmatic input retain their guards. Ordinary ASCII and explicit key controls stay on RFB. Blur, disconnection and generation changes retire queued text. Report refusal or uncertain submission without replay. | [#154](https://github.com/woodegg/remotexapp/issues/154), [#161](https://github.com/woodegg/remotexapp/issues/161), [#162](https://github.com/woodegg/remotexapp/issues/162). Browser/editor readback under X11 keymap pressure and after a keyboard-device switch. Confirm Shift default handling, first shifted punctuation, raw controls, reconnect and clipboard preservation. |
| AUD-002 | Develop opt-in per-session audio domains and controls over one scoped mux connection, same-session multi-Tab deduplication, explicit multi-target mic with per-target writer ownership; default off. Connection lifetime accepted: connect when at least one App's speaker or mic is enabled, share within the scope, release when all are off; App launch alone does not connect and silence does not disconnect. | R3 design accepted 2026-10-25; full D3 implementation selected 2026-11-01 in #45/#49. Standalone automation and cleanup are qualified for [candidate 7926949](../tests/native-audio/qualification-7926949.md); the owner reported the current standalone audio UAT passed on 2026-11-01, without supplying a per-device/browser/region checklist. Actual embedding-host and post-merge release qualification remain separate. See [native audio contract](native-audio.md). The UAT workbench must distinguish local device observations from remote audio acceptance, support same/different-runtime comparison, cancel local capture on panel close/page retirement and fence late permission results; export only content-free observations and explicitly unexecuted remote cases while audio is unavailable. Verify first enable, additional subscription, partial disable, final disable and enabled-but-silent behavior, plus real playback/readback, permission/owner/worker/outage tests, including permission/device loss while a route acknowledgment is pending, silent worker termination, and Manager epoch replacement without automatic capture; see [audio model](kasm-native-architecture.md#audio-model) |
| AUD-003 | Continue requested native audio on the same live SDK owner and runtime generation across display or audio transport interruption using current ingress access and fresh Manager grants. A separate login-session header is optional. Preserve requested microphone intent independently of capture eligibility through requested.microphone and microphoneActionRequired. The built-in Host Workbench renders requested switch values separately from actual activity and exposes an explicit microphone resume action. An explicit off succeeds locally during outages and cancels pending restoration. Keep healthy audio independent of Viewer reconnect and workspace focus. A delayed document watchdog must notify the coordinator when fencing local delivery, then obtain a fresh delivery nonce and rebind a valid source/processor; local epoch invalidation alone must not leave a permanently silent effective mic. Actual document freeze/BFCache suspension stops its local capture before owner handoff while preserving requested intent; ordinary hidden running tabs retain capture. A valid microphone backlog must not close shared audio because its arrival rate exceeds its production rate. Server PCM saturation must also preserve route-control acknowledgments: admit at most eight queued PCM frames in one twenty-four-entry FIFO with reserved control capacity. Do not prioritize control ahead of already admitted media; explicit off/rebind boundaries retain ordering. Control-only overload remains bounded and terminal. Prime the existing eight-frame speaker window independently per route before playback and after starvation; retain current queue/credit/age bounds and account for the added startup delay. On Worklet queue overflow preserve a partially rendered head and evict one complete older packet within the eight-frame bound; off/reset/epoch and retirement still discard media immediately. Keep microphone playout bounded to twelve complete frames (23,040 PCM payload bytes), prime six frames before reading and after starvation, and drop the oldest complete frame on overload rather than replacing the socket. Reserve delivery-jitter capacity independently of the eight-write catch-up budget; greater lookahead adds startup latency and does not guarantee hardware timing. Account native microphone writes by elapsed20ms deadlines rather than coalesced timer notifications. Catch up at most eight frames per wake, discard older replay debt and check cancellation between writes; request200ms native Pulse target latency for native scheduling reserve without treating the request as negotiated prebuffer or guaranteed hardware delay. Create and replace 48k audio contexts only in SDK-owned execution realms with a40ms native latency request, reusing a healthy current context. The browser chooses actual latency/buffering; this grants no capture authority and does not add SDK PCM queues. For a short audio outage, retain only the explicitly enabled, still-live microphone capture under the same owner, current browser permission and fresh Manager route authorization. Drop queued outage audio. A replaced track, revoked permission, released owner, new login or runtime replacement requires fresh user authorization. The deployment-owned reference Edge must allow valid native audio cookie names with the optional namespace suffix, preserve its mounted public cookie path, and exclude Access/account cookies from upstream audio requests. | Development candidate; final immutable qualification and UAT pending. Independently cut display and audio, restart the Manager, exercise browser suspension and device or permission loss, disabled and retired routes, shared channel and two tabs. Assert actual sound, no replay and exact microphone target. |
| AUD-004 | Audio resource retirement belongs to the SDK. Playback/capture processors accept terminal disposal, discard PCM and return false after a terminal render acknowledgement. Audio dispose returns one idempotent Promise; Host dispose/logout join local retirement and Context close. Stop capture tracks and invalidate pending capture authority synchronously. A suspended capture-only retirement waits for an explicit resume; final disposal may drain only its existing muted graph without capturing or restoring intent. Bound the final terminal wait and reject incomplete cleanup rather than claiming success. | Reproduce #104 on exact Edge 157, compare six active cycles and native Context/Worklet/Proxy counts; verify public Host cleanup, capture-only resume, suspended drain, late permission, off/logout/multi-owner and repeated disposal. Natural/fault resource sampling, fifty retirements and eighty-second live idle are separate from diagnostic GC and physical-device UAT. |
| AUD-005 | Keep native SharedWorker client handles bounded during same-document Host recreation without retiring another owner's audio. Worker v6 uses one document/Manager/generation bootstrap and independent transferable MessageChannels; normal owner disposal closes only its logical channel. Retained terminal audio handles must detach their bound logical port and replay state on release, controller disposal, logout or runtime retirement; late results cannot reattach them. No capture, Context or audio WSS survives its last enabled interest. One inert document bootstrap is permitted until document retirement; it is not a media interest or authorization grant. | #110 / #112 / #119 development: verify fifty same-page retirements while another peer remains usable, all-off native endpoints, retained released handles and late results, multi-document isolation, Worker loss and generation recovery; real served SDK/native/Pulse qualification remains separate. |

AUD-006 is selected for implementation in [Issue #119](https://github.com/woodegg/remotexapp/issues/119)
and [the self-recovery plan](native-self-recovery.md): reconcile still-valid
speaker/mic intent across service, transport and Worker replacement. Reacquire
only under a live participating owner, granted browser permission and fresh
runtime authorization; never prompt automatically or resurrect off/logout/old
identity/runtime authority. Bound retries and shared metadata and test mixed
faults and long-duration resource behavior before UAT. This prospectively
supersedes AUD-003's mandatory extra click after every expired/replaced capture,
not its cancellation, access or generation fences. Implementation/qualification
are incomplete; legacy evidence does not accept the new policy.

AUD-006 acceptance refinement (2026-12-01): distinguish automatic recovery,
authority/resource safety and continuity under injected overload. Preserve
requested intent, correct fresh delivery, explicit-off and revocation fences,
clipboard ordering and bounded retirement as hard acceptance obligations.
Record an isolated short gap under a deliberate scheduling fault as a separate
quality observation; do not use it alone to block unrelated qualification or
claim permanent failure. Natural recurrent/sustained impairment still requires
review. Keep original diagnostic failures and thresholds; unexecuted checks
remain unverified. Future recovery lanes declare this split before execution,
while full source/window/clock validity, fresh-data, long-duration and resource
gates remain. See [fault acceptance](native-audio-faults.md#recovery-acceptance-and-audio-quality).
The current development Worker12 refinement supersedes the historical Worker11
media-admission details below; it does not change capture authorization.

AUD-006 development Worker 11 separates playback and microphone media from the
parent UI queue using separately bound Worker/Worklet MessageChannels. Keep
permission, source/graph ownership and explicit cancellation in the document.
Current capture token, media binding and delivery ACK must precede effective mic
or transmitted PCM. Media traffic is not an owner heartbeat: an unresponsive
document loses capture authority even if its processor keeps producing frames.
Reject old bindings, delivery ACKs, frames and credits; publish pending state
while replacing delivery. Close both endpoints at fencing/retirement. A current
channel fault may rebind a still-valid source/processor without new capture or
WSS, while off/revocation/stale events cannot restore it. Three seconds of
continued playback ingress without consumed credits, or 150 consecutive capture
frames denied credits in existing statistics, permit passive channel recovery;
quiet/idle/off or obsolete delivery observations must not trigger it. Preserve
eight credits/frames per stream and the 64-credit playback aggregate cap. Module
controls do not qualify the new native artifact, full fault/resource or duration
gates. See [self-recovery](native-self-recovery.md).

AUD-005/006 native qualification additionally requires SDK-owned bootstrap realms
so an exhausted or superseded native SharedWorker client can be retired despite
browser-level retention after port close. Keep healthy logical clients and one
reusable current bootstrap; preserve the two-name/four-client unknown-worker
budget and incarnation metadata when retiring an idle realm. This is selected
by [native mechanism evidence](../tests/native-audio/results-duplex-native-bootstrap-20261128.json),
not yet implemented or qualified.

AUD-006 also distinguishes refreshed native cookies from authenticated-principal
changes. The context supplies an opaque Manager-scoped principal correlation,
stable across service/cookie epochs; it does not authorize requests or identify
a distinct login of the same account. SDK recovery fences a changed or lost
previously observed binding and retains conservative handling of older servers
without this field. Scope-pressure reclamation may remove only inactive scopes
without unexpired grants, preserving active and reserved authority and the cap.

SDK 0.38 / Worker 8 integrates the ordered journal with the audio runtime in
development. Fresh target writer eligibility precedes device acquisition;
`actualMic` requires a ready source and current processor delivery acknowledgement.
Requested mic remains distinct from `microphonePending` and browser-action
requirements. Recovered target reasons clear only after all of that target's
requested effects are effective, including current microphone delivery ACK;
source readiness alone is insufficient. Pending/retired targets and unrelated
failures retain their reasons. Clear the shared failure only when its connected
routes have settled; retain disconnect history separately. Temporary access
rejection parks intent without old capture;
fresh observed identity changes and explicit logout still retire it. Worker
rebind and ended-source recovery are covered by integrated module models;
repeated silent exits, real browser/fault/resource and final acceptance gates
are still incomplete. Do not qualify the policy from those models alone.

AUD-006 Worker 8 requires repeated silent-exit recovery without consuming an
unbounded namespace or native client count. A confirmed ephemeral incarnation
change permits another same-name bootstrap probe; an error or timeout alone
cannot erase its budget. Bound two nonresponsive names to four native bootstrap
clients, coalesce probes, reject stale replies and preserve explicit cancellation
while no Worker is available. Integrated models are passing development evidence;
real repeated exits, multi-owner recovery and native resource review remain
qualification gates. See [the bootstrap contract](native-self-recovery.md#worker-bootstrap-recovery-development-worker-8).

Scoped [current-pair multi-document and real-hang controls](../tests/native-audio/results-multidoc-worker-hang-20261128.json)
now verify selected mic targets, one shared channel/capture, authorized owner
handoff, per-App off and terminal runtime isolation. Actual busy loops verify
one-name replacement, bounded failure with both names hung and explicit off;
native endpoints remain separate from whole-process memory qualification.
These controls do not close the complete 24-class, long-duration or final
candidate gates.

AUD-006 graph recovery separates a valid source from failed Context/processor
lifetimes. Resume/rebuild only under current intent and retire unusable graphs
before replacement. Native operation timeouts do not cancel browser work: join
bounded module/resume/close flights, allow one real-gesture resume of an earlier
automatic attempt, quarantine unretired work and wake after late settlement.
New owners share a document/Manager quarantine guard when two retired graphs
remain unproven; existing healthy graphs are not replaced. Explicit cancellation
fences late graph/device results. Bound close/disposal and
error history; report unresolved native retirement. `actualSpeaker` additionally
requires a ready playback owner, with optional local `contextState`/`contextReason`
diagnostics. Models are implemented; real graph/native-resource and full gates
in [the recovery contract](native-self-recovery.md#audio-graph-recovery-development)
remain required before acceptance.

AUD-006 requires an authoritative runtime-generation retirement to revoke local
replay and journal participation, not only mark a Worker route inactive. Notify
all participating owners, fence late acquisition/commands/ACKs and reject reuse
of released interests. Keep unaffected runtimes and their valid capture usable.
Worker replacement must not reconstruct retired interests. The backend returns
terminal route HTTP 410 for retained stopped/stopping runtime/session records,
without waiting for an explicit later start to advance the generation counter;
temporary domain failure remains a recoverable conflict. Model regressions
cover push/HTTP retirement, two documents and delayed device completion; real
fault and final candidate gates remain separate.

AUD-006 additionally owns the graph execution environment. Construct Context
and processors in an SDK-owned same-origin child while the parent retains intent,
transport, permissions and MediaStream. Graceful termination waits for render
ACK; a closed/stuck graph can retire that owned realm, detach obsolete native
observations and rebuild only under valid current intent. Neither `closed` nor a
Promise timeout alone proves native cleanup. Detect lost/navigated graph documents,
fence late callbacks and prove no additional device request solely for graph
replacement. Scoped real Context/processor recovery and native retirement pass;
full policy/fault/long-duration/exact-candidate qualification remains pending.

AUD-003 verification uses the [audio fault inventory](native-audio-faults.md)
to distinguish display, transport, service, Worker, capture, runtime and identity
fences. A changed service epoch must be observed directly; fresh sound and remote
mic data, retained intent and no unauthorized capture are separate assertions.
[Real service/Worker fault results](../tests/native-audio/results-epoch-recovery-20261128.json)
record the exact runtime source and limits. This test clarification does not
extend microphone recovery beyond the current
12-second live-capture window or change identity/runtime retirement rules.

AUD-002 clarification: server-initiated retirement of the final enabled App
(including vacancy shutdown) releases the shared audio WSS on the next
coordinator reconciliation; an idle retained reference is not audio demand.
Playback credits cover each enabled speaker’s bounded queue (eight per route,
at most 64); removing routes shrinks the allowance. UAT audio rates retain the
last fresh counter sample across worklet-level updates and reset with the
connection. A temporarily unavailable audio domain fences only its own route;
other App subscriptions and the existing microphone capture continue. Scope
authentication failure still fences every route.

AUD-002 recovery ([#94](https://github.com/woodegg/remotexapp/issues/94)):
A live session audio handle survives audio transport and worker interruption.
Use fresh grants and the existing shared channel. Automatic speaker recovery
requires proof of the same login and runtime generation. Concurrent tabs
reuse the same replacement worker, with active server ownership preserved.
Interrupted mic capture stays off.
Explicit stop, release and logout fence pending recovery. Verify actual PCM,
shared ownership, username-only fallback, and late cancellation under faults.


AUD-002 proposes replacing only AUD-001's global user-mix and single-mic-target
scope for the native architecture. Shared connection, explicit permission,
default-off, cross-Tab ownership and lifecycle safeguards remain. Neither audio
proposal is shipped. The 2026-11-01 D3 implementation selection in #45 supersedes
the earlier proposed implementation scope. Owner standalone audio UAT passed
on 2026-11-01; downstream host integration, post-merge qualification and
publication remain separately recorded acceptance steps.

## Native automatic clipboard integration

The owner requested this follow-on on 2026-11-01. [Issue #50](https://github.com/woodegg/remotexapp/issues/50)
tracks it under the proposed 0.16.0 milestone, independently of the manual D2
checkpoint (#32) and native audio (#45/#49). Status: **implementation in progress in [PR #54](https://github.com/woodegg/remotexapp/pull/54);
qualification and acceptance pending**. The [requirements detail](native-clipboard-integration.md)
prospectively extends KNA-004's per-transfer-gesture restriction only for an
explicitly opted-in automatic mode; the implementation uses explicit directional consent and does not accept legacy
rich clipboard capabilities for the native provider.

| ID | Requirement | Acceptance boundary |
| --- | --- | --- |
| KNC-001 | Integrate Kasm native seamless clipboard through the supported SDK/adapter, using one native remote data path and minimal policy adaptation. Do not run the legacy clipboard bridge alongside it. | Applied-component and SDK tests; documented adaptations and immutable provenance; flag changes alone are not acceptance |
| KNC-002 | Configure local-to-remote and remote-to-local off/manual/automatic operation independently; default off and require explicit opt-in/permissions for auto. Preserve manual transfer and clear. | Real bidirectional copy/paste without an extra transfer-button click after opt-in; one-direction-only and legacy/manual regressions |
| KNC-003 | Route automatic clipboard activity only through the focused/active eligible Viewer, independently of audio ownership. Prevent echo loops, duplicate tab writes, unrelated-session fan-out and background local overwrite. | Same-runtime and different-runtime Viewers, multiple tabs, actual host focus, hidden/inactive/no-target cases and simultaneous source changes |
| KNC-004 | Fence asynchronous results by target, Viewer connection, generation, consent revision and authenticated scope. Retire stale work on disable/blur/hide/disconnect/disposal/generation/logout; KNC-011 defines verified reconnect consent continuity. Report already-started uncertain writes without replay. | Delayed read/write races, disable/re-enable, target changes, fresh-state reconciliation and lifecycle negatives |
| KNC-005 | First qualify plain UTF-8 text up to 64 KiB with bounded buffers, server validation, empty-read no-op and explicit clear. No content in diagnostics or persistence; rich formats/files are not implicitly supported. | Chinese/emoji/multiline App and browser readback, exact byte boundary/oversize, malformed data, unchanged destination after rejection and unsupported-format cases |
| KNC-006 | Expose requested/effective modes, capabilities, permissions and visible manual fallback. Do not trigger permission prompts solely on focus or claim automatic success after denial/revocation. | Real first-run permissions and revocation; Chrome/Edge qualification and honest unsupported/untested browser states |
| KNC-007 | Add a visible clipboard integration panel and result matrix to the existing UAT workbench, with independent directions, active target, manual actions and content-free export. | Actual local/remote paste/readback and per-case evidence from a ready, managed editor; preserve visible frame statistics and distinguish not-run from passed |
| KNC-008 | Qualify exact artifacts and coexistence independently from historical PoC/manual clipboard evidence and audio acceptance. Finish automation before one consolidated human UAT. | Embedded/standalone, coalesced pointer/shortcut input and dialog focus, WSS/established WebRTC/fallback, audio coexistence when available, declared physical OS/browser matrix and separate actual embedding-host acceptance |
| KNC-009 | Extend new native component pins to text/plain, text/html and image/png, including alternate representations of one item, with a 2 MiB aggregate transaction limit in both directions. Validate atomically before destination mutation; retain KNC-001–008 policy and old pinned text-only compatibility. Exclude RTF, arbitrary MIME, file and directory copy. | Selected in [Issue #55](https://github.com/woodegg/remotexapp/issues/55); [rich clipboard contract](native-rich-clipboard.md) requires real per-format and combined paste/readback, bounds, no partial/stale updates, browser normalization, amd64/arm64 and consolidated UAT; implementation present; [candidate evidence and open observations](../tests/kasm-native/NATIVE-RICH-CLIPBOARD.md) recorded; human acceptance pending |
| KNC-010 | For a stable X11 clipboard selection advertising both file markers and a valid inline PNG, transfer only the bounded PNG bytes. Ignore file paths, file objects, URI lists and any alternate text or HTML in that selection. Use a 10 MiB aggregate transfer limit on new paired components and retain the 2 MiB and 64 KiB limits on the corresponding existing pins. Treat an oversized but verifiably unchanged local browser clipboard as ineligible for upload without disabling remote-to-local synchronization. Preserve local content on ownership or source conflict. | Implemented for the new component. Qualify staged file-plus-PNG and file-only selections, compare decoded pixels, exercise Chrome PNG readback above the transfer bound and follow with a new text copy in another Viewer. Verify bounds, race handling and no file/path exposure. |
| KNC-011 | Keep explicitly requested native clipboard directions on the same logical Viewer across reconnect to the same runtime generation and component with fresh accepted grants. A separate login-session header is optional; an observed optional login change still fences old consent. Retire old operations and offers, recheck browser permission and establish a fresh local baseline after focus. A host must render requested mode separately from active ownership and recovery or permission state. An automatic read snapshot invalidated by the browser is a temporary observation failure, not a content conflict. After a read-only deadline, retain the single-flight quarantine until actual settlement and then rebaseline under current eligible intent; never replay stale data or uncertain writes. A delayed snapshot at an already-captured baseline destination revision is preexisting and must not overwrite that baseline or turn a fresh local copy into a conflict. | Implemented for local UAT. Cut the Viewer transport, restart the Manager and verify same-generation recovery, focus pauses, independent Viewer or tab choices, no old payload replay and authorization loss on logout or runtime replacement. |
| KNC-012 | Report copied-to-local only after verified delivery. Bind normalized rich readback to an ephemeral browser-local write receipt where supported; otherwise require exact content equality. Never consume empty, stale or a distinct concurrent local copy as a successful normalized baseline. Uncertain writes are not replayed; requested directions remain intact and explicit source choice can resolve uncertainty. Keep receipt metadata bounded, private and out of remote representations, diagnostics and content budgets. Manual write without existing read permission reports write-accepted and never requests read access implicitly. | #111 / #107 / #112 development: deterministic post-write local-copy, empty/stale write, marker loss, normalization, permission/blur/off/timeout, rich/type/size bounds and real browser readback; browser/OS clipboard admission failures require separate environment attribution. |
| KNC-013 | Admit automatic uploads only against the observed native destination revision, checked before any clipboard-buffer or X11 ownership mutation. Advance revision before asynchronous snapshot discovery, including unsupported selections. Bound and correlate admission/acknowledgement, reject stale transactions atomically, fence timeout/late results, and retain explicit source choice. Never infer transaction identity from content equality or claim safe conditional automatic upload on an unsupported component. Incomplete native uploads must yield the shared X11 event loop, retain at most one bounded staged transaction per connection, and enforce an absolute deadline without partial mutation. Accept valid X11 INCR Replace and Append chunks; bound the resulting private requestor property, including existing units, before Xorg allocation. Native output must not wait on a slow recipient in the shared X11 event loop. Bound the per-connection outbox; reserve complete clipboard framing and retain at most one in-flight snapshot plus the latest pending selection. Advance receipt credit with a connection-bound standard Fence response without content-based deduplication. Enforce an absolute 120-second delivery-receipt deadline that pending selections and invalid receipts cannot extend; retire only the stalled connection and use existing authorized SDK recovery. | #119 development implementation, v4 build, portable regressions and18 scoped real X11/browser controls; [destination ordering design](native-clipboard-ordering.md). Full old-pair/shared-owner/cancellation/combined-fault/resource/natural/stress/final-artifact qualification remains pending. |
| KNC-014 | Distinguish write admission, browser-verified readback, independent native App delivery and later clipboard replacement. A browser may read its own write before a native Wayland selection is submitted; CDP focus/clicks are not compositor input admission. A no-SDK document does not exclude other documents, browser subsystems or OS writers. Isolate participants before assigning a cause; preserve newer copies and uncertain-write fences. Never claim durable global ownership, bypass native consent or use rewrite loops to conceal interference. | [Wayland no-SDK/served-SDK native controls](../tests/kasm-native/WAYLAND-CLIPBOARD.md), real concurrent-write regressions and [0.17.7 qualification](clipboard-0.17.7-release.md); original-host exclusive attribution remains unavailable. No SDK API or native runtime change. |

KNC-003 repair under development: [Issue #117](https://github.com/woodegg/remotexapp/issues/117)
records a stale upload-echo marker suppressing legitimate remote A-B-A. The
[strict reproduction](../tests/kasm-native/CLIPBOARD-ABA.md) asserts delivery and
no stale paste for text, HTML and PNG-plus-text. The assertions are now mandatory and pass in development, including delayed
offers and repeated cycles. Real Chrome/X11 old/new controls reproduce the
original loss and validate the repair; final-candidate qualification is pending.

KNC-007 control refinement (2026-12-01): snapshot both requested directions
before transferring focus to the Viewer. Focus can synchronously render SDK
state; that observation must not replace the user's pending dropdown choice.
Exercise both directions and explicit off through real mouse/keyboard input,
including after display restoration. Keep SDK permissions and actual clipboard
delivery/readback as separate checks; a completed UI callback alone proves
neither consent nor a successful transfer.

## Selected Core 0.15.0 — managed desktop self-recovery

Accepted and released 2026-10-21 in Core 0.15.0 / SDK 0.30.0.
[Implementation Issue #2](https://github.com/woodegg/remotexapp/issues/2) and
[release Issue #3](https://github.com/woodegg/remotexapp/issues/3) track delivery.
See the [scope and acceptance matrix](managed-desktop-self-recovery-release.md)
and [qualification, human acceptance and publication evidence](managed-recovery-0.15.0-qualification.md).
MSR-001–007 supersede the recovery restrictions of RTM-020–022 and BR-003 only
within the managed user-home scope described here; historical decisions remain
recorded below.

| ID | Requirement | Status | Verification required |
|---|---|---|---|
| MSR-001 | Classify managed user-home failures from typed lifecycle outcomes and verified ownership. A failed unit query or unavailable process observation is not a confirmed App exit: retain the running generation and retry observation; verify original PID/start time/UID/cgroup before accepting queued exit events. Background recovery must not require Viewer attachment; retain runtime ID, HOME, parameters, component pins and monotonic generation fencing. Normal stopped/vacant sessions retain on-attach policy. | accepted in 0.15.0; observation correction in #65 | Empty failed session with no Viewer, attached/stale Viewer, clean logout, vacancy, query failure/timeout, uncertain process and delayed-event regressions; isolated real-XFCE fault experiment |
| MSR-002 | Persist one authoritative retry budget/deadline and recovery intent before action; keep compatibility counters consistent through creating snapshots without using them as a second authority; use bounded backoff/cooldown and sustained-health reset. Manager restart, reboot, reconnect, concurrent triggers and clock changes cannot create duplicate attempts or an unbounded retry storm. | accepted in 0.15.0 | Scheduling, crash/write-failure, concurrency, persistence and clock tests |
| MSR-003 | Verified cross-boot recovery may recreate eligible desired-running failed managed desktops on locked resources. Missing/untrusted boot evidence, live applications and foreign ownership do not authorize replay. Manager startup clears previous-process Viewer counts before restoration; only current-process channels establish Viewer ownership. | accepted in 0.15.0; startup count correction in #62 | Boot-identity and ownership negatives, stale persisted Viewer count, interrupted recreation, both backends and separately recorded actual reboot |
| MSR-004 | Preserve populated or uncertain session components; expose their blocked reason and re-evaluate when safety conditions change. Uncertainty during monitoring, restoration, duplicate selection or upgrade recovery does not authorize cleanup/replacement or imply upgrade completion; log observation reason changes without persisting a false terminal failure. Do not kill processes by name or terminate a borrowed account bus. Existing persisted failures are not automatically cleared by a later liveness observation. | accepted in 0.15.0; observation correction in #65 | Surviving editor/helper, unreadable cgroup, empty-after-blocked, uncertain restoration/duplicate selection and bus ownership tests |
| MSR-005 | Recovery cannot override explicit stop, shutdown veto, unfinished upgrade or stale generation. Background events, attachment and manual retry share one serialized transition path. Ordinary component monitors must defer to a recorded boot-recovery transaction. | accepted in 0.15.0 | Stop/retry/attach races, shutdown-blocked, upgrade and stale-request tests |
| MSR-006 | Expose additive, non-sensitive recovery phase/reason/attempt/deadline diagnostics and a generation-guarded manual retry. Manual retry must not imply force, automatic budget reset or SDK compatibility breakage. | accepted in 0.15.0 | API/SDK/Console contract, permission, generation and real served Viewer tests |
| MSR-007 | Document durable-record compatibility and rollback before implementation acceptance. Qualify the exact candidate with both lifecycle backends, disposable real-App faults and human UAT; real reboot evidence is distinct from simulation. | accepted in 0.15.0 | Migration/strict decoding/atomic record tests, candidate evidence, real-host matrix and human acceptance |

## Core 0.14.2 — bounded managed session recovery

Requested 2026-10-02 after the standalone test host XFCE session leader exited
while VNC/gateway and helper processes remained. This is a new immutable patch
release; `v0.14.1` is not modified. Local `0.14.2-rc.1` UAT was accepted
2026-10-02; formal exact-artifact qualification is separate. See the
[recovery design and acceptance matrix](managed-session-recovery-release.md).

| ID | Requirement | Status | Verification required |
|---|---|---|---|
| RTM-019 | Detect loss of a session's readiness process without waiting for the entire cgroup to empty; serialize the terminal event by runtime ID and generation. Retain cgroup observation and managed safety reconciliation as independent fallbacks. | accepted for local UAT | Leader-loss fixture, real-host emptied-cgroup path, clean logout and Manager restart races |
| RTM-020 | For a managed user-home session, do not automatically stop a still-populated session component after its leader dies. Expose a durable failure requiring operator review, preserving unknown processes and HOME. | accepted for local UAT | Unsaved document/child-process fixture and no-stop assertion; surviving-child branch not reproduced on the real host |
| RTM-021 | If the old managed user-home session component is fully inactive and there are no attached clients, permit an on-attach session-only relaunch on the pinned runtime. Persist and limit attempts to three per ten-minute window; do not automatically force, replace the server, change App/Core pins, or renew on a failed attach. | accepted for local UAT | Real Viewer reconnection, generation/attempt persistence, exhaustion, rollback and concurrent attach |
| RTM-022 | Scope this patch to managed user-home session failure. Gateway/VNC/server repair and resource-runaway enforcement require a separate host policy and fault matrix; do not infer permission to kill live applications from a timeout or CPU spike. | deferred | Separate resource-policy design and pressure/kill tests |

## Accepted Core 0.14.0 — standalone/runit and selected-user deployment

Locked 2026-09-30 for the next Core release after 0.13.1. See the
[design and acceptance contract](standalone-runit-release.md). Implementation,
standalone test host exact-RC.6 E2E and human UAT were accepted 2026-10-01 for stable
0.14.0 publication. Formal `v0.14.0` was published 2026-10-01. No host reboot
was approved, so boot persistence remains unverified; publication is not a new
sandbox deployment.

| ID | Requirement | Status | Verification required |
|---|---|---|---|
| RUN-001 | Add an explicit `systemd` (default) or `standalone` lifecycle backend. Preserve existing systemd runtime ownership, API, SDK and App Package ABI. Reject unsupported/mismatched backend state; do not auto-detect from command availability. | locked | Both-backend unit/integration and Ubuntu 26.04 regression |
| RUN-002 | Standalone must start, supervise, stop and adopt pinned VNC, gateway, server Driver and session services without systemd, preserving generation, identity, graceful shutdown and bounded descendant cleanup. Stop and observed clean/failed session exit must reclaim each verified empty component cgroup before publishing terminal state, including old empty leaves found at Manager startup, so repeated Apps do not exhaust `cgroup.max.descendants`; populated or replaced leaves must not be removed. Normal App exit and stop-session must not be defeated by runit's default auto-restart. | locked | Real process fault/adoption/shutdown matrix, natural App exit with server retained, repeated launch/stop under bounded cgroup quota |
| RUN-003 | Make private runtime/socket roots and borrowed account D-Bus independent of systemd user-manager creation. Enforce non-root same-UID ownership, safe path/mode checks and generation-qualified stale socket/PID rejection. | locked | No-systemd host, foreign path/PID, bus fault, reboot tests |
| RUN-004 | Provide non-systemd preflight, immutable release staging, and an exact foreground Manager command contract for an installation-time selected existing UID. The standalone test host project owns its trusted host launcher, runit service, installation, activation and rollback playbook. Manager/Apps never switch UID from client/API requests or run as root; service activation is explicit. For systemd selected-user installation, preflight must reject a user manager carrying another UID's runtime, D-Bus or PulseAudio socket environment. | locked | `sandbox` UID on standalone test host, no-sudo, install/rollback, service-state preservation; Ubuntu 26.04 cross-user environment fixture |
| RUN-005 | Keep Manager restart adoption, boot-aware recovery, idle/lease, stop-session/stop-instance, refusal/enforcement and upgrade semantics coherent across backends. A required standalone component loss must immediately reconcile a managed registration after scoped teardown (or report failure if teardown fails); never report `running` with a stopped runtime until the safety sweep. Disable or separately implement the privileged Manager-service restart helper in standalone mode. | locked | Crash, VNC/gateway/server/session component failure, upgrade, reboot and rollback matrix |
| RUN-006 | Gate acceptance on every enabled App's actual Viewer/input/clipboard/control E2E on standalone test host plus clean Ubuntu 26.04 systemd regression, including cold first-start and retry of selected-user XFCE, selected-user installation and platform-service coexistence. | locked | Exact-artifact, real-host evidence and human UAT handoff |
| RUN-007 | Keep standalone test host dependency installation, runit/account-bus provisioning and platform boot hook under the standalone test host project's ownership; RemoteXApp documents and validates prerequisites without modifying unrelated services. A static Core candidate must prove absence of ELF interpreter/dynamic dependencies for every claimed static executable; declare Kasm and graphical App dependencies separately. | locked | Host handoff, ELF checks, before/after inventory, exact-artifact lifecycle/browser and reboot evidence |
| DEP-017 | Allow an administrator to configure the default `xfce-user-desktop` fixed X display, RFB port and gateway port for a host. Validate collisions and pin the chosen allocation; do not expose per-instance/client overrides or change geometry/resize policy. | locked | Occupied `:1` on standalone test host; nonconflicting fixed display, restart/upgrade/rollback |

## Runtime idle lease and SDK Coordinator — planned 2026-09-18

Additional scope approved 2026-09-18: **RTC-007**, Console/kiosk Coordinator
panel. Show coordination mode, local Tab identity, observed peer eligibility,
runtime/generation, local/remote interest counts, renewal leader, latest lease
receipt and local renewal schedule, plus bounded recent takeover/lease/error
events. Read-only inspection must not acquire interests, renew leases or alter
elections. Refresh while open, stop UI timers when closed. Use content-free
metadata, not App parameters, credentials or control descriptors. Status:
deployed locally as Core 0.13.0-rc.3 / SDK 0.29.1; human UAT accepted 2026-09-18.
RTC-005/006 remain deferred.

Locked on 2026-09-18 for Core 0.13.0-rc.2 / SDK 0.29.0 development, testing and
local loopback 1991/2992 UAT deployment in the [next release train](next-release-train.md).
Implementation and the eight-App lifecycle suite are complete; human UAT was
accepted for RC.3 on 2026-09-18; formal 0.13.0 publication is authorized. The table retains the acceptance obligations. See the
[design and acceptance plan](runtime-coordinator-release.md).
Verification: [candidate suite](private-history.md)
and [two-local-endpoint deployment](private-history.md).

| ID | Requirement | Status | Verification required |
|---|---|---|---|
| IDL-001 | Provide an authenticated, App-neutral runtime idle-lease renewal using the effective pinned idle timeout. Support managed and anonymous runtimes within their existing allowed policies; no Viewer, synthetic input, template edit or Driver hook is required. Return current identity/generation, policy and renewal/deadline outcome. | accepted | API/auth, all policy modes, all shipped Apps and no-RFB cases |
| IDL-002 | Separate lease from RFB heartbeat and attachment count. A valid renewal postpones vacancy only; never launch/revive an App, override explicit stop/desired state, cancel blocked shutdown or prevent natural exit/logout. Reject stale generations and incompatible lifecycle states. | accepted | Stop, exit/logout, blocked/force, restart/upgrade and delayed request matrix |
| IDL-003 | Serialize renewal and idle shutdown; invalidate old timer callbacks using timer identity/epoch and deadline checks. Never add another full timeout after a lease deadline. Retain existing Manager-adoption grace semantics without durable client claims; do not resurrect leases after runtime replacement. | accepted | Controlled callback races, expiry boundary, adoption and replacement tests |
| IDL-004 | Add SDK one-shot renewal and opt-in automatic renewal independent of Viewer connection. Expose errors/deadlines, bound requests and retries, stop on release/terminal identity change, and preserve default behavior when disabled. | accepted | Disconnect, reconnect exhaustion, cancellation, permission/network failure and cleanup |
| RTC-001 | Add optional RemoteXAppCoordinator for one server and multiple Viewers, sharing status monitoring and explicit keepalive interests. Merely tracking/listing a runtime must not keep it alive. Preserve standalone Manager/Client APIs. | accepted | Shared polling, observe-only, opt-in/off and existing SDK regression |
| RTC-002 | Coordinate same-origin, same-storage-partition Tabs within one login scope. Deduplicate interests, permit safe transient duplicate renewals, isolate releases, and bound stale records. Hidden or RFB-disconnected does not mean released; freeze/crash ambiguity and limits must be explicit. | accepted | Two-Tab use, close/crash, hidden/frozen leader, takeover, resume and repeated registration |
| RTC-003 | Namespace records by server identity including base path and login scope, runtime ID and generation. Discard stale responses and invalidate old-generation interests on lifecycle changes. Current host application integration remains single-server; Viewer input/clipboard remains independently owned under CLP-018. | accepted | Identity collision, logout, late response, restart/upgrade and Viewer-local clipboard regression |
| RTC-004 | Define and test ownership cleanup and migration: disconnect retains an explicit interest; release/destroy removes only owned interests; last release stops renewal without stopping the App. Provide single-server integration examples, rollback and honest browser-background guarantees. | accepted | Reference cleanup, no extra expiry grace, standalone/coordinated coexistence and real-browser acceptance |

RTC-004 provider handoff: [host application Coordinator migration](host-runtime-coordinator-migration.md)
defines staged adoption, per-window ownership, on-attach generation handling,
logout/upgrade cleanup and the downstream acceptance matrix. It documents
existing contracts; host application implementation/acceptance is not claimed complete.

Follow-up requirements are recorded in [release pending](release-pending.md),
outside this train:

| ID | Requirement | Status | Verification required on promotion |
|---|---|---|---|
| RTC-005 | Extend the same Coordinator to concurrent servers with independent authentication, state, renewal and failure handling. No current host application multi-server migration or switching UI. | pending | Two-server identity/auth isolation and partial failure |
| RTC-006 | Support a host application/native/background-service owner when runtime keepalive must survive suspension of every browser Tab; define bounded ownership and release rather than promising browser immortality. | pending | Browser termination, owner crash, logout and lease expiry |
| AUD-001 | Integrate server/user-scoped shared audio with one bidirectional playback/microphone connection per server per client coordination scope. Preserve independent audio/runtime lifecycles; explicit microphone target, no focus-driven rerouting or duplicate playback. | pending | Audio owner handoff, permissions, mic routing, reconnect and failure isolation |

## Boot-aware runtime recovery — locked 2026-09-14

**Published 2026-09-14:** BR-001–006 implementation is in formal `v0.12.2`
at `c1cecabe076e`; SDK/Apps unchanged. All eight final-archive E2E suites and
test-host-a production seven-App Manager/runtime checks passed. BR-006 is directly
observed: existing remote storage ENOTCONN is logged while Manager remains healthy.
**BR-005 target container reboot acceptance is still pending new approval.**
No reboot after the operator's restriction; remote storage functional tests are
skipped during maintenance. See [evidence](private-history.md).
Publication is not new human UAT or acceptance of the unexecuted target gates.

**Scope addition — BR-006, 2026-09-14:** operator approved the storage-startup
repair and a new release. An unavailable configured document directory reports
an error without terminating Manager startup. Retain the explicit allowlist;
retry availability on actual file requests so recovery needs no Manager restart.
Reject unavailable/outside files before Driver execution; do not fall back to
parent/default directories. Durable managed records validate parameter syntax
without requiring the document to be online. Invalid configuration remains fatal.
Test missing/disconnected/stalled storage with local fixtures; skip real
remote storage tests during maintenance. Include this in unpublished 0.12.2.

BR-001–005 / U26-06 are approved for implementation, new release and test-host-a
production restart/reboot testing. Preserve ordinary failure/stop/refusal
semantics; restore only proven eligible cross-boot runtimes, preserving pins,
profiles and post-cutover identity with newer generations and existing session
activation. Require durable intent, safe cleanup, local regression and actual
container reboot evidence. Completed/Viewer-cancelled shutdowns are not pending
refusals; all independent desired-state and failure guards still apply.
[Complete requirements and design](boot-recovery-release.md).
This supersedes U26-06's earlier deferral, not the other deferred U26 features.

## Ubuntu host compatibility — locked 2026-09-14

**Published and closed 2026-09-14:** formal GitHub Latest `v0.12.1`, commit
`0300acdfd003`, SDK `0.28.0`, Mousepad `4.0.1`. The accepted bounded scope is
released; seven exact-archive E2E suites and eight Mousepad checks passed.
Native clean 26.04/Qt6/Mousepad 0.7 and full-host reboot remain unverified,
not retrospectively accepted tests. No deployment or workaround retirement.
See [publication evidence](private-history.md).
The development table and authorization records below are historical;
U26-06/09 remain deferred.

2026-09-14 operator UAT **accepted**; formal stable `0.12.1` publication
authorized, with SDK `0.28.0` and Mousepad `4.0.1` unchanged. U26-01–05 and the
U26-07/08 documentation scope are accepted for release. Native clean 26.04,
Qt6 and whole-host reboot remain unverified qualifications; the historical
development status column below is not a claim of target-specific acceptance.
See [acceptance evidence](private-history.md).
U26-06/09 remain deferred. Publication does not authorize deployment.

Development/testing approved for Core `0.12.1-rc.1`, Mousepad `4.0.1`; SDK
`0.28.0` unchanged. Scope lock is not implementation/UAT acceptance. See
[design and verification gates](ubuntu-host-compatibility-release.md).
No deployment, live runtime replacement or publication is included.
Implementation and scoped local tests are complete; native clean-host and UAT
acceptance remain pending. [Recorded results/limits](private-history.md).

| ID | Locked disposition / requirement | Status | Verification |
|---|---|---|---|
| U26-01 | Use machine-readable IBus readiness without formatted language lookup; preserve real engine/protocol checks, 500ms probe limit, total startup deadline, cancellation and cleanup. | implemented; acceptance pending | Slow formatted-query, failure/cancellation fixtures and local seven-App launches passed; fresh 24.04/26.04 pending |
| U26-02 | Document Ubuntu toolkit-specific input dependencies and provide explicit check/package-list preparation; no APT from Core. GTK3/GTK4 and Qt are tested separately; ACK is not document delivery. | implemented; acceptance pending | Module-negative checks, actual local modules and Mousepad document readback passed; native 26.04/Qt6 pending |
| U26-03 | Mousepad 4.0.1 permits Mousepad and Org.xfce.mousepad under existing full-name normalization, without wildcard authorization; immutable upgrade from upstream and sandbox variant. | implemented; acceptance pending | Both class identities/readback, wrong focus, generations and version-selection upgrade fixtures passed; native/downstream archive gate pending |
| U26-04 | Check capabilities as the runtime user: account services where required, real Python imports, native/input libraries, pidfd operations against an owned child, and `xdpyinfo` for X11 readiness. Include `x11-utils` in the Ubuntu Core package list for all App selections. Separate static checks from explicit live acceptance; add clean 24.04/26.04 matrix. | implemented; acceptance pending | 12 dependency tests, actual user checks and staging passed; fresh-host packaged E2E pending |
| U26-05 | Preserve a bounded safe startup stage in existing error responses; new structured error fields/allocated failure IDs and cleanup APIs remain deferred. | implemented; acceptance pending | Service/Driver stages, bounded cancellation, private-output/stale-generation rejection and paired status revisions passed |
| U26-06 | Review boot-aware restoration as a separate future change. This train preserves explicit recovery and no replay after offline App failure. | deferred | Manager-only restart and whole-host reboot must remain separate acceptance cases |
| U26-07 | Document Manager/transport/App health separately without changing health HTTP semantics; new counters/Console dashboard deferred. | documented | Operations guide and seven-App mixed-state API checks |
| U26-08 | Document optional explicit managed-desktop registration, stable caller-selected ID and safe repeated provisioning; no automatic desktop or fleet-specific naming in Core. | documented | Operations guide, existing managed-create tests and disposable XFCE registration/recovery |
| U26-09 | Managed rename/display-label feature remains outside this repair train; document stable IDs instead. | deferred | Future transactional rename design required |

## Core-owned session services — locked 2026-09-13

Repaired candidate `0.12.0-rc.2` passed automated tests and operator UAT on
local loopback 1991/2992. Formal stable `0.12.0` GitHub publication is authorized
on 2026-09-14; endpoint alignment is not included. bwrap and all
sandbox isolation work are explicitly outside scope. See
[requirements, design and test matrix](session-services-release.md).
Operator clarification: no compatibility with the old internal architecture.
Use a clean stopped-system cutover; preserve public API/SDK behavior and
persistent application data, not old runtime identity or live connections.

All automated gates and both local deployments passed; human UAT is accepted.
See [acceptance/promotion provenance](private-history.md).
See [current candidate evidence](private-history.md)
and [measured overhead](../tests/performance/core-session-services/README.md).

SVC-010 follow-up: the operator requested per-App restart/upgrade/service-fault
state transitions with API assertions. This expanded dynamic-state run has
finished with failures; previous common-fixture passes do not stand for every App/state
combination. See [matrix scope](../tests/session-services/README.md).
The original rc.1 run failed; [SVC-F01–09](session-services-dynamic-validation.md)
record the findings and repaired validation. These failed runs are historical;
the repaired rc.2 implementation is now human-accepted.

2026-09-14: rc.2 repairs passed all seven-App dynamic matrices (361 checkpoints,
2,235 HTTP assertions), final real-App/Viewer/API and cutover gates, P16 resource
limits, release-ci, 20 shuffled Go/Node repetitions and fuzzing. Both local
endpoints passed deployment and served-Viewer checks; the desktop was upgraded
gracefully to generation 3. Operator UAT acceptance completes the train's
behavioral acceptance; publication uses a separately verified clean stable artifact.

| ID | Requirement | Status | Verification |
|---|---|---|---|
| SVC-001 | Core supervisor owns private D-Bus/IBus/Unicode lifecycle inside the existing session unit; Driver owns application/WM behavior only. | accepted | No duplicate startup or Driver service cleanup |
| SVC-002 | Private services belong to session generation, survive Manager restart and stop with session; user-home account D-Bus is borrowed and never stopped. | accepted | runMode/lifetime, borrowed-bus and actual XFCE saved-session restore tests |
| SVC-003 | Finalize HOME/XDG/display/authority and bus environment, require bounded protocol readiness, and roll back only resources owned by a failed attempt. | accepted | Startup failure, environment and socket identity matrix |
| SVC-004 | Detect Driver/canonical App exit separately from infrastructure liveness; apply existing early idle action exactly once. | accepted | App exit/logout with surviving helpers |
| SVC-005 | Retain services during graceful/blocked shutdown; clean them after App exit, with bounded whole-session force cleanup and unchanged host policy. | accepted | Refusing hook, unsaved documents, blocked/forced stop |
| SVC-006 | Distinguish input and bus failures, report unavailability without silent bus replacement, text replay or unrequested destructive App restart. | accepted | Individual service failure and degraded operation |
| SVC-007 | Adopt new-architecture supervisor/App/services after Manager loss; use authoritative runtime state, preserve terminal failures, resume bounded startup and reject stale generations even before on-attach activation; retain coherent pins and restart versus upgrade semantics; no old-runtime adoption. | accepted | Repaired per-App crash/adoption/upgrade matrices, concurrent requests and deployed runtime upgrade |
| SVC-008 | Preserve getConnections, EXP-007 canonical App environment, control/actions and SDK contracts with separate validated application/service identities. | accepted | Actual protocol queries and environment/control readback |
| SVC-009 | Mandatory Core-owned launch for all seven packages; remove old Driver-owned paths and use a controlled stop-and-switch cutover preserving persistent data/configuration intent, with no legacy compatibility branch. | accepted | Clean cutover, old-contract rejection, interruption/recovery and seven-App tests |
| SVC-010 | Require clean-cutover/new-architecture fault tests, public API and real-App regression, measured overhead and UAT; exclude legacy compatibility and bwrap gates. | accepted | Repaired dynamic matrices, exact-package real Viewer/App and saved-XFCE-session suites, P16, release-ci/nightly, both local deployments and operator UAT accepted |

## Connection readiness mask — locked 2026-09-13

| ID | Requirement | Status | Evidence |
|---|---|---|---|
| SDK-005 | Default-on per-Viewer connection mask; constructor boolean `connectionMask`, live `setConnectionMaskEnabled(boolean)` and declarative `no-connection-mask`. | accepted | [Formal alignment](private-history.md) |
| SDK-006 | Uncover only after connected transport, current-generation ready app and painted framebuffer. Handle reconnect, timeout, failure, cancel, stale callbacks and disposal; block remote UI input while visible, retain existing SDK connection semantics and never stop the app on mask cancel. | accepted | [Formal alignment](private-history.md) |
| CON-011 | Default-on independent mask toggle in each Console/kiosk Viewer, without reconnect or exposure-policy changes. | accepted | [Formal alignment](private-history.md) |

This file is the durable requirements register. Keep identifiers stable,
update status when behavior ships, and link material design or test evidence.
New requirements start as `proposed`; only accepted automated and human
evidence may move a deployment-sensitive requirement to `accepted`.

Status values are `proposed`, `implemented`, `accepted`, `deferred`, and
`superseded`. A superseded entry remains as history and links its replacement.

## Release train: LightView hibernation wakeup

### Follow-up: suspended Viewer recovery (LTV-013)

| ID | Requirement | Status | Verification |
|---|---|---|---|
| LTV-013 | A Viewer attaching to a live but hibernated LightView must see a usable page without an explicit `openUrl`. App Package ABI V1 may declare paired, bounded first-attach/last-detach hooks. The first hook verifies the same-UID socket and PID, saves the native idle interval, inhibits hibernation while viewers remain, and wakes from `last_committed_uri` (safe blank fallback) before admitting the Viewer. The last hook restores the saved interval; Manager restart treats all prior viewers as detached. Existing runtime generation and immutable package pinning remain authoritative. A failed wake fails attachment, not the whole runtime. No SDK-specific LightView branch or sandbox deployment is included. | accepted | `make check`, race tests, deterministic native-socket/Core tests, 19-scenario isolated real-browser E2E, and [both local deployed endpoints](private-history.md) passed 2026-10-02; human UAT accepted and formal publication authorized 2026-10-02. |

Added 2026-09-29 as App-only **LTV-012**. In Lightview 0.1.10 the WebKit engine
can hibernate after inactivity while the main PID, window and control socket
remain alive. test-host-k reproduced App 1.0.10 rejecting `openUrl` before native
`open` could wake it; an isolated experimental Driver completed the real Manager
action after waking. Target App Package `1.0.11`; deploy only to local loopback
1991/2992 for UAT. Core, SDK, host Lightview and sandbox environments are
outside this release scope.

| ID | Requirement | Status | Verification |
|---|---|---|---|
| LTV-012 | Let `openUrl` wake a verified hibernated LightView. Accept only `ready` or `suspended` before dispatch; preserve socket ownership, PID, URL and ready-field checks. Send native `open` once, wait through bounded recovery, then require ready status and completed navigation. Failed/untrusted states still fail closed. Do not wake read-only status, change memory policy or restart the runtime merely to navigate. | implemented | Deterministic state/identity tests, 18-scenario isolated exact-package real-browser E2E, and both local deployed Viewer/Manager wakeup checks passed. Formal [release](private-history.md) published; human UAT not separately claimed. See [local evidence](private-history.md) and [publication evidence](private-history.md). |

See the [train](lightview-app-package-release.md)
and [design](lightview-app-package-release.md#hibernation-wakeup-ltv-012).

## Release train: LightView optional memory protection

Added 2026-09-24 for [Issue #8](private-history.md).
Target LightView App Package `1.0.10`, with no Core/SDK change. Locked 2026-09-24
for implementation, testing and local 1991/2992 UAT as unpublished `1.0.10`.
Driver implementation and automated/local verification are complete. The operator
authorized formal promotion on 2026-09-24; the formal release is published and verified.
The operator confirmed memory protection is optional; its disabled
state is not a fault to investigate. LTV-011 supersedes the mandatory fixed
termination-threshold acceptance rule of LTV-009/010 when implemented, without
rewriting their accepted records or immutable artifacts.

| ID | Requirement | Status | Verification |
|---|---|---|---|
| LTV-011 | Decouple LightView control operations and readiness from optional memory protection. Disabled protection or a changed termination threshold must not block startup, navigation or graceful quit. Keep the template's low-memory launch default, socket/PID/protocol security, navigation readiness and URL/result checks; quit must not require a ready navigation engine. Do not override user choices, label intentional protection-off as degraded, or report a configured threshold as a live enforced value. Preserve lifecycle, host enforcement and immutable-package integrity. Deliver a new App Package without Core/SDK changes. | accepted | Formal lightview-v1.0.10 published and verified after operator promotion approval. Coverage: reproduced Issue #8 with deterministic socket states and captured native commands; tested a newly built/sealed candidate through real Manager actions without editing installed releases; covered on/off, alternate thresholds, toggles/recovery, startup, repeated openUrl, graceful stop, restart/upgrade, security/tamper rejection and two 17-scenario real-browser runs. Hosted Verify and public-download byte comparison passed. |

See [train scope](next-release-train.md) and
[design/test boundaries](lightview-app-package-release.md#optional-memory-protection-ltv-011).
Automated qualification and both local deployments passed:
[LTV-011 evidence](private-history.md).
The later formal publication request accepts promotion of this tested candidate;
no separate interactive human-UAT result is claimed.
See [formal publication evidence](private-history.md).

## Accepted release train: LightView capability-based compatibility

Added and locked 2026-09-18 by the operator's implementation and formal App
publication request. Target `lightview@1.0.9`; Core `0.13.0` and SDK `0.29.1`
unchanged. No endpoint deployment. LTV-010 supersedes only the exact host-version
policy in LTV-007/008/009; their immutable published artifacts remain unchanged.

| ID | Requirement | Status | Verification |
|---|---|---|---|
| LTV-010 | Remove Lightview executable version/banner gating. Determine launch compatibility from the existing flags, owned process/window/socket, bounded control protocol and required readiness fields. Preserve mandatory low-memory mode, 384 MiB pressure target, 3072 MiB per-worker threshold, ready engine state, positive worker generation, shared persistent profile, openUrl and six-hour vacancy policy. Reject missing/incompatible capabilities; do not infer that arbitrary future programs are certified, install upstream updates, loosen host trust or change Core/SDK. Publish a new immutable App Package, never overwrite an existing version. | accepted | [Candidate evidence](private-history.md): launcher fixtures, negative capability probes, 15 exact-package live scenarios on formal upstream 0.1.9 and source/race/coverage/vulnerability gates passed; [formal publication verified](private-history.md), no deployment or separate interactive UAT claim |

## Accepted release train: LightView host compatibility 0.1.8

Added and locked 2026-09-18. This is an App Package-only change; Core `0.12.2`
and SDK `0.28.0` remain unchanged. The operator directly authorized complete
validation and formal GitHub publication. No endpoint deployment is authorized;
sandbox deployment belongs to the sandbox project.

| ID | Requirement | Status | Verification |
|---|---|---|---|
| LTV-009 | Add immutable `lightview@1.0.8` and accept exactly formal Lightview 0.1.8, retaining fail-closed rejection of older and unknown versions. Preserve mandatory `--low-memory`, but validate the upstream 384 MiB pressure target, 3072 MiB last-resort WebKit-process threshold, ready engine state, and positive web-process generation. Prove that soft and hard WebKit reset preserve the LightView PID, GTK window, private socket identity, and profile data while replacing page-bound state. Keep recovery commands on the trusted same-UID socket: do not expose reset, mode, version, telemetry, or raw automation as new Manager actions. Preserve `openUrl`, connection metadata, Viewer behavior, and the six-hour lifecycle. | accepted | [Formal publication evidence](private-history.md) after exact upstream provenance, deterministic package, 15-scenario RemoteXApp E2E, nine upstream integrations with corrected completion wait, and source/race/coverage/vulnerability gates |

## Accepted release train: LightView host compatibility 0.1.7

Added 2026-09-17. This is an App Package-only change; Core `0.12.2` and SDK
`0.28.0` remain unchanged. Test-environment deployment, human UAT and GitHub
publication require their normal later gates. Sandbox deployment belongs to
the sandbox project.

| ID | Requirement | Status | Verification |
|---|---|---|---|
| LTV-008 | Add immutable `lightview@1.0.7` and accept exactly the formal Lightview 0.1.7 executable, retaining fail-closed rejection of 0.1.6 and unknown versions. Record and verify the annotated tag, public archive checksum and installed binary identity. Reconcile the upstream delta: normal images remain enabled under mandatory `--low-memory`; prompt-free downloads use the runtime user's standard Downloads directory, never overwrite an existing filename, and are not exposed as a new Manager action. Preserve the existing private socket, readiness, `openUrl`, profile and six-hour lifecycle contracts. | accepted | [Formal publication evidence](private-history.md) after exact upstream verification, deterministic package, 14-scenario RemoteXApp E2E, upstream seven-test integration, and source/race/vulnerability gates |

## Accepted release train: LightView shared browser App Package 1.0.0

Locked and accepted 2026-09-16 for App Package `1.0.0`; Core `0.12.2` and SDK
`0.28.0` remain unchanged. Local loopback package-only UAT passed and formal
independent App publication is authorized.
See [the release design](lightview-app-package-release.md).

| ID | Requirement | Status | Verification |
|---|---|---|---|
| LTV-001 | Add an independent App Package with exact ID `lightview` and a separately versioned immutable Driver. It uses the existing anonymous singleton-persistent pattern: `runMode: shared`, `profileRef: default`, session activation on first attach, complete `stop-instance` after six detached hours, and persistent WebKit website data across runtime recreation. | accepted | Package contract, multi-Viewer singleton, profile persistence and vacancy lifecycle E2E |
| LTV-002 | Use a dynamic 1280×720 framebuffer, depth 16, 5 FPS, client resize, Matchbox and Core-owned session services. Every launch includes mandatory LightView `--low-memory`; neither instances nor callers may disable it or override its memory target. Treat its 384 MiB WebKit per-process memory-pressure target as advisory, not a hard cap, and accept its documented media/WebRTC/WebGL/accelerated-canvas reductions. Accept a bounded `startUrl` limited to HTTP, HTTPS or exactly `about:blank`; do not expose private browsing as an override for the shared persistent template. Preserve RemoteXApp IME and clipboard behavior. | accepted | Manifest lock, native `status` low-memory fields, disabled-feature probes, visible-window, resize, raw/IME input and clipboard E2E |
| LTV-003 | Start LightView with an explicit Unix socket beneath the private runtime directory and publish `{protocol:"lightview-json-v1",transport:"unix",socketPath}` only as bounded private CONN-001 application metadata. `getConnections()` and the SDK return it only for the current ready generation. Do not allocate a TCP control port, proxy the socket, expose it in public instance/status APIs, or add a LightView-specific Manager/SDK branch. | accepted | Descriptor privacy/auth/generation/adoption tests plus real same-UID socket connection |
| LTV-014 | Supersede the socket-location part of LTV-003/004 for LightView App Package 1.0.15: use the Core-reserved `REMOTEXAPP_APPLICATION_SOCKET` below its short private socket runtime. New runtime component pins record this generic capability; old pins neither expose nor clean this endpoint. Remove the reserved flat socket only after the owned session/units stop, including crash cleanup; unknown files still block directory retirement. Require the capability before starting the new package. Keep process/UID/generation checks, private metadata and the package-owned protocol; add no LightView-specific Manager or SDK adapter. | In development | Long-state real Unix bind RED/GREEN; systemd/process environment and old-pin fences; crash/unknown-file/failed-stop regressions; exact-artifact Viewer/control/hooks/shutdown qualification pending; [#120](https://github.com/woodegg/remotexapp/issues/120) |
| LTV-004 | Ready requires the canonical LightView process, a visible `lightview` window, an owned Unix socket in the expected private runtime directory, and a successful native `status` exchange whose returned PID matches the launched process. Fail closed on stale, replaced, foreign-owned, unreachable or mismatched sockets; remove only the exact owned socket during shutdown/recovery. | accepted | Real launch, PID/window/socket identity, stale-crash recovery, substitution and cleanup matrix |
| LTV-005 | Provide a package-owned bounded `openUrl` action using LightView's native `open` command with HTTP/HTTPS validation and current-generation checks. Full socket commands, especially `eval`, remain available only to trusted local same-UID Agents through the returned descriptor; RemoteXApp never exposes a generic remote-eval action. Graceful shutdown uses native `quit`, followed by existing bounded host enforcement if it refuses or exits incompletely. | accepted | Action validation, navigation/readiness, local-agent control, unauthorized UID, shutdown and timeout tests |
| LTV-006 | Pin and document a supported LightView release and host dependencies separately from the RemoteXApp package. Acceptance requires package-only install/activate/rollback without rebuilding Core, package tests, clean release gates, real browser/Viewer/control tests, Manager restart adoption, ordinary restart versus upgrade-and-restart, failure recovery, six-hour vacancy simulation, persistent-profile continuity and human UAT before publication or deployment. | accepted | [Local UAT](private-history.md) and [publication](private-history.md) evidence |
| LTV-007 | At release-train lock, resolve the latest formal non-draft, non-prerelease `woodegg/lightview` GitHub release, review its complete behavioral/dependency/security delta, verify its public artifact and checksum, and pin that exact version in a newly versioned immutable LightView App Package. Never build or run against a moving `latest` reference or an open-ended compatibility range. The current resolved target is Lightview `v0.1.6` with `lightview@1.0.6`; reconcile low-memory media behavior and required WebKitGTK/GStreamer dependencies, then require complete local Viewer/control/profile/lifecycle/recovery plus sustained real-media E2E and human UAT before publication or deployment. | accepted | GitHub release provenance/checksum, package contract and deterministic archive, local 1991/2992 exact-artifact E2E, media playback duration and human UAT |

## Release distribution and downstream use

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| REL-001 | Source, release archives, and immutable system installations retain Apache-2.0 project notices plus bundled-dependency licenses and corresponding noVNC source. | implemented | Release metadata, package, installer, and installed preflight gates |
| REL-002 | Every release tag exactly matches `VERSION`, changelog target, SDK metadata, and vendored noVNC provenance. | implemented | `scripts/check-release.mjs` and tag workflow |
| REL-003 | A release produces a deterministic Linux archive and SHA-256 checksum from committed, module-locked inputs; the artifact never downloads runtime code. | implemented | `make package-release` |
| REL-004 | A merge to `main` cannot publish automatically; an exact immutable version tag repeats the release gate before GitHub publication. | implemented | `.github/workflows/release.yml` |
| REL-005 | Downstream browser projects use the stable same-origin `/sdk/index.js`; generated assets and the private npm package are not public API. | implemented | `docs/integration-guide.md` |
| REL-006 | `user-home` may leave preview only after dedicated-account deployment E2E and human UAT are recorded. | accepted | Automated deployment evidence and human UAT accepted 2026-08-27 |
| REL-007 | The release branch and host expose no obsolete transport/input PoC code, runtime data, or listeners; accepted regressions remain under `tests/` and removed source remains recoverable from Git history. | implemented | rc.13 repository and host cleanup |
| REL-008 | Tracked source, reachable Git history, and release archives are checked for credentials and private environment identifiers before publication. Current public documentation additionally rejects operational disclosures; historical copies require separate exposure assessment and are not erased by a source edit. Native C/C++ builds normalize source/debug paths at compile time, including assertion and __FILE__ strings that survive debug stripping. Rebuild and requalify affected immutable components; do not rewrite a qualified binary to sanitize it. | implemented | `scripts/check-sensitive-data.sh`, public documentation gate, package gate, and Gitleaks CI |
| REL-009 | Portable CI and release builds use exact Go `1.27.4`; source plus every packaged Go binary fail closed on reachable known vulnerabilities. | implemented; renewed qualification and human UAT pending | #67 security-pin update for GO-2026-6859 on 2026-11-20; source/binary scans and renewed candidate qualification |
| REL-010 | Fast verification enforces the measured Go and SDK coverage floors with Xvfb/xclip/Clipman dependencies present; scheduled reliability runs race, shuffled repeat, and bounded fuzz checks, while candidate acceptance retains synthetic and target-like real-App E2E. The repeated Go package run has an explicit bounded aggregate timeout covering all repetitions; retain per-case deadlines and assertions. Missing integration dependencies must not silently redefine the coverage baseline. | accepted | Hosted Verify/Candidate runs, exact candidate E2E, and [`development-quality-0.5.2-stable-acceptance.json`](private-history.md) |
| REL-011 | A release archive is built once by the candidate workflow and identified by full commit plus SHA-256. Human UAT and target-like E2E use that candidate, and an exact tag may only publish the unchanged candidate bytes. | accepted | Candidate SHA-256 verification and [`development-quality-0.5.2-stable-acceptance.json`](private-history.md) |
| REL-012 | Every third-party GitHub Action is pinned to a full commit SHA. Release automation rejects lightweight tags, tag/version disagreement, absent same-commit candidates, and evidence that a tag previously ran at a different commit. | accepted | Workflow audit, immutable `v0.5.2-rc.1`, and release dependency regression |
| REL-013 | New candidate, integration, UAT, publication, alignment, security, and audit evidence uses the versioned v1 envelope; current source identities are generated from canonical metadata rather than manually copied. | accepted | `tests/evidence/`, `scripts/check-evidence.mjs`, generated `docs/current-state.md`, and stable acceptance evidence |
| REL-014 | Public readable guides use generic reproducible examples, preserve technical decisions and qualification limits, and contain no captured deployment identifiers, private workflow references or personal contact addresses. Repository-local links resolve; packaged guides retain local links when bundled and pin omitted source references to the full build commit. | implemented | `make public-docs-check`, focused disclosure/archive-link tests, and package documentation gate |
| REL-015 | Linux amd64 publication candidates use the pinned Ubuntu 24.04 builder and GOAMD64=v1. Packaging and downloaded-candidate verification reject a native ELF required ISA above x86-64 baseline, including C startup objects in the CGO gateway. A portable build does not replace actual baseline/newer-host Viewer qualification. | implemented; rebuilt target qualification pending | #122, `scripts/check-linux-amd64-baseline.py`, native-ISA rejection controls and workflow gate |

## Locked release train: App actions and browser open URL

Locked 2026-09-10; human UAT accepted and stable Core `0.9.0` publication
authorized, with SDK `0.26.0`, Firefox `2.2.0`, Edge `1.1.0` unchanged.
No additional deployment authorized. Optional App Package V1
extension; existing packages/pins remain valid. See [App Actions release train](app-actions-release.md).
Automated verification and both local deployments passed; human UAT accepted.
See [human acceptance](private-history.md).
Train closed with formal `0.9.0` publication; see
[publication evidence](private-history.md).
See [candidate and deployment evidence](private-history.md).

| ID | Requirement | Status | Verification |
|---|---|---|---|
| ACT-001 | Declare optional package-owned actions with bounded input/result schemas and validated pinned handlers. Discover instance capabilities from its pinned package; preserve no-action packages and fail clearly for unsupported Manager/package combinations. | accepted | Package/schema/path, capability/version compatibility and no-core-rebuild synthetic action tests |
| ACT-002 | Provide a generic Manager action API with normal auth/origin checks, strict parameter and expected-generation validation, bounded execution, and stable result/error envelopes. No browser-specific Manager code. | accepted | API authorization, validation, structured results/errors and bounds |
| ACT-003 | Add typed Manager and bound Client invokeAction calls with current identity, cancellation and base-path support; no automatic retries or stale-success delivery. | accepted | SDK contract, lifecycle/transport ambiguity and reverse-proxy tests |
| ACT-004 | Firefox/Edge Drivers implement openUrl through BiDi/CDP, accepting HTTP/HTTPS and defaulting to a new activated tab. Return tab ID and requested URL; preserve current pages/profile/runtime and existing startUrl semantics. | accepted | Real existing/new singleton, tabs, URL validation and shared-viewer E2E |
| ACT-005 | Require a ready session/application, serialize actions per runtime with bounded work, coordinate lifecycle changes, and reject stale or busy operations. Distinguish ambiguous timeout/cancellation outcomes without claiming rollback or exactly-once execution. Cooperative cancellation must protect owned protocol cleanup from repeated termination signals before unwinding. | accepted; repeated-termination repair under #135 | Concurrency, restart/upgrade, repeated termination during unwind, process cleanup, timeout and lost-response tests |
| ACT-006 | Execute only declared handlers under runtime UID with bounded JSON input/output, no shell interpolation or caller-selected endpoint. Keep raw controls loopback-only; verify runtime ownership, avoid leaking secrets, and never steal another BiDi controller's session. | accepted | Injection, endpoint ownership, control contention and auth-mode=none boundary tests |
| ACT-007 | Provide host application guidance for ensure/create, attach, wait-ready, then one action invocation, without a new CDP/BiDi backend service. Gate acceptance on generic-package, SDK and real-browser regression tests plus UAT. | accepted | No duplicate navigation, old-pin compatibility, exact-artifact E2E and downstream guide |
| ACT-008 | Add a generic Unified Console action panel for managed/standalone runtimes: discover pinned capabilities, enter schema-defined parameters, invoke explicitly through the public SDK, and safely display pending/results/errors. Prevent duplicate submission and stale cross-window responses; explain not-ready/unsupported/busy/unknown outcomes. Preserve Console-disable/auth policy, avoid implicit startup/retry/stop, and do not persist inputs/results. | accepted | Real Firefox/Edge openUrl UAT, multi-window target isolation, validation, lifecycle/timeout/cancel, hostile-result rendering, base-path and disabled-Console tests |

## Locked release train: Console connection information

Locked 2026-09-10 for Core `0.8.0-rc.1` / SDK `0.25.0`; implementation,
testing and local loopback 1991/2992 deployment are authorized. Preserve existing
runtime pins and access policy; no sandbox or publication is authorized.
See [the locked train](console-connections-release.md).

| ID | Requirement | Status | Verification |
|---|---|---|---|
| CONN-002 | Add a read-only Console Connection info panel for managed and anonymous runtimes, reusing SDK getConnections(). Show coherent runtime identity/generation/revision, current version, actual environment and generic template-owned application controls, plus explicit unavailable/error states. Support refresh and user-initiated field/JSON copy. Use ordinary Manager authentication and origin checks without a separate connection-read token (CONN-004). Invalidate stale descriptors and reject late responses across lifecycle/runtime/Manager changes. Do not add control execution, socket proxies, guessed IBus fields or App-specific Manager adapters. | accepted | Authorization/leak/lifecycle-race tests, actual managed/anonymous Console DOM, safe hostile-text rendering, copy and close/reopen checks passed; [local evidence](private-history.md); native permission UAT pending |
| CONN-004 | Remove the dedicated getConnections token requirement in Manager, SDK and Console. Retain normal Manager authentication, same-origin checks and all metadata/generation validations. auth-mode=none permits reachable callers to read descriptors; no per-runtime authorization is implied. Keep the legacy token-file setting ignored for service-start compatibility. | accepted | Local release-ci, exact-archive E2E, normal auth/origin denial, Console and both deployed six-App token-free checks passed; [rc.2 evidence](private-history.md); Human UAT accepted for 0.8.0 |
| CONN-003 | Extend protected getConnections() and SDK types/validation with the actual runtime IBus address and scope, recorded by the shared input startup layer and published through coherent private connection metadata. Verify socket and process ownership/liveness against the runtime generation; never substitute session D-Bus, guess a path or scan unrelated processes. Explicitly distinguish unavailable legacy/disabled/dead IBus from invalid or stale metadata, retaining fail-closed errors. Console renders the returned field/reason generically. Preserve old pins, existing consumers and current IBus lifecycle; no automatic restart or control proxy. | accepted | Seven-template actual IBus reads including disposable-UID XFCE, invalid/legacy/dead identity, adoption/restart/upgrade, original SDK 0.24.0 compatibility and both deployments passed; [local evidence](private-history.md); Human UAT accepted for 0.8.0 |
| CONN-005 | Console must import the immutable SDK asset from the same build, resolved relative to its bundle under root or reverse-proxy prefixes. A cached older /sdk/index.js must not affect the Console Manager. Keep the public SDK entry for external consumers; do not rewrite cached immutable assets or add a fallback to old SDKs. | accepted | Bundle/manifest contract test and live browser stale-module regression; rc.3 deployed; Human UAT accepted for 0.8.0 (deployment incident retained) |

## Locked release train: Runtime upgrade and restart

See [the locked train](runtime-upgrade-release.md). Locked 2026-09-10 for Core
`0.7.0-rc.1`, SDK `0.24.0`, Kate/KWrite `1.0.0` each. Implementation, full testing
and local loopback 1991/2992 deployment are authorized; no sandbox or publication.

| ID | Requirement | Status | Verification |
|---|---|---|---|
| UPG-001 | Add explicit upgrade-and-restart for managed and anonymous runtimes using current locally deployed core components and the enabled App version. Ordinary restart/adoption/recovery retain old pins. Preserve runtime identity, launch intent and persistent data; advance generation and refresh connection metadata. | accepted | Same-version restart versus explicit upgrade; core-only/App updates; all five templates and activation/resource policies |
| UPG-002 | Validate and freeze the target before stopping, reject stale/conflicting requests, honor normal shutdown/explicit force, and durably recover interrupted transitions without duplicate runtimes. After successful cleanup, release the old allocation before allocating the new target; fixed displays must not collide with their own stopped runtime. Other owners and live listeners remain conflicts. Restore lifecycle observation/policy for sessions surviving failed recovery. Surface blocked, cleanup and launch failures honestly; no implicit persistent-data rollback. | accepted | Preflight, concurrency, blocked/force, crash-at-each-phase, surviving-session observation, fixed-display real upgrade, durable allocation release and foreign-owner/live-listener failure matrix |
| UPG-003 | Enhance Manager and bound Client SDK with an explicit upgrade-and-restart operation, typed version/result/error contracts, generation/target guards, cancellation semantics and coordinated reconnect/descriptor refresh. Do not implement a client-side stop/start sequence or blindly retry destructive requests. | accepted | SDK unit/browser integration, lost response, cancellation, stale metadata and reconnect tests; downstream usage guide |
| UPG-004 | Console shows actual current runtime and locally available core/App versions, clearly distinguishes ordinary restart from upgrade-and-restart, confirms target/data-loss impact, and displays unavailable/blocked/failed/in-progress states. Advisory version descriptions may reuse at most64 metadata-fenced verified Core identities; file identity/ctime, symlink and tree changes invalidate both valid and rejected entries. Never use this cache instead of activation/upgrade/recovery validation or mutate current runtime pins. | accepted | Old pins versus new Manager, core-only update, unknown legacy identity, stopped managed instance and action-state UI tests |
| KTE-001 | Add independent `kate` App template with optional validated filePath, isolated non-singleton HOME, Matchbox, immediate dynamic 1280x720/16-bit/10 FPS display with resize, 60-second detached stop-instance and destructive no-save shutdown. Launch foreground/new anonymous session; discover and verify its PID-owned D-Bus descriptor and report via private CONN-001 metadata. | accepted | [Kate/KWrite control research](kate-kwrite-control-research.md): independent package/probe tests and real runtime control, no-save lifecycle and browser SDK checks |
| KWR-001 | Add independent `kwrite` App template with the same agreed optional-file/display/lifecycle policy, but its own executable, manifest, dependency, version and tests. Independently verify the KWrite service owner and shared Kate application interface; submit actual control metadata through CONN-001 without core-specific code. | accepted | [Kate/KWrite control research](kate-kwrite-control-research.md): independent package/probe tests and real runtime control, no-save lifecycle and browser SDK checks |

## Current UAT train: Optional document launch and Agent connection information

Scope locked 2026-09-10 for Core `0.6.0-rc.1` / SDK `0.23.0`;
implementation, testing and local loopback 1991/2992 deployment are authorized.
See [the locked train](mousepad-document-release.md). Human UAT, publication
and sandbox rollout are not implied by this approval.

| ID | Requirement | Status | Verification |
|---|---|---|---|
| MPD-001 | Make the Mousepad App Package closer to LibreOffice's document-launch model while keeping `filePath` optional: omitted opens a blank editor; supplied opens an authorized existing file; invalid input fails explicitly. Confirmed shutdown: Manager-initiated stop, including vacancy, forcibly exits without saving or waiting for confirmation; no Ctrl+S, unsaved edits are discarded, and required saves must be explicit beforehand. Locked immediate activation, 10 FPS and 60-second vacancy; no new same-document lease. Preserve isolated non-singleton operation and avoid new Manager/SDK coupling. | accepted | Optional-file matrix, real editor content, normal/forced/60-second idle stop, unchanged document bytes and explicit save, cross-instance safety and exact-candidate regression passed; Human UAT accepted for 0.8.0 |
| LOF-001 | Make LibreOffice `filePath` optional. Omission permits startup without an initial file; supplied files retain current validation, document ownership and requested-document readiness. Invalid supplied values fail explicitly. No-file startup uses Start Center plus working UNO readiness. Preserve dynamic UNO control metadata, display/lifecycle and destructive no-save stop; skip initial-file lock/lease operations when no file was supplied. | accepted | No-file UI/UNO readiness, valid/invalid file regression, blank/file-backed concurrency, restart/adoption, unsaved stop and scoped lock cleanup |
| CONN-001 | Provide a protected generic runtime connection descriptor and SDK `getConnections()` for trusted local Agents: runtime identity/generation/revision, resolved Display/Xauthority path, actual session D-Bus address/scope, and optional template-owned application control information. Reuse existing public control metadata without breaking consumers; add bounded private Driver metadata that cannot leak into Viewer/public status. Use ordinary Manager authorization (CONN-004) and coherent ready-generation validation. Agents perform protocol-specific control; no proxy, generic RPC or application-specific Manager/SDK adapters. | accepted | All five shipped templates' live connection checks passed, including newly started user-home XFCE/default bus/Xauthority; legacy availability, synthetic private D-Bus, authorization/leak, stale-generation/revision/restart/adoption and SDK contract passed; Human UAT accepted for 0.8.0 |

## Historical release train: Firefox interactive IME fix

Scope-locked 2026-09-07: [Firefox IME fix train](firefox-ime-fix-release.md).
FFX-007 targets `0.5.3-rc.1` / `firefox-esr@2.1.1`; implementation and testing
are authorized through local 1991 UAT readiness, not publication or fleet rollout.
The operator subsequently approved and locked RTM-017 as a gate-discovered
Manager correction in the same train.

## 0.2.0 stable release train

This stability-only train was scope-locked on 2026-09-01. It targets core
`0.2.0`, SDK `0.18.0`, App Package ABI `remotexapp/v1`, and the six exact App
versions frozen in the release-train specification. The complete ordered gate and exclusions are in
[`stable-0.2.0-release.md`](stable-0.2.0-release.md). Locking the train does
not authorize sandbox deployment, tagging, or GitHub publication.

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| STB-001 | The final release is the immutable core version `0.2.0` with SDK `0.18.0` and App Package ABI V1. The train adds no feature or contract change; only gate-discovered fixes are allowed without an explicit unlock. | accepted | Final metadata, frozen six-App identity, and candidate-to-release source audit, 2026-09-01 |
| STB-002 | Stable documentation defines the supported API, SDK, App, platform, deployment and trust boundaries; removes obsolete release-candidate positioning; and explicitly excludes experimental or deferred work from the stable compatibility promise. | accepted | README, security, commercial, handover, integration, operations, release-policy, open-Issue, and incomplete-requirement audit, 2026-09-01 |
| STB-003 | Human UAT accepts Firefox ESR/BiDi and LibreOffice/UNO/document launch, control, input, reconnect, save where explicitly requested, destructive stop, lock cleanup, and relaunch on the exact candidate. Unified Console UAT remains accepted evidence. | accepted | [`stable-0.2.0-test-host-a-human-uat.json`](private-history.md), 2026-09-01 |
| STB-004 | The exact candidate passes the abnormal restart and recovery scenarios from GitHub Issues #4 and #5. Both issues contain exact evidence and are closed, and no release-blocking issue remains open at tag time. | accepted | [Issue #4 fixed-display recovery](private-history.md), [Issue #5 managed recovery](private-history.md), and zero open issues, 2026-09-01 |
| STB-005 | The stable candidate preserves SDK `0.18.0` and App Package ABI V1 compatibility with the accepted host application integration contract. RemoteXApp publication does not require a host application rebuild or release; host application updates its exact lock when it independently adopts `0.2.0`. | accepted | rc.4 source/API comparison and isolated build-once install/update/adopt/disable/rollback evidence, 2026-09-01 |
| STB-006 | One clean final commit passes sensitive-data inspection, `make release-check`, and `make release-ci`, including generated-assets, provenance, unit, browser SDK, race, vet, packaging, archive-content, and checksum gates without leaving a working-tree diff. | accepted | The clean `v0.2.0` tag commit and its published `SHA256SUMS`; final candidate-to-tag diff contains the Verify dependency correction plus changelog, documentation, and acceptance evidence, 2026-09-01 |
| STB-007 | The immutable candidate passes local port-1991 upgrade from rc.10, retained-release rollback, runtime adoption/recovery, all shipped App, console, reverse-prefix, input, resize, reconnect, status, logout/exit, and graceful/forced shutdown acceptance. | accepted | [`stable-0.2.0-replacement-local-1991.json`](private-history.md), 2026-09-01 |
| STB-008 | A production-like test-host-a candidate passes approved upgrade, rollback, recovery, security, App, and human UAT gates. Train lock and local acceptance do not authorize any test-host-a change; staging and production each require separate explicit operator approval. Follower sandboxes are excluded. | accepted | Approved [staging](private-history.md), [production activation](private-history.md), and [Human UAT](private-history.md), 2026-09-01 |
| STB-009 | The accepted commit is pushed and tagged exactly once as annotated `v0.2.0`; the tag workflow publishes a normal latest GitHub release. The downloaded archive and checksums are verified, then the formal artifact is immutably aligned and rechecked locally and, with separate approval, on test-host-a. | accepted | [Publication and local formal alignment](private-history.md) and [approved test-host-a production alignment](private-history.md), 2026-09-01 |

## 0.3.0 template catalog simplification train

This train was scope-locked on 2026-09-02. It targets core `0.3.0`, SDK `0.18.0`, App Package
ABI V1, and the exact five-App catalog defined in
[`template-catalog-0.3.0-release.md`](template-catalog-0.3.0-release.md).
Implementation, complete automated and local port-1991 E2E validation, Human
UAT, formal `v0.3.0` tagging, and GitHub publication passed. Sandbox deployment
remains separately approved and is not authorized.

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| CAT-001 | The `0.3.0` release ships exactly `edge@1.0.0`, `firefox-esr@2.1.0`, `libreoffice@3.0.0`, `mousepad@2.0.0`, and `xfce-user-desktop@2.0.0`; SDK `0.18.0` and App Package ABI V1 remain unchanged. | accepted | Exact catalog, metadata, package, and local API gate in [`template-catalog-0.3.0-rc.1-local-1991.json`](private-history.md) |
| CAT-002 | `firefox-esr@2.1.0` supersedes only the depth-24 clause of FFX-001: new runtimes use depth 16. All other Firefox identity, display, profile, lifecycle, resize, input, and loopback BiDi behavior remains unchanged; existing 2.0.0 runtimes stay immutably pinned until stopped. | accepted | Catalog regression, full shipped E2E, real local Firefox VNC/BiDi/input/resize/reconnect, and Human UAT |
| CAT-003 | `xfce-desktop` is absent from source and release catalogs, shipped selectors, template APIs, active console choices, and current operational examples. Historical evidence and retained `0.2.0` releases remain intact. | accepted | Source/package/API/UI audits, exact local five-selector gate, and Human UAT |
| CAT-004 | Because the operator confirms that no external or downstream system uses `xfce-desktop`, removal provides no compatibility alias, deprecation period, automatic migration, or mapping to `xfce-user-desktop`. Internal test state must be explicitly removed only after a zero-client and zero-reference gate. | accepted | Approved zero-client cleanup, zero-reference activation, and Human UAT |
| CAT-005 | Upgrade logic removes only the explicitly retired shipped `xfce-desktop` selector, fails closed while any runtime or managed registration references it, and never prunes an independently installed App because its ID is absent from the core source tree. | accepted | Offline refusal, selector rollback, third-party preservation, and accepted local transition |
| CAT-006 | Upgrade and rollback between `0.2.0` and `0.3.0` preserve unrelated App selectors, profiles, and runtime records. Rollback restores the retained six-App `0.2.0` catalog but does not recreate deliberately deleted test state. | accepted | Real local 0.2.0→rc.1→0.2.0→rc.1 transition with exact managed child PID continuity and accepted UAT |
| CAT-007 | Catalog consumers and tests must discover the returned App set dynamically and must not assume that six templates exist. | accepted | Core, console, SDK, deployment, documentation catalog audits, and Human UAT |
| CAT-008 | One immutable candidate passes focused tests, `make release-check`, `make release-ci`, confidentiality checks, full local port-1991 E2E, and Firefox Human UAT. test-host-a staging, test-host-a production, follower deployment, tagging, and GitHub publication remain separately approved actions. | accepted | [`Automated/local evidence`](private-history.md), [`Human UAT`](private-history.md), and separately approved [`formal publication`](private-history.md), 2026-09-02 |

## Driver version and live deployment

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| RTM-017 | Restart/recovery preserves pinned App control endpoints and uses a reusable loopback bind check so reusable TIME_WAIT sockets do not prevent restart. Fresh allocations retain strict plain-bind safety. Live listeners, non-reusable sockets and other runtime ownership still block recovery; normal driver readiness remains required. No arbitrary port replacement, protocol-specific Manager logic or SO_REUSEPORT is introduced. | accepted | [Exact candidate and local 1991 input/restart evidence](private-history.md); automated acceptance passed; [Human UAT accepted](private-history.md), 2026-09-08 |
| RTM-018 | A terminal session-start failure is persisted with its generation and a fixed failure timestamp/deadline. Unattached anonymous `stop-instance` runtimes remain inspectable for two minutes by default, unaffected by reconnects or Manager adoption, then force-stop without running App graceful-shutdown hooks. Keep private 0600 non-sensitive tombstones after cleanup, at most 100; purge records older than seven days on the next failure write. Healthy-runtime vacancy and managed policy do not change. | implemented; release pending | Issue #9; fixed-deadline, persistence, adoption, cleanup and private-record regressions; focused race tests and isolated App E2E passed |

RTM-017 Core-listener refinement (2026-11-30, #119 development): RFB and gateway
allocation must also reject non-listening sockets that prevent the actual
Core listener's `SO_REUSEADDR` bind. A connect probe alone does not establish
bindability. Preserve reusable TIME_WAIT and all runtime ownership checks.
New dynamic gateways use loopback `22000 + display` (22010–22099), below
Linux's usual ephemeral-client range; pinned endpoints and administrator-owned
fixed allocations are not remapped. A probe is not a reservation: startup
readiness must still fail closed on a later collision, never terminate another
socket owner or replay an uncertain launch. Custom kernel ephemeral ranges and
multiple Managers require coherent deployment allocation. The real old-artifact
collision and kernel regressions are scoped evidence; full changed-artifact
fault, natural/stress, resource and final UAT qualification remain pending.

RTM-017 / APP-004 reservation refinement (2026-11-30, #119 development): the
same loopback TCP namespace covers RFB, gateway, legacy control and named App
resources. Respect other active runtimes' allocations even before their
session-owned listeners bind. Within a new request, honor all fixed endpoint
requirements before choosing dynamic resources, control and display ports;
reject unsatisfiable fixed overlaps without launch side effects. Dynamic
choices may move only during fresh allocation. Pinned recovery must retain
valid endpoints and reject overlapping metadata, never silently remap it.
Kernel bindability and normal driver readiness remain additional checks.
Focused production-manager regressions are separate from rebuilt native,
combined fault/resource/long qualification and final UAT.

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| DRV-001 | Each template declares one semantic version for its server/session/helper bundle. | accepted | Catalog tests and production API evidence |
| DRV-002 | Production publishes root-owned, immutable, side-by-side application releases; changed content cannot reuse a release version. | accepted | Installer checks and production release paths |
| DRV-003 | New runtimes snapshot resolved template and component paths and do not change when `current` moves. | accepted | Unit tests and live old-release runtime |
| DRV-004 | A healthy managed runtime is adopted after manager restart without changing its runtime identity or unit PIDs. | accepted | Production lifecycle evidence |
| DRV-005 | Failure recovery recreates a managed runtime from its applied snapshot, never opportunistically upgrading it. | accepted | Gateway fault recovery evidence |
| DRV-006 | Driver adoption is explicit: a stopped-to-running transition uses the active manager's version. | accepted | Managed lifecycle tests and UAT |
| DRV-007 | The API and console report template/instance version and managed applied, available, and update state. | accepted | Go/SDK tests and production API evidence |
| DRV-008 | A managed registration suppresses anonymous auto-activation of the same template in both running and stopped desired states. | implemented | `TestStoppedManagedRegistrationReservesAutoTemplate` |
| DRV-009 | Running legacy records without complete snapshots fail closed during the first migration. | implemented | Registry load test |
| DRV-010 | Full deployment requires automated E2E followed by human application UAT. | accepted | Accepted production evidence, 2026-08-27 |
| DRV-011 | Rollback uses a retained immutable release and explicit instance transitions; published files are never overwritten. | implemented | Installer/runbook design |
| DRV-012 | Active, previous, and runtime-referenced releases are retained. | implemented | Manual operations procedure |
| DRV-013 | Release retirement automatically proves that no runtime references the target. | deferred | Reference-aware GC is not implemented |
| DRV-014 | Runtime state stores a content digest and exact RemoteXApp release ID in addition to driver version. | deferred | Current model stores canonical paths only |
| DRV-015 | The manager hot-reloads a newly activated catalog. | deferred | Manager restart is the accepted boundary |

DRV-004 remains the managed-runtime subset of the unified adoption contract in
RTM-007 through RTM-009 below.

## Unified runtime manifests

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| RTM-001 | Every active managed and anonymous runtime has one schema-versioned, mode-0600 manifest containing its launch intent, allocated resources, exact unit names, resolved template, and component snapshot. | implemented | Manifest round-trip, strict-schema, permission, and mixed live-runtime tests |
| RTM-002 | A creating manifest is durably renamed before the first runtime unit starts. Forced anonymous stop records stopped intent before any process teardown. Graceful stop durably records its request before invoking the application driver, then records stopped intent before server/VNC/gateway teardown or profile removal. Success removes the manifest, failed cleanup is completed rather than resurrected after restart, and blocked graceful stop retains running intent. | implemented | Lifecycle integration, write-failure ordering, and manifest desired-state/removal regressions |
| RTM-003 | Unified manifests are authoritative for managed and anonymous runtime state. During the first release only, managed records retain the former embedded runtime/applied fields as a non-authoritative projection so rc.15 rollback can read them. | implemented | Registry authority, migration, and exact rc.15 rollback tests |
| RTM-004 | Manager restart is a cold upgrade boundary: exact recorded units are stopped and each active manifest is recreated under the current catalog with the same runtime ID. Unit PIDs, application sessions, and browser connections are not preserved. | superseded | Replaced by RTM-007 through RTM-009 before release |
| RTM-005 | First restart migrates embedded managed runtime snapshots, cleans pre-manifest anonymous units and runtime directories, preserves profiles, and then runs normal template autostart. It never guesses missing legacy launch data. | implemented | Managed migration unit test and isolated fixed-autostart migration |
| RTM-006 | Manifest restoration and managed reconciliation finish before template autostart, preventing surviving or restored fixed-display runtimes from causing a manager crash loop. | implemented | Issue #4 reproduction and isolated restart regression |
| RTM-007 | Manager restart adopts a complete healthy managed or anonymous runtime from its locked manifest without changing runtime ID, unit PIDs, session generation, or running application. Attachment count resets to zero and browser clients reconnect through the SDK. | implemented | Unit adoption matrix and isolated real-systemd/Chrome restart E2E, 2026-08-28 |
| RTM-008 | A desired-running runtime that is incomplete or fails unit, X display, gateway, readiness-PID, Unicode-socket, dependency, or shutdown-state validation is stopped and recreated under the same ID from its locked template and component snapshot. Recovery never applies the current catalog opportunistically. A still-live application session is preserved for graceful host policy instead of being destroyed by recovery. | implemented | Structural/recovery-request and live-session preservation tests plus injected stopped-session gateway-failure E2E, 2026-08-28 |
| RTM-009 | Adoption restores managed and session observers, vacancy and blocked-shutdown policy timers, and durable terminal session state. Desired-stopped records finish cleanup and are not resurrected. | implemented | Observer/timer/clean-exit unit tests plus XFCE logout and forced-cleanup E2E, 2026-08-28 |
| RTM-016 | Closing the Linux cgroup observer explicitly wakes and joins its inotify reader before releasing descriptors, so repeated manager lifecycles neither leak readers nor lose subsequent managed/session events. | implemented | Close regression, 500-repeat same-process gate, 100-repeat race gate, and [`hosted-cgroup-observer-shutdown-gap.json`](private-history.md) |
| RTM-010 | In-process recovery of an unhealthy managed runtime retains its runtime ID, creation identity, locked template, components, parameters, profile, and single authoritative manifest. Cleanup failure prevents replacement; failed creation remains retryable under the same ID. Startup repairs duplicate records left by older managers without choosing by filename order: preserve a unique live application, otherwise use the durable managed pointer, a uniquely healthy runtime, or the newest recoverable record. Multiple live applications fail closed. | implemented | Issue #5 identity/retry, cleanup-failure, duplicate-selection, crash-point, restart-binding, race and release gates; local and test-host-a real-systemd fault acceptance; real test-host-h/test-host-k duplicate-loop repair; formal GitHub publication and five-sandbox checksum/binary/runtime alignment, 2026-08-31 |

See [`runtime-manifest-design.md`](runtime-manifest-design.md) for the record,
migration, restart, and failure contracts.

## Deployment identity and tenancy

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| DEP-001 | RemoteXApp processes never run as root and never switch Unix identity at runtime. | accepted | System and central-user units; deployment UAT |
| DEP-002 | Operators can use a locked dedicated account or one independent manager under an approved real Unix user. | accepted | `scripts/install-system.sh` and operations runbook |
| DEP-003 | Centrally installed code is shared and root-owned; state, HOME, sockets, and user services remain owned by the selected runtime UID. | accepted | Installed-system checks and production deployment |
| DEP-004 | Mutually untrusted tenants use separate UIDs or containers; template/profile isolation is not treated as an OS security boundary. | implemented | Service units and documented trust boundary |
| DEP-005 | Every manager on one host has unique listener and fixed display/port assignments, or uses dynamic displays. | implemented | Installer validation and operations runbook |
| DEP-006 | One required `runMode` selects the complete execution environment; templates cannot separately combine HOME, D-Bus, or Xauthority modes. | implemented | Catalog parsing and old-schema rejection tests |
| DEP-007 | `user-home` is available only to a fixed-display, persistent singleton managed instance; it resolves only the manager account and its HOME can never be purged by the API. | implemented | Policy, fixed-profile, and purge-preservation regressions |
| DEP-008 | `user-home` reuses but never owns `/run/user/<uid>/bus` and uses the current account's `~/.Xauthority`, modifying only its own display record. | implemented | User-bus cleanup and multi-display Xauthority regressions |
| DEP-009 | Server, session, and shutdown drivers receive the same resolved launch-parameter file and `runMode`; internal D-Bus behavior is derived rather than template-configured. | implemented | Driver environment contract and lifecycle tests |
| DEP-010 | Only the default `xfce-user-desktop` template must use a fixed 1280×720 framebuffer; this does not change other templates. For this template, instance overrides must not change the geometry or resize permission, client-requested desktop resizing must be disabled, and the browser must only scale the fixed framebuffer for display. | accepted | Catalog, override-policy, fixed-scaling browser E2E, and UAT accepted 2026-08-28 |
| DEP-011 | A same-origin reverse proxy may publish RemoteXApp below any path prefix while stripping that prefix upstream. The stable SDK loader, generated assets, API, viewer, health, RFB, and input URLs must share an automatically inferred prefix; root deployment remains compatible and explicit `baseURL` remains an override. | accepted | Base inference, nginx prefix browser E2E, and UAT accepted 2026-08-28 |
| DEP-012 | Administrator environment configuration can independently disable the built-in console surface (including `/`) and per-instance kiosk. Disabled pages return 404 and kiosk URLs are not advertised, while the stable SDK, API, RFB, input, cursor, and health surfaces remain available. Both surfaces remain enabled by default for upgrade compatibility. | accepted | Independent live exposure-policy matrix and UAT accepted 2026-08-28 |
| DEP-013 | Deployment preflight must reject a host missing a shipped single-application driver's required `matchbox-window-manager`, `jq`, LibreOffice, Python UNO executable/module, or `fuser`, and must identify the Ubuntu package that resolves the dependency. | implemented | Preflight, deployment architecture check, test-host-a Matchbox verification, and LibreOffice local E2E |
| DEP-014 | A coordinated system upgrade can publish an exact immutable core release and shipped App Packages without changing core/App selectors, configuration, units, or service state. Activation and rollback occur only through the stopped-consumer paired transition; changed bytes under an existing version fail closed. | implemented | Offline idempotence/mutation test, deployment architecture checks, and downstream integration task local paired transition |
| DEP-015 | Each new immutable system release records its required executable set in a strict release manifest. Selection validates every declared executable. Retained releases without that manifest use the legacy three-core-binary contract. Shared units must not pass newly introduced optional flags to retained binaries; current user-mode managers read service-restart policy from the environment, while dedicated mode removes it. | implemented | Stager/config regressions, deployment architecture check, and test-host-a/local rc.5 rollback discovery, 2026-09-01 |
| DEP-015 | Any core selection that starts a manager must verify its version and optional exact commit within a configurable, bounded 1–600 second health budget (120 seconds by default); failed activation restores and verifies the previous release. A breaking major downgrade restores the exact pre-upgrade root/Home state snapshot before selecting the older core, which is never started on forward-written incompatible state. Post-snapshot state is outside the downgrade guarantee. | implemented | Deployment architecture checks and downstream integration task old→new→old→new local transition |
| DEP-016 | All future local installations, upgrades, redeployments, rollbacks, and alignments bind Managers to `127.0.0.1`: production port 1991 and test port 2992 (latest operator instruction supersedes 2991). Historical local wildcard-listener approvals are superseded; any non-loopback exception requires new explicit operator approval. Sandbox policies remain independent. Verify effective configuration, actual listeners, and loopback readiness after deployment. | accepted | Operator policy and live local listener/readiness verification, 2026-09-09; [alignment process](release-alignment-process.md) |

See [`operations.md`](operations.md) for the supported deployment modes and
[`commercial-readiness.md`](commercial-readiness.md) for the trust boundary.

## Unified operator console release train

This train was scope-locked on 2026-08-31 and now targets `0.2.0-rc.10`. It consolidates the root page, SDK
console, minimal example, and instance kiosk onto one maintained web
application with explicit capability-limited modes. The detailed scope and
acceptance gate are in
[`unified-operator-console-release.md`](unified-operator-console-release.md).
Implementation, complete local verification, and deployment only to local port
1991 are authorized. No sandbox deployment is authorized.

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| CON-001 | One generated web application and component set serves the canonical operator console and the existing `/`, `/sdk/console.html`, `/sdk/minimal.html`, and per-instance kiosk compatibility entries. Each entry selects an explicit dashboard, launch, or viewer mode; code reuse must not expand that mode's authority, and reverse-proxy base paths continue to work. | implemented | rc.9 unified route, executable prefix matrix, and real Chrome modes |
| CON-002 | The existing console and kiosk exposure controls remain independent and authoritative. Kiosk/viewer mode exposes no catalog-wide, runtime-control, or service-control actions, while the backend authorizes every operation regardless of which controls the browser renders. | implemented | Exposure-policy, backend authorization, source guard, and real viewer DOM tests |
| CON-003 | The console reports health, core/SDK versions, capabilities, templates, managed registrations, runtimes, sessions, resources, bounded application status, readiness, client/generation state, lifecycle progress, and actionable errors with manual and bounded automatic refresh. | implemented | API projection and real operator-console status tests |
| CON-004 | Launch and management forms are generated only from generic App/template metadata. They support declared parameter types, required values, defaults, constraints, profiles, and allowed instance overrides; server validation remains authoritative and console code may not branch on an App or template ID. | implemented | Six-package source guard plus parameterized Edge launch from the real console |
| CON-005 | Authorized operators can launch an App; attach, reconnect, or disconnect a viewer; create, start, stop, or remove a managed registration; and request graceful or explicitly confirmed forced runtime stop. Long-running actions have observable progress and one terminal result. | implemented | Managed/anonymous API E2E and real Chrome launch/connect/reconnect/stop flows |
| CON-006 | Runtime restart is one generation-qualified server operation that transactionally reuses the durable launch intent, identity, parameters, profile, overrides, and locked component snapshot. It is not an App upgrade, respects graceful-shutdown host policy, and never depends on the browser reconstructing a launch request. | implemented | Stale, crash recovery, blocked/force, managed, anonymous, Edge UI, and version-pin E2E |
| CON-007 | Manager-service restart is optional, disabled by default, and implemented only through an independently supervised non-root operator helper with a fixed service allowlist. It requires authenticated operator authorization and request-forgery, replay/rate, and audit controls; it accepts no arbitrary unit or command and is unavailable on an unauthenticated public listener. | implemented | Authenticated real user-systemd operation/recovery and abuse matrix |
| CON-008 | The console treats application protocols as opaque and displays only generic resources and bounded status details. It never automatically retrieves, polls, logs, exports, persists, or places in URLs the secret-bearing EXP-007 environment; any later environment view requires a separate deliberate and backend-authorized operator action. | implemented | App-neutral source guard and zero environment requests across real browser modes |
| CON-009 | Release acceptance covers all compatibility routes, root and prefixed deployments, exposure modes, parameter forms, managed and anonymous lifecycles, runtime/service restart and connection-loss recovery, input/resize/status behavior, rejected unauthorized/stale operations, accessibility, real systemd/X11 E2E, and human UAT. | accepted | rc.9 core/lifecycle automation, rc.10 navigation automation, and Human UAT accepted 2026-09-01 |
| CON-010 | Operator navigation follows ownership rather than exposing managed registrations and their runtimes as peer entries. Each managed application appears once with its current runtime nested under technical details; the standalone runtime list contains only anonymous runtimes. The UI uses `Open standalone and connect` when it resolves or creates an anonymous runtime, `Create managed application and connect` when it creates a durable registration, `Start and connect` when it starts a stopped managed application, `Connect` only for an existing runtime, and `Reconnect` only for the current viewer connection. | accepted | Navigation unit/source tests, [`unified-console-rc10-navigation-local-1991.json`](private-history.md), and Human UAT accepted 2026-09-01 |

## App Package ABI v1 major release train

The architecture-major release train scope was accepted and locked by
[`app-package-major-release.md`](app-package-major-release.md). The current
release is `0.2.0-rc.4` with SDK `0.17.0`. The exact host application v2.0.91 pair passed
local and test-host-a paired activation/rollback/restore, production acceptance,
Human UAT, and ordered follower deployment. APP-008 remains deferred.

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| APP-001 | After the core binaries and SDK are built, an ordinary App can be added or upgraded by installing and activating only its runtime package and declared host dependencies. Package documentation and tests remain source-owned but need not be installed. No Go, SDK, global preflight, unrelated template change, or core rebuild is permitted. Manager restart is the accepted initial catalog-load boundary. | implemented | Build-once synthetic install/update/disable/rollback E2E |
| APP-002 | Every App is trusted, self-contained, semantic-versioned, distributed as a deterministic `.tar.gz` with SHA-256 checksum, installed into an immutable side-by-side directory, and activated through an atomic selector. Extraction applies canonical file and directory permissions independent of installer umask, so the same archive retains the same content seal and can be reactivated idempotently. Strict validation covers the core schema, digest, canonical package-local assets, ownership, permissions, dependencies, and version reuse. Runtime manifests pin App ID, version, digest, and canonical path; referenced packages cannot be removed. | implemented | Installer rejection, cross-umask idempotence, atomic selection, digest pinning, adoption and retention tests |
| APP-003 | Every package declares the single ABI field `apiVersion: remotexapp/v1`; V1 has no separate schema/driver-version negotiation. The manager strictly validates its generic fields and passes parameters, named ports, and an optional opaque `driver.config` through private JSON plus stable display, runtime, generation, status, input, and shutdown contracts. App launch, window detection, protocol probes, readiness meaning, exit, and cleanup remain in the driver; unsupported API versions fail before activation. | implemented | ABI, strict schema, private launch-file, opaque-config and incompatible-version tests |
| APP-004 | The V1 manager allocates only named loopback TCP ports and exposes them as generic resources. It does not implement an arbitrary resource registry, recognize CDP, WebDriver BiDi, UNO, Edge, Firefox, or LibreOffice, construct application-protocol URLs, or publicly proxy raw control endpoints. Runtime manifests pin allocated ports across adoption and recovery. Any later resource kind requires an explicit platform-capability requirement. | implemented | Neutral allocation, public projection, collision/TIME_WAIT and adoption tests |
| APP-005 | Driver status supports schema-declared bounded JSON details in addition to existing scalars. The helper enforces generation, encoded-size, nesting, and collection limits without interpreting application protocol meaning; undeclared or unbounded output fails closed. | implemented | Helper/manager stale, malformed, trailing, oversized, depth and item-limit matrix |
| APP-006 | The major API and SDK expose generic instance `resources` and JSON application-status details instead of protocol-specific top-level control fields. The host application keeps application adapters: Browser interprets Firefox BiDi or Edge CDP, File Editor interprets LibreOffice UNO, and Desktop remains generic. They may share control-envelope parsing, but protocol behavior is not falsely unified. Later Apps change host application only when it deliberately implements App-specific behavior. | implemented | SDK 0.17 tests and completed [host application migration](host-app-package-migration.md), downstream integration task paired gates, production acceptance, and UAT |
| APP-007 | Instance override permissions are explicitly allowed or locked by each manifest and enforced by one template-independent validator. No production policy path may branch on a template ID. | implemented | Catalog policy matrix and production-source guard |
| APP-008 | A future lifecycle train should evaluate separating registration durability, runtime activation, session activation, and vacancy action while retaining the coherent `isolated`, `shared`, and `user-home` execution environments. App Package ABI V1 keeps current managed/anonymous lifecycle behavior and may use the existing anonymous singleton-persistent pattern; lifecycle redesign is not a package prerequisite. | deferred | Separate lifecycle design and durable/anonymous restart matrix |
| APP-009 | A manifest declares bounded server/session readiness deadlines. Drivers publish readiness only after their App-specific visible-window and protocol probes pass; a current-generation driver error ends the generic wait promptly. Changing an ordinary App startup budget does not require manager code. | implemented | Slow/fast/error/stale-generation tests and real five-App readiness gate |
| APP-010 | Core and per-package dependencies are separate declarative inventories. V1 checks only required executable names and Python module names. Generic preflight evaluates the enabled catalog and reports the exact missing capability and package without a hard-coded application list; it does not solve distribution packages or install dependencies. Provisioning remains an operator/playbook action. | implemented | Six-package dependency inventory, generic catalog preflight and missing-capability tests |
| APP-011 | Core tests use neutral capability fixtures and never inspect application driver source text. Each App Package source owns manifest/driver contract tests and real application E2E; tests need not ship in the runtime artifact. CI proves that a post-build synthetic App can be installed, launched, updated, disabled, and rolled back without changing or rebuilding the core. | implemented | Neutral core-fixture guard, package-owned tests and build-once local E2E |
| APP-012 | Microsoft Edge is the reference migration using the current anonymous singleton-persistent lifecycle: shared run mode, persistent `default` profile, dynamic 1280x720 depth-16 display at 5 FPS with client resize, and complete runtime stop after six detached hours while preserving its profile. It uses a dynamically allocated `127.0.0.1` CDP port; ready requires a visible Edge window, valid `/json/version`, browser WebSocket handshake, and harmless CDP command. Its bounded status returns the complete generic control object. | implemented | Package contract plus real visible-window, CDP, resize, input, shutdown and profile-persistence E2E |
| APP-013 | Firefox ESR, LibreOffice, Mousepad, `xfce-desktop`, and `xfce-user-desktop` migrate to the same package boundary without losing their accepted behavior. Existing active runtimes remain pinned during manager restart, new runtimes select the active package, host application updates its exact RemoteXApp/SDK lock, and the release completes full local deployment, rollback, confidentiality, downstream E2E, and human UAT. | implemented | Exact rc.4/host application v2.0.91 local, test-host-a staging/rollback/production/UAT, and ordered test-host-c/03/07/10 acceptance |

APP-008 is deliberately deferred to a separate lifecycle train and must not
expand App Package ABI V1. APP-004 through APP-006 will supersede the current
protocol-specific LBO-003 and FFX-005 response shapes only when the major
migration ships. DRV-015 remains deferred: hot reload is not part of this
release train.

The APP-001 through APP-013 release scope is complete. APP-008 remains deferred
to a separate lifecycle train. Accepted decisions remain immutable history and
are superseded only by a later requirement with a dated design-log entry.

## Edge App Package identity release train

This independent App Package train was scope-locked on 2026-08-30 with target
`edge@1.0.0`. It preserves `remotexapp/v1` and requires no core or SDK change.
Implementation, complete local verification, and deployment to test-host-a,
test-host-c, test-host-d, test-host-h, and test-host-k are explicitly authorized;
every other sandbox remains outside the deployment scope. The detailed plan is
[`edge-app-package-release.md`](edge-app-package-release.md).

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| EDGE-001 | The Microsoft Edge App Package and public template ID are exactly `edge`; its public name is `Microsoft Edge`. It is an anonymous singleton with `runMode: shared`, persistent `profileRef: default`, on-demand server, on-attach session, dynamic 1280x720 depth-16 display at 5 FPS, client resize, and `stop-instance` after six detached hours while preserving the shared profile. | implemented | `apps/edge/manifest.json`; local real X11/RFB lifecycle E2E |
| EDGE-002 | Each active `edge` runtime receives one manager-allocated unprivileged `127.0.0.1` CDP port. Ready requires a visible Edge window, valid bounded `/json/version`, a browser WebSocket handshake, and successful harmless `Browser.getVersion`. `resources.control` returns the generic allocation; current-generation ready status returns bounded `details.control` containing `protocol`, `address`, `port`, `versionUrl`, discovered `browserWebSocketUrl`, product, and protocol version. The raw endpoint is never proxied. | implemented | Edge contract test plus real CDP probe and Firefox collision E2E |
| EDGE-003 | `edge` supersedes `edge-browser`; both selectors must not be active against the same persistent profile. Migration stops any old runtime, disables the old selector, atomically moves the inactive `edge-browser/default` profile to `edge/default`, activates `edge`, restarts only the manager, and verifies the old runtime and CDP port are gone. RemoteXApp core, gateway, status helper, and SDK must not change or be redeployed. The host application changes only its Edge adapter/template expectation when it adopts the new ID. | implemented | selectors on test-host-a/02/03/07/10 are exactly `edge@1.0.0`; no old runtime/default profile existed, so every fail-closed migration correctly made no move |
| EDGE-004 | Release acceptance requires package contract and deterministic-artifact checks plus real X11/RFB/CDP coverage for singleton reuse, dynamic-port collision safety, visible readiness, resize/input, manager adoption without runtime churn, detached lifecycle, complete shutdown/port cleanup, profile reuse, and old-ID rejection. Local release gates precede any separately approved sandbox deployment. | implemented | `make check`, `make test-race`, exact package E2E, and 3-second detached-policy equivalent passed 2026-08-30 |
| EDGE-005 | The Edge Driver safely recovers persistent-profile Chromium singleton residue before launch and after complete owned-process shutdown. It may atomically quarantine only `SingletonLock`, `SingletonSocket` and `SingletonCookie` after proving the recorded local PID is absent or identity-mismatched, the socket is absent or unreachable, and no process uses the exact `--user-data-dir`. A live matching process or reachable socket fails startup explicitly and leaves the profile untouched. Never delete profile data or unrelated files; mode-protect quarantine retention and keep only the newest four structurally validated Driver-owned records. Unknown quarantine content fails closed. No Core, SDK or Manager API change. | accepted | Package unit tests plus real clean/crash/restart/reboot-equivalent/foreign-host/partial-lock/PID-reuse/live-owner/socket/profile-preservation/CDP E2E |
| EDGE-006 | Edge Driver 2.0.3 reports a bounded, current-generation failure status distinguishing missing visible window from failed CDP readiness before Core's session startup deadline. Probe errors have no Python traceback and the allocated loopback CDP endpoint remains private; success still requires both window and `Browser.getVersion`. | implemented; release pending | Issue #9; App contract/probe failure and isolated real Edge startup/adoption/CDP E2E passed; real failed-launch E2E and Human UAT pending |

## Experimental application status commands

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| EXP-001 | RemoteXApp may expose the experimental application status-command route and SDK method only behind an explicit administrator feature flag that defaults disabled. The disabled route returns 404, capability/health evidence reports the same state, and the initial enabled scope is test-host-a only. | locked | [Experimental status-command request](experimental-status-command-requirement.md) |
| EXP-002 | An enabled client submits an absolute executable plus structured argv, expected session generation and bounded timeout. RemoteXApp invokes no implicit shell and executes with the exact active application's non-root UID, HOME, working directory, DISPLAY, XAUTHORITY, XDG runtime, D-Bus and audio environment. | locked | Required isolated real-session environment comparison |
| EXP-003 | Status-command execution is transient, noninteractive and generation-qualified: no stdin/TTY/streaming is exposed; stopped or stale sessions are rejected; timeout, cancellation and completion remove the complete descendant scope; one per-instance command, five-second maximum runtime and 128 KiB combined output prevent unbounded work. | locked | Required unit, race and real-systemd containment tests |
| EXP-004 | Command results include instance/generation, application state, exit code, bounded stdout/stderr, duration and truncation, but never change or persist the durable application-status snapshot. RemoteXApp and the SDK do not cache, diagnose or log argv or output; audit records retain only privacy-safe identity/timing/result metadata. | locked | Required API, status-file, journal and browser-storage regressions |
| EXP-005 | The initial host application experiment submits only `/usr/bin/env -0`, parses NUL-delimited output, retains only its explicit graphical-environment allowlist and immediately discards the complete result. No unrelated environment value may reach an Agent prompt, diagnostic, log or browser persistence. | locked | Required test-host-a host application integration E2E |
| EXP-006 | Free-form status execution is explicitly an experimental same-UID remote-execution capability, not a read-only status guarantee or stable product API. Broader deployment requires a separate security review and retained abuse-case evidence, followed by removal, operator-only isolation, or replacement with named schema-validated probes. | locked | Required human security checkpoint and experiment exit record |
| EXP-007 | Every template's declared `session.readinessPid` identifies its canonical application or session-owner process for environment lookup. The manager resolves the runtime-local PID file generically without template-ID branches, validates the live process against the current generation, exact session cgroup and non-root runtime UID, and uses `/proc/<pid>/environ` and `/proc/<pid>/cwd` as the initial exec environment and working-directory source. `POST /api/instances/{id}/status/environment` and `getApplicationEnvironment()` return the instance ID, generation, application state, complete unfiltered environment map and working directory; they return no PID or command result, never return a partial environment, execute no caller-selected program and persist no environment snapshot. Unauthenticated non-loopback listeners reject the operation unless the administrator explicitly enabled `allow-insecure-public`; that opt-in exposes the complete secret-bearing result to every client admitted by the surrounding network boundary and is limited to controlled sandbox deployments. Shipped manager units must retain the host procfs visibility needed for the same-UID cross-unit read. | implemented | Manager/SDK regressions, [`application-environment-rc23-local-1991.json`](private-history.md), and [`application-environment-rc24-public-test-host-a.json`](private-history.md) |

The complete request, threat boundary, API sketch, acceptance criteria and exit
conditions are in
[`experimental-status-command-requirement.md`](experimental-status-command-requirement.md).

## LibreOffice document template

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| LBO-001 | Template ID and public name are both exactly `libreoffice`. It is a non-singleton isolated temporary application with dynamic display allocation, 1280x720 geometry, depth 16, 10 FPS, client resize enabled, immediate session start during instance creation, and `stop-instance` after 60 seconds vacant. | accepted | Catalog policy regression plus formal local and sandbox live evidence |
| LBO-002 | Launch requires one `filePath`. The manager canonicalizes it, requires an existing readable regular file, and rejects relative paths, paths outside administrator-configured document roots, and symlink escapes before allocating a display. | accepted | File-parameter boundary and symlink regressions |
| LBO-003 | Each active LibreOffice runtime owns one collision-checked loopback UNO TCP port. The number is persisted in its runtime manifest and returned as both `instance.controlPort` and ready-status detail `controlPort`; the raw endpoint is never published as a RemoteXApp network route. | accepted | Allocation/persistence/API regressions plus local and rc.17 sandbox evidence |
| LBO-004 | Ready means the exact requested document has a visible LibreOffice window and is reachable through UNO. Deployment preflight verifies LibreOffice, Python UNO, Matchbox, and `jq`. | accepted | Driver/catalog tests plus formal local and sandbox browser/UNO evidence |
| LBO-005 | The session driver must repeat exact canonical-path regular-file, readability, and real open checks immediately before application launch without resolving to a new target. It rejects final-component symlink replacement, removes the exact `.~lock.<filename>#` lock, and reports an application error without starting LibreOffice when validation or lock cleanup fails. | accepted | Driver contract regression plus formal local symlink/unremovable-lock and sandbox missing/unreadable-file cases |
| LBO-006 | This temporary template's normal and forced stop are intentionally destructive: the dedicated shutdown driver sends `SIGKILL` to the pinned readiness PID, never invokes save or native-close UI, verifies exact lock removal, and fails if process or lock cleanup cannot complete. Unsaved document changes are discarded unless trusted control code saved them before stop. | accepted | Standalone shutdown regression plus formal local and sandbox unsaved-UNO byte-identity/residue checks |
| LBO-007 | An empty isolated profile is initialized from a versioned, sanitized seed containing no host paths or runtime state. Driver status distinguishes profile preparation, input startup, application startup, and document loading; seeding is not claimed to improve startup performance. | accepted | Seed portability/catalog regressions, formal local launch, and five-run sandbox timing record |
| LBO-008 | During immediate startup, a generation-matched driver `error` must end readiness waiting promptly and remain the public application error instead of being replaced by the manager's generic 20-second timeout. A stale-generation error must not terminate a new session startup. | accepted | Readiness unit regression plus formal local symlink/lock rejection validation |
| LBO-009 | Only one RemoteXApp session may own a canonical document path at a time. The driver acquires an atomic owner-PID lease before changing the LibreOffice lock, rejects a live lease or a file held by another local process, recovers a dead lease, and releases only its own lease and document lock. | accepted | Driver contract regression plus sandbox same-version, stale-lease, and cross-version contention validation |

Human document and application-control UAT was accepted on 2026-09-01; exact
evidence is
[`stable-0.2.0-test-host-a-human-uat.json`](private-history.md).

## Persistent Firefox ESR template

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| FFX-001 | Template ID and public name are exactly `firefox-esr`. The default is an unmanaged singleton using `profileRef: default`, `runMode: shared`, an on-demand dynamic 1280x720 depth-24 display at 5 FPS, client resize, and on-attach session start. | accepted | Catalog policy and isolated real-browser E2E |
| FFX-002 | `startUrl` defaults to `about:blank` and accepts only manager-validated HTTP, HTTPS, or exactly `about:blank`; the driver parses the mode-0600 parameter JSON without shell evaluation. | accepted | URL boundary regressions and isolated launch E2E |
| FFX-003 | The six-hour vacancy timer starts when the server is created or the last RFB client detaches. Expiry stops Firefox, session input, VNC, and gateway and removes runtime state while preserving the shared profile; a later anonymous create obtains a new runtime and reuses that profile. | accepted | Cleanup regression plus attached, detached, never-attached, and profile-reuse E2E |
| FFX-004 | Ready requires a PID-owned visible Firefox ESR window. Clean close and manager shutdown use application status plus the bounded graceful-close protocol; deployment preflight rejects a missing Firefox ESR executable. | accepted | Visible-window, Unicode, restart-adoption, API-stop, and Alt+F4 E2E |
| FFX-005 | Every newly created Firefox ESR runtime owns one collision-checked WebDriver BiDi port at `127.0.0.1`. The instance API and driver-reported application status return the address, port, and complete `ws://127.0.0.1:PORT/session` URL; the runtime manifest preserves the endpoint across manager adoption. | accepted | Control schema, catalog, manifest, API/status, isolated protocol E2E, and local port-1991 rc.20 evidence |
| FFX-006 | Firefox readiness requires both a PID-owned visible window and a successful WebSocket/BiDi `session.status` exchange. The unauthenticated BiDi listener must remain loopback-only and must never be exposed by the RemoteXApp HTTP gateway or reverse proxy. | accepted | Driver security regression plus isolated and local port-1991 loopback/direct-BiDi E2E |
| FFX-007 | Firefox driver-generated profile settings explicitly disable `focusmanager.testmode` so normal editable fields accept Unicode/IBus `sendText()` while loopback BiDi remains enabled. Cover new/reused profiles, restart/recreation, Viewer reconnect, native focus switching and BiDi control with actual application readback; preserve existing template policy and exclude password/direct-keyboard-only fields. Ship a new immutable App version, not an in-place change to pinned runtimes. | accepted | [Exact candidate and local 1991 input/restart evidence](private-history.md); automated acceptance passed; [Human UAT accepted](private-history.md), 2026-09-08 |
| FFX-008 | Firefox App 3.0.2 resolves the declared `firefox-esr` executable once from the Manager account's runtime `PATH` and executes the quoted result with literal arguments. Missing executables fail before starting window manager or browser children. Preserve BiDi, profile, input and lifecycle contracts; distribute independently under APP-001 without rebuilding Core/SDK or changing existing runtime pins. | implemented; publication pending | Actual session-driver process regressions and clean hosted CI passed. The independently packaged 3.0.2 archive passed real Viewer/BiDi/openUrl/shared reuse, persistent state across two graceful stop/recreate launches, and independent native cleanup review; evidence and release boundaries are tracked in [Issue #124](https://github.com/woodegg/remotexapp/issues/124). This does not qualify the overall Core/SDK long-duration release. |

This template intentionally uses the anonymous runtime API. It does not add a
managed-instance exception for `idleAction=stop-instance`; Human browser UAT
was accepted on 2026-09-01 in
[`stable-0.2.0-test-host-a-human-uat.json`](private-history.md).

## Upstream noVNC dependency

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| WEB-001 | A repository commit pins reviewed noVNC release source, provenance, licenses, and generated assets; normal build and runtime do not fetch upstream code. | accepted | `make novnc-check` and noVNC 1.7 production evidence |
| WEB-002 | A scheduled workflow detects a newer stable upstream release and opens a draft PR or a deduplicated failure issue. | implemented | `.github/workflows/novnc-upstream.yml` |
| WEB-003 | An upstream update cannot auto-merge and must pass source/provenance, build, private-adapter, and full browser regression review. | accepted | noVNC 1.7 automated validation and human UAT |

See [`novnc-upstream.md`](novnc-upstream.md) for the import architecture and
merge process.

## Browser SDK reconnection

### RFB transport keepalive

| ID | Requirement | Status | Verification |
| --- | --- | --- | --- |
| RFB-001 | Both direct and compatibility RFB WebSocket relays send a protocol Ping every 30 seconds while connected; browser protocol Pong replies never enter the RFB data stream. Heartbeats use a five-second bounded control write, close both relay endpoints on write failure, and stop/join on normal relay termination. No new Pong/read timeout or SDK/App API change is introduced. | accepted | Focused heartbeat tests, repeated race tests, local human UAT and [0.9.1 fleet/runtime verification](private-history.md); Cloudflare-path acceptance remains separate |

### Reconnection policy

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| SDK-001 | Automatic reconnection must support both unlimited retries and a caller-selected maximum number of attempts. `maxReconnectAttempts` accepts `Infinity` or a non-negative integer; omission defaults to `Infinity` for compatibility. | accepted | Unlimited/finite browser E2E and UAT accepted 2026-08-28 |
| SDK-002 | The initial connection is not an automatic attempt. A successful connection resets the counter, and an explicit `connect()` or `reconnect()` starts a new retry budget. | accepted | Explicit reconnect-reset browser E2E and UAT accepted 2026-08-28 |
| SDK-003 | Exhausting a finite retry budget closes residual channels, stops reconnect timers, remains `disconnected`, and emits exactly one `reconnectexhausted` event. Intentional disconnect, destruction, and a clean terminal session continue to stop immediately regardless of the configured budget. | accepted | Finite exhaustion browser E2E and UAT accepted 2026-08-28 |

## Browser SDK remote resize

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| SDK-004 | Remote framebuffer resize scheduling must be caller-configurable through `resizeDebounce` and `resizeMaxWait`, with equivalent declarative viewer attributes. A zero debounce retains the current behavior; a positive debounce sends the final size after that quiet period, while finite `resizeMaxWait` also permits bounded periodic progress and `Infinity` waits for the quiet period only. `flushResize()` must immediately submit a pending final size when an embedding UI knows its resize gesture ended. Initial connect and reconnect size negotiation remain immediate. While a request is delayed, the viewer locally scales the existing framebuffer; fixed/scale-only policy sends no remote request. Disconnect, destruction, and connection replacement cancel stale scheduling, and a size change that occurs while another request is pending must still converge to the latest dimensions without duplicates. | accepted | SDK 0.15 deterministic, P15 isolated, and immutable rc.21 port-1991 tests passed compatibility, trailing, finite maximum-wait, flush, local-scale, reconnect, final convergence, adoption, and cleanup; interactive UAT accepted 2026-08-29 |

## Unicode engine implementation

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| IME-001 | The private Unicode engine remains a small replaceable production component behind the existing Unix-socket contract. | accepted | XFCE/Mousepad/Edge Unicode E2E |
| IME-002 | Reimplement the IBus engine in Go only when measured operational benefit justifies the development and long-term maintenance burden. | deferred | Assessment accepted; current Python engine retained |
| IME-003 | The browser routes reliably mapped physical printable ASCII and native control/shortcut keys through RFB, while IME composition, non-ASCII text, dead/unidentified-key fallback, soft-keyboard input, and paste use the Unicode/IBus channel without duplicate commits. Explicit `sendText()` always uses IBus, including ASCII; password fields and other direct-keyboard-only widgets are unsupported and require physical keyboard input or correctly paired RFB `sendKey()` events. Commit ACK does not guarantee application insertion; no automatic cross-channel fallback is implied. | accepted | SDK routing regressions, display `:2` Polkit production E2E, and human UAT accepted 2026-08-27; API scope clarified 2026-09-07 in [SDK input contract](browser-sdk.md#sendtext-is-not-keyboard-simulation) |
| IME-004 | Non-ASCII input into a focused remote widget without an IBus context must not be committed to a stale context owned by another application. | locked | Display `:2` Polkit focus retained Mousepad's prior IBus context; ASCII RFB is unaffected |
| IME-005 | Before a fresh valid remote caret is available, the viewer must anchor its native IME host at the most recent primary-button or equivalent touch/pen activation over the remote canvas, rather than the static initial corner. Right- and middle-button presses must not replace that fallback. The viewer must make the new geometry effective before composition begins, then prefer the fresh remote caret when it arrives; it must never blur, refocus, or otherwise interrupt active composition or queued/in-flight text. | accepted | SDK 0.15 tests cover mouse/touch/pen, button exclusion, 750 ms retained fallback, late caret authority, and composition/queued/in-flight safety; isolated and deployed rc.21 real-browser tests passed fallback, correction, right-click exclusion, composition-safe focus, and exact IBus input; native candidate-window UAT accepted 2026-08-29 |

## Bidirectional rich clipboard release train

This train was explicitly extended on 2026-09-02 for RemoteXApp `0.4.0`, SDK
`0.20.0`, and unchanged App Package ABI V1. The original lock authorized
implementation, complete automated and local real-X11/browser E2E, and
deployment only to local `0.0.0.0:1991` for Human UAT. Human UAT is now
accepted and annotated `v0.4.0-rc.3` is published as a checksum-verified
GitHub prerelease. The exact behavior is approved for stable `v0.4.0`
publication without functional changes. Annotated `v0.4.0` is now the normal
checksum-verified Latest GitHub Release; no sandbox change is authorized. The
complete specification is
[`rich-clipboard-requirement.md`](rich-clipboard-requirement.md).
The rc.1 links below preserve the original base-feature evidence; the
[`rc.2 evidence`](private-history.md)
recertifies the complete train and adds CLP-016. CLP-017 adds explicit browser
access inspection and read authorization; exact rc.3 real-browser validation
and Human UAT passed on 2026-09-02.

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| CLP-001 | RemoteXApp adds one manager-mediated bidirectional clipboard subsystem: `toRemote` moves browser/local content to the remote X11 clipboard and `toLocal` moves remote X11 content to a Viewer-local clipboard. It does not change accepted physical-key, IME, browser-paste, or `sendText()` behavior. Initial formats are plain UTF-8, HTML, RTF, and PNG; files, URI lists, directories, drag/drop, audio/video, and arbitrary MIME types are excluded. | accepted | [Local rc.1 evidence](private-history.md) and [rc.3 Human UAT](private-history.md) |
| CLP-002 | The authenticated Manager is the external control plane and validates instance identity, current positive session generation, active ready session, direction, action, media type, quotas, and authorization. The pinned per-runtime Go gateway is the X11 data plane and exchanges bodies with the Manager only through an owner-only Unix socket. No template-ID or App-protocol branch is permitted. | accepted | [Local rc.1 evidence](private-history.md) and [rc.3 Human UAT](private-history.md) |
| CLP-003 | The Manager exposes generation-qualified capability and offer APIs. `toRemote` content is uploaded through a multipart `POST`; `toLocal` acceptance returns multipart content and is non-consuming; list/status operations recover unexpired metadata after reconnect. Large or binary bodies never use JSON, base64, RFB clipboard, or WebSocket messages. | accepted | [Local rc.1 evidence](private-history.md) and [rc.3 Human UAT](private-history.md) |
| CLP-004 | One offer may contain alternative representations of one logical value. X11 `TARGETS` negotiation is limited to UTF-8 text targets, `text/html`, both accepted RTF aliases, and `image/png`; HTML requires plain fallback, RTF should carry it, and PNG may stand alone. RemoteXApp does not render, sanitize, transcode, or interpret application semantics. | accepted | [Local rc.1 evidence](private-history.md) and [rc.3 Human UAT](private-history.md) |
| CLP-005 | Symmetric limits apply to decoded logical content: plain text 4 MiB, HTML 4 MiB, RTF 16 MiB, PNG 64 MiB, and 80 MiB total per offer. They are fixed platform ceilings, not template or instance overrides. PNG also requires signature, IHDR, dimension, and pixel-bound validation. | accepted | [Local rc.1 evidence](private-history.md) and [rc.3 Human UAT](private-history.md) |
| CLP-006 | The gateway uses one asynchronous X11 clipboard event loop and implements normal Selection transfer plus `INCR`. Register XFixes decoders once per process; later connections must not rewrite the event table while readers are active. For `toRemote`, `set` establishes bounded ownership and explicit `paste` also issues the validated paste gesture. States distinguish accepted, owned, requested, served, cancelled, expired, not-consumed, and failed; served never claims application insertion or save. | accepted | [Local rc.1 evidence](private-history.md) and [rc.3 Human UAT](private-history.md) |
| CLP-007 | Clipboard content is untrusted, transient, non-durable, owner-only, and runtime/generation scoped. Payloads, previews, filenames, hashes, and representations never enter logs, diagnostics, status, manifests, browser persistence, or crash evidence. Expiry, eviction, cancellation, generation change, session/runtime exit, and gateway failure remove content without replay. | partially superseded by CLP-016 | [RC.1 UAT exposed the expiry/replay conflict](../docs/rich-clipboard-requirement.md) |
| CLP-008 | Acceptance requires focused unit, race, malformed-input, authentication/origin, cross-user, resource-exhaustion, browser-permission, X11, multi-Viewer, reconnect, and lifecycle coverage plus real bidirectional E2E for every format and fallback. Human UAT and every sandbox or production deployment remain separately approved actions. | accepted | [Local rc.1/rc.2 evidence](private-history.md) and [rc.3 Human UAT](private-history.md) |
| CLP-009 | The runtime gateway uses a pure-Go X11/XFixes implementation to detect each authoritative remote `CLIPBOARD` owner change and snapshot the allowed representations once into a bounded, owner-only, expiring `toLocal` offer. Monitoring does not depend on a template, RFB clipboard, polling, or an App-specific adapter. | accepted | [Local rc.1 evidence](private-history.md) and [rc.3 Human UAT](private-history.md) |
| CLP-010 | Every remote clipboard change is broadcast as metadata to every Viewer attached to the current session generation, including view-only Viewers. The snapshot is stored once; acceptance is independent and non-consuming per Viewer. Events have a monotonic per-runtime sequence and reliable bounded queue; a gap or reconnect is reconciled through the pending-offer API. | accepted | [Local rc.1 evidence](private-history.md) and [rc.3 Human UAT](private-history.md) |
| CLP-011 | The SDK exposes one `client.clipboard` namespace with explicit-content send, local-to-remote sync, remote-to-local sync, list, dismiss, configuration, and events. Each direction independently supports `off`, `manual`, `prompt`, and explicitly opted-in `auto`; `prompt` automatically detects but moves nothing before Yes, while permission failure in `auto` visibly degrades to `prompt`. | accepted | [Local rc.1 evidence](private-history.md) and [rc.3 Human UAT](private-history.md) |
| CLP-012 | The optional built-in prompt controller renders clipboard changes as translucent full-width bars at the top of the remote canvas. Messages form a bounded stack with the newest first; each has Yes and X, progress/success/expired state, no payload preview, no remote-focus theft, and accessible keyboard/screen-reader behavior. Dismissal is local to one Viewer. | accepted | [Local rc.1 evidence](private-history.md) and [rc.3 Human UAT](private-history.md) |
| CLP-013 | In `prompt` or `auto`, the SDK checks for local clipboard changes on supported `clipboardchange` events and reconciles once when the top-level document regains system focus or becomes visible. It does not react to client/IME DOM refocus, deduplicates combined signals, and never raises a fresh browser permission prompt solely because focus changed; without permission it waits for explicit activation or paste. | accepted | [Local rc.1 evidence](private-history.md) and [rc.3 Human UAT](private-history.md) |
| CLP-014 | A `toRemote` change is still broadcast to all Viewers with an opaque `sourceViewerId`; the source Viewer suppresses only its redundant sync-back prompt while other Viewers handle it normally. Gateway transaction identity and non-persistent client fingerprints prevent feedback loops. One Viewer's acceptance or dismissal never changes another Viewer's pending state. | accepted | [Local rc.1 evidence](private-history.md) and [rc.3 Human UAT](private-history.md) |
| CLP-015 | The Unified Console is the built-in integration and UAT surface for clipboard sync. For the active Viewer it exposes independent `toRemote` and `toLocal` selectors for `off`, `manual`, `prompt`, and `auto`, manual sync actions, capability/permission state, pending offers, and bounded result/error status. Console choices are session-local, require explicit user action, never enter launch parameters, URLs, browser persistence, or server configuration, and exercise the same public SDK used by external consumers. | accepted | [Local rc.1 evidence](private-history.md) and [rc.3 Human UAT](private-history.md) |
| CLP-016 | The 60-second offer/API lifetime and current `toRemote` X11 selection lifetime are independent. Expiry or metadata eviction deletes offer bodies and history eligibility, while at most one bounded, memory-only gateway selection remains pasteable until another selection replaces it, an unexpired source offer is explicitly cancelled, the session generation ends, or the runtime exits. When the gateway still owns the selection, clean clear replaces it with an empty X11 tombstone to prevent stale replay. Clear and gateway exit preserve an external owner, including a clipboard manager holding an identical copy. Clearing gateway-owned state does not purge another process's clipboard history. This behavior is template-neutral and must pass with and without Clipman; see the [ownership clarification](design-log.md#2026-11-01--qualify-clipboard-clearing-by-current-ownership-52). | accepted; post-exit replay implication superseded by CLP-044 | [Local rc.2 evidence](private-history.md) and [rc.3 Human UAT](private-history.md); [0.17.7 exit clarification](clipboard-0.17.7-release.md#clipboard-invariants) |
| CLP-044 | A closing legacy bridge stops new capture/Set/monitoring work before bounded standard persistence handoff of an explicitly cleared, still-owned empty selection. Use a server timestamp, correlated SAVE_TARGETS acknowledgement, empty-only bounded MULTIPLE and at most 500 ms of manager-confirmation waiting. Never persist a live payload, steal an already external selection, erase external history or run a detached keeper/rewrite loop. An unavailable manager permits normal exit; unconfirmed/unsupported handoff is reported without claiming that the external manager cannot restore its cache. Broken/stopped X-server recovery remains with the process supervisor. | implementation and qualification in progress for #64 / #137 | Real X11 manager/readback, unsupported/refusing/stalled peers, invalid replies, new external copy, shutdown fencing and malformed MULTIPLE; [decision](design-log.md#2026-12-05--hand-off-a-cleared-legacy-selection-before-exit) |
| CLP-045 | A legacy Clear compares current ownership and installs its empty owner in one short X-server critical section. A competing copy queued during that interval completes after Clear and keeps all its representations. Serialize local Set/Clear/Close ownership operations so nested same-client server grabs cannot invalidate that section; event serving must remain independent of the local ownership mutex. | implementation and qualification in progress for #137 | Deterministic two-connection wire gate, actual external HTML readback, baseline loss counterexample and concurrent lifecycle regressions; [decision](design-log.md#2026-12-05--serialize-legacy-clear-with-competing-copies) |
| CLP-017 | SDK `client.clipboard.checkAccess()` reports secure-context, document-focus, user-activation, capability, and read/write permission state without reading or writing. A direct user gesture may call `requestReadAccess()` to perform and verify one real read while discarding content without decoding, returning, fingerprinting, uploading, or writing it back. No dummy or read-then-write write probe is allowed; only a real `syncToLocal()` verifies write access. Expected denial and context failures return structured state. The Unified Console exercises both public methods. | accepted | `make check`, all 68 SDK subtests, focused tests, exact rc.3 real-Chromium direct-click validation, and [Human UAT](private-history.md) |

## Client-active clipboard release train

This train was scope-locked on 2026-09-03 and now targets stable RemoteXApp `0.5.0` and SDK
`0.21.0`. It changes only the Browser SDK's local-to-remote detection timing,
the Unified Console, and downstream focus integration. Manager and gateway
protocol behavior, App Package ABI V1, templates, drivers, and the accepted
remote-to-local protocol remain unchanged. Implementation, complete automated
and local E2E, and local 1991/2991 UAT deployment are authorized; sandbox
deployment was initially excluded. Human UAT was accepted and annotated
`v0.5.0-rc.1` was published as an independently verified GitHub prerelease on
2026-09-03. The operator then authorized promotion of that exact behavior to
stable `v0.5.0` without functional changes. The normal Latest release passed
independent verification, and its exact formal archive is deployed to local
1991/2991, test-host-a 1991/2991, and test-host-c/03/07/10 production 1991. The
complete locked specification is
[`client-active-clipboard-release.md`](client-active-clipboard-release.md).

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| CLP-018 | Each `RemoteXAppClient` independently owns its clipboard configuration, input-active state, fingerprints, pending offers, prompt controller, timers, and cleanup. Clients must not share a clipboard coordinator, active-Viewer registry, fingerprint, or pending state. This prospectively supersedes only the Client/IME-refocus portion of CLP-013 after acceptance; stable 0.4.0 remains historical behavior. | accepted | [Local rc.1 evidence](private-history.md) and [Human UAT](private-history.md) |
| CLP-019 | `toRemote: "prompt"` remains configured while focus moves, but only an input-active Client may read, fingerprint, or prompt for local content. Transition to active immediately reconciles the current clipboard and starts a new offer's 60-second lifetime then; an inactive Client ignores clipboard-change, top-level focus/visibility, and captured-paste signals without updating its fingerprints. Combined signals remain debounced and focus alone never requests browser permission. | accepted | SDK focus/reconcile tests, real secure-browser rc.1 evidence, and Human UAT |
| CLP-020 | Real Viewer pointer or keyboard input and an embedding host's explicit `client.focus()` establish input activity; focus moving elsewhere, top-level blur/hiding, disconnect, and destruction pause or clear it as appropriate. Connection-completion or other background programmatic focus must not claim clipboard activity or trigger a read. Browser input focus is the authority, so no cross-Client clipboard coordinator is required. | accepted | Multi-Client focus, delayed work, background-connect, disconnect, browser tests, and Human UAT |
| CLP-021 | Loop suppression remains strictly per Client. After A accepts remote-to-local, A's successful `localWriteFingerprint` suppresses A's own local-to-remote rebound; inactive B neither reads nor records that write and may prompt for the same content after becoming active. `sourceViewerId` likewise suppresses only the originating Viewer after a local-to-remote send. No global content deduplication is permitted. | accepted | A-to-local, A-suppress, B-activate-and-offer real-browser rc.1 evidence and Human UAT |
| CLP-022 | Remote-to-local behavior remains independent of Viewer input focus: one authoritative runtime offer is broadcast to every attached Viewer, and each Viewer independently applies its configured mode, accepts, dismisses, expires, and recovers it. One Viewer's action does not consume or alter another's offer; existing lifetime, permission, format/limit, and generation rules remain unchanged. | accepted | Existing 0.4.0 fanout matrix, real rc.1 non-regression E2E, and Human UAT |
| CLP-023 | Acceptance requires SDK unit/race coverage and real secure-context multi-Client E2E for inactive suppression, activation-time checks, Firefox-to-Edge same-content transfer, A remote-to-local self-suppression followed by B local-to-remote prompting, top-level focus/visibility, paste, delayed-signal races, background connection, permissions, expiry, reconnect, and destruction. Unified Console and downstream integration must use only the public template-neutral SDK. Human UAT, deployment, and publication remain separate approvals. | accepted | Complete candidate gate, local 1991/2991 evidence, Human UAT, [stable publication](private-history.md), and [fleet deployment](private-history.md), 2026-09-03 |
| CLP-024 | The Unified Console operator and launch workspaces become a multi-window reference client: they can keep different runtimes and multiple Viewers of one runtime open concurrently, with one independent `RemoteXAppClient`, prompt controller, state, diagnostics, controls, and cleanup scope per Viewer window. Windows are independently focusable, bring-to-front, movable, resizable, minimizable, and keyboard-switchable; activation uses ordinary Client focus rather than a clipboard coordinator. Connect, reconnect, disconnect, close, runtime stop, and managed-state actions remain visibly distinct and target-scoped; closing one Viewer never implies runtime stop or disturbs another. Geometry and clipboard choices are non-persistent, the managed/runtime navigation hierarchy is retained, and kiosk routes remain single-Viewer without new authority. | accepted | Real three-Viewer same/different-runtime, target-scope, move/minimize/Ctrl+F6/close rc.1 E2E and Human UAT |

## Clipboard prompt reliability release train

CLP-025 through CLP-029 are accepted for RemoteXApp `0.5.1` and SDK
`0.21.1`. They harden only the optional Browser SDK prompt UI and its documented
embedding contract. Manager/gateway protocols, clipboard data semantics, App
Package ABI V1, templates, and drivers remain unchanged. Implementation,
complete automated/local E2E, and local 1991/2991 deployment passed;
Human UAT was accepted and annotated `v0.5.1-rc.1` was published as an
independently verified GitHub prerelease on 2026-09-03. Stable `v0.5.1`
publication and exact-artifact alignment then completed for the eight named
local and sandbox endpoints with no runtime identity or configuration drift.
The complete locked scope is in
[`clipboard-prompt-reliability-release.md`](clipboard-prompt-reliability-release.md).

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| CLP-025 | `RemoteXAppClipboardPrompts` explicitly owns a top-anchored, content-height, bounded prompt root. Ordinary non-`!important` host rules that size every direct Viewer child must not stretch a prompt across the framebuffer; stacking, approval, dismissal, expiry, focus restoration, accessibility, and clipboard semantics remain unchanged. | accepted | SDK geometry regression, [rendered local candidate evidence](private-history.md), and [Human UAT](private-history.md) |
| CLP-026 | The public integration contract permits a host to size and position the supplied Viewer container but requires SDK-created descendants to remain SDK-owned. The hardening prevents accidental CSS interference; it does not claim isolation from `!important`, hostile same-page JavaScript, DOM removal, or arbitrary mutation. Custom presentation continues to use public clipboard events instead of restyling the standard controller. | accepted | Browser SDK and downstream integration contract updated for 0.21.1; Human UAT accepted |
| CLP-027 | Acceptance requires focused SDK tests plus real-browser reproduction with a host `> * { width:100%; height:100% }` rule, proving top/content-height single and stacked prompts, bounded long text, clickable unobscured framebuffer, Yes/X accessibility, and unchanged Console/kiosk lifecycle behavior. Human UAT, deployment, and publication remain separately approved actions. | accepted | 78 SDK subtests, complete gate, isolated App catalog, post-deployment 1991/2991 real-browser evidence, Human UAT, [stable publication](private-history.md), and [alignment](private-history.md), 2026-09-03 |
| CLP-028 | Standard prompts distinguish direction through redundant high-contrast cues: local-to-remote uses an orange-red background, upward arrow, and explicit `Local → Remote` wording; remote-to-local uses blue, a downward arrow, and explicit `Remote → Local` wording. Success is briefly green, failure is dark red while retaining direction, and expiry is neutral gray. Yes/X controls, focus indication, text, contrast, and accessible names must remain clear without relying on color alone, and the more opaque bars must avoid unnecessary heavy framebuffer blur. | accepted | Unit state matrix, real Chrome two-direction rendered/hit-test evidence on local 1991/2991, and Human UAT |
| CLP-029 | After remote-to-local content is successfully written, the same Client suppresses its resulting local-to-remote rebound using a canonical account of what the browser actually committed rather than the complete remote offer. The mechanism must contain no MIME-, application-, template-, browser-, or platform-specific branch. Any allowed representation may be omitted, reduced to a successful fallback, reordered, or normalized without creating a false prompt; reconciliation is serialized with the write, authorized post-write readback is authoritative, and absence of read authority must not trigger permission solely for suppression. A genuinely different value introduced during or after the write must still prompt, and another Viewer retains its independent CLP-021 behavior. | accepted | Unit matrix, real two-Viewer Mousepad and LibreOffice rich-format E2E, post-deployment 1991/2991 E2E, and Human UAT |

## Application exit and graceful shutdown

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| EXIT-001 | A clean driver-reported application exit or desktop logout applies the existing idle action immediately. | accepted | Mousepad and XFCE live validation |
| EXIT-002 | A clean exit disconnects the viewer without automatic relaunch; a later attachment can start a new session generation. | accepted | SDK regression; XFCE generation-2 live validation |
| EXIT-003 | Manager-initiated cleanup invokes an immutable application-specific shutdown hook before terminating the session cgroup. | accepted | Mousepad/XFCE API stop and rc.6 `PrivateTmp` regression |
| EXIT-004 | Blocked, timed-out, or failed graceful shutdown preserves the session across manager restart and allows user reconnection. | accepted | Unsaved Mousepad block/reconnect/save validation, timeout regression, and managed manifest restart-adoption regression |
| EXIT-005 | Grace timeout, warning age, and optional force age are administrator-owned host policy and cannot be changed by templates or instance overrides. | accepted | Effective-policy API and live warning/force deadlines |
| EXIT-006 | Shutdown requests and delayed actions are qualified by session generation and request ID. | accepted | Restart persistence and timer guard validation |
| EXIT-007 | An explicit force, including a managed desired-stop repeated after the runtime entered `shutdown-blocked`, bypasses the hook, terminates the cgroup, and is visible in runtime status. | accepted | API/SDK contract, live Mousepad force, and blocked-to-force managed regression |
| EXIT-008 | Real applications prove native close, unsaved-document blocking, reconnect resolution, and force behavior before acceptance. | accepted | `graceful-shutdown-rc5.json` |
| EXIT-009 | A private session bus must use the per-runtime `/run/user/<uid>` socket directory so manager hooks work with `PrivateTmp=yes`. | accepted | `graceful-shutdown-rc6-private-tmp.json` |
| EXIT-010 | A status-enabled app reports ready only after its closeable window exists, and hook-internal waits finish before the manager deadline. | accepted | Driver regression and rc.7 production SDK E2E |
| EXIT-011 | A clean application exit emits one terminal SDK event, disconnects intentionally, and does not report reconnect errors or automatically relaunch. | accepted | SDK race regression and rc.7 production Alt+F4 E2E |

See [`graceful-shutdown.md`](graceful-shutdown.md) for the normative protocol.

The normative behavior, data model, lifecycle matrix, upgrade, and rollback
procedures are in
[`driver-version-lifecycle.md`](driver-version-lifecycle.md). Production proof
is in
[`driver-version-lifecycle-production.json`](private-history.md).

## Clipboard empty-content handling — closed release train

Accepted and formally published as Core `0.5.4` / SDK `0.22.0`. Local
1991/2992 retain the accepted rc.1 until separately approved alignment.
See the [release train](clipboard-empty-content-release.md) for the contract,
Human UAT and publication evidence.

| ID | Requirement | Status | Verification |
|---|---|---|---|
| CLP-030 | Omit zero-byte representations while preserving all valid supported formats and whitespace-only text. All-empty content is a no-op, never an implicit clear or successful sync. | accepted | SDK/backend matrix and [local acceptance](private-history.md) |
| CLP-031 | Nonempty HTML retains its nonempty plain-text fallback requirement. The locked missing/empty fallback policy is clear rejection without mutation, silent downgrade, implicit reread, or fabricated fallback. | accepted | HTML/plain combinations and preserved rich formats; [local acceptance](private-history.md) |
| CLP-032 | SDK, Manager and Gateway enforce consistent empty-content semantics, including direct API calls. Validate the full offer before destination mutation; real read/validation failures are not emptiness, and valid empty parts must not produce misleading EOF errors. | accepted | Direct API, late-invalid-part, truncated stream and atomicity tests; [local acceptance](private-history.md) |
| CLP-033 | Fingerprints and rebound suppression use actual normalized/written representations. Empty checks do not repeatedly prompt or emit sync success; later genuine changes and independent Viewers still work. Return `{skipped:true,reason:"empty-clipboard"}` for no-op manual calls. | accepted | Manual/prompt/auto, both directions, retry and multi-Viewer tests; [local acceptance](private-history.md) |
| CLP-034 | Acceptance covers zero-byte, whitespace, mixed formats, HTML fallback, read errors, limits, unchanged destination on failure/no-op, and genuine-change/rebound behavior through unit/API and real-browser Mousepad/LibreOffice paste/readback tests. | accepted | [Exact candidate and both local endpoints](private-history.md); [Human UAT accepted](private-history.md) |

## Clipboard prompt consistency — 0.10.0 accepted release

Current status: CLP-035–040 accepted in formal 0.10.0 / SDK 0.27.3; all eight
approved Managers are aligned. Historical candidate status entries below
are superseded by this completed release. Existing runtime pins were preserved.
See [publication](private-history.md) and
[alignment](private-history.md), including the
initial Firefox fault-injection timeout and subsequent successful repetitions.

2026-09-12 superseding acceptance: Human UAT accepted CLP-035–040 and
authorized formal Core 0.10.0 / SDK 0.27.3 publication and remaining-environment
deployment. Historical pending-UAT entries below retain the candidate timeline;
publication and alignment evidence will be recorded after those gates complete.

Status: implemented, tested and deployed as Core 0.10.0-rc.1 / SDK 0.27.0 on
local 127.0.0.1:1991/2992; Human UAT pending. See the
[locked train](clipboard-prompt-consistency-release.md). Controlled regressions
cover duplicate ownership, recovery and stale consent; the original operator
incident is not attributed to a confirmed specific event. Existing local XFCE
retains its 0.9.1 pin; use a new or explicitly upgraded runtime for UAT.

The operator retained three governing principles: follow genuine changes;
keep only the latest valid prompt per direction per Viewer (revalidate on Yes,
never silently substitute new content); and let the user choose when both sides
independently changed, including deferring auto mode in that conflict. See the
[agreed principles](clipboard-prompt-consistency-release.md#three-governing-principles--retained-by-operator-2026-09-12).

| ID | Requirement | Status | Verification |
|---|---|---|---|
| CLP-035 | Deduplicate by supported rich-content identity and event generation/revision/source; distinguish genuine changes, duplicate delivery, reconnect recovery and own-sync echoes without discarding formats or permanently suppressing legitimate later copies. | implemented | [Local candidate verification](private-history.md); Human UAT pending |
| CLP-036 | Revalidate offer applicability and relevant observed source/destination versions before Yes or auto-sync writes; do not silently overwrite independent new changes. Define stale/conflict handling and achievable browser race guarantees before implementation. | implemented | [Local candidate verification](private-history.md); Human UAT pending |
| CLP-037 | Keep only the latest valid prompt per direction per Viewer. After successful sync, clear only proven duplicate, synchronized or superseded prompts in that Viewer. Preserve independent opposite-direction changes and other Viewers; genuine two-sided changes require user choice, including in auto mode. Do not select direction by timestamps or blanket-clear the opposite direction. | implemented | [Local candidate verification](private-history.md); Human UAT pending |
| CLP-038 | Reproduce the report with payload-free event evidence and cover duplication, recovery, simultaneous copies, delayed Yes, MIME transformations, rich/empty/error cases and multi-Viewer behavior through unit/API and real-browser Console, Mousepad and LibreOffice tests. | implemented | [Local candidate verification](private-history.md); Human UAT pending |

## Clipboard sync receipt presentation — follow-up source change

CLP-039 duration amendment: successful notices default to three seconds
(`successDuration:3000`), with explicit SDK overrides preserved. This amendment
is deployed on local loopback 1991/2992 as `0.10.0-dev.20260912-clp039-3s`,
SDK `0.27.2`. Served-SDK browser timing measured 3014/3020 ms respectively;
117 SDK tests passed. Human UAT remains pending.

| ID | Requirement | Status | Verification |
|---|---|---|---|
| CLP-039 | Successful sync notices have no Yes/× buttons, retain direction and auto-dismiss, identify actual transferred formats (Plain text, Rich text HTML/RTF, PNG image), and show up to 80 Unicode code points of plain-text sample plus ellipsis. Browser fallback must describe only written formats. Render samples as text, never HTML; do not add samples to public offers, state events or diagnostics. Pending confirmations and retryable errors retain actions; empty skips must not claim success. | deployed locally; Human UAT pending | 117 SDK tests; both endpoints' two-Viewer Mousepad/LibreOffice checks, including actual successful notice assertions; [deployment](clipboard-prompt-consistency-release.md#clp-039-follow-up-local-deployment--2026-09-12) |

## Clipboard receipt content details

CLP-040 deployment: both local loopback 1991/2992 now run development build
`0.10.0-dev.20260912-clp040`, SDK `0.27.3`. All 118 SDK tests passed.
Served-SDK browser fixtures verified both directions, per-format/total bytes,
PNG dimensions and three-second removal. These fixtures stub transfer I/O;
no new application paste E2E is claimed. Human UAT remains pending.

| ID | Requirement | Status | Verification |
|---|---|---|---|
| CLP-040 | In both directions, success notices show each actually transferred representation's byte size (B/KiB/MiB), a total for multiple representations, and PNG width × height in pixels when available. Sizes mean encoded clipboard payload, not original document size or decoded image memory. Preserve the plain-text preview, three-second default and absence of action buttons. Browser fallback reports only written formats. Missing image metadata must not fail an otherwise successful sync. | deployed locally; Human UAT pending | SDK receipt/PNG/UTF-8/fallback and served-SDK browser fixture tests |

## Next release — clipboard prompt icon clarity and preview

CLP-041/042 UAT refinement: reduce the candidate's direction and action icons
by 30% (28→19.6 px and 22→15.4 px), retain button hit areas, and vertically
center the text and direction icon. Deployed locally as 0.10.1-rc.2 / SDK 0.27.5;
the linked rc.1 evidence below describes the preceding candidate. See the
release train for the rc.2 layout/deployment verification.

Status: CLP-041–043 and the sizing refinement are accepted and released in
formal Core 0.10.1 / SDK 0.27.5. All eight approved Managers are aligned;
existing runtimes retain their pins. See the
[formal verification](private-history.md).
The rc.1 evidence below records the earlier local candidate.
See [verification evidence](private-history.md).
See [next release train](next-release-train.md).

| ID | Requirement | Status | Verification |
|---|---|---|---|
| CLP-041 | Enlarge and thicken Local → Remote up-arrow and Remote → Local down-arrow icons; SVG is permitted/preferred. Retain direction labels/colors and ensure clear, unclipped presentation across narrow Viewers and browser zoom. | accepted; released 0.10.1 | Both directions, responsive layout and visual UAT |
| CLP-042 | Replace visible Yes text with a tick/check icon visually matched to dismiss X in size, weight, button geometry and alignment. Preserve approval/dismiss semantics, accessible labels/tooltips, keyboard focus/activation and in-flight states. Success receipts remain button-free with the existing three-second duration and content details. | accepted; released 0.10.1 | Shared SDK/Console/kiosk controls, accessibility and clipboard regression tests |
| CLP-043 | Both directions' pending confirmations show readable content types, encoded byte sizes and safe bounded previews: plain-text sample; PNG thumbnail/dimensions; rich text uses accompanying plain text, never rendered markup. Preview matches the offered source revision, remains Viewer-local/ephemeral, obeys permissions and resource limits, and never writes clipboard content or bypasses consent revalidation. Indicate unavailable previews, discard stale async results and release resources. | accepted; released 0.10.1 | Both directions, text/rich text/PNG/multiple formats, UTF-8 sizes, permission denial, empty/unavailable content, safe rendering, stale revisions, cleanup and real-browser pre-consent checks |

## Maintenance rule

Every feature pull request must update this register when it adds, changes,
accepts, or defers a requirement. Use a new stable ID; do not renumber old
entries. A behavior change must also update the design log and `CHANGELOG.md`.


AUD-005/006 development refinement (2026-11-28): the document registry v9
constructs each native bootstrap in an SDK-owned same-origin child realm.
Logical audio ports and device/graph authority remain in the parent. Remove an
obsolete realm only after its last logical client releases; keep one reusable
healthy bootstrap. Metadata-only entries retain incarnation IDs and consumed
probe budgets. Realm removal does not reset unknown/hung-worker limits or permit
late confirmation to select a superseded owner. This implements the mechanism
selected after the failed Worker 10 native-retirement control; new native and
repeated-retirement qualification, the full fault inventory and long-duration
resource acceptance remain required.


AUD-005/006 diagnostic ownership refinement (2026-11-28): statistics retained by
an audio controller or published to host observers must use parent-owned scalar
objects. A graph-realm MessagePort can deserialize an otherwise flat statistics
object with a child-owned prototype, retaining that entire retired Window and
Document. Copy before both retention and publication; clearing the controller's
field only at disposal does not repair a host's already-retained receipt.
Native audio counters at zero do not prove graph-document retirement. Verify
released-handle and retained-observation roots, post-GC Document/DOM endpoints,
and proportional process resources separately, without GC inside natural or
stress intervals.


AUD-006 Worker loading/recovery refinement (2026-11-28): an acknowledged native
bootstrap error permits a same-name replacement under one live retry flight,
with exponential backoff from one to thirty seconds. It neither spends nor
resets the unknown/hung incarnation probe budget; only a different confirmed
Worker ID resets that budget. A second disruption before replay completes stays
owned by the flight. Pending acquisition counts as live demand and supports
AbortSignal cancellation. Off/release/dispose/authority or runtime retirement
must prevent late registration, replay or capture; uncertain registration is
released FIFO on its exact port. The Host must not await an obsolete low-level
ready attempt before acquisition. No caller retry loop, new permission prompt,
new media WSS for all-off interests, or new authority is introduced. Validate
initial script failure, prolonged failure/restoration, replay overlap, cancellation
and strict unknown-worker bounds in models and the actual served native pair;
this refinement is development, not complete fault or long-duration acceptance.


AUD-005 closure ownership refinement (2026-11-28): returned terminal handles must
not retain a registration transaction's MessagePort through shared lexical
contexts. Keep returned handle creation separate from pending registration and
its uncertain-result cleanup. Verify the actual retained-handle heap path and
one reusable bootstrap/port endpoint; zero explicit fields is insufficient.


AUD-005/006 cancellation and failure ownership refinement (2026-11-28): recheck
live demand before an unknown bootstrap probe, before fallback after its
result, inside a queued cross-document lock and again after that lock returns. Last-owner release cannot create later probe clients. Cached failed
startup Promises and retained terminal handles must not keep native callback
receivers alive through raw Error stack frames. Request fences/port closure
remain synchronous; rejection creation runs outside that native stack, retaining
diagnostic codes without foreign receiver roots. Actual retained-Promise native
and cancelled-owner cleanup are required beyond functional cancellation alone.


AUD-006 requested/effective state refinement (2026-11-28): a newly created logical
port is not proof that replacement initialization or replay has completed.
During rebind, committed explicit off and another participating document's off
must update requested/effective snapshots immediately, even when that port is
non-null. Observe current journal cancellation without restoring effects,
starting capture or inventing remote readiness. Healthy acknowledged operation
semantics remain unchanged. Verify pending-init and cross-document red/green
regressions plus an exact served browser control.


AUD-006 subscription cleanup refinement (2026-11-28): invalidating a cached
route configuration after source/owner loss must not erase the obligation to
retire the server subscription. Track a possibly applied subscription before
sending subscribe. Keep it through capture loss, explicit off, domain unavailability and failed
unsubscribe; clear it only after acknowledged unsubscribe or connection
retirement. A healthy target's automatic microphone recovery must never deliver
PCM to a target whose intent is off. Verify actual selected/unselected Pulse
readback, server writer lifetime, shared-channel continuity and retry after a
failed unsubscribe, in addition to requested/effective UI flags.


AUD-005/006 failure-cache refinement (2026-11-28): a retained rejected ready or
public operation Promise must not retain a closed logical port through VM raw
call-site frames. Create RPC/timeout failures after their native callbacks
unwind, in a factory receiving only scalar diagnostics. Rebuild cached ready
failures in that separate scope, preserving common built-in error type, name,
message, code, status and the original primitive stack string. Do not copy
arbitrary properties or raw causes/frames across this lifetime boundary. Sample
diagnostic getters once before type validation. Keep synchronous capture/port
fences, retry budgets and the successful ACK path. Verify invalid-contract and
quota errors retained by a live page with actual native snapshots, including
the default bundled SDK, before qualification.

The same boundary applies to public `setSpeaker`, `setMicrophone` and `release`
rejections, including graph initialization and intent-journal failures. Retaining
their public Promise/Error must not retain a retired Context, Worklet proxy or
graph document. Verify an actual failed Worklet HTTP request and native resource
counts in the same live page while the original public failure remains held;
clearing caller references or a scalar-only counterfactual is not a fixed-product
pass. Permission and synchronous off/capture fencing remain unchanged.

AUD-006 multi-Manager isolation refinement (2026-11-28): the SDK automatically
partitions audio context/control requests by its canonical public Manager base;
verify the exact echoed namespace before accepting context authority. Derive
cookie selectors and escaped public cookie paths from that namespace and bind
scope lookup, one-use upgrade grants and principal correlation to it. Identical
internal container state/listen settings, shared browser cookie jars, different
ports and different proxy paths must not invalidate another Manager's scopes or
live renewals. Namespace metadata is not authentication; retain ingress,
principal/login, cookie, one-use grant and runtime/domain fences. Malformed or
oversized metadata is rejected. A wrong namespace cannot borrow or revoke a
scope. Worker 11 and bootstrap registry 10 prevent old live coordinators or old
reservation budgets from handling the new contract. No host configuration or
new login header is required. Legacy empty-namespace requests retain their API;
complete multi-Manager isolation requires the matched new Core/SDK, not a mixed
pair. Prove cross-Manager fresh media and independent shutdown before qualification.

AUD-006 runtime-observation refinement (2026-11-28): failed status-file reads,
malformed/invalid details and a stale driver generation must not synthesize an
authoritative application failure and permanently cancel live integration intent.
Expose a Manager-only `applicationStatus.state: unavailable` projection with the
current runtime generation and bounded diagnostics; never write it as a driver
status or broadcast failed private paths/details. SDK coordination preserves and
retries observation while retaining the live runtime owner. Actual current
driver errors/exits, account/logout/access rejection and runtime generation
retirement remain fenced. Verify actual descriptor exhaustion, a live App and
unchanged generation, observed unavailable/recovered status, restored limits,
fresh duplex data and clipboard continuity without host re-enable before
qualifying this boundary. Controller expiry and interrupted cleanup are separate
preflights; neither alone establishes product recovery.

AUD-006 compound-outage source refinement (2026-11-28): retain an otherwise
eligible live source using still-requested microphone intent rather than current
per-route delivery eligibility. Domain metadata failure can fence every route
before a transport disconnect without cancelling any request. The disconnect
must keep that source muted/fenced, then require fresh route authorization and
delivery nonce before transmitting again. An actual current access rejection,
permission/device loss, owner release or explicit off still stops capture.
Prove real all-target domain uncertainty plus WSS loss, original-source identity,
no additional device request, fresh authorized media and off/revocation controls;
never classify a retained source as effective delivery during the outage.

AUD-006 committed-off refinement (2026-11-29): if speaker/microphone off is
successfully journaled for the current handle/operation/epoch, retirement of its
attempted Worker port before the RPC reply must not turn the committed off into
a host-visible failure. This is an intent cancellation receipt, not proof of
physical PCM delivery. Keep local capture/route fencing and report current
media state separately. A live-port semantic rejection, uncommitted journal
write, newer local/shared intent, release or disposal must not be acknowledged
by this exception. No automatic on replay, host retry loop or new capture is
introduced. Actual compound recovery and remaining long gates stay required.

AUD-006 resource-evidence refinement (2026-11-29): proportional-memory collection
must recheck PID/start-time/UID after a failed proc read. Record a proven exit or
identity replacement as explicit incomplete/churn evidence, never stable zero.
ESRCH from an open smaps descriptor after task exit differs from denied/missing
memory on the same live task. An unproved exit or unreadable identity remains
an unreadable sample. Resource comparisons require matching application phases
and stable browser-family/backend-UID membership; preserve excluded/raw records.
Sampler conformance and a finite preflight are not long-duration acceptance.

AUD-006 playback-jitter refinement (2026-11-29): complete ordered 20 ms frames with
ordinary arrival jitter must not repeatedly start an empty renderer. Prime three
frames per speaker before initial rendering and after starvation, adding about
40ms lookahead while preserving eight queued frames per speaker and 64 aggregate
credits. One re-priming speaker must not block healthy peers. Do not return
consumption credits before consuming/dropping the corresponding frame. Explicit
off, route removal, media epoch/reset and retirement retain immediate discard
and stale-frame fences. Current immutable input/render controls, frozen arrival
replays, measured startup-delay tradeoff and real repaired output are separate
proofs; model passes do not qualify downstream device or long-duration behavior.


AUD-006 microphone-jitter refinement (2026-11-29): a permitted eight-frame
capture-credit batch must fit the browser WebSocket admission budget, including
its eight-byte packet headers. Admit at most 15,424 pending microphone wire bytes;
compact silence consumes its actual eight bytes. Pressure drops current PCM,
not the valid source or shared connection. Native microphone playout primes
three complete 20 ms frames before starting and after starvation, retains at most
eight queued frames and requests 60 ms Pulse writer latency. Exact digital-zero
frames remain valid input. Supersede the five-frame/eager writer policy for this
development candidate only; old release history is unchanged. Explicit off,
revocation, generation change and retirement cancel/discard without draining old
speech. No new host API, permission, media token or wire version is introduced.
Model batch and jitter proofs remain separate from real default-artifact duplex,
privacy, retirement, resource and natural/stress acceptance.

AUD-006 playback-credit refinement (2026-11-29): a delayed consumed-credit ACK
must not immediately discard otherwise valid speaker PCM. Keep a single FIFO
of at most eight additional unsent stereo frames (30,720 PCM payload bytes)
across routes, in addition to existing Worklet queues and aggregate64 in-flight
credits. Drain only with actual available credits. Drop the oldest unsent
complete frame on sustained overload and reject delivery older than200ms using monotonic browser time.
Fence pending frames by connection, playback owner/reset epoch, route identity,
domain and speaker-intent revision. Off, retirement, disconnect and rebinding
discard pending old audio without replay into a new owner or domain. Reset and
removal must reach a bound direct playback port. No new host action or wire
version; model proof does not qualify real device timing or long stability.


AUD-006 per-route playback credit refinement (2026-11-29): Worker12 admits at
most eight outstanding frame IDs per runtime route and64 aggregate. A current
playback reset epoch, route epoch and outstanding frame ID must match before
one credit is released. Duplicate/future/retired ACKs cannot expand admission.
Off, domain replacement, owner/rebind/reset and retirement fence old IDs and
pending PCM. Preserve FIFO within each route while allowing another route to
use its own credits. Keep the existing eight-frame aggregate unsent bound and
monotonic200ms delivery-age cap; overload may still drop complete frames. This
supersedes aggregate-only Worker11 admission and P26 global FIFO head blocking.
Host intent APIs and backend PCM framing stay unchanged. SDK/Worker handshake12
and a fresh Worker name require matching assets; hub registry10 remains valid.
The paired real coordinator/Worklet burst regression and native/long/resource
qualification are separate acceptance gates.

Worker12 also keeps consumed-credit starvation progress per route. A healthy
route's ACK cannot hide three seconds of missing ACKs on another route with
continued current PCM. Quiet routes do not trigger that watchdog. Recovery
rebinds the existing playback graph/media; no new capture authorization or
transport heartbeat is introduced.

AUD-006 playback admission refinement (2026-11-29): a frame that can immediately
use its current route's available credits must not evict another route's unsent
PCM. Validate current playback owner, connection/reset epoch, route object,
domain and speaker revision before direct admission. Never overtake an earlier
unsent frame on the same route. Use the same scoped credit allocator as queued
delivery; retain eight aggregate unsent frames/200ms and8 outstanding per route,
64 aggregate. True pressure may still discard complete unsent frames. No host
API, permission, Worker protocol or Context latency change. Paired actual-source
replay is separate from rebuilt native/device/fault/resource/long qualification.

AUD-006 silence admission refinement (2026-11-29): at the existing eight-frame
unsent bound, prefer discarding the oldest pending frame declared silent by
the validated compact wire flag. If none is pending, discard incoming declared
silence instead of queued sound; retain consumed-credit starvation accounting
for that route. All-sound pressure keeps oldest complete-frame eviction. Do
not infer silence by examining content, change route order among retained
frames, enlarge buffers or alter the 200ms/credit/epoch/off/privacy bounds.
This supersedes oldest-only overload selection in the preceding playback
refinements; host APIs, Worker12 and capture behavior remain unchanged.
Paired source replay does not replace default native and long qualification.

AUD-005/006 playback render-cost refinement (2026-11-29): process packet spans
without changing stereo sample order, clipping, partial-head continuity,
priming, starvation, credits or off/epoch fences. Validated compact wire silence
may carry an optional strict-boolean internal hint. Advance its actual duration
without mixing or retaining a zero PCM view; do not return credits early or
infer silence from full PCM content. Keep the full3840-byte envelope so old
peers ignore the hint and new peers accept legacy unhinted PCM. Worker12,
eight frames per route,64 aggregate and eight unsent/200ms bounds remain.
Structural read/retention counts and exact-sample parity do not qualify native
CPU, signal quality, fault recovery, actual memory or long-duration behavior.


AUD-005/006 capture cost refinement (2026-11-29): avoid per-sample channel
iterator requests in the native capture Worklet. Preserve channel summation
order, averaging, missing/NaN handling, clipping, PCM rounding, exact frame and
credit limits, delivery resets, no sidetone and terminal cleanup. Structural
counts and source parity do not qualify native CPU/GC, signal quality or
recovery. Keep graph ownership, Context latency/sample rate, source constraints,
wire/Worker contracts, all buffer/permission/off/epoch fences and the original
fault, native retirement, natural/stress and resource qualification gates.

AUD-006 render-batch refinement (2026-11-30, supersedes the three-frame playback
prime above): prime the full existing eight20ms credit window per speaker at
initial rendering and after starvation. Keep eight queued/in-flight frames per
route,64 aggregate credits, eight unsent frames/200ms and immediate off/epoch
fences. Model incoming availability and asynchronous credit tasks through the
actual coordinator; never feed unbounded frames straight into the processor to
claim pipeline overflow. Preserve complete PCM order, timed silence/credits,
independent speakers and clipping. About100ms extra lookahead versus P22 is a
tradeoff, not a hardware-delay guarantee. P36 does not qualify native input or
downstream output, supported-platform resources or final natural/stress/UAT.


## CI reliability — selected 2026-12-08

| ID | Requirement | State | Verification |
| --- | --- | --- | --- |
| QCI-001 | Replacement-identity fixtures retain the original filesystem object and explicitly establish a distinct replacement before asserting rejection. Preserve production boot, UID, inode and process fences; do not treat temporary-directory tests as cgroup-v2 E2E. | implemented; hosted qualification tracked in #145 | Repeated/race tests and an inode-check removal negative control |
| QCI-002 | Hosted verification, Nightly, candidate and publication share explicit dependency profiles with bounded signed Ubuntu/npm downloads, unchanged package/toolchain/OS/CPU baselines and fail-fast setup. Never retry failed test gates into success or lower coverage/repeat/fuzz requirements. | implemented; hosted qualification tracked in #145 | Isolated mirror/command/failure tests, workflow checks and final-source hosted runs |
| QCI-003 | Release metadata must identify the exact selected versions of compiled third-party Go modules in the distributed notices. Reject notice/go.mod version drift without fetching dependencies or changing license terms. | implemented; final archive qualification in #147 | Positive metadata gate, stale-notice/future-module negative controls and exact-module license verification |
| QCI-004 | Immediately before publication, revalidate the exact accepted candidate and scan current source plus all four archived executables against the official Go vulnerability database without rebuilding. Bind receipts to unchanged inputs, source commit, pinned scanner/toolchain and stable before/after database metadata. Findings, unavailable/malformed/changing database data, source/byte drift and bounded command failure prevent publication; preserve evidence without weakening required CI. | selected in #151; qualification pending | Original published-binary failures, pass/finding/transport/drift/timeout controls and exact-candidate hosted publication gate |

## Core 0.17.9 maintenance qualification — selected 2026-12-09

[Issue #147](https://github.com/woodegg/remotexapp/issues/147) owns exact-candidate
qualification and publication of the dependency and QCI-001–003 changes in
[the maintenance scope](maintenance-0.17.9-release.md). Source checks are input
evidence, not acceptance of another version's archive. SDK0.38.1/Worker12,
Apps/ABI, default Kasm provider, native0.17.6 pins and recovery authority remain
unchanged. Require exact post-merge checksums, target-like archive E2E,
consolidated human UAT and unchanged-byte promotion. No downstream deployment
is inferred from this plan or from a successful build.

## Core 0.17.10 security qualification — selected 2026-12-13

The owner authorized immediate correction and a distinct new release under
[#151](https://github.com/woodegg/remotexapp/issues/151). Pin Go1.27.5 and
x/net0.64.0, retaining the Go1.26 language baseline, SDK0.38.1/Worker12,
Apps/ABI, default Kasm provider and published native0.17.6 identities.
Qualify QCI-004 on the exact post-merge artifact, including canonical
Ubuntu24.04/26.04 E2E, real native integration, human UAT and unchanged-byte
publication. Existing runtime pins require supported explicit replacement to
select newly compiled gateways; no implicit host/deployment upgrade is included.
See [the selected scope](security-0.17.10-release.md).
