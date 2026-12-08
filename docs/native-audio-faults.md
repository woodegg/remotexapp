# Native audio faults and recovery

The table preserves the Core 0.17.6 / SDK 0.37 baseline contract; development
SDK 0.38 / Worker 12 prospectively supersedes selected manual-resume boundaries.
It is not a claim that every failure has automatic recovery or that an incident's
cause is known. The owner has selected the [self-recovery implementation](native-self-recovery.md)
to supersede several current manual-resume boundaries. Its
[exact-candidate engineering snapshot](../tests/native-audio/qualification-dc928fa.md)
records actual scopes and limits, separately from final UAT and formal release.
See [audio ownership](native-audio.md) and
[integration intent](integration-intent-recovery.md). Physical device faults,
browser policies, ingress failures and SDK defects can produce the same silence.
A WebSocket close code, including 1006, does not identify which layer failed.

The [new real-browser silent-exit control](../tests/native-audio/results-worker-silent-exit-20261128.json)
passes a first rebind with fresh data and the original capture, then reproduces
a terminal block on the second exit despite a healthy backend and no live
Worker. Worker 8 repairs the cached-bootstrap path in development, using
incarnation-qualified same-name probes. A [new headed audio control](../tests/native-audio/results-worker8-silent-exit-20261128.json)
passes twenty actual exits and fresh speaker/mic checks with one capture request.
Separate minimal P20 fifty-exit snapshots retain bounded native clients. Full
fault/multi-document/native-resource qualification remains pending, including
anonymous PSS growth observed in the short headed run. The Worker 7 failure
is retained and does not become a successful fault-class audit.

Initial development checkpoint under #119 (historical scope): the transport implementation has removed the
twelve-second forced source retirement described in the original inventory
below. A still-live source with responsive owner and requested mic routes is
retained with delivery fenced and its track disabled; fresh authorization and
delivery fencing can resume it. Native-cookie refresh also differs from an
observed principal change. These partial repairs do not qualify the remaining
Worker, device/permission, combined fault or long-duration gates. The linked
self-recovery plan defines the replacement behavior and outstanding evidence.

## Epochs are different fences

| Fence | What changes it | Correct response |
| --- | --- | --- |
| Viewer connection epoch | Display reconnect | Leave healthy audio alone. It is not an audio service restart. |
| Audio transport epoch / connection ID | Replace a failed audio WSS | Discard old PCM, get fresh connection/route grants, restore eligible routes. |
| Manager service epoch | Restart the Manager/audio service | Replace grants and connection; preserve same-owner intent for the same runtime generation under current access. |
| Worker incarnation / bootstrap generation | Worker termination, watchdog or initialization timeout | Rebind live interests; restore eligible speaker intent. Old capture ends; microphone intent becomes action-required. |
| Capture epoch / delivery fence | Capture cancellation, replacement or new route ACK | Reject old async device results and old frames; never let an old delivery token resume transmission. |
| Runtime generation | App runtime replacement | Retire old routes. A fresh runtime needs fresh interests; do not replay old microphone authority. |
| Identity / scope binding | Observed account change, logout or authorization rejection | Retire old interests. Do not treat this as a retryable service restart. Optional login metadata is not required for ordinary recovery. |

An enabled switch describes `requested`; `actualSpeaker`/`actualMic` describe
effective delivery. `microphoneActionRequired` describes retained microphone
intent without eligible capture. An embedding host must show these distinctions.

## Fault inventory

The table groups failure classes and underlying causes. Reason strings are
diagnostic examples, not a complete stable error-code API. Recovery depends on
the owner still existing, current access and the target runtime still matching.

