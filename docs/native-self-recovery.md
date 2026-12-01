# Native integration self-recovery implementation and qualification

Selected by the owner on 2026-11-28 in
[Issue #119](https://github.com/woodegg/remotexapp/issues/119), including the
clipboard repair in [#117](https://github.com/woodegg/remotexapp/issues/117).
The objective is one complete UAT after systematic repair and production-quality
qualification, not separate acceptance of small implementation checkpoints.
PR #118 now carries this implementation, superseding its initial test-only scope.
This document is an implementation target and gate list, not a claim of passage.

The [current assembled-candidate snapshot](../tests/native-audio/qualification-dc928fa.md)
records the exact runtime identity, completed pressure/default-processing-hour
and original eight-hour scopes, preserved quality observations, resource and
continuity review, and separate qualification/UAT decisions.
The chronological checkpoints below describe their original artifacts; their
historical pending statements are not the current controller's running state.

The current development pair uses audio Worker 12 and bootstrap registry 10.
Earlier numbered checkpoints below describe their original scoped artifacts.
The newer native Viewer lease-retirement repair at the end of this document
changes the Core/SDK recovery classification without changing that Worker wire
contract. Fault/resource qualification must bind the exact composition; final
UAT readiness and owner acceptance must be recorded separately. Historical
checkpoints below cannot substitute for those current decisions.

Development checkpoint: SDK 0.38 / Worker 8 now connects the intent journal to
the audio owner/coordinator. Integrated module models cover rebind with a live
source, ended-source reacquisition, permission revoke/grant, late-result/off,
cross-document off/on, domain recovery with a healthy peer and access/identity
fences. Writer reservation precedes device acquisition; processor delivery ACK
precedes effective mic and PCM. These models are supplemented by scoped real
controls below; they do not qualify the complete state machine. Repeated silent
exit recovery is repaired in development, while full multi-document/Worker-hang,
clipboard destination ordering and remaining fault/resource gates stay open.
Do not start final qualification on an unfinished state machine.

A [real Chrome silent-exit control](../tests/native-audio/results-worker-silent-exit-20261128.json)
now confirms one Worker replacement reuses the same source and processor with
fresh speaker/mic data, but the next actual exit reaches the fixed replacement
limit while no Worker remains alive. Worker 8 adds an incarnation-qualified same-name bootstrap probe to repair
that bound. A [new headed Chrome control](../tests/native-audio/results-worker8-silent-exit-20261128.json)
passes twenty actual exits, retaining one source/processor and a single device
request with fresh speaker/mic data after every recovery. This single-document
development control does not qualify the whole fault class, new backend or
release. The failed Worker 7 control remains unchanged.

## New Manager recovery control (development)

The [ten-case new-Manager control](../tests/native-audio/results-new-manager-recovery-20261128.json)
uses the committed development Manager/SDK with unchanged pinned gateway,
drivers and Kasm component. Headed sandboxed Chrome, real Pulse and a synthetic
mic verify native-cookie deletion, two actual Manager restarts and a greater
than sixteen-second outage with the same parent source and fresh data. Temporary
controlled HTTP 401 stops capture; restored current access and already granted
permission allow an automatic new capture. No optional login-session header is
used. A changed observed ingress principal instead retires the old interests,
stops capture and causes no further capture during twelve seconds of observation.

An actual App stop retires its interests while another target retains the source.
After the [earlier failed attempt](../tests/native-audio/results-runtime-terminal-failure-20261128.json)
and backend classification repair, acquiring the old target receives HTTP 410 and
immediately releases that interest. A subsequent actual Worker exit replays only
the healthy target. Final awaited cleanup returns all nine sampled native audio
classes to zero in the same live page. Owned test resources are cleaned.

This audio-only Host-session control qualifies neither a complete display/24-class
matrix nor multiple real documents, physical hardware, OS sleep, long-duration
allocation, new native clipboard component, production build matrix or immutable
release. The final diagnostic GC is separate from the fault interval.

## Current-pair combined preflight (development)

The [eight-case current-pair control](../tests/native-audio/results-combined-current-pair-20261128.json)
combines the committed Core/helpers, embedded SDK and native clipboard v4 component
with real headed sandboxed Chrome, X11 and private virtual Pulse devices. One
successful attempt verifies service restart/long outage, cookie loss, Worker
exit and device/permission recovery with fresh clipboard plus two-way audio,
then explicit mic off across a service restart. Earlier incomplete attempts and
invalid device/capture-count assertions remain separate, rather than being
concatenated into that run. These are scoped development controls, not the
complete multi-document or 24-class audit.

Synthetic mic frequency changes after each fault; remote mic readback and the
actual browser output monitor must match the new markers. An unchanged peak or
constant fake WAV cannot distinguish buffered data from recovery. A standalone
no-SDK browser control checks the measurement path independently. Device removal
can leave a browser track reported live but silent, so neither a track flag nor
a required capture-count increase proves the outcome. Keep incomplete attempts
and invalid fixture assumptions distinct from product failures.

The actual permission control also exposed a stale route reason after effective
delivery recovered. Development code now clears a nonterminal target's reason
only when all its requested effects are effective, including the current mic
delivery ACK. Another unavailable target keeps its reason; the shared failure
clears only when connected routes have settled. Disconnect history remains
separate. Complete fault coverage on the current artifact, resource and long-duration
qualification are still required.

## Actual multi-document ownership and hung Workers (development)

[Two separate current-pair controls](../tests/native-audio/results-multidoc-worker-hang-20261128.json)
extend the preflight above without changing its implementation source. One
eight-case run uses two real documents, three Viewers and Mousepad/KWrite
domains. They share one audio WSS and capture while only selected mic targets
receive new signal. Cutting one selected Viewer preserves its duplicate,
another App, the audio channel and the capture. Foreground switches verify
both clipboard directions on both Apps. Closing the original capture owner
automatically hands speaker/mic to the live, participating, already-authorized
document. A per-App mic off leaves the other target live; retiring that last mic
target stops capture while the other speaker continues. Final owner disposal
releases the audio channel and capture.

A separate five-case run enters actual infinite loops in the native Workers,
rather than calling `self.close()` or inventing an error event. The first hang
recovers new data with the original source in about thirty seconds in this
local control, including expiry of the old audio lease. This is an observation,
not a recovery-time SLA. Both names hung then reach honest bounded failure:
four native SharedWorker clients/six ports in the live-page diagnostic endpoint,
no new capture, and explicit mic off still commits/stops locally. A later
live-page retirement snapshot has zero of all nine sampled native audio classes.
Diagnostic GC occurs after the fault/off interval; neither control is natural
soak or whole-browser allocation evidence. Earlier anonymous PSS growth, the
remaining 24-class/mixed cases and final candidate gates remain open.

## Worker bootstrap recovery (development Worker 8)

A silent exit need not emit `SharedWorker.onerror`. A new logical MessageChannel
sent over its cached dead native bootstrap cannot recreate the Worker. After a
bounded init timeout, construct one fresh native bootstrap under the **same**
name. The Worker returns an ephemeral random `workerId` in its init contract;
only a different confirmed incarnation resets that name's probe budget. The ID
is correlation, never capture, login or server authority. Unknown or unchanged
incarnations consume at most one extra native bootstrap per name. An error event
alone cannot reset the budget because an uncaught error may leave the Worker
alive. Coalesce concurrent document probes onto the newest bootstrap and reject
stale init completions.

Use at most two recovery names and at most four native bootstrap clients when
both names are nonresponsive. A genuine repeated Worker termination must reuse
the same name and recover repeatedly without exhausting it. A permanently hung
pair remains honestly blocked rather than accumulating unlimited native clients.
Existing owner watchdog/wake reconciliation follows a changed preferred name;
source availability is only a candidate preference, not permission. A responsive
owner releases an unselected retained source after another capture is ready.
Explicit off fences locally and commits the shared switch even when the Worker
cannot respond; it does not require a new Worker to cancel intent. Returned
inactive state does not claim remote delivery or completed peer processing.

Model tests exercise twenty silent exits, one hundred incarnation-qualified
hub replacements, same-incarnation/error probe bounds, concurrent probes and
cancellation during rebind. Real browser/native-resource and multi-document
fault qualification remain separate requirements. P20 also verifies fifty
actual same-name exits with bounded native clients in a separate minimal
no-audio control. The headed audio run observed anonymous PSS increase from
about 205 to 268 MiB across its short sampled interval, with no forced GC and
zero SwapPss. This is an unresolved resource observation, not long-duration
allocation acceptance; inspect retirement/GC and native roots before qualification.

The [graph baseline](../tests/native-audio/results-graph-baseline-20261128.json)
preserves the pre-repair reproduction of three SDK defects using controlled
browser API models: rejected Worklet loading remains cached, a closed Context is reused on
later attempts, and temporary Context suspension stops the held capture source.
Worker replacement alone does not repair these graph failures. The new graph
implementation resumes/rebuilds under valid intent and passes model regressions;
real browser/native retirement and complete qualification remain required.

## Audio graph recovery (development)

A source and its processing graph have separate lifetimes. Suspend fences PCM and
attempts to resume an already authorized Context; it does not stop a valid track.
A failed module retires the unusable graph before replacement and preserves
valid intent. A processor error replaces only that failed node; its healthy
sibling and Context remain usable. Whole-Context replacement uses the
[owned graph boundary](#owned-graph-execution-environment-sdk-038-development)
described below; the earlier Context-only implementation failed native retirement.
Rebuild
capture only after current intent, permission and writer checks, and require a
fresh processor delivery ACK. An old processor's delayed error cannot invalidate
a newer graph. Playback-node construction failure also enters this reconciliation.

A native `addModule`, `resume` or `close` Promise may remain pending after the
SDK's three-second observation deadline. Join that native flight rather than
creating another for every retry. One additional resume is permitted for a real
user gesture that can unblock an earlier automatic autoplay attempt. A graph with unresolved native operations cannot justify unlimited parallel
operations. Owned realm retirement detaches its obsolete operation observations;
without that ownership proof unresolved work stays quarantined. Existing healthy
graphs continue; late completion of an observation in a live realm can wake it. Late settlement wakes recovery, including when the wake
arrives during another reconciliation. Close/retirement failure is reported,
not treated as successful native cleanup. Pending operation records detach owner
callbacks on disposal and release closed Contexts when late native work settles.
Native-resource behavior still needs real browser qualification.

Explicit off/logout/retirement must prevent late construction or device opening.
Automatic graph recovery checks current participation and never prompts. Bound
retirement error history to eight records plus a total counter. A Context
reported closed is **not** terminal render evidence. Healthy processors must
terminate before SDK-owned Context close; an already-closed graph instead needs its
owned execution environment retired, with native release measured in browser
qualification. A missing ACK without positively retired ownership is incomplete;
record a recovered realm fallback separately from an acknowledged render.

`actualSpeaker` now requires both an acknowledged server route and an eligible
ready playback owner. It cannot prove the user's physical output is audible.
`playbackBlocked` and local `contextState`/`contextReason` distinguish graph and
browser-policy conditions from mux transport. `actualMic` retains its source
and delivery-ACK requirement. A permanent native close/module/resume hang remains
an honest bounded recovery/cleanup condition; final fault audit and long-duration
native/allocation tests are not replaced by model passage.

## Contract

The live client sets requested speaker/microphone/connection intent. SDK and
server reconcile effective state, fresh grants, transport, processors and capture.
The host displays requested, recovering, active, blocked and retired states; it
does not resend enable on every reconnect or maintain its own recovery loop.

Service/transport/Worker replacement must not permanently discard a still-valid
request. Separate capture-source lifetime from transport lifetime. Prefer
retaining a valid live track through an interruption, disabling delivery and,
where appropriate, the track while offline. Do not stop a valid source solely
because a connection epoch changed or a twelve-second timer expired. A real
capture end retires the old device/frames, not the user's request. Automatic
reacquisition is permitted only for a live, unreleased authorized owner whose
current request is still enabled, with current browser microphone permission
`granted` and fresh current-runtime route authorization. Recovery must not open
a permission prompt, take over another writer, switch accounts or send buffered
old PCM. Browser inability to prove permission is an honest blocked condition.

This supersedes the unconditional "recovery never calls getUserMedia" rule and
the requirement for another click after every ended capture in the
[0.17.5 recovery contract](integration-intent-recovery.md). It does not change
explicit off/logout/dispose, identity fencing or old-generation retirement.
Initial use still follows the browser's permission and playback policies.

The [Media Capture specification](https://www.w3.org/TR/mediacapture-streams/#permissions)
states that granted permission avoids a permission prompt but does not guarantee
device acquisition. Device and context failures therefore need bounded recovery
and cancellation, not permission assumptions or a blind repeated enable call.

## Owned graph execution environment (SDK 0.38 development)

The [earlier whole-Context control](../tests/native-audio/results-graph-retirement-failure-20261128.json)
retains twelve native Contexts, fourteen WorkletNodes and twelve MessagingProxies
while sound recovers. That failed implementation remains recorded. A matched
[mechanism control](../tests/native-audio/results-closed-context-frame-20261128.json)
then shows that retiring an owned same-origin graph execution environment removes
those native roots; direct Context close alone does not. Current implementation
uses that ownership boundary rather than treating `closed` as retirement proof.

The parent audio controller owns the journal, requested state, Worker connection,
permission observations and MediaStream. It synchronously creates an inert,
hidden same-origin iframe with an initial inherited about:blank document; Context
and WorkletNode constructors belong to that child realm. No navigation, new
credential, endpoint, permission request or host recovery loop is introduced.
The graph's document identity and connection are observed so removal/navigation
can be detected even when the destroyed child cannot deliver state events.

Normal teardown mutes output, disconnects the source graph, posts processor
termination, joins render acknowledgements and closes the Context. An already
closed graph cannot run that acknowledgement; a stuck graph may exceed a bounded
wait. In those cases retire the **owned graph realm**, clear parent callbacks,
ports and node/document references, and finish retirement using that ownership
boundary. This does not reload or retire the embedding application. A still-valid
parent microphone source can feed a replacement graph only after current intent,
permission/writer checks and a fresh delivery acknowledgement.

A browser-native Promise is not declared fulfilled by a JavaScript timeout.
After owned realm destruction the SDK detaches the obsolete observation, rejects
its owner wait and releases Context/controller references from the native
callback scope. Late native completion cannot wake, overwrite or retire a newer
graph. Per-live-graph native operations remain bounded; an unavailable/blocked
realm fails honestly rather than falling back to an unowned parent Context.
Only a positively retired owned realm permits this alternative termination
proof. Missing acknowledgement without such a boundary remains incomplete.

A scoped headed Chrome/Kasm/Pulse control now covers real module rejection and
retry, suspension, ten complete Context replacements and ten actual processor
throws. The microphone remains parent-owned, has one device request, and produces
fresh remote readback after each recovery. Active Context/node/proxy counts match
1/2/1; after awaited owner disposal all sampled audio classes return to zero and
no SDK audio realm remains. This development control is not the new-backend,
full policy/fault/resource, natural-soak, combined-stress or final artifact gate.
The failed controls are retained. The separate
[policy and late-operation control](../tests/native-audio/results-owned-realm-recovery-20261128.json)
also covers same-origin script/frame CSP, a genuinely delayed module fetch,
an unresolved close wrapper, late completion, cancellation and ignored processor
termination. Its immediate sample retains one stopped Stream/Track, matching a
no-SDK control; all nine audio classes reach zero after eighty seconds of live
idle. Neither diagnostic-GC lane replaces complete policy/fault/long-duration
qualification or the new backend/candidate gates.

## Ownership and ordering

- Keep the Worker as the shared audio route coordinator. One eligible capture
  feeds only explicitly selected targets. A domain failure does not reset other
  healthy routes, and display reconnection does not reset healthy audio.
- Give each live SDK audio owner an ephemeral identifier, including independent
  owners within one document. Shared intent metadata
  orders explicit on/off operations across documents and Worker incarnations;
  it never contains content, grants, device identifiers or persisted permission.
  A bounded origin-storage journal under Web Locks records per-runtime-generation
  switch epochs and participating live owner identifiers. Explicit off invalidates
  all older participation; an old page cannot resurrect a request after a later
  off/on from another page. The journal alone never authorizes media capture.
  Notify independent owners in the writing document as well as other documents:
  browser `storage` events exclude the whole writer document. Coalesce local
  notifications and detach retired owners; observer failures must not turn an
  already committed switch into a reported failed publication.
- Publish explicit intent with a monotonic revision. The Worker ignores stale
  commands and checks the revision again after each asynchronous context,
  capture and route operation. Synchronous local off fences current capture
  immediately; completion also joins shared intent publication.
- Reconcile permission, latest shared intent, current peer and fresh route before
  reacquiring a device. Recheck after the promise resolves; stop every late stream
  if permission, owner, intent or epoch changed. Source recovery must have at most
  one in-flight acquisition and one live capture for its coordination scope.
- Reuse a still-live source/processor across transport or Worker replacement
  only after rebinding the current capture token and a fresh delivery fence.
  Do not replay queued frames or retain an old peer's token in a callback. A
  new source is needed only when the old track/graph is genuinely unusable;
  explicit off/logout/permission or owner retirement still stops it immediately.
- Distinguish a requested route, server writer authorization and effective mic
  delivery. Automatic recovery must check fresh target/writer eligibility before
  opening a device and must not report actualMic until capture is ready and the
  new route/delivery fence is acknowledged. Writer contention must not trigger
  repeated device opens or silent takeover.
- A fresh document starts off. Missing/corrupt/unavailable shared metadata cannot
  authorize replay of an old on state. Bound journal entries/participants and
  remove retired participation. Capability fallback must be visible rather than
  silently weakening cross-document off protection.
- Use a new Worker protocol namespace when recovery commands change. Update
  SDK, Worker, worklet and ingress asset pins together. Existing runtime audio
  domains and server grant formats remain unchanged unless implementation proves
  a server-side change necessary. Do not add a required login-session header.

## Recovery mechanics

Use one cancellable reconciliation operation per owner, with bounded exponential
backoff and a capped delay. Wake it on network return, device/permission changes,
page resume and Worker messages. Ordinary hidden tabs retain healthy connections.
Freeze/OS suspension fences delivery, then resume reconciles current intent and
permission without requiring a new button click where the browser permits it.

Native cookie replacement is distinct from account replacement. Context returns
a stable Manager-scoped correlation of the existing ingress principal. Equal
observed principals permit fresh scope/service grants; changed or lost observed
principal/login bindings retire old interests. The correlation is not authority,
nor does it distinguish repeated logins of the same account. Older servers
without it retain conservative same-service scope-change handling. No extra
login header is required. Under scope pressure reclaim only inactive scopes with
no pending grants; never evict an active channel or reservation to hide a quota.

The transport-level implementation now retains a ready source beyond the old
twelve-second cutoff while owner heartbeats and requested mic routes remain.
It fences delivery and disables the live track during the interruption; a fresh
route and delivery nonce can resume it without another device request. Unit
controls include a simulated two-minute outage and temporary connection
contention. A [real headed Chrome/Kasm/Pulse control](../tests/native-audio/results-retained-source-20261128.json)
also passes over two minutes disconnected with fifty genuinely hidden samples,
the same live source/processor, no extra device request and fresh speaker/mic data
after reconnect. This uses an unchanged archived Core plus a development SDK,
without focus emulation or background timer overrides; it does not qualify new
backend scope correlation or long-duration allocation. This is partial
implementation: actual repeated Worker/source and permission-fault qualification
and the full acceptance gates are still outstanding.

Keep separate failure classes: retryable connection/service/device/domain loss;
blocked browser permission/playback/capability; terminal owner/identity/runtime
retirement; and explicit user cancellation. Initialization failure must not leave
a valid request permanently stranded after one retry. Nor may retries grow native
Worker clients, pending RPCs, timers, queues or stale callback maps without bound.
An actually unresponsive SharedWorker has no Window-side terminate API; bounded
replacement and an honest terminal resource/capability condition are required
instead of unlimited new worker names.

When possible, preserve a temporarily muted track and resume after unmute rather
than opening another device. Ended/unplugged tracks can be retried with granted
permission and device-change wakeup. Permissions revoked or changed to prompt stop
capture; automatic recovery must not ask for them again. Fresh granted permission
can permit recovery under the still-live intent. Playback recovery attempts to
resume/rebuild an already authorized graph, reporting an actual autoplay block
when the browser still requires an action.

The [capture specification's media lifecycle](https://www.w3.org/TR/mediacapture-streams/#life-cycle-and-media-flow)
permits releasing disabled devices and deferring reacquisition/unmute while a
document is out of view. Do not create an SDK deadlock by disabling a track merely
because the UA muted it and then requiring unmute before it can be enabled.
Fence PCM separately; preserve a valid source's enabled state through UA mute,
and allow permitted, in-view re-enablement only under current intent and writer
authorization. A module model covers this ordering; actual hardware/browser
behavior remains a separate qualification requirement.

## Fault disposition and required evidence

Each row in the [24-class fault inventory](native-audio-faults.md) needs its own
test or an explicit, justified terminal/blocked disposition. Grouping does not
substitute for that audit.

| Classes | Target |
| --- | --- |
| WSS, transient HTTP/renewal, ACK and long outage, service epoch | Reconcile fresh context/connection/routes; automatic speaker and permitted mic recovery; discard stale data. |
| Invalid/expired token | Fresh authorization under current access; never accept a stale runtime or capture fence. |
| Display-only reconnect | Preserve audio identity and capture. |
| Worker exit/unresponsive/init failure | Bounded rebind/replacement/retry; restore valid intent, no repeated native-client leak. |
| Background/freeze/resume | Keep healthy hidden audio; automatic permitted recovery after actual suspension. |
| Playback blocked | Try eligible recovery; expose genuine browser action requirement. |
| Device/permission/mic-owner loss | Stop/fence immediately; retry available devices with granted permission and a valid owner; no capture by an unrequested page. |
| Connection/writer contention | Preserve intent, retry after ownership release; no silent takeover. |
| Domain unavailable/replaced | Retry only affected route; retain other routes and reuse a valid capture where possible. |
| Runtime retired | Fence old interests; never restart an explicitly stopped App or replay mic to a replacement target. |
| Access/identity rejected | Stop old authority; current authorization/session rebind is required. |
| Bad configuration/capability/quota | Honest actionable state, bounded work and no retry storm. |
| Backpressure/scheduling | Bounded drop-oldest queues and fresh data; no healthy mux teardown for bursts. |
| Incomplete retirement | Join terminal cleanup, bound deadlines, report failure and fence every late callback. |
| Connected-silent / host intent | Trace actual PCM and requested/effective state; distinguish external mute/routing from a transport or SDK defect. |

Runtime retirement is terminal for that exact runtime/generation. An HTTP 410
or server generation-retired state fences the Worker route and its ref intents,
then notifies only its participating document owners. Each owner synchronously
releases matching handles and local replay flags, leaves that target's journal
participation and rejects late device/enable results. Repeated stale commands or
ACKs cannot re-enable the retired route. Other runtime interests keep their
intent and any still-usable shared capture. A Worker replacement must not
reacquire a retired local interest. The
[development model regressions](../tests/native-audio/results-runtime-intent-retirement-20261128.json) are separate
from real runtime-stop and final-artifact qualification.

The backend must also classify retained stopped/stopping runtime or session
records as terminal HTTP 410, even before their generation counter advances.
The [failed real new-Manager control](../tests/native-audio/results-runtime-terminal-failure-20261128.json)
found that these records returned recoverable 409;
the existing push fence worked but a later old-target acquire was misclassified.
Temporary domain/service failure remains recoverable and does not become terminal
merely because its audio endpoint is currently unavailable.

The [retained failure native controls](../tests/native-audio/results-retained-worker-errors-20261128.json)
verify the scalar-error boundary on the new immutable product: eleven actual
direct/bundled contract checks and five actual nine-App quota/audio checks.
Retained public failed Promises/Errors no longer retain an extra logical port
after disposal. These scoped diagnostic endpoints do not qualify long resource
trends or replace the complete fault, natural/stress and candidate gates below.

## Clipboard

Remove permanent payload-based echo suppression. A remote A after B is a new
copy even if A was uploaded before. Compare the current actual local value and
normalization baseline: an actual matching echo is a no-op, a concurrent local
change is preserved, and a new remote offer replaces an older pending offer.
Keep format/size/receipt/focus/generation protections. Test delayed delivery,
concurrent changes and real browser/X11 old/new controls before qualification.
The separate unannounced-remote/concurrent-upload window now has a
[development native admission implementation](native-clipboard-ordering.md).
The SDK captures the baseline destination revision before browser reads and
commits it only after native admission or a matching remote snapshot. Old pins
expose passive upload as manual; explicit source choice and supported automatic
download remain. Complete native X11/INCR/multi-owner and final qualification are
still required; do not declare it repaired merely because A-B-A or models pass.
The [current eighteen-case native control](../tests/kasm-native/results-native-clipboard-current-pair-20261128.json)
adds actual scoped concurrency, rich-format/size, slow-payload, existing native
permission switches and real background-return proof. It does not close the
shared-document/audio/whole-fault/natural/stress/resource/candidate gates.

The [separate eight-case application-input control](../tests/kasm-native/results-native-clipboard-input-20261128.json)
verifies actual browser Ctrl+V, GTK menu paste and application-originated A-B-A
copy, with exact saved-document/local readback. Explicit off during a delayed
browser read prevents late native admission; a later explicit enable restores
real paste. This adds application and cancellation evidence without replacing
the remaining receiver, compatibility, combined or long qualification gates.

## Completion gates

The [two short instrumentation preflights](../tests/native-audio/results-stability-harness-preflight-20261128.json)
exercise the current immutable default SDK with Mousepad, Edge and KWrite in
two documents/three Viewers. They verify fresh duplex PCM, bidirectional
clipboard, actual canvas output, hidden/visible operation, speaker-only/no-mic
and all-off phases, readable browser/backend accounting and post-interval native
retirement. Their separate 180-second and 120-second intervals qualify the
measurement harness, not the natural eight-hour or mixed stress gates below.
Short memory endpoints are observations, not a long-term slope.

1. Mandatory unit regressions, with no A-B-A TODOs; deterministic delayed callback,
   permission/off/logout, shared intent, multi-owner and old-frame controls.
2. Real Chrome/Kasm/Pulse/X11 fault matrix, including actual service and Worker
   replacement, long/combined cuts, background/resume, domain/device/permission
   failures, overlapping off and late acquisition, identity/runtime fences and
   shared owners. Check fresh sound, mic and clipboard data, not only counters.
3. An eight-hour natural multi-template/multi-document run, alternating visible
   and hidden states and active/silent integration phases. No planned fault or
   forced GC during this interval. Failed attempts remain separate.
4. At least ninety minutes of combined fault/interaction stress, at least one
   thousand integration operations, repeated Manager/Worker/route cuts and owner
   churn. Separate this from the natural interval. Recover after faults cease
   without host re-enabling; explicitly cancelled routes must remain off.
5. Sample verified owned browser/backend PSS, anonymous PSS, SwapPss, RSS, heap,
   DOM, listeners, FDs, queue/capture/connection counts and scoped shared resources.
   Review startup, steady state, peaks and tail, including swapped allocation.
   Then run separate native retirement/idle controls; do not infer release from
   falling RSS or hide growth with periodic GC.
6. Full check, race, coverage and security gates; agent review and required CI.
   Build and qualify the exact final merged source through existing release
   procedures. Prior candidate/old SDK evidence cannot qualify new behavior.
7. Update migration/adoption docs and the project-owned UAT workbench, including
   visible version, desired/effective/recovering/blocked state and final artifacts.
   Only then request one complete human UAT. Do not operate sandbox deployments
   or publish a formal release before its own acceptance gate.

The tracker and evidence must mark each gate's actual status. A green unit suite,
a short restart test or an implemented retry loop is not production qualification.

## Playback scheduling investigation (development)

[Actual layered controls](../tests/native-audio/results-speaker-scheduling-20261128.json)
identify a bounded-loss mechanism in the current relay: speaker PCM and returned
credits pass through the parent UI thread, so a short task stall can exhaust the
eight-frame allowance even while the Worker and route remain healthy. A temporary
direct Worker/Worklet media port removes the observed stall-related relay drops
with unchanged queue bounds. It does not qualify a production change or explain
every output gap. An independent no-SDK duplex control also has an impaired
window and subsequent recovery; plain generated-tone controls pass. Continue
causal separation while qualifying the selected direct-media repair; do not
change acceptance assertions to turn failed output windows into passes.

Bounded data loss under scheduling overload differs from permanent silence or
lost intent. The qualification must report both actual PCM continuity and fresh
recovery, including nominal-load controls, without treating connection flags as
sound or weakening a failed waveform check. Existing P17 results remain scoped
to deterministic multiplexed credit allocation. Final natural, stress, resource
and exact-candidate gates remain open.

## Worker 9 playback media binding (initial development)

The selected change removes the parent UI queue from playback PCM and consumed
credits. The parent still owns requested state, browser permission, source and
Context lifetimes, and the processor's control/terminal-ACK port. A separately
transferred MessageChannel connects each current playback processor to its
coordinator peer. Bind IDs fence replaced ports; reset epochs fence queued old
frames and returned credits. Per-App remove reaches that processor directly,
leaving other speakers intact. Preserve the existing eight-frame queue per
speaker and 64-credit aggregate cap. Closing/replacing a node closes its media
endpoint; delayed retirement cannot release a newer binding.

A distinct Worker namespace prevents mixing this contract with a cached Worker 8.
Public Host intent APIs and the server PCM wire protocol do not change. Current
module models cover the new playback channel, including actual MessageChannels
with the document control receiver held. The microphone media path still uses
the original parent relay and needs the corresponding current-capture/delivery
fences before selecting a final artifact. New immutable native proof must verify
normal and stalled playback, off/handoff, Worker/processor/Context replacement,
late credits and native port/graph retirement. Neither the runtime diagnostic
prototype nor these module tests qualify that production candidate.

A current playback media-channel failure rebinds that node under current speaker
intent, without recreating the healthy mic or WSS. Stale failures and an explicit
off cannot trigger a new binding. A graph fault still uses graph recovery rather
than pretending the node is usable. Model red/green controls and complete check
pass, but actual suspension/handoff, new native media ports and immutable-artifact
fault/resource proof remain required before qualification.

## Worker 10 duplex media and passive channel health (development)

This supersedes the Worker 9 playback-only checkpoint above. Both processors
now use a separately transferred media port; the original node port remains
with the document for permission/track enablement, graph controls, statistics
and terminal acknowledgements. The document binds capture media only for its
current capture token, then enables the track after fresh target authorization.
The current processor acknowledges that delivery directly to the coordinator;
no PCM is effective before that ACK. The coordinator checks capture identity,
binding, delivery and current routes for every packet. It ignores obsolete
control-path ACKs while a media binding exists.

Rebinding clears partial PCM, old delivery and old credits. Capture credits are
bounded at eight and carry binding/token/delivery correlation. Local fence,
permission loss, explicit off, node retirement and Worker replacement close the
old media endpoints; old callback completion cannot revive them. A current
channel error rebinds the same eligible source/processor with fresh delivery,
without a device request or WSS replacement. Invalid graph/device state instead
uses the existing bounded graph/source recovery policy.

Do not depend on a MessagePort close notification. The [HTML message-port
contract](https://html.spec.whatwg.org/multipage/web-messaging.html#message-ports)
provides message delivery, explicit disconnection and ownership semantics;
channel health needs observable progress. Use existing consumed-credit ACKs and
PCM/statistics instead of extra network pings. While a current ready speaker
keeps receiving authorized PCM, three seconds of exhausted credits permit one
current-binding failure/rebind. Quiet/disabled sources do not count. Capture's
existing one-second statistics report consecutive credit-starved frames; 150
such frames under the same binding/token/delivery permit rebind. Remove private
correlation from public capture statistics. Fresh delivery resets the counters,
and old statistics/off cannot initiate recovery.

Direct media must never refresh the document's five-second capture ownership
heartbeat. Stop stale-owner delivery synchronously on an incoming direct media
message, independent of a pending network/control operation. Ordinary hidden
responsive tabs retain their source. Actual suspension/handoff and repeated
native endpoint retirement remain separate qualification gates, alongside the
24-class, rich clipboard, resource, natural and stress requirements.

## Native bootstrap owner retirement

The [Worker 10 native follow-up](../tests/native-audio/results-duplex-native-bootstrap-20261128.json)
passes seven scoped recovery cases but fails final bootstrap retirement. Nine
native audio classes reach zero; two native SharedWorker clients/ports remain
through separate recovery-name registry entries. Closing the unused port and
dropping its JS handle leaves the native browser client alive. Do not relax the
one-current-bootstrap endpoint to call that attempt passed.

A separate actual browser mechanism control creates one parent-owned and one
same-origin child-owned SharedWorker. Destroying the child realm retires that
candidate and returns to the parent control alone. Use this ownership boundary
for the next repair: keep one reusable healthy bootstrap realm, retire exhausted
or superseded native realms only after their logical owners release, and retain
bounded incarnation/probe metadata without native handles. Never retire a realm
with healthy participating clients or reset the unknown/hung-worker probe budget
merely because its frame was removed. Implementation, composed state models and
new immutable native/repeated-retirement proof are still required.


The development implementation now constructs native bootstrap clients in those
SDK-owned child realms. Registry v9 retains metadata-only entries after native
retirement. A healthy current bootstrap remains reusable; a superseded bootstrap
with live logical peers stays alive until their owners release. Late or released
confirmations cannot select it again. Same-incarnation and unknown-worker probe
budgets remain consumed, including after failed native construction or realm
retirement. Parent permission, capture source, graph and logical channels retain
their original ownership. Focused models cover these orderings; qualification
requires a new immutable artifact and actual native endpoint measurements.


The [new immutable native control](../tests/native-audio/results-bootstrap-realm-recovery-20261128.json)
passes seven scoped recovery cases and the repaired single-exit retirement
endpoint: nine audio classes zero, one SharedWorker and one MessagePort. This
proves this exact artifact releases the obsolete native bootstrap, not repeated
retirement or whole-process stability. Long UI-stall signal loss remains
recorded; all original multi-document, resource and duration gates remain.


## Diagnostics must not retain a retired graph realm

The immutable registry-9 control completes fifty owner retirements, twenty-five
actual Worker exits and the audio endpoint (nine audio classes zero, one Worker
and one port), but post-GC Document count reaches 52. A retained released
interest reaches the controller's `playbackStats`, whose child-owned object
shape/prototype reaches the retired graph Window and Document. Audio-only native
counts therefore do not qualify resource retirement.

A separate four-owner native counterfactual retains six Documents, then replaces
only the controllers' scalar statistics with parent-owned copies. The same page
returns to two Documents; all four original objects have foreign prototypes.
The product now copies playback statistics at receipt, before retention and
public state events. Retained observer snapshots must not preserve a child
realm, either. The capture-statistics path already creates a parent-owned scalar
object while removing private binding fields. Keep the existing diagnostic
values and wire/intent APIs. Model/counterfactual proof is separate from the new
immutable product's native, repeated-resource and full-duration acceptance.


The [new immutable product control](../tests/native-audio/results-parent-statistics-native-20261128.json)
passes four actual owner retirements and two Worker exits with released handles
and public playback receipts retained. HTMLDocuments return to two and all
retained receipts have parent prototypes; nine audio classes are zero and one
Worker/port remains. Full repeated resources and duration gates remain open.


## Acknowledged module failures and interrupted replay (SDK 0.38 development)

A native bootstrap error is different from a silent, unknown Worker. Replace
its failed owned client under the same reserved name, with one owned retry flight
and exponential one-to-thirty-second backoff. This does not reset the lineage's
spent unknown probe. A successful, different confirmed Worker ID is still the
only event that resets that budget. Nonresponsive names remain bounded to two
names and four unknown native bootstraps; a runtime exception that leaves the
Worker healthy is not itself evidence of termination.

A pending acquisition is live cancellable demand. The public optional
`acquire(instance, {signal})` aborts that acquisition, not another owner's audio.
Clean a remotely registered but locally cancelled ref in FIFO order on its exact
logical port; do not return a late interest. Host Session release supplies this
cancellation automatically. Host acquisition does not await the low-level
individual `ready` attempt, which may already have failed. A second interruption
before the first recovery's replay settles must remain owned by the same flight.
Explicit off, release, dispose and runtime/authority retirement prevent replay,
new permission prompts and capture after cancellation. All-off interests may
observe control state but cannot open a media WSS or device.

Actual old-product first-load and active-outage controls reproduce the defects;
new implementation/model passage must be followed by the exact new served
artifact's native fault/resource controls. Full fault inventory, long-duration
and final immutable-candidate gates remain required.


The [new immutable native module-loading proof](../tests/native-audio/results-worker-module-recovery-20261128.json)
now passes initial failure and fifty-second active outage recovery with fresh
speaker/mic data and native endpoints. It retains the original permanent-failure
reproduction and interim closed-port retention failure. The latter exposed a
second ownership boundary: returned handle closures cannot share the uncertain
registration transaction's lexical context. The fix preserves cancellation and
source/intent semantics. These are scoped controls, not the complete24-class,
fifty-retirement resource or natural/stress qualification.


The [cancelled-acquisition follow-up](../tests/native-audio/results-cancelled-audio-recovery-20261128.json)
now measures zero Worker/ports and one main Document after retaining the released
Session/view and failed startup path. A separate held-script response verifies
explicit off while a replacement logical port exists but initialization has not
settled. Publish current journal cancellation in that state, including peer
cancellation; port existence is not readiness. Preserve healthy acknowledgement
semantics and never infer new capture authority from a snapshot. These exact
controls remain separate from final repeated-resource, full fault and natural/
stress acceptance.


The [actual background/process-suspension proof](../tests/native-audio/results-browser-suspension-20261128.json)
checks the source-lifetime boundary separately from transport recovery. A still
valid owner may retain its source across transport loss. A suspended owner lease
can instead end that source; automatic replacement remains conditional on valid
intent, current granted permission and fresh authorization. Actual stop reason
and ended old track must precede replacement; a changed source alone does not
prove either a defect or correct recovery. Fresh duplex audio and retirement are
measured after resume. This is not actual host OS sleep or final long-duration
qualification.


## Server subscription survives local cache invalidation (development)

The generic real Pulse/SDK regression reproduces a shared-microphone off defect:
A is off in requested/effective state, but its writer receives B's new PCM after
B automatically recovers capture. Control tracing observes no unsubscribe for
A, and service/Pulse observations show its surviving writer. Per-window samples
stay nonzero seconds after off; this is not just the first buffered output.

A local capture stop invalidates the applied-configuration cache to force fresh
route grants. That cache does not own the server subscription. Record a possible
subscription before sending subscribe, preserve it through source loss, domain unavailability and
failed unsubscribe, and retire it on acknowledged off or connection retirement.
Other requested targets recover normally on the same mux. The host continues
to express intent once; it needs no new retry or cleanup API. Red owner-off and
device-loss/off regressions plus unavailable-domain and unsubscribe-failure
recovery cover this repair.
The [served-SDK control](../tests/native-audio/results-subscription-cleanup-20261128.json)
passes forty real Pulse/synthetic Chrome checks, including silent A and fresh B,
permission/domain recovery and actual Worker replacement. It deliberately uses
a test-only runtime resolver. New immutable Core/full-App/native-resource and
complete fault/long qualification remain required.

The later [exact current full-App control](../tests/native-audio/results-subscription-native-20261128.json)
passes ten checks on immutable product `a1e7b3c04bed`: two real documents/three
Viewers, transport/domain/freeze recovery, the source-owner off ordering and a
further actual Worker replacement. Real remote writers remain A=0/B=1, A stays
silent and B produces fresh mic/speaker data without re-enabling. Clipboard and
owned cleanup pass. This supplements the generic resolver fixture; current
native heap/resource, remaining faults and long qualification are still open.


## Retained failure diagnostics (SDK 0.38 development)

An incompatible Worker can fail correctly yet retain a closed logical port
through the cached rejection's VM stack frames. The current development
implementation rebuilds initialization failures from scalar diagnostics in a
separate queued scope. It preserves the original stack text without retaining
its native call-site objects. Reply and timeout failures use that factory too.
Common error types, names, messages, codes and statuses remain available; raw
causes and arbitrary properties are outside the diagnostic cache contract.
Synchronous capture/port fencing and healthy ACK/media paths are unchanged.

The old artifact reproduces the extra port for direct and default bundled SDK
initialization, and for a retained public quota-rejection Promise with nine
real prepared Apps. Scalar-only counterfactuals release the extra port with
identical diagnostic text; they do not qualify a product repair. Model tests
cover copied error diagnostics, single getter reads and reply/timer receiver
retention. Actual repaired-artifact snapshots and the complete original
fault/resource/long-duration gates remain required.

## Public graph failure ownership and Manager partition follow-up

The [retained public graph failure control](../tests/native-audio/results-retained-public-graph-errors-20261128.json)
extends scalar rejection ownership beyond cached Worker initialization/RPC errors.
A real Worklet HTTP 503 on the default bundle previously retained one Context,
Worklet proxy and extra graph document through the caller's failed speaker
Promise/Error after disposal. The repaired immutable `116914cda890` control
keeps those public references and returns all nine audio classes to zero, with
one permitted bootstrap Worker/port and no extra document. It is scoped finite
native evidence, not full fault/long or later-pair qualification.

Worker 11 and bootstrap registry 10 additionally partition audio cookies/control
requests by the canonical public Manager base automatically. The new paired Core
checks the namespace and echoes it; the SDK requires exact agreement before
media authority. This supersedes the earlier internal-config-only cookie
partition and Worker10/registry9 generation for the new development pair.
[Audio namespace contract](native-audio.md#automatic-public-manager-partition-sdk-038--worker-11-development)
and [host adoption](native-host-migration.md#automatic-multi-manager-audio-isolation-sdk-038-development)
retain ingress authentication, cancellation and runtime/domain fences.
The [subsequent twelve-check control](../tests/native-audio/results-multi-manager-audio-20261128.json)
passes actual cross-Manager fresh media, independent renewal, one-service recovery
and native retirement. Complete fault/resource and long-duration acceptance
remain pending; no downstream deployment is qualified here.

The [Worker11 full-App follow-up](../tests/native-audio/results-namespace-multidoc-native-20261128.json)
passes ten complete finite checks on the same immutable namespace artifact,
including actual Pulse epoch replacement, three preserved Viewers, fresh duplex
media, real owner freeze, partial off and another native Worker exit. The source
and shared channel survive the domain epoch change; off A remains silent while
B recovers. Actual bidirectional clipboard and final cleanup also pass. This
supersedes the absence of new-pair full-App finite evidence, while retaining the
original complete24, remaining boundary, long-resource/stress and final UAT gates.

## Descriptor exhaustion: observation and source lifetime

The [actual FD compound control](../tests/native-audio/results-fd-observation-source-20261128.json)
passes six complete checks on immutable `36c3c7ba1f6d`. Its baseline reproduces
permanent runtime invalidation from a transient status-file read failure;
keepalive HTTP proves the App and generation stayed live. A subsequent baseline
recovers connectivity but unnecessarily replaces the valid microphone source
when all requested routes are pending before network loss.

Core now distinguishes unavailable observation from App failure. The coordinator
retains an eligible source according to requested microphone intent, with delivery
fenced until fresh grants/nonce acknowledgement. The final control preserves the
original source, device request count and three Viewer sockets after real FD
allocation errors, then reads fresh two-target duplex audio and bidirectional
clipboard. Both normal and interrupted pressure-controller cleanup restore only
the qualified Manager's original limits; final Apps/sockets/profile cleanup passes.
This closes these finite FD boundaries, not all resource failures or the original
complete24, remaining clipboard, natural/stress/resource and final UAT gates.


## Retired display lease versus authorization loss (development)

The native Viewer lease endpoint now distinguishes a retired connection
credential (410) from authorization/binding rejection (401/403). A real
backpressure control reproduces the old403 after the production write deadline
retires a nonreading Viewer. Depending on renewal/EOF order, the old SDK either
reconnects or permanently stops. The new Core classification and SDK immediate
fresh-authorization path remove this dependency on event ordering; the bounded
transport shutdown itself remains intact. The existing authenticated App and
fresh-grant checks decide whether recovery is authorized, never the410 alone.

Requested clipboard directions survive a permitted same-runtime recovery,
with fresh permission/focus and a new local baseline. Clipboard contents from
an unavailable interval are not replayed. A new copy after recovery must work.
Explicit off/disconnect/logout/runtime retirement still fences late work and
other Viewers/audio remain independently owned. This is specific to a display
lease resource; an App/audio target's410 still retires that target. See the
[adoption contract](native-host-migration.md#retired-native-viewer-leases-sdk-038-development).
Actual repaired-artifact backlog and full long-duration qualification remain
required; the finite Go/SDK regression alone is insufficient.


## Slow native clipboard recipient (development)

A repaired Viewer lease does not prevent a distinct shared native output stall.
Repeated 10 MiB sources can fill a slow recipient's descriptor buffer; the
original stream waits inside its buffer-overrun path and delays the X11 event
loop and healthy Viewers. Patch 0032 makes native connection output nonblocking
and bounded, and uses standard Fence receipts for one in-flight clipboard body
plus the latest pending selection. Complete-message reservation preserves RFB
framing. Stale receipts cannot release current credit; replacing an unsent
selection does not remove the outstanding receipt for a body already on the
wire. A-B-A selections remain distinct even when their payloads match.

The 64 MiB ceiling bounds connection output, not the clipboard transfer size,
which remains 10 MiB in aggregate. Capacity/allocation failure retires only the
affected connection through existing recovery; it must not freeze the shared
server. Old component pins keep their original behavior. This requires a new
component and actual repeated slow-recipient/healthy-peer, memory and cleanup
checks before complete fault and long-duration qualification. No acceptance is
claimed from the focused stream/credit sanitizer tests alone.

The [immutable output control](../tests/kasm-native/results-clipboard-output-20261128.json)
now passes 15 finite checks, including ten nonreader cycles and 80 exact healthy
peer transfers, fresh automatic copy after each cycle, actual lease410 and
terminal principal denial. Independent binary/component/served-SDK and complete
cleanup checks pass. This closes that scoped repeated-backlog case. A missing
delivery receipt and the remaining combined, compatibility, resource and
long-duration gates still require separate evidence.


The single-missing-receipt control also reproduces a live selected Viewer whose
clipboard cannot progress while X11 and its healthy peer still receive new
content. The delivery-credit follow-up adds a monotonic absolute 120-second
receipt deadline. Further selections and invalid acknowledgements cannot renew
it. Expiry closes only that native Viewer; the existing SDK must obtain fresh
current authority and resume eligible intent without replaying old content.
Actual repaired-artifact testing must wait this production deadline and verify
fresh data, source preservation and healthy-peer continuity. That real deadline
control is recorded below; remaining combined/long/resource gates stay pending.

The [actual deadline follow-up](../tests/kasm-native/results-clipboard-receipt-deadline-20261128.json)
passes five checks on its new immutable pair. It waits the full production
deadline and recovers in about 121.4 seconds despite five new pending selections.
The peer keeps its original socket, the latest remote source remains unchanged,
and a fresh copy synchronizes automatically with both requested directions
retained. Independent artifact and complete cleanup checks pass. This closes
the scoped missing-receipt case; the exact-pair repeated backlog, remaining
combined/compatibility/resource and long-duration gates remain separate.

The [same-pair repeated backlog control](../tests/kasm-native/results-clipboard-output-deadline-20261128.json)
also passes all 15 checks: ten cycles/80 exact large healthy-peer copies, fresh
automatic copy and source preservation after every cycle, actual retired lease410,
terminal principal denial and complete independently audited cleanup. These
finite controls qualify neither complete24 nor natural/stress resource acceptance.


## Browser clipboard read invalidation and quarantine (development)

An actual old-pin interoperability control delivers new clipboard content to
both native Viewers, but the selected SDK remains conflicted after Chrome says
its ClipboardItem data changed during getType. Automatic observation now treats
that read-only InvalidStateError as a transient snapshot failure, emitting the
content-free clipboard-read-changed phase and taking a fresh normal observation.
Requested directions, current access, focus, consent and revision guards remain.

A read-only timeout also preserves the one pending browser call until it really
settles; no overlapping replacement or unbounded reader construction is allowed.
After settlement the SDK rebaselines under current eligible intent without
replaying the expired result. Explicit off cancels recovery, while permission
failure, true concurrent-content conflict and uncertain writes retain their
existing boundaries. Manual transfer/paste remains an explicit source choice;
a busy or uncertain manual action is not automatically replayed. Model red/green
proof is separate from actual repaired-artifact and final qualification.


The [actual browser-read recovery control](../tests/kasm-native/results-clipboard-read-recovery-20261128.json)
passes five checks with the unchanged production five-second read deadline. One
real browser read returns after 6.5 seconds; the pending slot remains single,
the expired source never uploads, and fresh bidirectional copies resume without
host re-enablement or healthy-peer replacement. The same controller fails on the
previous artifact after the read has actually settled, rather than merely while
it is still pending. Four programs, 86 component members, served SDK files and
complete cleanup are independently verified.

The same Core/default SDK also passes nine compatibility checks each with genuine
v2 and v3 components. Both advertise their actual size limit and retain automatic
download with explicit upload, since they lack conditional admission. Text,
HTML, PNG, A-B-A, exact-limit/over-limit, explicit clear and fresh download after
reconnect pass. The v2 positive actually observes read invalidation followed by
fresh observation and download; the v3 positive does not exercise that exception.
These controls do not qualify old-component output pressure, complete fault classes or final long-duration resource acceptance.


The same report also records five completed default-v4 snapshot checks using only
standard Clipboard writes and public Viewer reconnects, without a browser API,
SDK or RFB override. The second of two cycles actually observes read invalidation,
then a fresh baseline and bidirectional copies without re-enablement. The healthy
peer stays connected. This qualifies that finite read-invalidation path; delayed
preexisting snapshots, whole-fault and long-resource gates remain separate.


## Delayed payload after a new clipboard baseline (development)

The [real delayed-source negative](../tests/kasm-native/results-clipboard-delayed-baseline-20261129.json)
reproduces a distinct ordering defect: ownership metadata is observed while the
Viewer is inactive, then a fresh local baseline captures that revision. Four
seconds later, the preexisting payload arrives and incorrectly overwrites the
local baseline. Conditional-capable SDK offer admission now ignores the revision
already captured by that baseline. New revisions still deliver, including A-B-A;
there is no permanent payload echo cache or additional host protocol. Strict
regressions cover replay and false conflict, but actual repaired-artifact and
remaining full qualification are separate gates.


The same delayed-source controller now passes five checks on the repaired
immutable Core/default SDK with the native component unchanged. Its50-byte
local baseline stays intact after49-byte old content reaches both native Viewer
caches, then a genuinely fresh remote copy synchronizes normally without replacing
the healthy peer. Four programs, 86 native members, four served SDK files and
full App/socket/helper/profile cleanup are independently verified. This closes
the scoped baseline replay defect, not the remaining mixed/long resource gates.


## Long outage and application retention are separate contracts

The [current mixed failure record](../tests/native-audio/results-long-outage-lifecycle-20261129.json)
retains an unsuccessful preflight rather than accepting its partial progress.
During 120 seconds of full network unavailability, native Viewer leases cannot
renew. The shipped Mousepad/KWrite vacant stop-instance policies then retire
their runtime after 60 seconds; their actual shutdown reason is idle-timeout.
The longer-retained Edge survives and its audio recovers. Expecting effective
microphone routes for an already-stopped KWrite is inconsistent with terminal
runtime fencing, not proof that its live audio route failed to recover.

Keep the full-network case and verify both terminal short-policy Apps and the
surviving App. Any later replacement is an explicit host action with fresh target
authority. Separately block only audio for 120 seconds while all three runtimes
remain live, then require automatic eligible media recovery and preservation of
a target switched off during the fault. Neither changes product retention
policy, bypasses an access fence or permits old clipboard/PCM replay. A new
complete mixed attempt is required; the failed attempt is not concatenated.

The [current protocol audit](../tests/native-audio/results-current-protocol-boundaries-20261129.json)
executes 15 named Go HTTP/WebSocket tests, 32 including subtests, without a skip.
It covers grant expiry/replay, account/runtime/domain/generation fences, quota,
backpressure and canonical namespace/optional-login boundaries. Its domains are
synthetic handler fixtures; actual browser/Pulse and long resource evidence are
separate requirements.

## Valid-grant and committed-off follow-up (2026-11-29)

Two additional roots were reproduced on immutable2cbb. A45-second control-only
outage prematurely closes a still-authorized native channel at19.883seconds.
A separate Manager-stop/Worker-exit/mic-off compound control commits off but
returns audio-worker-unresponsive from the obsolete pending RPC. The SDK repair
uses the existing absolute grant window, and recognizes only same-current
committed off after its attempted port retires. It does not extend authority,
relax App retirement or mask live-port semantic errors.

The focused Viewer suite passes91tests and audio/recovery suite passes96tests.
These portable checks are now supplemented by the immutablefd48719 actual
45-second control-outage positive (five checks) and the three-template compound
positive (71 acknowledged operations, fresh duplex media/clipboard, authority
revocation and native retirement). Both have independent four-program,
86-component-file, served SDK/default bundle and cleanup audits. The first
compound positive attempt failed an immediate canvas assertion after audio had
recovered; a same-product follow-up records all three Viewers still reconnecting
and automatically ready24.38seconds later. Keep that failed attempt separate;
audio readiness does not certify display readiness. No retry policy was changed.
Complete mixed fault preflight, independent90-minute/1000-operation stress and
natural eight-hour review remain pending. Baseline evidence is preserved in
[valid lease window](../tests/kasm-native/results-valid-native-lease-window-20261129.json)
and [committed off](../tests/native-audio/results-committed-off-worker-loss-20261129.json).
Neither result is release or UAT acceptance.

Development playback admission also checks whether a new frame can be sent
before reserving unsent space. An immediately deliverable route must not evict
another route's pending sound. Same-route FIFO, current-owner/epoch fences and
8 unsent/200ms bounds remain; see [P28](../tests/performance/native-playback-admission/README.md).
Its paired source regression is not default native or long-run qualification.


Development [P29 silence admission](../tests/performance/native-playback-silence/README.md)
supersedes oldest-only unsent overload selection: discard declared compact
silence before waiting sound, while preserving eight unsent frames/200ms,
per-route credits, retained order and epoch/off/privacy fences. Paired actual
source replay preserves one otherwise-lost sound frame in each of two cases;
it is not rebuilt default/native, resource or long qualification. All-sound
pressure still drops whole frames. Microphone quality remains separate.

## Native input first-loss diagnosis (2026-11-29)

The [bounded current-candidate controls](../tests/native-audio/results-native-input-fifo-controls-20261129.json)
capture actual Chromium input bridge FIFO overruns while the native microphone
reference remains pristine. The Worker receives an already-impaired signal,
without coordinator microphone drops or WebSocket backlog. This establishes
one loss boundary; it does not establish every overrun trigger or attribute
all speaker failures to the microphone path.

Source matching the measured browser revision selects a realtime Worklet
thread for the outermost frame and a semi-realtime thread for child frames.
See Chromium's [thread selection](https://chromium.googlesource.com/chromium/src/+/0cefb18236a23db1ebb6b2bc040fbbaf8cbe759e/third_party/blink/renderer/modules/webaudio/audio_worklet_messaging_proxy.cc).
The actual parent-constructor counterfactual changes that thread class but
still fails microphone quality. It also lacks the child realm's closed/stuck
native graph destruction boundary. It is not an adopted replacement design.

Actual48kHz capture also fails. Unconnecting a capture output changes its
render clock, consistent with Chromium's
[automatic pull selection](https://chromium.googlesource.com/chromium/src/+/0cefb18236a23db1ebb6b2bc040fbbaf8cbe759e/third_party/blink/renderer/modules/webaudio/audio_worklet_handler.cc)
and [silence-clock policy](https://chromium.googlesource.com/chromium/src/+/0cefb18236a23db1ebb6b2bc040fbbaf8cbe759e/third_party/blink/renderer/modules/webaudio/realtime_audio_destination_handler.cc),
but does not pass the original gates. Creation-time zero-output capture has
one passing critical mic window; speaker output still fails and the broader
fault trace contains an input FIFO overrun. A partial window cannot certify
that design or the whole fault interval.

No production graph, sample-rate, buffer, wire or authority policy changes are
accepted from these observations. Continue tracing the first loss independently
for capture and playback, retain the failed controls, and require repaired
default-artifact audio, retirement, full fault, natural and stress evidence.


Development native microphone writer recovery now accounts coalesced timer
wake-ups by elapsed20ms deadlines, bounded to eight catch-up frames, with no
old replay debt. A100ms native buffer request supersedes60ms scheduling reserve;
Pulse still selects actual latency. [P32](../tests/performance/native-microphone-clock/README.md)
records native clock-only/buffer-only failures and combined scoped positives.
This changes neither intent/capture authorization nor SDK/Worker/wire APIs.
Complete rebuilt browser, fault, resource, natural/stress and final UAT remain
required; the native-only pause control does not qualify all audio recovery.


Development [P33 callback headroom](../tests/performance/native-audio-callback-headroom/README.md)
requests 40 ms native latency for creation/replacement of SDK-owned 48 kHz
contexts, with healthy-context reuse and unchanged capture/queue/epoch fences.
Browsers select buffering; native delay and memory can increase. Two fresh
constructor-proxy controls and the factory regression pass, but exact rebuilt
default, fault/resource/long and final UAT qualification remain pending. This
is not a new host API, published tuple or completed performance experiment.

## Effective native microphone reserve (2026-11-30)

[P35](../tests/performance/native-microphone-prebuffer/README.md) supersedes
only the earlier 100ms native latency request with 200ms. A controlled native
reader stall reproduces silence while the frozen Go writer's post-warmup stdin
is continuous and its input drop counter is zero. In a measured Pulse control,
the 100ms target negotiated about 50ms of prebuffer; it was not 100ms of
guaranteed scheduling reserve. The new target increases native buffering and
can increase latency, without changing Go capacity/priming/deadlines, Worker12,
SDK intent, grants or capture authority. Cancellation still kills the owned
child rather than draining stale microphone audio.

The native reader-stall regression is separate from a stopped Go helper and
from browser input FIFO loss. No-SDK native controls also have short gaps;
this does not establish the cause of every complete-product failure. Complete
rebuilt artifact/platform, speaker and microphone, fault/resource/natural/stress
qualification and one final UAT remain required. No result here qualifies a
published tuple or makes a claim of zero loss through arbitrary suspension.

## Speaker callback-batch reserve (development, 2026-11-30)

[P36](../tests/performance/native-playback-render-batches/README.md) supersedes
only P22's three-frame speaker prime with the existing eight-frame window.
The actual coordinator retains its8-per-route/64 aggregate credit caps and
8-frame/200ms unsent FIFO, and off/reset/retirement still discard immediately.
Native render batches no longer insert silence in the credit-aware regression.
This adds about100ms nominal lookahead versus P22; native memory, acoustic
latency and the full changed-artifact qualification remain to be measured.
No host retry/buffer loop, microphone authority or wire change is introduced.
Separate browser input and downstream output counterexamples remain unresolved.