| Failure class | Causes / evidence to distinguish | Current recovery or required action |
| --- | --- | --- |
| Audio WSS loss | Network reset, proxy/ingress idle timeout, peer close, failed handshake; correlate both ends rather than guessing from 1006 | Retry with fresh grants; speaker restores. A still-live mic may resume within the 12-second interruption window after a fresh route ACK; discard outage frames. |
| HTTP control/renewal failure | Timeout, offline fetch, transient 5xx, unavailable Manager | Shared retry loop and fresh context/grants. Explicit off must still work locally. Persistent failure remains recovering; it is not a successful connection. |
| Invalid/expired grant or stale delivery | Old service/connection/runtime token, expired or already-used grant, old capture delivery token | Obtain fresh grants only under current access and runtime binding. Reject old frames. Actual authorization rejection or runtime retirement must not be bypassed by retry. |
| Control handshake / ACK failure | No connected/route ACK before deadline, closed peer, malformed or mismatched protocol | Fence failed connection/control operations and report failure. A transient reconnect can restore eligible routes; an incompatible protocol/deployment must be corrected. |
| Long transport outage | Recovery exceeds 12 seconds | Expire capture, retain microphone request/action-required; speaker may later restore. No automatic new getUserMedia. |
| Manager restart | Service epoch changes, old socket/grants cease to be valid | Same-owner/same-runtime speaker recovery; short-outage live mic recovery only. A changed service is not by itself an identity change. |
| Display-only reconnect | Viewer lease or WSS replaced while audio remains healthy | No audio reconnect or new capture should occur. |
| Worker error / termination | Worker target exits or emits error | Rejoin/replace worker, rebind live interests and restore eligible speaker. Stop old capture; microphone needs an explicit action. |
| Worker unresponsive / init failure | No active-page messages for 10 seconds; init RPC timeout, worker script/protocol/storage/lock failure | Watchdog retires the old peer. Init timeout can select a replacement generation using Web Locks and storage. Failed initialization can remain `failed`; it is not an unlimited automatic recovery guarantee. |
| Browser background vs suspension | Ordinary hidden tab differs from frozen/BFCache page, long event-loop gap, OS sleep or lost owner heartbeat | Healthy background audio remains enabled. Suspension can stop capture; retained microphone intent requires explicit resume. A fresh/unloaded document starts off. |
| Speaker playback blocked | AudioContext suspended by autoplay/user-activation policy, missing eligible playback owner | Report playback blocked. Previously unlocked eligible owners can take over; otherwise a user action is needed. Do not report sound merely because WSS is connected. |
| Microphone permission/device loss | Permission denied/revoked, OS privacy switch, unplugged device, ended track, getUserMedia failure | Stop capture immediately, fence late results, retain applicable request with action-required. A user must grant/resume; recovery does not silently open a new device. |
| Microphone owner loss | Owning tab closes, suspends or loses heartbeat | Stop that capture; do not silently capture from another tab or reroute to its focused App. |
| Audio scope / writer contention | Another profile owns the shared connection, another writer owns the target domain | Report connection ownership or mic conflict. No duplicate capture/socket and no automatic takeover; explicit authorized takeover is separate. |
| One App audio domain unavailable | Pulse process/socket/backend unavailable or being recreated; route 409 | Isolate that route; keep other Apps connected. Speaker can retry when the domain returns. The mic request can require explicit reactivation. |
| Audio domain replaced | Domain-retired notification, new Pulse domain identity | Refresh eligible speaker route. Retire the old microphone writer; do not transfer its authority silently. |
| App/runtime retired | Runtime stopped, generation replaced, route 410 | Disable/fence old routes and release unused channel/capture. New runtime binding is a host decision, not a transient reconnect. |
| Access or identity rejected | Context 401/403, explicit logout, verified identity/scope change | Retire old interests. Restore access and bind current interests; never retry across an observed account change as though it were network loss. |
| Unsupported/mismatched deployment | Insecure context, no SharedWorker/MessageChannel/AudioWorklet, cross-origin base, wrong worker/worklet assets, unsupported protocol/sample rate | Fail explicitly; correct capability/configuration/assets. Reconnecting does not repair a bad deployment. |
| Capacity / resource exhaustion | Coordinator route quota, unavailable system resources, FD/memory/CPU exhaustion | Report quota or underlying failure; release unused routes/resources or correct provisioning. Repeatedly creating owners is not a recovery strategy. |
| Backpressure / scheduling overload | WSS bufferedAmount, slow renderer, lost playback credits, delayed microphone frames | Bound queues and drop obsolete PCM; do not accumulate latency or close a healthy mux solely because a valid backlog arrives in a burst. Persistent overload still needs diagnosis. |
| Retirement incomplete | Missing terminal Worklet ACK, suspended graph, Context close failure, retained listeners/buffers | Fence capture synchronously and await bounded retirement. Report incomplete cleanup, rather than successful disposal. Final cleanup never captures a device or restores intent. |
| Connected but silent / wrong audio | App uses the wrong Pulse endpoint, mute/volume/output-device choice, app emits no PCM, browser sink/graph issue | Trace App→Pulse monitor→server PCM→Worker→Worklet→output, and the reverse mic path. Fresh tone/readback distinguishes transport health from actual delivery; hardware/acoustic checks remain separate. |
| Host/SDK intent lost or misrendered | Released handle reused, host sends off during reconnect, wrong runtime binding, checked switch mistaken for actual activity | Compare requested/actual/required-action and handle lifetime. Do not infer misuse or a server defect from UI alone; capture the transition sequence. |

## Development disposition for the same 24 classes

The table above preserves the SDK0.37 baseline. The following is the locked
SDK0.38/Worker12 recovery target. This behavior table is not itself a
class-by-class acceptance; engineering evidence and decisions bind the exact
candidate in the linked snapshot and handoff.
A live owner, current authenticated access, the same runtime generation and
current requested intent remain prerequisites. Automatic recovery may use a
new capture only when browser permission is already granted and the current
participating owner remains eligible; it must not produce repeated prompts.
Fresh data and actual retirement remain separate from requested flags.

| ID | Class | Development disposition and boundary |
| --- | --- | --- |
| 1 | Audio WSS loss | Reauthorize the connection/routes and reconcile current intent; discard obsolete PCM and retain an eligible live source. |
| 2 | HTTP/renewal failure | Single-flight transient retry. Off remains locally fenced; an off committed before its old Worker port retires does not fail because that port lost its reply. |
| 3 | Invalid/expired grant | Get fresh authority only for a still-current authorized binding. Never reuse old grants or delivery fences. |
| 4 | Handshake/ACK failure | Bound waiting and fence uncertain delivery. Retry transient transport; incompatible assets/protocol stay actionable failures. |
| 5 | Long outage | Recover eligible live-runtime intent without a twelve-second consent reset. A grant deadline or configured App vacancy retirement still applies; never resurrect a stopped App. |
| 6 | Manager restart | Treat service epoch as transport authority replacement. Preserve same-principal/current-runtime intent and reuse a still-valid capture when possible. |
| 7 | Display-only reconnect | Leave healthy audio connection/source unchanged. Native renewal retries preserve a healthy Viewer within its last confirmed absolute grant window; failed requests never extend authority. |
| 8 | Worker exit | Rebind interests and restore eligible media. Genuine replacement must not consume a lifetime constructor budget; explicit off stays off. |
| 9 | Worker hang/init failure | Watchdog, bounded probes and retry distinguish lost agent from permanently bad assets. Unknown agents cannot cause unlimited constructors. |
| 10 | Background/suspension | Ordinary hidden audio remains healthy. Freeze fences its source; an already participating eligible owner may take over. Resume reconciles intent without page reload. |
| 11 | Playback blocked | Resume/rebuild an eligible previously unlocked graph; expose action-required when actual browser policy still blocks it. |
| 12 | Permission/device loss | Fence immediately and retain applicable intent. Retry only after permission/device eligibility returns; denied/prompt permission cannot be bypassed. |
| 13 | Mic owner loss | Retire the old source lease and allow an already participating authorized owner to recover. No simultaneous sources or unsolicited fresh-tab capture. |
| 14 | Scope/writer contention | Preserve intent and retry after legitimate release. No silent takeover of an active foreign writer; explicit takeover remains separate. |
| 15 | One domain unavailable | Retry that route while healthy peers continue; retain a valid source through temporary route ineligibility. |
| 16 | Domain replaced | Refresh domain/writer/delivery authority for the same live runtime, then resume selected routes; stale PCM stays fenced. |
| 17 | Runtime retired | Terminal for the old interests. Explicit host launch/acquire is required for a new runtime; no automatic App resurrection. |
| 18 | Access/identity rejected | Fence old authority. Same-principal restored access can permit fresh reconciliation; observed account change/logout retires old intent. |
| 19 | Bad capability/deployment | Honest bounded failure before capture. Correct assets/capability/configuration; retry cannot manufacture unsupported APIs. |
| 20 | Capacity/resource failure | Bound work and preserve healthy peers. Retry available capacity after release/restoration; provisioning or persistent resource denial remains actionable. |
| 21 | Backpressure/scheduling | Bounded queues/drop obsolete PCM; preserve a healthy shared mux. Measure actual fresh data through stalls rather than connected counters. |
| 22 | Incomplete retirement | Synchronous delivery fence plus bounded joined teardown; detach native ownership from retained public receipts/errors. Uncertain teardown is reported, not accepted. |
| 23 | Silent/wrong audio | Measure the correct fresh per-App source/output, trace the failed layer and recover eligible SDK graph/transport faults. App mute/sink choice and physical hardware remain distinct. |
| 24 | Intent lost/misrendered | SDK reconciles desired state while host renders requested/effective/pending/action-required. Late work cannot undo off/logout/retirement; host chrome is downstream-owned. |

The [valid native grant-window control](../tests/kasm-native/results-valid-native-lease-window-20261129.json)
and [committed-off compound control](../tests/native-audio/results-committed-off-worker-loss-20261129.json)
provide current finite evidence. The first compound positive attempt failed a
premature canvas assertion; the same-product follow-up observes automatic
three-Viewer recovery24.38seconds after audio returned. Preserve that failed
attempt and await display independently: audio readiness is not display readiness.
The [current finite mixed preflight](../tests/native-audio/results-current-mixed-preflight-20261129.json)
passes24injections/480acknowledged operations with actual media, rich/large
clipboard, authority retirement and independent artifact/native/process cleanup.
A24-injection mixed attempt is not a bijection with this24-class inventory.
Final UAT requires a current evidence/disposition audit, the natural eight-hour
interval and separate 90-minute/1000-operation stress/resource review. The
linked snapshot records the completed scopes; a single injection count or a
historical checkpoint cannot substitute for that audit.

## Recovery acceptance and audio quality

Treat recovery correctness, authority/resource safety and audio continuity as
separate outcomes. A requested route that remains permanently silent, loses
its eligible intent or needs a second caller enable after a transient fault is
a functional failure. Off/revocation, runtime and principal fencing, correct
routing, clipboard ordering and bounded native retirement remain mandatory.

An isolated short audio gap during deliberate scheduler or UI-thread blocking
is a quality observation; it alone does not establish a permanent recovery
failure or block every other qualification step. Record its duration, count,
source reference, capture-clock validity and actual post-fault fresh data.
Repeated or sustained degradation during ordinary use still requires review.
Do not infer a cause from gap length, a WebSocket close code or one aggregate
`droppedFrames` counter. The browser and native audio stack are separate
boundaries from the SDK's bounded PCM queues.

Preserve original diagnostic thresholds and failures. An aborted strict
continuity run cannot prove the recovery or later fault checks it never ran.
A future recovery lane must declare its separate quality and invariant outcomes
before launch. Sparse captured windows divided by whole-run wall time are not
a measured whole-stream audio loss rate. Neither duration completion nor this
classification accepts all 24 classes, resources, physical audio quality or an
immutable release candidate.

### Measure synthetic tone delivery without hiding gaps

A whole-record coherent tone projection can fall sharply after a short native
output gap changes phase, even when most of the correct tone still arrives.
Keep that projection as a diagnostic. A prospective functional lane compares
per-channel expected-tone energy against the actual source in independent
100 ms sine/cosine windows, alongside signal level and total source-relative
energy. Reject wrong-frequency output, silence, a failed stereo channel and
sustained missing audio. Keep the original PCM unchanged and report exact
near-zero spans separately, including source and pre-destination references.

Measure microphone delivery against a reference taken from the same granted
stream after the browser's actual AEC, noise suppression and automatic gain
processing. Comparing that processed stream directly to the unprocessed test
source can mistake intentional processing for transport loss. Preserve both
comparisons with their different meanings. Short measurement windows do not
establish continuous-stream quality or a whole-run loss percentage; ordinary
repeated degradation and long-run resources still require separate review.
A new measurement method never retroactively passes an aborted older run.

## Reproduce epoch faults

The deterministic coordinator/SDK tests run without touching a deployed service:

```sh
node --test cmd/remotexappd/web/sdk/audio-coordinator.test.mjs \
  cmd/remotexappd/web/sdk/remotexapp-audio.test.mjs \
  cmd/remotexappd/web/sdk/audio-worker-hub.test.mjs
```

For real end-to-end injection, use a project-owned disposable Manager and a
loopback-only test controller. Keep its addresses, credentials, unit names and
raw evidence outside Git. No production fault endpoint belongs in the Core.

1. Open a real Viewer and enable speaker plus a synthetic mic by explicit
   actions. Record service binding, connection ID, runtime generation and
   capture-request count. Verify fresh speaker PCM and remote Pulse mic readback.
2. Restart only that test Manager. Verify its service epoch actually changed,
   its runtime generation and audio domain survived, and a new connection/route
   restores fresh data. For a short interruption, assert no new capture request.
3. Stop it for more than 12 seconds and start it again. Verify speaker recovers,
   mic requested stays true, actualMic is false/action-required, and capture
   count does not rise until an explicit resume. Then verify fresh mic data.
4. Terminate only the test browser's audio SharedWorker through CDP. Verify
   speaker recovery and microphone action-required without refreshing the page
   or re-creating the Host. Explicit mic resume must recover real readback.
5. Test identity rejection and runtime retirement separately: these must fence
   old delivery rather than automatically reuse the old grant/interest. Unit
   fault simulation is separate evidence from an actual process restart.
6. Release SDK owners and stop only owned Apps, Manager, controller, browser and
   initially stopped test container. Preserve existing sessions and public UAT.

Never replace service-epoch assertions with a changed display epoch or merely
call `setSpeaker(true)` again to manufacture recovery. Fresh content/tone is
required; retained requested flags and a connected counter are insufficient.

## Clipboard diagnostic boundary

[Issue #117](https://github.com/woodegg/remotexapp/issues/117) records a distinct
clipboard stale-echo defect now repaired in development, with final qualification
pending. It does not explain audio epoch failures. See the
[mandatory A-B-A regressions](../tests/kasm-native/CLIPBOARD-ABA.md). A successful
sequential clipboard test or natural audio soak does not close that regression.

## Recorded execution

[2026-11-28 real epoch results](../tests/native-audio/results-epoch-recovery-20261128.json)
cover the unchanged runtime source `00c97b4` / Core `0.17.6` / SDK `0.37.0` in an isolated
real Chrome 158, Kasm WSS and Pulse environment. Eight cases passed: baseline,
two actual short Manager restarts, a greater-than-12-second Manager outage,
explicit mic resume, actual SharedWorker termination/replacement, another mic
resume and awaited logout/cleanup. The short restarts changed service epoch and
connection, preserved runtime generation/Pulse domain and reused the one capture.
Long outage and worker replacement restored speaker while preserving mic intent
without automatically creating another capture. Explicit actions restored real
remote mic tone. Raw evidence and the excluded transient-unit fixture failure
remain private. These are runtime fault results, not human UAT, physical-device
qualification or proof that every fault class in the inventory was exercised.

## Development graph controls (not full fault acceptance)

SDK 0.38 models cover module/resume/close flight bounds, quarantine, late results,
source-preserving suspend/rebind and explicit cancellation. A real
[node-isolation lane](../tests/native-audio/results-graph-node-recovery-20261128.json)
passes initial module 404/retry, suspension and ten actual processor throws with
one device request and native counts returning to zero on owner retirement.
The earlier [Context-only lane](../tests/native-audio/results-graph-retirement-failure-20261128.json)
retains native objects despite fresh sound. Its failure remains recorded;
`closed` is not terminal processing proof. The subsequent
[SDK-owned realm controls](../tests/native-audio/results-owned-realm-recovery-20261128.json)
pass ten actual whole-Context replacements, ten processor throws and separate
policy/late-operation boundaries. After same-page idle all nine sampled native
audio classes are zero. These controls refine playback, device/processor,
resource and retirement classes rather than add a twenty-fifth fault category;
the complete fault-class audit and long-duration qualification remain pending.

## New Manager development control

The [ten-case control](../tests/native-audio/results-new-manager-recovery-20261128.json)
uses the new committed Manager and SDK against unchanged pinned helpers/Kasm.
It verifies actual cookie loss under the same ingress principal, two Manager
restarts, a greater-than-sixteen-second outage, controlled HTTP 401 followed by
permitted automatic reacquisition, actual runtime stop/old-target HTTP 410,
Worker exit with only the healthy target replayed and observed identity-change
fencing. Every sound recovery checks fresh speaker/remote mic data; an explicit
identity change produces no new capture. Final nine native audio counters are
zero after awaited cleanup in the same page.

This supersedes the earlier short-outage/manual-resume expectations only for
these qualified development paths. It is an audio-only, single-document,
synthetic-device control, not the complete 24-class audit or production resource
envelope. The earlier failed stopped-target attempt remains recorded separately;
successful source/cookie recovery does not turn an explicitly stopped target
into a recoverable domain outage.

## Worker11 full-App recovery follow-up

The [current-pair ten-case control](../tests/native-audio/results-namespace-multidoc-native-20261128.json)
repeats the affected native App recovery cases after automatic public Manager
partitioning. A real private Pulse SIGKILL replaces its domain epoch at the same
runtime generation. Fresh two-target microphone and speaker data return under
the original live source and shared channel without a host enable call. Actual
WSS loss, Pulse pause, background owner freeze/handoff, partial off and another
native Worker exit pass in the same attempt. The off target remains silent with
no writer while the enabled peer stays fresh. Clipboard and final App/socket/
profile cleanup pass. This establishes these finite cases on Worker11; it does
not complete all24 classes, long resources, stress, physical media or final UAT.

## Current Worker11 boundary controls

[Four separate current-pair controls](../tests/native-audio/results-current-worker11-boundaries-20261129.json)
qualify bounded bad-module/noACK handling and retained errors (eleven checks),
nine actual prepared Apps with twelve retained quota rejections and healthy
media (five checks), two independent profiles with real writer release/handoff/
takeover and source fencing (eight checks), and a caller-retained failed speaker
Promise/Error after actual Worklet HTTP503 (one check). Each passes native object
retirement and an independent immutable artifact/bundle/App/process/profile audit.

The speaker-error control retains the original caller objects unchanged; no
scalar counterfactual replacement is used in its positive. Fault assets are
isolated to the owned test origin, and both temporary fault edges are cleared
and stopped. The initial quota startup with a wrong copied certificate-pin path
created no App and is excluded. These complete attempts supplement the older
Worker10 records without rewriting them. They are not natural/stress acceptance
or a concatenated whole24-class proof.

## Bounded descriptor pressure and transient observation

[The real FD/source control](../tests/native-audio/results-fd-observation-source-20261128.json)
lowers only an exact project-owned Manager's soft descriptor limit for twelve
seconds. Its hard limit and other processes are unchanged. Actual allocation
failures, not just setting a limit, are required. A separate source-of-truth
response shows why unreadable status must be `unavailable`, not an App `error`:
the runtime/generation remain live before, during and after the fault.

Both requested routes becoming temporarily ineligible before WSS loss must not
cancel a valid source. The complete repaired control retains the original source,
Viewer sockets and intent, then proves fresh authorized duplex data and clipboard
without another host enable or device request. Actual current driver error/exit,
access/permission revocation and explicit off still retain their stop behavior.
Normal-expiry and controller-SIGTERM restoration preflights protect the test
boundary; the product proof also verifies final limits/Apps/sockets/profile cleanup.
These are finite resource-failure cases, not OOM, complete24, full natural/stress
resource qualification or human acceptance.
