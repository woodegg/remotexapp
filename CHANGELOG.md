# Changelog

> Historical technical record. Dated status and validation statements describe
> their original scope; they do not identify a current deployment. See
> [current source versions](docs/current-state.md). Host labels and runtime IDs in
> historical examples are anonymized.

All notable user-visible, operator-visible, and compatibility changes are
recorded here. Add changes under `Unreleased` in the same pull request as the
implementation; move them to a version section when publishing a release.

## Unreleased

## 0.17.12 — 2027-01-01

Target: `0.17.12`. SDK `0.38.2`. Audio Worker protocol 12.
Published from the accepted candidate `c04239b6450d1d9813b25021d16d97ab49dd185d`
with its matching native Kasm component. See the
[release assets](https://github.com/woodegg/remotexapp/releases/tag/v0.17.12)
and [host adoption guide](docs/native-host-migration.md#current-release-selection).

- Accept confirmed native input while the browser still holds keys consumed by
  the local IME. Forwarded keys and programmatic shortcuts retain their input
  guards ([#161](https://github.com/woodegg/remotexapp/issues/161)).
- Let the local IME replace the offered ASCII punctuation with its confirmed
  full-width text before the Viewer forwards a key. The workbench reports an
  input refusal separately from an unconfirmed submission.
- Accept confirmed browser text while only Shift remains on the raw keyboard
  path, including when the IME consumes the punctuation keydown. Preserve Shift
  for subsequent shortcuts and keep the programmatic input guards.
- Preserve the browser's Shift keydown default in the focused local IME input.
  Affected input methods can then produce the first shifted punctuation mark
  after each Shift press.
- Document the upgrade path for legacy native viewers that lose the first
  Unicode commit after an X11 keyboard-device switch. The committed-text
  component delivers text through IBus without changing X11 key mappings
  ([#162](https://github.com/woodegg/remotexapp/issues/162)).

## 0.17.11 — 2026-12-28

Target: `0.17.11`. SDK `0.38.2`.

Published from the accepted candidate `58e20d60f63d920c100b96c67247edc6581d073d`
with the matching native Kasm component. Audio Worker protocol remains 12.
See the [release assets](https://github.com/woodegg/remotexapp/releases/tag/v0.17.11)
and [host adoption guide](docs/native-host-migration.md#adopting-native-committed-text-in-01711).

- Commit native IME text once through the current session's IBus engine. Late
  composition events do not rewrite remote text. Programmatic `sendText()`
  returns a Promise and uses the same bounded text path on the new component.
  Use `sendKey()` for keyboard controls. See [#154](https://github.com/woodegg/remotexapp/issues/154).

## 0.17.10 — 2026-12-13

Target: `0.17.10`.

Core `0.17.10` / SDK `0.38.1` / Worker 12; unchanged public API,
App versions and native component. Published from the exact confirmed candidate
`5b5fdfd751f8346e0406641157fe4dab43fd04e1` without rebuilding. Current source
and all four archived executable scans passed before tagging and in the
publication workflow. The three downloaded public files match the candidate
byte for byte. See [v0.17.10](https://github.com/woodegg/remotexapp/releases/tag/v0.17.10)
and [security qualification #151](https://github.com/woodegg/remotexapp/issues/151).

- Pin Go 1.27.5 and x/net 0.64.0 for the current standard-library/dependency
  security findings. Keep the Go 1.26 language baseline, native 0.17.6 component
  and runtime-pinning semantics.
- Requalify the exact accepted candidate immediately before publication:
  current source and all four archived binaries must pass the official Go
  vulnerability database. Retain bounded-failure logs, tool/database metadata
  and unchanged-byte checks separately from the immutable candidate.
- Record the known security follow-up for published 0.17.9 without retagging,
  replacing its assets or treating functional UAT as current security clearance.
  See [security maintenance and adoption](docs/security-0.17.10-release.md).

## 0.17.9 — 2026-12-13

Target: `0.17.9`.

- Align distributed third-party notices with the selected Go module versions
  and check that alignment before packaging/publication. Verify license texts
  against those exact modules and retain upstream XGB formatting with unchanged
  terms. This metadata correction changes no runtime dependency (#147).

Publish the owner-accepted exact candidate at `629e781c6b1f` without
rebuilding. Core `0.17.9` / SDK `0.38.1` / Worker 12 retain the public API,
App versions, default KasmVNC provider and published 0.17.6 native component.
The three published files were downloaded again and match the accepted
candidate byte for byte. See [v0.17.9](https://github.com/woodegg/remotexapp/releases/tag/v0.17.9),
[qualification #147](https://github.com/woodegg/remotexapp/issues/147) and the
[maintenance/adoption record](docs/maintenance-0.17.9-release.md).

- Make the standalone replacement-identity test retain the original directory
  while creating its replacement, avoiding assumptions about filesystem inode
  reuse. Share bounded Ubuntu dependency setup across hosted verification,
  nightly, candidate and publication jobs without changing runtime identity
  checks, package sets or release gates (#145).

- Maintain dependencies on main after 0.17.8: pin `actions/setup-go` 7.1.0
  (#127), update `golang.org/x/sys` to 0.50.0 (#128), and update
  `golang.org/x/mod` to 0.43.0 with its matching tools/sync/telemetry graph
  (#129). Keep the Go 1.26 language baseline and Go 1.27.4 compiler pin.
  These changes require 0.17.9's own immutable qualification;
  the published 0.17.8 tag and artifacts remain fixed.

## 0.17.8 — 2026-12-08

Target: `0.17.8`. SDK `0.38.1`; unchanged Core API, Apps and native bundle.

- Publish the owner-accepted exact candidate at `76bba35b3c19` without
  rebuilding. Published files match the accepted archive. See
  [v0.17.8](https://github.com/woodegg/remotexapp/releases/tag/v0.17.8) and
  [qualification #141](https://github.com/woodegg/remotexapp/issues/141).

- Use official Ubuntu HTTPS mirrors and bounded APT transport retries in the
  hosted candidate builder after regional-mirror download stalls. Preserve the
  signed dependencies, baseline CPU/OS, complete gates and build-once promotion.
- Scope retained shutdown history to the fresh runtime generation in native
  reconnect and recovery presentation (#140). Proven older history no longer
  blocks same-generation reconnect, hides retry or misreports display readiness.
  Current/future/unknown or malformed non-cancelled shutdown still blocks;
  authorization, identity, cancellation and explicit replacement fences remain.
- Preserve Core shutdown history and existing host APIs. Hosts adopt the served
  SDK with its paired assets; no extra retry loop or state cleanup is needed.
  See the [0.17.8 adoption and qualification contract](docs/reconnect-0.17.8-release.md).


## 0.17.7 — 2026-12-06

Target: `0.17.7`. SDK remains `0.38.0`; no browser API or native component change
is selected by the legacy exit-handoff correction.

- Publish the owner-accepted exact candidate at `81b35dce548a`, without
  rebuilding. SDK 0.38.0 and the published 0.17.6 native bundle remain unchanged.
  See the [formal release](https://github.com/woodegg/remotexapp/releases/tag/v0.17.7)
  and [0.17.7 adoption contract](docs/clipboard-0.17.7-release.md).

- Complete the two-host released0.15/native-candidate performance comparison
  and conditional adoption record (#28): lower measured server CPU/bandwidth,
  higher browser PSS, lower default static fidelity, similar synthetic input
  latency. No equal-quality or universal performance claim.
- Document and reproduce the Wayland browser/native clipboard admission
  boundary with no-SDK and served-SDK controls (#111). Browser readback can
  succeed before a compositor selection exists; native input and actual native
  paste/readback remain host-environment prerequisites. SDK0.38.0 verification,
  concurrent-copy protection and intent APIs stay unchanged.
- Qualify real Xfce clipboard-manager startup order (#64). Standards-first
  persistence is confirmed; history-first unconfirmed handoff remains an
  explicit external support boundary without history erasure.
- Check actual manager targets and image bytes in the legacy post-exit
  regression. Some xclip builds successfully return zero bytes for an
  unadvertised PNG conversion; that alone is not evidence of stale replay.
- Serialize the legacy X11 ownership check and empty-owner transition at the
  server, so a concurrent fresh external copy cannot land between them and be
  erased. Serialize local ownership operations and fence new work during close
  (#137).
- Before closing a cleared legacy X11 clipboard bridge, stop new captures and
  request a bounded `SAVE_TARGETS` handoff from the current clipboard manager.
  Validate acknowledgements and serve a bounded empty-only `MULTIPLE` conversion.
  Preserve external ownership; report unconfirmed handoff without purging
  history. Unsupported managers can still restore their own cache after exit
  (#64, #137); this is not an unconditional global clipboard-erasure guarantee.
- Add an opt-in, private-display negative-control experiment for legacy Clipman
  replay (#64). It distinguishes reproduced failures from product passes;
  the selected standard handoff has its own supported-manager proof and
  deliberately limited external-history guarantee.
- Make the rich-clipboard browser fixture write helper/spec files as the test
  UID, select the actual pasted Writer image before Copy, and distinguish the
  SDK's browser-private receipt from user content without weakening X11/MIME
  assertions. Product transfer and ownership rules are unchanged (#137).
- Select the Core 0.17.7 clipboard reliability and qualification train (#137):
  investigate remaining native delivery and legacy Clipman observations,
  complete the controlled legacy/native comparison, and explicitly dispose of
  the superseded 0.14.5 plan. The initially provisional SDK 0.38.1 target is not
  required by the legacy-only implementation. Final candidate UAT and publication
  are complete; native delivery retains the documented external-admission and
  original-host attribution limits.

## 0.17.6 — 2026-12-01

Target: `0.17.6`. SDK `0.38.0`; audio Worker `12`, bootstrap registry `10`.

- Firefox App 3.0.3 protects action cancellation cleanup from repeated SIGTERM
  before unwinding, so a second termination cannot skip release of the handler's
  own BiDi session. Foreign control sessions remain protected; no browser
  restart or automatic action replay is added (#135).
- Recover eligible integration intent across Manager epoch changes, transport
  and renewal failures, Worker/graph faults, device restoration and ownership
  handoff. Preserve explicit off, permissions, access and runtime retirement.
- Repair clipboard A→B→A delivery, stale uploads/snapshots and invalid browser
  reads; support bounded X11 INCR Append and responsive native clipboard I/O.
  Clipboard-v4 fixes require the matching new immutable Kasm component.
- Improve bounded audio scheduling/credit/queue behavior and native retirement,
  including retained handles/errors and cross-document ownership. Buffering
  can increase latency; no universal gap-free or physical-device claim.
- Normalize native compiler source paths before packaging so stripped assertion
  strings do not disclose private builder directories. Rebuild and qualify the
  matching native component rather than editing an accepted binary (#133).
- Correct endpoint reservations, baseline-amd64 publication, Firefox ESR PATH
  resolution, LightView control sockets, reference Edge audio-cookie handling
  and Host Workbench clipboard controls.
- Include the migration/recovery contracts and scoped combined fault, pressure,
  natural-duration and resource evidence. See the
  [release/adoption guide](docs/native-0.17.6-release.md) for the final
  exact-candidate publication boundary and retained observations.

### Historical implementation checkpoints

The entries below retain their original development status and qualification
limits. A historical “pending” statement is not a current deployment or release
status; the selected final archive and acceptance are recorded under
[release qualification #106](https://github.com/woodegg/remotexapp/issues/106).


- Preserve each clipboard direction selected in the Host Workbench before
  focusing its Viewer. Synchronous focus/state rendering could restore the old
  dropdown values before they reached the SDK, leaving automatic integration
  off despite a successful operation record. Add real mouse/keyboard control
  coverage; the SDK consent, clipboard data path and permission rules remain
  unchanged (#119).

- Clarify recovery acceptance: eligible intent, fresh delivery, off/revocation,
  clipboard integrity and bounded retirement remain hard gates. Record short
  audio gaps under deliberate scheduling faults separately from permanent
  failure, retaining original diagnostics and unexecuted checks. This does not
  qualify the current candidate or claim gap-free physical audio (#119).

- Update the deployment-owned `/rx` reference Edge to forward current
  namespace-qualified audio cookies and preserve their mounted cookie path.
  Its old legacy-only filter dropped the current SDK context cookie, causing
  audio scope rejection before connection. Keep account/Access cookies excluded;
  no Core, SDK, native component or existing runtime change is required (#119).

- Pin the Linux amd64 publication builder to Ubuntu 24.04 and Go's v1 CPU
  baseline. Check the required native ELF ISA in all four packaged binaries
  during packaging and downloaded-candidate verification. A newer floating
  builder linked v3 C startup objects into the CGO gateway despite GOAMD64=v1,
  preventing startup on a baseline target. Keep ordinary newer-host CI and
  target-like qualification; no runtime or SDK API changes (#122).

- Prime the existing eight-frame speaker window before playback and after
  starvation, retaining independent routes and unchanged queue/credit/age
  bounds. Real coordinator replay reproduces native render-batch starvation
  with three frames and preserves ordered PCM with eight. This adds about
  100ms of lookahead relative to the earlier development policy. P36 records
  the bounded regression and separate unresolved native input/output gaps;
  complete immutable fault/resource/long/UAT qualification remains pending.

- Request 200 ms native microphone writer latency instead of 100 ms. The
  earlier target negotiated only about 50 ms of prebuffer in a measured Pulse
  control, allowing a 100 ms native-reader stall to insert silence despite
  continuous Go output. Keep the Go FIFO, deadline clock, SDK and capture
  authority unchanged. Native delay can increase; this is a request, not a
  hardware guarantee. P35 records the isolated regression and qualification
  limits; rebuilt platform, complete-browser, resource and long gates remain
  pending.

- Reserve one short, private application-control Unix socket in new Core
  runtime pins. LightView App Package 1.0.15 uses that endpoint for launch,
  actions, Viewer hooks and shutdown instead of deriving it from a possibly
  long state directory. Core removes only its reserved endpoint after the
  owned units stop, including crash cleanup; old pins keep their previous
  ownership. LightView itself, its JSON protocol and the browser SDK are
  unchanged. Create the separate private Viewer-policy directory before first
  attach. The unpublished 1.0.14 candidate is superseded by 1.0.15; real
  candidate qualification remains pending (#120).

- Retain twelve complete microphone frames and prime six, reserving delivery
  jitter separately from the unchanged eight-write deadline catch-up limit.
  Ordered capture batches no longer insert silence or overflow in the
  80-phase regression; matching-buffer native controls pass on three Linux
  environments. The Go FIFO payload bound increases to23,040bytes and startup
  latency rises. SDK/wire, grants, capture credits and off/retirement remain
  unchanged. Exact rebuilt browser, native faults, resources and long-run
  qualification remain pending; this does not fix separate browser input loss.

- Reserve loopback TCP endpoints consistently across Core listeners, named App
  resources and legacy controls, including active sessions whose listeners
  have not started. Honor fixed requirements before dynamic choices within
  one create request; reject impossible fixed overlaps and invalid pinned
  overlaps without moving existing endpoints. This completes the gateway
  allocation repair for custom templates. Production-manager regressions
  reproduce the old collisions; changed-artifact qualification remains pending.

- Check Core RFB/gateway ports with a reusable bind, rejecting non-listening
  client sockets while preserving reusable TIME_WAIT restarts. New dynamic
  gateways use loopback ports 22010–22099 instead of 39010–39099, avoiding
  Linux's usual ephemeral-client range during startup. Pinned endpoints and
  administrator-owned fixed allocations retain their original ports. A real
  old-artifact collision and paired kernel regressions reproduce the defect;
  rebuilt native, combined fault and long qualification remain pending.

- Request 40 ms native callback headroom for initial and replacement SDK-owned
  audio contexts instead of `interactive`. Keep 48 kHz, realm ownership,
  queues, capture authorization and Worker12 unchanged. Browsers choose actual
  buffering; reported latency and native memory can increase. Two fresh
  diagnostic controls and factory regressions pass; exact default-artifact,
  full fault and long qualification remain pending.

- Recover native microphone writer deadlines after coalesced timer wake-ups,
  with at most eight catch-up writes and no stale replay debt. Request100ms
  native buffering instead of60ms to cover short scheduling pauses; Pulse
  selects actual buffering, so this increases the latency request, not a
  guaranteed hardware delay. FIFO/priming, capture authority, wire/SDK APIs and
  off/retirement fences stay unchanged. Isolated native pause controls pass;
  rebuilt complete-browser, fault and long qualification remain pending.

- Avoid per-sample channel iterator requests in microphone capture while
  preserving exact PCM, statistics, credit limits, delivery resets, silent
  local output and disposal. Graph ownership, Context/sample-rate, queues,
  permissions and Worker12 remain unchanged. Source replay passes; native
  CPU/GC, signal quality and long qualification remain pending.

- Mix playback in packet spans and advance validated compact silence by duration
  without retaining a zero PCM view or reading its samples. Preserve exact
  stereo output, timed credits, priming, queue bounds and off/epoch fences.
  An optional internal hint retains the full PCM envelope for old peers;
  host APIs, Worker12 and server framing stay unchanged. Structural replay
  passes; native CPU, audio quality and long qualification remain pending.

- Under speaker backpressure, discard declared compact silence before waiting
  sound. When all waiting frames contain sound, incoming silence cannot evict
  them; all-sound overload keeps oldest whole-frame dropping. Retain eight
  unsent frames/200 ms, existing credits and starvation/epoch/off fences.
  Paired production-source regressions pass; native and long qualification
  remain pending. Microphone quality requires separate verification.

- Deliver already-admissible speaker frames before claiming unsent FIFO space.
  A healthy route must not evict another route's waiting sound merely to
  enqueue and immediately dequeue its own frame. Keep all credit/epoch/FIFO
  fences and existing eight-frame/200 ms bounds. Paired production-source
  regression removes one avoidable loss; native and long qualification pending.

- Isolate playback admission to eight outstanding frame IDs per runtime route,
  64 aggregate, so one speaker cannot borrow a quiet route's queue space.
  Fence credits by playback/route epochs and consume each frame ID once.
  Keep eight unsent frames in total and drain independent routes fairly.
  SDK/Worker media contract advances to12; use matching served assets and
  reload development Worker11 documents. Host intent methods and server PCM
  framing stay unchanged. Paired production-code replay repairs four lost
  burst frames; rebuilt default/native and long qualification remain pending.

- Retain up to eight unsent speaker frames through delayed playback-credit
  acknowledgments instead of immediately discarding valid PCM. Keep existing
  Worklet/in-flight bounds; discard oldest unsent frames on sustained overload
  and reject delivery older than 200 ms. Off, domain/owner/reset and connection
  changes fence pending sound. Send direct playback reset/removal through the
  actual media port. Model regressions pass; default native and long-run
  qualification remain pending.

- Buffer native microphone playout until three complete 20 ms frames are ready,
  and re-prime after starvation. Retain eight queued frames with drop-oldest
  overload behavior and request100ms native writer latency under the later
  elapsed-deadline scheduling repair. Admit one authorized
  eight-frame capture batch into the browser WebSocket byte budget, including
  packet headers and compact silence. Explicit off, authorization and retirement
  still fence media. Deterministic regressions pass; default native and long-run
  qualification remain pending.

- Keep a bounded, metadata-fenced cache for advisory Core version descriptions.
  Status polling no longer rehashes unchanged Kasm payloads on every instance.
  Detect file/inode/change-time, supported Core symlink and tree changes; retain
  strict activation/upgrade/recovery validation. Rejected descriptions refresh
  after repair. Strengthen helper digest invalidation for preserved-size/time
  replacement. Native query-cost controls are measured; full release
  qualification remains pending.

- On native playback queue overflow, finish the current partially rendered
  packet and discard one older complete queued packet. Preserve the eight-frame
  bound and off/reset/epoch fencing; arbitrary mid-packet eviction must not
  splice the next render quantum. Native and long-run qualification remain
  pending; bounded overload can still lose PCM.

- Reserve bounded server audio queue capacity for control replies without
  increasing the eight-frame PCM backlog. PCM pressure must not disconnect
  otherwise healthy shared speaker/microphone transport when acknowledging a
  route switch. Keep one FIFO so old PCM cannot overtake an off/rebind reply.
  Control-only overload still closes the connection. Real-browser and long-run
  qualification of this change remain pending.

- Earlier P22 development policy (superseded by P36 above) primed three20ms
  frames per speaker before playback and after queue starvation.
  Ordinary ordered-frame arrival jitter must not repeatedly start an empty
  renderer and splice gaps into complete PCM. This adds about 40 ms lookahead;
  the eight-frame per-speaker queue and 64 aggregate credits stay bounded.
  Speakers prime independently, and off/reset/retirement still discard media.
  Repaired immutable browser and long-run qualification remain pending.

- Make long-run process accounting distinguish an identity-confirmed task exit
  from unreadable memory. Linux can return ESRCH while reading an already-open
  smaps file; record exit/churn explicitly and exclude incomplete samples from
  matched resource comparisons. Missing or denied memory on the same live task
  remains a failure. This changes test evidence collection, not SDK transport.

- Preserve a healthy native Viewer during transient grant-renewal failures until
  its last confirmed absolute grant deadline. Retry at 1, 2, 5 and then at most
  10-second intervals, clipping to that deadline; only a successful renewal
  extends authority. Expiry, HTTP 410, explicit access rejection and cancellation
  retain their existing fresh-authorization or terminal boundaries.

- Treat speaker/microphone off as committed when its shared intent journal is
  already disabled but the obsolete Worker port disappears before its reply.
  Do not surface that lost reply as a failed off operation. Live-port rejection,
  journal failure, a newer intent and retired handles remain errors/fences;
  current media delivery is still reported by audio state/events.

- Ignore a delayed native clipboard snapshot whose selection revision was already
  captured by the new local baseline. Payload discovery can finish after focus
  returns; its late arrival must not replay a copy made while inactive or create
  a false conflict with a fresh local copy. A genuinely new revision, including
  the same content copied again after B, remains eligible.

- Resume automatic clipboard observation after Chrome invalidates a read
  snapshot (`InvalidStateError`), instead of permanently latching a content
  conflict. A read-only timeout retains its single-flight quarantine until the
  underlying browser call settles, then acquires a fresh baseline. Explicit off,
  permission denial, manual paste and uncertain writes keep their existing
  fences; no stale result or write is replayed.

- Keep the native X11 event loop responsive when a Viewer stops receiving large
  clipboard snapshots. Native output now uses an opt-in, bounded nonblocking
  buffer. Fence-capable clients allow one in-flight clipboard snapshot and the
  latest pending selection, advanced by a standard RFB delivery receipt. Slow
  recipients cannot accumulate every intermediate clipboard body. A missing
  receipt has an absolute 120-second deadline; timeout retires that connection
  so ordinary SDK recovery can resume fresh synchronization. This needs
  a newly built native component; complete product qualification is pending.

- Distinguish a retired native Viewer lease (HTTP 410) from denied access
  (HTTP 401/403). A bounded slow-connection shutdown previously removed its
  grant, so a racing renewal could permanently stop SDK recovery. The SDK now
  obtains a fresh authorized same-generation channel immediately after 410,
  retaining clipboard intent without replaying old content or input. Explicit
  disconnect, runtime replacement and authorization denial still stop recovery.

- Accept bounded X11 INCR clipboard chunks written with Append as well as
  Replace. The native requestor previously rejected valid Append owners,
  leaving the browser's old clipboard even though application-local copy worked.
  Check the resulting property size before Xorg allocation. This requires a
  newly built native component; full immutable-product qualification is pending.

- Keep an eligible live microphone source through a transient disconnect when
  all still-requested target routes are temporarily unavailable. Delivery is
  fenced until fresh authorization; pending route state must not be mistaken
  for an off request and cause unnecessary device reacquisition.

- Report unreadable, malformed or stale-generation application status as the
  Manager-only `unavailable` observation instead of synthesizing a terminal App
  error. SDK runtime observation retains that state without retiring the live
  generation or its clipboard/audio intent. Actual current driver errors and
  lifecycle/account/generation retirement remain terminal.

- Partition native audio cookies and scope/principal correlation by the SDK's
  canonical public Manager base. Identical internal container paths and listen
  ports no longer cause independent Managers to overwrite each other's browser
  cookies. Worker 11 supplies/verifies the namespace automatically; its registry
  is separate from old Worker 10 reservations. Adopt the matched Core/SDK assets.

- Normalize failures returned by public audio speaker, microphone and release
  operations through the same scalar-only boundary as initialization failures.
  A caller retaining a failed operation must not retain its retired native audio
  graph through an Error cause, arbitrary property or raw VM call frame.

- Detach retained audio initialization, RPC-reply and timeout failures from the
  native callback frames that own logical MessagePorts. Cache only safe scalar
  diagnostics, preserving message, name, code, status and original stack text;
  discard arbitrary ownership-bearing properties. Synchronous port/capture
  fences and healthy control/media behavior remain unchanged.

- Retain the server-subscription cleanup obligation when microphone source loss
  invalidates cached route configuration. Turning off one target must unsubscribe
  it even while another target automatically recovers capture on the same mux;
  otherwise the old writer could receive the other target's new microphone PCM
  despite requested/actual flags showing off. Retry failed unsubscribe and clear
  the obligation only after acknowledgement or connection retirement.

- Publish committed audio off requests while a replacement port exists but its
  initialization/replay is still pending. The recovering document and its peers
  observe current shared intent rather than stale pre-failure requested flags;
  cancelled effects stay inactive without reopening capture or media channels.

- Stop unknown-Worker probing when the last acquisition/interest is cancelled.
  Create pending-request rejection errors outside the native callback stack so
  a retained failed startup Promise cannot retain a retired Worker receiver,
  its logical port or its document through raw stack frames. Capture/port fences
  stay synchronous; error codes and cancellable intent semantics are preserved.

- Construct returned audio-interest closures outside the pending-registration
  transaction scope. A retained released handle must not keep that transaction's
  closed MessagePort alive; clearing the handle's explicit bound-port field is
  insufficient when a lexical context still reaches the old port.

- Recover acknowledged audio Worker module-loading failures with a single owned
  retry flight and bounded backoff, without consuming or resetting the separate
  unknown/hung incarnation budget. A second interruption during replay stays in
  that flight. Host audio acquisition no longer awaits an obsolete bootstrap
  attempt; optional cancellation aborts pending registration and cleans an
  uncertain remote ref on its exact port. Explicit off/release/retirement still
  cancels replay, and obsolete enable completions cannot cancel a newer gesture.
  Complete native fault/resource and long-duration qualification remain pending.

- Copy scalar playback diagnostics into the SDK's parent realm before retaining
  or publishing them. A foreign statistics object's prototype retained a retired
  graph document through released handles and host observations even after all
  native audio objects were gone. Preserve diagnostic values and the existing
  wire/intent APIs; native Document and full resource qualification stay separate
  from audio-object counts.

- Own native audio Worker bootstraps in SDK-created same-origin hidden realms.
  Retire failed, exhausted or superseded native owners after their logical
  clients release, keeping one reusable healthy bootstrap. Preserve incarnation
  and probe-budget metadata after realm removal; stale confirmations cannot
  select an obsolete owner or bypass bounded recovery. Parent-owned permission,
  source, graph and logical ports remain independent. This repairs the native
  retirement mechanism; final browser/resource and long-duration acceptance
  remain pending.

- Extend direct Worker/Worklet media to microphone PCM, delivery ACKs and credits.
  The document keeps permission, source/graph ownership and explicit cancellation;
  fresh binding, capture-token and delivery fences reject obsolete messages.
  Preserve the valid source, processor and mux when rebinding a failed channel.
  Existing PCM/credit/statistics progress detects sustained silent port failure
  without adding network probes. Media cannot refresh an unresponsive document's
  capture authority. Worker 10 isolates this development protocol from Worker 9;
  new native artifact, full fault/resource and long-duration gates remain open.

- Develop a direct Worker/Worklet playback media channel so PCM and consumed-frame
  credits do not depend on the parent UI task queue. Keep per-speaker queues at
  eight frames and the aggregate allowance at 64. Bind/reset epochs reject old
  credits and queued frames; release and processor retirement close media ports.
  The initial Worker 9 contract is superseded by Worker 10 duplex media above;
  native artifact, resource, fault and long-duration qualification remain open.

- Reconcile capture after a delayed document watchdog tick. Previously the SDK
  fenced its local processor epoch without notifying the coordinator, leaving
  a disabled live track behind a misleading effective microphone state. Notify
  the coordinator before wake so it issues fresh authorized delivery and rebinds
  the existing valid source/processor. Off and late device results remain fenced.

- Stop the old document's microphone source synchronously on actual page
  freeze/BFCache suspension before coordinator handoff. Preserve requested
  intent for an eligible owner or resumed document; ordinary background tabs
  keep their existing source. The previous freeze fence disabled delivery but
  retained the device until the frozen document could receive a stop message.

- Detach logical Worker ports and replay state from released audio handles,
  including controller disposal, logout and runtime retirement. Applications
  may retain those terminal handles without retaining their closed channels.
  Fence late explicit and automatic results so they cannot restore the retired
  references; another live audio interest keeps its existing channel.

- Clear recovered audio failure reasons only after every requested effect for
  that target is effective, including the current microphone delivery ACK.
  Preserve pending and retired targets' reasons and disconnect history. Real
  device/permission recovery exposed the stale permission message; focused
  regressions also keep another unavailable App's failure visible. Full
  combined/native and final qualification remain separate gates.

- Repair development native clipboard partial-upload stalls: resume bounded
  staging without blocking the desktop event loop, preserve final atomic
  revision admission, and close incomplete transactions at an absolute native
  deadline. The original real split-body failure is retained; scoped native
  concurrency/rich-format/slow-payload/permission controls pass. Full combined
  fault, resource and exact-candidate gates remain pending.

- Add development native clipboard destination ordering on new immutable v4
  Kasm pairs. A complete automatic upload compares its baseline revision before
  any native clipboard buffer/selection mutation; stale submissions preserve the
  remote copy. Bind outgoing snapshots to their own revision, coalesce metadata,
  and bound correlated admission, timeout and late replies. SDK 0.38 reports
  ordering capability/state; old pairs retain automatic download and explicit
  paste/manual transfer while passive upload falls back to manual. Native X11,
  complete concurrency and final artifact qualification remain pending.

- Return terminal audio-route HTTP 410 for stopped/stopping App sessions and
  runtimes even while their old generation metadata remains. Previously HTTP
  409 classified an explicitly retired target as a temporary domain outage.
  Actual new-Manager testing reproduced the gap; transient domain failures
  retain their recoverable classification.

- Retire local audio interests and journal participation when the server confirms
  a runtime generation is gone. Worker replacement cannot replay that target;
  stale commands/ACKs cannot reactivate it, and other live audio routes retain
  their capture source. Development model regressions cover HTTP 410, push
  retirement, two documents and a delayed microphone result; real fault and
  final candidate qualification remain separate.

Target: `0.17.6`. SDK `0.38.0`.

- Fix native clipboard A-B-A delivery by removing permanent uploaded-payload
  echo suppression. Compare the current local value and baseline instead;
  preserve concurrent local changes and let a newer offer replace an older
  pending offer. Mandatory text/rich/paste/delayed/cycle regressions and a real
  Chrome/X11 old-versus-new control cover the repair. Full release qualification
  remains pending under #117 / #119.
- Select systematic native integration recovery under #119. The implementation
  and qualification plan covers granted-permission mic reacquisition, shared
  intent fencing, bounded recovery and combined long-duration/stress gates.
  SDK 0.38 / Worker 8 state-machine integration is in development; production
  qualification is incomplete.
- Distinguish native audio cookie refresh from an observed ingress-principal
  change. Context responses add a Manager-scoped principal correlation; current
  SDK owners can keep valid intent across a refreshed cookie scope, while changed
  or lost previously observed identity/login bindings fence old interests.
  This adds no credential, required login header or configuration. Under scope
  pressure, reclaim only idle scopes without live connections or pending grants;
  active/reserved capacity still returns a bounded quota error.
- Retain an already live microphone source through long transport outages while
  its owner remains responsive and requested routes remain enabled. Fence PCM
  delivery and disable its track while disconnected; fresh authorization and a
  fresh delivery nonce resume it without another device request. Explicit off,
  logout, owner loss and authorization failure still retire capture. Worker
  replacement and ended-source automatic reacquisition remain in development.
- Integrate shared speaker/mic intent ordering into SDK 0.38 / Worker 8, including
  stale-command rejection across off/on, same-document and cross-document
  participation, source reuse on Worker rebind and permitted device recovery.
  Reserve the target writer before opening a device and require the capture
  processor's fresh delivery acknowledgement before reporting `actualMic` or
  forwarding PCM. Temporary access rejection parks intent and stops capture;
  fresh observed identity changes still retire old interests. Initialize and
  acquire local audio interests without an HTTP dependency. Model regressions
  pass; repeated silent Worker exit, full browser/fault/resource qualification
  and the final UAT gates remain incomplete.

- Repair repeated silent audio Worker replacement with bounded same-name native
  bootstrap probes and an ephemeral incarnation identifier in Worker 8. Confirmed
  new incarnations reset their probe budget; same/unknown live incarnations do
  not. Coalesce competing probes, reject stale init replies, retain the source
  where valid and allow a committed off while Worker recovery is unavailable.
  Repeated-exit models, twenty headed audio exits and a separate fifty-exit
  native-client mechanism control pass. Full fault/resource qualification remains
  required, including short-run anonymous PSS growth and known graph failures.

- Recover native audio graph failures under still-valid intent: resume a suspended
  Context without retiring its live source, close unusable graphs before rebuilding,
  discard failed Worklet module state, and replace only the failed processor.
  Bound native module/resume/close flights, quarantine unresolved work and fence late
  completions; an uncancelled native operation cannot justify unlimited replacement
  graphs. A shared document/Manager guard gates new owners after two unproven
  graph retirements. Disposal has a close deadline and reports unresolved native work honestly.
  A server route ACK alone no longer reports `actualSpeaker` without an eligible
  ready playback graph. Add `contextState`/`contextReason` diagnostics. Model tests
  pass, and a scoped real node-isolation control returns native audio objects to
  zero on retirement. A separate whole-Context control retains native objects
  despite sound recovery; full graph retirement remains OPEN and blocks final
  recovery/resource qualification.

- Own each native audio graph in an SDK-created same-origin execution realm.
  Keep intent, transport, permissions and the live microphone source in the parent.
  Normal retirement still waits for terminal processing; a closed or unresponsive
  graph can instead retire its owned realm. Detach pending operation callbacks and
  cancel owner waits only after that boundary is retired. Rebuild around valid
  parent capture without another device request solely for graph replacement.
  Detect removed/navigated graph documents without depending on child events.
  Scoped headed Chrome recovery/native retirement now passes; complete fault,
  policy, long-duration and immutable candidate qualification remain required.

- Firefox App 3.0.2 launches its declared `firefox-esr` dependency from the
  runtime `PATH`, supporting installations outside `/usr/bin`. A missing
  executable fails before child processes start. This is an independent App
  update; Core/SDK and existing runtime pins are unchanged.

- Unregister the native display adapter's keyboard blur listener before
  removing its input. A browser-retained detached input must not keep retired
  RFB frame buffers alive. This repair requires a new immutable Kasm client
  component; an SDK-only upgrade does not change existing runtime pins.

- Reuse one document-scoped native audio Worker connection per Manager/worker
  generation, with independent disposable MessageChannels for audio owners.
  Worker protocol v6 separates this bootstrap from earlier direct-peer clients;
  ordinary owner recreation no longer creates another native SharedWorker client.
- Verify automatic remote-to-local clipboard delivery before reporting success.
  An ephemeral browser-local write receipt ties sanitized rich readback to its
  write, preventing a newer local copy from becoming that write's baseline.
  Empty, stale or unverifiable readback remains uncertain without replay or
  changing requested directions. Manual copy without granted read permission
  reports `write-accepted`, rather than claiming verified delivery.

- Retire native playback and capture processors explicitly, discard queued PCM,
  acknowledge their terminal render and close message ports. Repeated audio
  disposal returns the same Promise; Host disposal waits for audio retirement
  and Context close. Stop microphone tracks and invalidate pending capture
  authority synchronously before asynchronous teardown.
- Drain an existing suspended graph only after muting its output and stopping
  capture; do not request a device or silently restore audio intent. Bound the
  terminal wait and report incomplete cleanup. Capture-only retirement waits
  for the next explicit resume while preserving other audio owners.

## 0.17.5

Target: `0.17.5`. SDK `0.35.0`.

- Keep shared native speaker/microphone connections alive when the network
  delivers valid microphone frames in a burst. Remove the binary arrival-rate
  disconnect; retain the five-frame drop-oldest microphone queue and packet,
  sequence, scope and route validation. The wire format and SDK API are unchanged.

- Preserve native clipboard and speaker intent across transient connection loss
  without requiring an ingress login-session header. Recover a still-live mic
  through fresh runtime route grants. Expose requested audio independently from
  active capture and retain an action-required microphone request after capture
  expires. Authentication remains owned by the configured ingress.
- Continue automatic Host Viewer recovery after long outages using bounded
  retry bursts and a 30-second cooldown. Explicit finite retry policies retain
  their budgets. Explicit audio off succeeds locally during an outage.
- Show requested speaker/microphone settings and required capture actions in
  the built-in Host Workbench.
- Use audio SharedWorker protocol v5 and document the SDK 0.35 adoption contract.

## 0.17.4

Target: `0.17.4`. SDK `0.34.1`.

- Update Gorilla WebSocket to the upstream fix for [GO-2026-6278](https://pkg.go.dev/vuln/GO-2026-6278).
  Update the associated Go networking module to `golang.org/x/net v0.62.0`.

- Keep native audio controls usable after Manager and SharedWorker failure
  ([#94](https://github.com/woodegg/remotexapp/issues/94)). Resume requested
  speakers after an interruption when the proxy proves login continuity.
  Resume a still-live microphone after a short, verified transport interruption.
  A stopped capture requires a new explicit action.
- Coordinate SharedWorker recovery across tabs. Retry a transient Viewer
  renewal failure within its existing lease, preserve recent audio and
  display disconnect diagnostics, and send native Viewer WebSocket Pings.
- Send an automatic native Viewer RFB Fence heartbeat every 15 seconds by
  default. Embedding hosts can set or disable it per Viewer.

- Raise the aggregate native rich clipboard limit to 10 MiB with a new
  Kasm component pin. Existing rich and text pins retain their original
  limits. Transfer only inline PNG from a file-marked selection. Keep
  oversized browser encodings local without blocking a new remote copy.

- Retain clipboard directions across a verified same-Viewer reconnect.
  Restart clipboard observation only after focus and discard old offers.

## 0.17.3

Target: `0.17.3`. SDK `0.34.0`.

- Let embedding hosts localize and theme the native connection and recovery
  panel, including live language, font size and palette updates in each
  mounted window. The reference recovery workbench exposes these settings for
  live testing ([#89](https://github.com/woodegg/remotexapp/issues/89)).

## 0.17.2

Target: `0.17.2`. SDK `0.33.0`.

- Fit native Kasm Viewers to their embedded viewport when the host changes
  its size. Local fit preserves the framebuffer and remote resize policy
  ([#86](https://github.com/woodegg/remotexapp/issues/86)). Select the new
  immutable Kasm component and upgrade or recreate affected runtimes to apply
  the fix.

## 0.17.1

Target: `0.17.1`. SDK `0.33.0`.

- Fix native Kasm mouse capture when one page embeds Viewers for different
  runtimes. Drag events stay with their capture owner, and a retiring Viewer
  removes its capture resources. Select a new immutable Kasm component and
  upgrade or recreate affected runtimes to use the fix ([#83](https://github.com/woodegg/remotexapp/issues/83)).

## 0.17.0

Target: `0.17.0`. SDK `0.33.0`.

- Add optional direct and TURN-relayed WebRTC modes with automatic UDP port
  allocation from a range. WSS remains usable in every mode. The Viewer
  reports the observed WebRTC path while existing runtimes keep their pins. TURN
  discovers a unique private interface address for new runtimes by default.
  The SDK exposes the observed route as `webRTCPath`. Replace legacy UDP
  endpoint catalogs using the [0.17 WebRTC migration](docs/native-webrtc-routing.md#migration-and-rollback).
  Adopt existing WSS-only Kasm runtimes recorded with no legacy endpoint
  catalog and preserve their component and session pins.

- Use KasmVNC by default for new runtimes with an administrator-provisioned
  immutable Kasm bundle. Configure it with `REMOTEXAPP_KASM_BUNDLE` or
  `-kasm-bundle`. Existing deployments can retain TigerVNC for new runtimes
  by explicitly selecting it before upgrade. Persisted provider and component
  pins remain authoritative for adoption, ordinary restart and recovery. The
  built-in Console opens both Kasm and TigerVNC runtimes.
- Include Ubuntu's `x11-utils` in Core host preparation and check for
  `xdpyinfo` at preflight. This prevents a missing X11 readiness utility from
  appearing as a display startup timeout with TigerVNC or Kasm.
- Document the Ubuntu 26.04 LightView v0.1.13 host runtime for the existing
  `lightview@1.0.13` App.

## 0.16.1

Target: `0.16.1`. SDK `0.32.0`.

- Document the native recovery experience extension (#70): an SDK-owned view
  and recovery panel, scoped actions and confirmation, minimal embedding-host
  responsibilities, and a comprehensive fault-injection acceptance matrix.
  SDK 0.32.0 adds `host.mount()`, one state/action model, the default
  recovery panel and `/sdk/recovery.html` reference UI. Preserve low-level attach
  readiness and add cancellation of pending attachment.
  [Local fault qualification](tests/kasm-native/RECOVERY-EXPERIENCE-20261120.md)
  records recovery, protective refusal, App readback and resource cleanup for
  the development build. See [release qualification #72](https://github.com/woodegg/remotexapp/issues/72)
  for the exact archive.
  Fault injection also found a close/reattach listener race and browser-level
  replay of a create POST after response loss. Cancel late listener registration
  and add bounded, persisted launch-intent duplicate suppression for host launches.
  Completed upgrade history no longer hides an otherwise admitted restart.
  Repeated-window resource inspection also found retained Kasm BroadcastChannels;
  patch 0025 closes owned control/display channels and removes global listeners
  during retirement. This repair
  requires a new immutable native component, not only an SDK/Core update.
  Expand the [0.15 → 0.16 migration guide](docs/native-host-migration.md) with
  explicit published/development SDK targets, host adaptation and staged
  component/runtime/edge rollout responsibilities.

- SDK 0.31.1: recover native Viewers after transient lease-renewal network or
  service failures (#68). Retire the old channel/grant and use the configured
  bounded reconnect policy with a fresh authenticated grant for the same
  running generation. Bound renewal HTTP requests to ten seconds. Explicit
  authorization/generation rejection, cancellation and exhausted retry budgets
  remain terminal; no input replay or implicit clipboard/audio consent.

- Pin builds, CI and candidate verification to Go 1.27.4 to clear the existing
  standard-library vulnerability GO-2026-6859 (#67). Requalification of release
  artifacts remains separate from source checks.

- Preserve live managed sessions when systemd queries fail or process
  observations are temporarily unavailable (#65). Retry uncertain observations
  without changing the App generation, disabling its clipboard or retiring its
  processes; recheck queued exit events against the original process identity.
  Preserve uncertainty during Manager restoration and resource selection while
  retaining real-exit, surviving-descendant and explicit-stop safeguards.
  Existing persisted failures still require their normal guarded recovery path.

## 0.16.0 — 2026-11-03

Target: `0.16.0`. SDK `0.31.0`.

Adds the opt-in Kasm-native host integration, session audio, consented rich
clipboard and optional screen UDP. The existing TigerVNC/noVNC provider remains
the default. Native server/client components are separately built and pinned;
the Core archive includes their source recipe and the host migration guides.
Owner-reported reference-host UAT was accepted on 2026-11-03; exact post-merge
publication qualification is tracked in Issue #59.

- Fix managed boot recovery retaining a previous Manager's Viewer count (#62).
  Startup discards the old connection count before restoring manifests, so an
  otherwise eligible desktop is not permanently blocked by nonexistent
  Viewers. Live ownership checks, recovery delay and component pins remain intact.

- Fix user-home template launch in the host workbench: connect the unique running
  managed target instead of sending an ordinary create request that returns 409.
  Stopped, missing or ambiguous targets show explicit managed-state guidance;
  catalog launch never starts or restarts a managed desktop implicitly.

- Add the native host SDK and `/sdk/host.html` reference workbench (#57):
  template launch/reuse, managed attachment, separate window/task ownership,
  bounded generation-fenced reconnect, native text/shortcut submission,
  display controls, server-filtered read-only attachments, audio/clipboard
  controls and live statistics. Stop requests may now require an exact
  generation. All native display sockets use renewable one-use grants,
  including WSS-only components. See the [migration guide](docs/native-host-migration.md).
  Accept the native `unsupported-provider` IBus absence reason when reading
  generation-qualified App control descriptors.
  Record [combined candidate qualification](tests/kasm-native/NATIVE-HOST.md)
  and one consolidated human UAT checklist. Standalone UAT App launches allow
  60 seconds for server/application startup; ordinary API requests remain bounded
  separately. Automated results remain separate from human UAT acceptance.

- Develop the native rich clipboard extension: plain text, HTML and
  PNG with a 2 MiB aggregate transaction limit, retaining text-only pinned App
  compatibility and excluding file/directory copy. Implementation and separate
  qualification are tracked in #55; development source does not establish UAT acceptance.
  Add a Writer HTML/PNG fixture and allow its workbench launch request to wait
  through the longer application startup budget.

- Make the single-App Alpine Mousepad UAT package explicitly omit Openbox's
  default content-area mouse bindings (package 1.0.3). A synchronous click grab
  could leave subsequent batched shortcuts with a stale mouse-button state.
  Add a real browser batching and dialog-focus regression; existing App pins
  and the native component remain unchanged.

- Fix the Alpine Mousepad UAT package's Openbox option and require window
  manager readiness before opening the editor. Publish it as package 1.0.2;
  existing pinned Apps retain their package and documents.

- Add experimental native automatic plain-text clipboard with independent
  direction modes, explicit permission requests, focused-Viewer ownership,
  conflict detection and lifecycle fencing. Keep default-off and manual APIs;
  order paste keys after a fresh bounded native clipboard submission and keep
  remote X11 PRIMARY selection local so paste preserves the selected range. Extend
  the UAT workbench with controls, state and content-free acceptance records.
  Exact artifact and consolidated human qualification are recorded in #50/#57.

- Correct Clipman regression tests to distinguish clearing a gateway-owned
  selection from preserving an external owner, including an identical PNG copy.
  Document the existing ownership boundary; runtime clearing is unchanged.

- Give the twenty-repeat Go reliability gate an explicit 20-minute package
  budget; preserve lifecycle deadlines, repeat counts and the hosted job limit.

- Record owner acceptance of the current standalone native audio UAT for
  candidate `7926949` on 2026-11-01. Runtime artifacts are unchanged;
  post-merge qualification and publication remain separate.

- Clear an earlier UAT launch error after the audio test App B opens successfully.

- Keep healthy audio routes and their microphone capture active while another
  App’s private audio domain is temporarily unavailable. Authentication failure
  still retires the entire shared channel.

- Allocate bounded playback credits per enabled audio speaker so multiplexed
  bursts do not compete for one stream’s allowance. Keep measured UAT audio
  bandwidth visible across worklet updates that carry unchanged counters.

- Release the shared audio connection when the server retires the final active
  App, including vacancy shutdown; other Apps retain their audio routes.


- Develop opt-in native session audio: private Pulse domains, generation-bound
  audio authorization, one scoped WSS, per-session speaker/microphone controls
  and cross-tab SDK coordination. Default audio is off. PCM16 48 kHz needs
  external PulseAudio tools; Core remains statically buildable. Integration
  qualification and physical end-to-end UAT are tracked in #45/#49. Device loss
  during a pending route acknowledgment revokes that microphone writer without
  stopping other audio or silently reopening capture. Detect lost audio workers,
  refresh authorization on reconnect and expose explicit audio-controller recovery.

- Extend the native UAT workbench with bounded local speaker/microphone checks,
  same/different-runtime comparison and an exportable audio acceptance checklist.
  Remote controls reflect actual subscriptions; exported manual cases remain
  untested until the tester records an observation.

- Redesign the native UAT workbench with persistent per-Viewer statistics,
  focus/comparison layouts, fullscreen diagnostics and collapsible input tools.

- Allow a separate native test compiler for Alpine ARM64 sanitizer checks;
  record architecture and compiler provenance in development build artifacts.

- Add per-Viewer UDP display-block loss estimates to UAT and the native Viewer.
  Bound duplicate/reorder/sequence tracking, expose stale and unavailable data,
  and distinguish receiver delivery loss from IP packet loss.

- Show separate per-Viewer UDP ICE RTT and end-to-end WebSocket Fence RTT on
  UAT and native Viewer pages. Explicit sampling is bounded to once per five
  seconds, pauses on hidden pages, and marks timeout/stale/unavailable results.

- Preserve the full 64 KiB native text clipboard through the trusted edge by
  sending validated streams as bounded independent binary WebSocket messages.

- Keep idle UAT WebSockets alive through the trusted edge with native Ping/Pong;
  retire unresponsive peers without treating heartbeats as App activity.

- Develop optional native IPv4 screen UDP with deployment-owned proxy slots,
  Viewer authorization/expiry, trusted address filtering and WSS fallback;
  qualify the bounded standalone UAT slice separately from publication.

- Add an experimental Alpine static Core build recipe and lightweight Openbox
  UAT fixtures for the existing standalone lifecycle backend. Keep Kasm as a
  separately pinned Alpine-native component with declared dynamic dependencies.
  Resolve the persistent server anchor through the system PATH so Alpine's
  `/bin/sleep` works, and retain verified clean Git identity in static binaries.
  The isolated Openbox editor fixture fills its remote desktop so embedded
  Viewers open on the document rather than unused desktop space.

- Show per-Viewer connection state, actual transport, payload rates, painted-frame
  rate, resolution, uptime and traffic totals on the UAT page. Add read-only
  native SDK statistics with epoch fencing and no background network polling.

- Defer native resize notification until initial client capability negotiation
  finishes, so another Viewer's resize cannot disconnect a joining Viewer early.

- Fix the native server encoding cache's ordering and replacement ownership so
  multiple Viewers do not receive JPEG payloads with stale lengths; add applied
  source cache tests with address, undefined-behavior and leak checks.

The following checkpoints introduced the native provider, lifecycle and input
contracts; their individual experimental records retain their original scope.

- Initialize the native adapter's mouse button map without the upstream UI.
  Missing initialization previously threw on pointer events, preventing remote
  movement, clicks and window focus despite successful keyboard text tests.
- Avoid logging typed Unicode mappings in ordinary native server logs.
- Allow concurrent ID-based Viewer startup to follow one stopped-session
  activation with unchanged pins; explicit descriptors and upgrades remain fenced.
- Add supported native keyboard profiles and opt-in explicit text clipboard.
  The paired text component bounds/validates data before allocation/mutation.
  Per-Viewer consent revisions and generation fencing reject late reads after
  revocation/reconnect. Empty reads are no-op; clear is explicit.
- Preserve user-home applications after unexpected Driver/supervisor loss.
  Systemd uses `ExitType=cgroup` (systemd 250 or newer); supervision does not
  interpret Driver loss as permission to kill surviving editors. Explicit stop
  and confirmed clean logout retain owned cleanup. This protection applies to
  both display providers and both lifecycle backends.
- Drain completed native control messages without waiting for another network
  packet; parse variable codec capability payloads transactionally across
  packet boundaries. Disable unadvertised printer/smartcard subscriptions.
- Keep Kasm rendering settings under the server/class policy; client encoding
  hints cannot silently replace the configured frame rate.
- Add provider-specific component pins and schema-4 native runtime records;
  schema 2/3 retain their legacy meaning. Provider changes require a scoped
  stopped migration, and native sessions retain D-Bus without the legacy input
  bridge. Kasm component installation is separate from the ordinary release.
- Add authenticated, generation-bound native Viewer routes and a minimal
  native SDK adapter. Readiness requires App readiness and actual painting;
  disconnect/dispose release only the owned Viewer. The initial D1 component keeps clipboard off; D2 text requires its separate
  pin and explicit selection. Audio, programmatic text and UDP stay unsupported.

- Propose a native Kasm architecture from the frozen research baseline, with
  explicit keep/adapt/replace decisions, SDK and host integration contracts,
  optional UDP endpoint/privacy/authorization design, per-session audio and
  migration gates. The architecture remains under owner review; this documentation
  neither implements the proposal nor transfers historical UAT to a new release.
- Record accepted audio connection timing (R3, 2026-10-25): connect when an
  App's speaker or mic is enabled, share within the server/client scope, and
  release when all are off. App launch alone and temporary silence do not
  change the connection. Other architecture choices and implementation remain pending.
- Record owner approval of the bounded D1 Kasm WSS/Manager/minimal-SDK
  implementation scope on 2026-10-28; product implementation and acceptance
  remain tracked separately in Issue #30.

## 0.15.0 — 2026-10-21

Target: `0.15.0`. Published.

Managed desktop self-recovery. SDK `0.30.0` adds generation-guarded
`manager.retryRecovery()`; App versions are unchanged. Exact-archive automated
qualification and owner UAT passed. The formal release promotes the same bytes
from source `8c8c1385110bbe37381968340528dc4c0160fe86` without rebuilding.
See the [qualification and acceptance record](docs/managed-recovery-0.15.0-qualification.md).

- Keep the legacy recovery counter projection present from the first creating
  snapshot, deriving it from the authoritative budget during reconstruction.
- Preserve pending boot-recovery intent/deadlines in the standalone component
  monitor instead of misclassifying absent pre-boot components as a new stop.
- Fence owned RFB/input channels before failed-session replacement. Old upgrades
  and detaches cannot affect a replacement generation; uncertain ownership and
  live processes still block recovery. Invalidate old clipboard state before
  cleanup and preserve generation-qualified descriptor/offer checks.
- Expose additive recovery phase/reason/message/attempt/deadline/last-success
  diagnostics in the API and Console, with a guarded recheck that never forces
  teardown, clears budget or skips waiting/cooldown.
- Prevent a previous health-probe timer from shortening a cross-boot cooldown.

- Avoid repeated global XFixes decoder writes when opening clipboard
  connections; reject incompatible layouts within one gateway process.
- Reassess failed managed user-home desktops after a verified boot change,
  preserving pinned resources, identity and the durable retry budget. Persist
  source-boot evidence across interrupted runtime cleanup/recreation; block
  occupied components/listeners and unresolved user operations.

- Schedule safe same-boot recovery of empty failed managed user-home sessions
  without Viewer attachment. Persist schema-3 phases, deadlines and attempts,
  use bounded delays/cooldown and require observed stable health before reset.
- Keep schema-2 records readable and unchanged until eligible migration; older
  Cores reject schema 3, so rollback requires scoped stop/recreation or the
  pre-upgrade state snapshot. Preserve live/unknown processes, user stop and
  unresolved shutdown/upgrade intent. Attached Viewers still block replacement.
- Classify failed managed user-home recovery admission from lifecycle state;
  preserve explicit stop, unresolved shutdown/upgrade, live processes and the
  current attached-Viewer guard.
- Persist the charged schema-2 recovery attempt before cleanup, and persist
  stopped state before launching a replacement. Storage failure prevents
  cleanup; cleanup failure retains its charged attempt across Manager reload.

## Pending 0.14.5 — separate toolchain train

Target: `0.14.5`. Go toolchain release. SDK `0.29.1`, App Package versions,
APIs and lifecycle contracts are unchanged. Candidate qualification and human
UAT are required before publication.

- Build all four Core binaries with exact Go `1.27.3`; synchronize CI and
  candidate verification pins while retaining the Go `1.26.0` minimum.
  Supersede the earlier 1.27.1 candidate after reachable standard-library
  vulnerability findings; require a fresh candidate and renewed UAT.
- Track development through public-safe Issues, short-lived branches, PR review
  and release Milestones, retaining exact-candidate qualification and human UAT.

## 0.14.4 — 2026-10-04

Target: `0.14.4`. Public documentation and release-packaging checks. SDK
`0.29.1`, App Package versions, APIs and runtime behavior are unchanged.

- Make public documentation independent of private deployment histories:
  replace operational diaries with current guidance, anonymize historical
  examples, and generalize host-application integration guides.
- Clarify Citrix-style Linux app delivery and SDK embedding in the README;
  correct App README versions and historical repository-status wording.
- Add a public-documentation disclosure/link gate to `make check`. Release
  packaging checks bundled guides and links omitted source material to the
  exact source commit, without copying operational diaries into the archive.


## 0.14.3 — 2026-10-03

Target: `0.14.3`. First release from the reviewed public source repository.
SDK `0.29.1`, App Package versions, APIs, and runtime behavior are unchanged
from `0.14.2`.

- Correct the supported-version security guidance and Go dependency notices;
  include the `x/sys` license in packaged and installed releases.
- Redact a historical test result's private address and reject private IPv4
  addresses in newly tracked files and release packages.

## 0.14.2 — 2026-10-02

Target: `0.14.2`. SDK `0.29.1` and App Packages unchanged. Local UAT of
`0.14.2-rc.1` was accepted; the exact formal artifact remains subject to the
release candidate verification gate.

- Detect a dead session readiness process even when its cgroup remains
  populated by desktop helpers. A managed user-home session with surviving
  processes is marked failed and preserved for operator review rather than
  killing potentially unsaved applications.
- A failed managed user-home session whose component is fully gone may relaunch
  on the next Viewer attach using the existing pinned runtime/display. Bound
  this on-attach recovery to three attempts per ten-minute durable window;
  an exhausted or still-populated session needs an explicit runtime restart.
- Update `golang.org/x/sys` to `v0.48.0` and `golang.org/x/mod` to `v0.41.0`.
  The public API, SDK and App Package versions do not change.

## 0.14.1 — 2026-10-02

Target: `0.14.1`. SDK `0.29.1` unchanged. Local RC.1 UAT was accepted.

- Optional App Package Viewer transition hooks run on first attach, last detach,
  and Manager adoption. LightView 1.0.13 uses them to wake a suspended engine
  before connecting and temporarily inhibit native idle hibernation while a
  Viewer is attached, restoring the user's prior interval afterward.
- App and Core archives exclude local Python bytecode caches, keeping their
  immutable identities independent of ignored working-tree files. LightView
  1.0.12 was a local UAT package; 1.0.13 is the clean formal target.

## 0.14.0 — 2026-10-01

Target: `0.14.0`. SDK `0.29.1` unchanged. RC.1–RC.6 were qualification
builds only; none was published. Human UAT of RC.6 was accepted.

- RUN-001–007 / DEP-017: explicit standalone/runit lifecycle and
  installation-time selected-user deployment, plus administrator-configurable
  fixed display/RFB/gateway allocation for the default XFCE App. Existing
  systemd deployments remain the default. Host reboot persistence remains
  unverified because no reboot was approved.
- Central-user systemd preflight now rejects a user manager whose runtime,
  D-Bus or PulseAudio environment points at another UID. This prevents an
  install from appearing healthy while GUI sessions inherit foreign sockets.
- Edge App Package `2.0.4` measures readiness deadlines with explicit epoch
  milliseconds, fixing premature startup failure with Ubuntu 26.04's uutils
  `date` implementation.
- XFCE user-home App Package `3.0.1` gives a cold Ubuntu 26.04 user profile
  enough bounded time to start xfwm4 before declaring the desktop failed.
- Standalone component stop now removes its verified empty cgroup leaf, and
  Manager startup reclaims empty leaves retained by older builds. This avoids
  exhausting a delegated host's `cgroup.max.descendants` quota after repeated
  App launches; populated or replaced cgroups are not removed.
- App Package extraction now fixes canonical file and directory permissions
  regardless of the installing process's umask. Reinstalling the same archive
  under a different umask keeps the same content seal and remains idempotent.
- Natural clean or failed session exit now retires the session component and
  stale IPC files before publishing its terminal state. Standalone therefore
  reclaims the empty session cgroup leaf without requiring a full runtime stop.
- A managed standalone runtime whose server Driver exits now reconciles its
  durable managed state immediately after dependent-component cleanup, instead
  of reporting `running` with a stopped runtime until the safety sweep.

## 0.13.1 — 2026-09-29

Target: `0.13.1`. SDK `0.29.1` unchanged; Edge App Package `2.0.3`.

- RTM-018 / EDGE-006 (Issue #9): persist terminal session-start failure and
  retain an unattached anonymous runtime for a fixed two-minute diagnostic
  window. Repeated Viewer attempts and Manager adoption do not renew that
  deadline. Expiry force-cleans failed App resources and retains a private,
  bounded failure tombstone. Edge 2.0.3 reports whether its visible window or
  CDP probe failed before Core's readiness deadline. Healthy six-hour vacancy
  and managed-runtime policy are unchanged.

## LightView App Package 1.0.11 — 2026-09-29

- LTV-012: LightView App Package `1.0.11` lets `openUrl` wake a hibernated
  WebKit engine. It verifies the unchanged main process and private control
  socket, sends native `open`, and waits through recovery for a ready, loaded
  page. Core, SDK and the host Lightview binary are unchanged.

## LightView App Package 1.0.10 — 2026-09-24

- LTV-011 / Issue #8: LightView App Package `1.0.10` separates control
  identity from navigation readiness. Optional memory protection and thresholds
  no longer block startup, `openUrl` or graceful quit, including quit during
  engine recovery. Preserve socket/PID/protocol checks and low-memory launch
  defaults; replace stale fixed memory-status claims with `launchLowMemory`.
  Core/SDK are unchanged. This independent App release does not upgrade the
  host Lightview executable. Existing runtimes need an explicit App upgrade.

## LightView App Package 1.0.9 — 2026-09-18

- LTV-010: LightView App Package `1.0.9` removes the exact executable-version
  gate. Launch/readiness still requires the existing private control protocol,
  process/window identity and low-memory policy. Core and SDK are unchanged;
  host binaries remain separately provisioned and deployment is separate.

## 0.13.0 — 2026-09-18

Target: `0.13.0`. SDK `0.29.1`; App Packages unchanged. Human UAT accepted
for local RC.3; formal publication authorized without functional changes.

- Add the host application Coordinator migration handoff: per-Tab service/per-window
  ownership, incremental integration, on-attach generation handling,
  restart/upgrade/logout cleanup, diagnostics, acceptance and rollback.

- Add a read-only Console/kiosk Coordinator panel and SDK `getDiagnostics()`:
  observed peers, runtime/generation ownership, leader, latest lease receipt,
  local renewal schedule and a bounded 100-event history. Opening the panel
  does not acquire interests or keep Apps alive. This follow-up ships in RC.3;
  the previously deployed RC.2 artifacts remain unchanged.

- Add App-neutral idle-lease renewal, generation/state guards and stale vacancy
  timer callback fencing. Explicit stop/exit/upgrade retain priority. Check the
  latest Driver status, not a cached ready status, before granting renewal.
- Add an optional single-server SDK Coordinator for shared lifecycle status
  and opt-in keepalive across same-origin Tabs, plus Console/kiosk Keep running
  controls. Frozen-owner retention is bounded to five minutes; indefinite
  browser suspension is not guaranteed. Multi-server and audio remain pending.

- Document single-server integration and explicit handle ownership. Invalidated
  bound Viewers stop reconnecting; released valid handles return Viewers to
  standalone monitoring. External reliable background ownership remains pending.

## LightView App Package 1.0.8 — 2026-09-18

- Add exact compatibility with formal Lightview 0.1.8. The immutable App
  Package retains mandatory low-memory mode while validating the new 3072 MiB
  last-resort WebKit-process threshold and ready engine generation. Upstream
  can recover a failed or oversized WebKit worker without replacing the GTK
  window, LightView process, persistent profile, or private control socket.
  Core, SDK, public actions, and lifecycle policy are unchanged.

## LightView App Package 1.0.7 — 2026-09-17

- Prepare immutable LightView App Package 1.0.7, accepting exactly the formal
  Lightview 0.1.7 host binary. Low-memory mode now retains normal website
  images, while upstream prompt-free downloads write conflict-free files to
  the runtime user's standard Downloads directory. Core and SDK are unchanged.

## Edge App Package 2.0.2 — 2026-09-17

- Add Edge App Package 2.0.2 with fail-closed recovery for proven-stale
  Chromium singleton profile links. Live profile owners and reachable sockets
  are preserved and reject startup; safe recovery moves only the three known
  links into a private quarantine that safely rotates its four validated
  Driver-owned records.

## LightView App Package 1.0.6 — 2026-09-17

- Add LightView App Package 1.0.6, pinned to Lightview 0.1.6. Lightview now
  selects WebKitGTK's shared-memory buffer transport even when the host has no
  renderer override, preventing the null accelerated-backing-store crash in
  containers. The Ubuntu dependency list now includes GStreamer bad and libav
  plugins required for common YouTube media streams.

## LightView App Package 1.0.0 — 2026-09-16

Core `0.12.2` and SDK `0.28.0` remain unchanged. This App Package is released
independently as `lightview-v1.0.0`.

- Add the shared singleton `lightview` App Package with persistent profile,
  six-hour detached lifetime, dynamic 1280×720 depth-16/5 FPS display, Matchbox,
  Core-owned session services and mandatory non-overridable `--low-memory`.
- Report the private same-UID Unix control socket through generic CONN-001
  metadata and expose only a bounded HTTP(S) `openUrl` Manager action. Readiness
  validates the visible window, exact process, private socket, native status and
  the 384 MiB WebKit memory-pressure policy; raw JavaScript evaluation remains
  local trusted-Agent functionality.

## 0.12.2 — 2026-09-14

Target: `0.12.2`. Boot-aware recovery (BR-001–005 / U26-06). Distinguish a changed
system boot from same-boot Manager loss, preserve explicit failure protection,
and restore eligible runtimes through pinned, generation-fenced recreation.
Completed or Viewer-cancelled shutdowns do not count as pending refusals;
timed-out, unknown and genuinely blocked shutdowns remain protected.
SDK `0.28.0` and App versions are unchanged. Published as formal GitHub Latest
`v0.12.2` at `c1cecabe076e`; see `docs/boot-recovery-release.md`.

- BR-006: configured document-storage failures report errors without aborting
  Manager startup. Keep the allowlist and revalidate canonical roots/files on
  access, allowing storage recovery without a restart. Loading managed intent
  no longer requires its document to be online. Invalid configuration, unreadable
  files and path escapes remain rejected; no Driver runs for a rejected launch.

Hosted/local release gates produced identical bytes; all eight final-archive
E2E suites passed. test-host-a production 1991 runs those bytes and passed seven-App
Viewer/input/control checks across two Manager restarts plus an explicit XFCE
logout/stopped-session restart. remote storage still reports a storage error without
blocking Manager; its functional tests were skipped during maintenance.
Final-candidate container reboot acceptance remains pending new human approval:
no container reboot occurred after that restriction. Paired 2991 remains 0.11.0;
local endpoints, other sandboxes and the production gateway are unchanged.
See `tests/evidence/v1/boot-recovery-0.12.2-publication.json` for evidence and
the existing sandbox XFCE logout-wrapper qualification. No new human UAT or
native Ubuntu 26.04/physical power-loss acceptance is claimed.

## 0.12.1 — 2026-09-14

Released as formal GitHub Latest `v0.12.1` after operator UAT acceptance,
commit `0300acdfd003`. SDK `0.28.0` unchanged; Mousepad App `4.0.1` included.
Promotion changes release/build identity, documentation and test-only fixture
timing, not accepted product behavior.

- Probe IBus with `list-engine --name-only`, retaining the 500ms probe limit,
  shared startup deadline, actual engine readiness and failure cleanup.
- Allow both verified Mousepad WM_CLASS names, `Mousepad` and
  `Org.xfce.mousepad`, without wildcard input authorization.
- Check actual Python imports, native/input libraries, toolkit integration,
  user services and owned-child pidfd signaling; add explicit Ubuntu package
  lists without installing packages from Core.
- Report bounded startup stages without private output. Preserve the paired
  public/private status revisions required by `getConnections()` and keep
  Driver-specific errors intact.
- Clarify Manager versus App readiness and optional managed-desktop registration.

Seven-App lifecycle/interaction tests passed 280 checkpoints and 1,960 HTTP
assertions; Mousepad's version/input fixtures passed eight additional checks.
Seven final clean exact-archive E2E suites and eight Mousepad checks passed;
published bytes match the tested hosted candidate and independent local build.
Native clean Ubuntu 26.04,
Qt6/Mousepad 0.7 and full-host reboot acceptance remain unverified; release
acceptance is not a claim that those target-specific tests passed.
No reboot-recovery policy, public JSON contract or SDK behavior change.
Deployment, runtime replacement and downstream workaround retirement remain
separate operator decisions; none is authorized by this publication.
See `docs/ubuntu-host-compatibility-release.md`.

## 0.12.0 — 2026-09-14

Target: `0.12.0`. SDK `0.28.0` unchanged. SVC-001–010 accepted after
comprehensive automated tests and human UAT of local `0.12.0-rc.2`.
Operator authorized formal GitHub publication on 2026-09-14. Stable promotion
changes release/build identity and documentation only; the clean hosted
candidate passed all seven exact-archive E2E suites and a stopped-cutover
rehearsal. Stable `v0.12.0` is published as GitHub Latest; its downloaded bytes
match both the hosted candidate and the independent local build. See
`tests/evidence/v1/core-session-services-0.12.0-publication.json`.
Core owns session D-Bus/IBus/Unicode through its pinned supervisor; seven App
Packages remove service ownership and require `session.services: core-v1`.
Runtime manifest schema 2 requires a clean stop-and-switch transition preserving
profiles, documents and configuration, not old runtime identity. No dual launch
path or legacy adoption. bwrap/sandbox isolation and audio are excluded.
Implemented and deployed as rc.2 to both local loopback environments for human
UAT. The initial old-stack cutover created a new desktop identity; the rc.2
repair instead gracefully upgrades that same new-architecture runtime to
generation 3, without purging HOME/configuration intent.
All seven App majors migrate: Edge/Kate/KWrite 2, Firefox/XFCE 3,
Mousepad/LibreOffice 4. See `docs/session-services-release.md` and the linked
evidence for exact candidate identity, test limitations and UAT instructions.
Local deployments remain on the accepted rc.2 until separately aligned.
No sandbox deployment or runtime upgrade is authorized by this publication.

Follow-up per-App dynamic-state/API validation found lifecycle blockers in
failed-session recovery, interrupted upgrade, KDE startup identity and duplicate
on-attach restart handling, plus orphan shutdown hooks after Manager death.
Managed transport recovery also uses stale session state/generation, allowing
a replacement session to reuse a generation and accept an old connections query.
These findings are fixed in rc.2. The repaired matrix passes 361 checkpoints
and 2,235 HTTP assertions. See `docs/session-services-dynamic-validation.md`.

Stability fixes: managed lifecycle decisions now read authoritative
runtime state; transport loss preserves live Apps. Failed sessions retain their
generation/error across Manager restart. Startup adoption validates canonical
App and Driver identities separately; interrupted upgrade resumes the bounded
target startup. Ordinary restart reserves a newer generation even before an
on-attach session starts. A short-lived hook owner cancels/reaps shutdown-hook
descendants on timeout or Manager death, serializing hooks across Manager
generations and bounding diagnostic output.

Repeated TERM no longer interrupts supervisor child cleanup. Managed VNC loss
records session failure before reconciliation; exact private X lock/socket
ownership allows safe cleanup and reuse after abnormal server exit. Shutdown
timeout/failed-hook outcomes retain their original host-force deadlines on
adoption. Unknown or replaced global X resources are never guessed or removed.

Edge/Kate/KWrite packages are `2.0.1`, Firefox ESR `3.0.1`: patch versions
preserve immutable installed rc.1 package directories after manifest formatting
cleanup. Driver behavior is unchanged by these patch bumps; existing package
versions are not overwritten. Other three App versions remain unchanged.

Final real-App/Viewer, document/control, service-fault, clean-cutover and P16
gates pass, as do release-ci and nightly checks: 20 shuffled Go/Node iterations,
race detection and three fuzz targets. The real XFCE Viewer additionally proves
fixed framebuffer, Unicode/clipboard readback and Manager-restart continuity.
Both deployed Viewers pass Unicode/clipboard and degraded raw-input checks.
Median added fresh/warm latency is 390/405 ms and memory 4.04 MiB versus 0.11;
all locked limits pass. Human UAT is accepted; formal publication is complete.

Completion audit adds real XFCE saved-session restoration: original document
window/content, current-generation input environment, no duplicate IBus/Unicode,
borrowed-bus continuity and served-Viewer input after Manager adoption. Three
full runs passed (final identical harness repeated twice); bounded IBus teardown
probes record fail-closed 409 before stable unavailability. Earlier test-setup
failures remain documented. This follow-up changes tests/docs only, not deployed
Core/App binaries or real-user configuration.

## 0.11.0 — 2026-09-13

Target: `0.11.0`. SDK `0.28.0`; App Packages unchanged.
SDK-005/006 and CON-011: default-enabled connection readiness mask with a
per-Viewer SDK/Console switch, bounded failure handling and scoped input blocking.
Human UAT accepted; formal GitHub publication and eight-endpoint alignment
authorized. Promotion changes release metadata only; runtime pins are preserved.
Stable `v0.11.0` is published and aligned on all eight approved endpoints.
See `tests/evidence/v1/connection-mask-0.11.0-alignment.json`, including the
local Viewer non-reattachment/vacancy-stop caveat. Reload Viewers for SDK 0.28.0.

Documentation: distinguish installed desktop/input dependencies from pre-running
services. Explain that disabled standalone VNC services are compatible with
RemoteXApp-owned displays, while user systemd/D-Bus prerequisites remain.
No installation or runtime behavior changes.

Documentation: add teleport, app-delivery and human/agent ASCII artwork to the
README, retaining the explicit audio WIP label.

Documentation: highlight plugin-style App Packages, compatible live Manager
upgrades with runtime preservation, local IME composition and Cloudflare-friendly
WebSocket transport. Clarify catalog reloads, brief connection interruptions,
explicit runtime upgrades and proxy limitations; no behavior changes.

Documentation: distinguish runtime must-haves, per-App prerequisites, optional
operational tools and build/test-only dependencies. Clarify bundled noVNC,
full-catalog validation, lack of automatic OS package installation and the
limits of dependency/version checks. No runtime or deployment changes.

Documentation: refresh the developer introduction and ASCII logo; explain
desktop/single-App deployment on Linux VPS, containers and physical hosts,
IME/clipboard integration and the AI-agent sandbox building-block role. Add
official-source positioning research, mark audio as WIP, and remove stale
opening release claims. Highlight opt-in automatic clipboard detection and
in-view confirmation instead of panel-based text transfer, retaining browser
permission/focus limitations. No SDK, runtime or deployment behavior changes.

## 0.10.1 — 2026-09-12

Target: `0.10.1`. SDK `0.27.5`; App Packages unchanged.

Formal Latest `v0.10.1` is published; all eight approved endpoints are aligned
to its exact archive. Hosted/local gates and all six exact-archive suites passed.
See `tests/evidence/v1/clipboard-prompts-0.10.1-alignment.json`.
Existing runtimes are preserved; reload Viewer pages for the updated SDK.

- CLP-041/042: clear SVG direction arrows and matching tick/X controls,
  refined after UAT to 19.6 px / 15.4 px, vertically centered text and unchanged
  accessible button hit areas.
- CLP-043: both pending confirmations show content types, encoded byte sizes,
  safe text previews and bounded PNG thumbnails/dimensions before consent.
  Preview reads do not synchronize content; existing approval revalidation,
  Viewer-local suppression and three-second success receipts remain intact.
- Embedding hosts using the standard UI must allow `data:` / `blob:` image
  sources in CSP. Shipped Console/kiosk policies include them; script policy
  is unchanged. No Manager API or App Package contract changes.

The following entries retain local candidate verification history.

UAT refinement deployed to local 1991/2992 as rc.2 / SDK 0.27.5: shrink clipboard direction and
tick/X icons by 30%, retain button hit areas and vertically center prompt text.

Implemented and deployed locally for UAT: CLP-041/042 add larger, thicker clipboard
direction icons and replace Yes with a tick matching the dismiss X. CLP-043 adds
content type, size and safe previews to both directions' pending confirmations.
Core 0.10.1-rc.1 / SDK 0.27.4. See `docs/next-release-train.md` and
`tests/evidence/v1/clipboard-prompts-0.10.1-rc.1-local.json`.
Only local 1991/2992 were deployed; no formal publication or sandbox changes.

## 0.10.0 — 2026-09-12

Target: `0.10.0`. SDK `0.27.3`; App Packages unchanged.
Published as the formal Latest release; all eight approved Managers aligned.
See `tests/evidence/v1/clipboard-0.10.0-publication.json` and
`tests/evidence/v1/clipboard-0.10.0-alignment.json` for verification, the retained
intermittent Firefox fault-injection failure and intentional old runtime pins.
Human UAT accepted for CLP-035–040. Formal GitHub publication and remaining
environment deployment authorized. Existing runtime replacement requires
separate approval; guarded clipboard approvals need a consistency-capable pin.

- CLP-040: success receipts now show actual representation sizes and total
  payload bytes, plus PNG pixel dimensions when available. Text retains its
  bounded preview. Deployed to local loopback 1991/2992 as development build
  `0.10.0-dev.20260912-clp040`, SDK `0.27.3`; not a formal release.

- CLP-039 follow-up: successful clipboard notices now default to three seconds
  (`successDuration:3000`); explicit overrides remain supported. Deployed to
  both local endpoints as `0.10.0-dev.20260912-clp039-3s`, SDK `0.27.2`.

The following entries retain the local candidate validation history.

- Follow-up local development build (not part of the original rc.1): successful clipboard
  notices remove Yes/× and report actual transferred formats plus a bounded
  plain-text sample. Confirmation prompts remain actionable (CLP-039).
  Deployed locally as `0.10.0-dev.20260912-clp039`; not a formal release.

- Deduplicate unchanged rich clipboard snapshots and superseded native reads.
  Viewer recovery no longer re-prompts handled history; keep one latest prompt
  per direction and revalidate consent before transfer. Independent two-sided
  changes defer automatic synchronization to explicit user choice (CLP-035–038).
- Clipboard capabilities add `consistencyVersion:1` and `sequence`; guarded
  uploads accept `X-RemoteXApp-Clipboard-Sequence`. Stale accepts/writes return
  HTTP 409. New guarded SDK approvals require an upgraded runtime, not merely
  a new Manager. No App/host application-specific branch or shared Viewer coordinator.
- Clean-clone release-ci, exact-archive six-suite E2E and deployed two-Viewer
  Mousepad/LibreOffice checks passed on local 127.0.0.1:1991/2992. Human UAT
  is pending; existing XFCE retains its 0.9.1 pin. No formal publication or
  sandbox rollout.

## 0.9.1 — 2026-09-12

Target: `0.9.1`. SDK `0.26.0`; App Packages unchanged.
Heartbeat behavior passed local 1991 human UAT. Formal publication and fleet
alignment, including forced runtime upgrades, authorized by the operator.

- Keep idle RFB WebSockets alive with a server Ping every 30 seconds on both
  direct and compatibility relays. Browsers answer with protocol-level Pong;
  heartbeat write failures close the relay and normal disconnects stop the
  heartbeat. No SDK or App Package changes are required. Existing pinned
  gateways require an approved upgrade/restart to adopt the change.

## 0.9.0 — 2026-09-10

Target: `0.9.0`. SDK `0.26.0`; human UAT accepted.

Verified candidate `fc2d94e6b764` is deployed to local loopback 1991/2992;
subsequently authorized XFCE/Edge force upgrades passed readiness and connection
checks. [Validation record](docs/private-history.md).

- Add optional App Package actions with generic pinned capability discovery,
  strict input/result schemas, session-generation guards, bounded execution,
  per-runtime serialization and lifecycle cancellation. No automatic retry or
  implicit start/upgrade; normal Manager authentication applies.
- Firefox ESR `2.2.0` and Edge `1.1.0` implement `openUrl` for a new activated
  HTTP/HTTPS tab using package-owned BiDi/CDP handlers; existing tabs survive.
  Firefox never takes over another controller's active BiDi session.
- Add SDK `getActions()` / `invokeAction()` and a generic Console Actions panel
  for schema-defined input, explicit invocation and transient results/errors.
  See [locked App Actions train](docs/app-actions-release.md).

## 0.8.1 — 2026-09-10

Target: `0.8.1`. SDK `0.25.1` and all App Packages unchanged.

- Fix upgrade-and-restart falsely reporting its own fixed display as occupied
  after successful shutdown. Release the old allocation only after cleanup;
  preserve collision checks for other runtimes and live listeners.

## 0.8.0 — 2026-09-10

Target: `0.8.0`.

SDK: `0.25.1`. Human UAT accepted.

- Add generic runtime connection information through Manager/SDK
  `getConnections()`: generation/revision, Display, Xauthority path, actual
  D-Bus/IBus endpoints and template-owned application controls. Runtime identity,
  socket/process ownership and generation are validated; no control proxy is added.
- Connection reads use normal Manager authentication and origin checks.
  The separate connection token is no longer required; legacy token-file settings
  are ignored. With `auth-mode=none`, reachable callers can read descriptors.
- Add read-only Console Connection info, refresh and confirmed field/JSON copy.
  Bind Console to its build-matched hashed SDK to prevent old cached SDK entry
  reuse, including reverse-proxy subpaths.
- Add explicit upgrade-and-restart with frozen durable targets, generation/revision
  guards, SDK methods and Console current/available version visibility. Ordinary
  restart retains runtime pins; surviving sessions keep lifecycle observation.
- Add independent Kate and KWrite `1.0.0` packages with optional file paths,
  isolated HOME, verified D-Bus controls and destructive no-save shutdown.
- Mousepad `3.0.0`: optional file path, immediate activation, 10 FPS,
  60-second detached stop-instance and destructive no-save shutdown.
- LibreOffice `3.1.0`: optional file path and Start Center with working UNO
  when omitted. Explicit in-application saving remains available.
- Update `golang.org/x/mod` to `v0.40.0` with its BSD notice and retain source
  and binary vulnerability checks.
- Require test ownership checks before cleaning up singleton instances. A local
  rc.3 post-deployment test stopped an existing Edge singleton; the failed
  preservation evidence is retained and is not reclassified by UAT acceptance.

## 0.5.4 — 2026-09-10

Target: `0.5.4`.

- Implement zero-byte clipboard representation normalization and observable
  skipped/no-op results in Core and SDK `0.22.0`, preserving nonempty formats,
  whitespace, destination contents on rejection, and explicit HTML fallback.

- Lock the clipboard empty-content fix train (CLP-030–CLP-034):
  zero-byte normalization, no-op semantics, explicit HTML fallback policy,
  atomic validation, and rebound-safe fingerprints. Candidate implementation
  and automated acceptance passed; Human UAT is accepted and the train closed.

- Document DEP-016: all future local deployments retain IPv4 loopback-only
  Manager listeners (production `127.0.0.1:1991`, test `127.0.0.1:2992`),
  superseding historical wide-test overrides without changing sandbox policy.

## 0.5.3 — 2026-09-08

Target: `0.5.3`.

### Fixed

- RTM-017: pinned runtime restart/recovery now checks reusable loopback binding
  for the existing App control port, avoiding false rejection of reusable
  TIME_WAIT sockets. Fresh allocation and cross-runtime ownership checks remain
  strict; live listeners and non-reusable sockets remain blocked.

- FFX-007: restore interactive Firefox IME input while retaining BiDi by
  explicitly disabling automation focus test mode in the Firefox profile.
  Shipped as `firefox-esr@2.1.1`; existing runtimes remain pinned until
  explicitly recreated. See the [release train](docs/firefox-ime-fix-release.md).

### Documentation

- Clarify in SDK source and design documentation that `sendText()` is an
  IBus text commit, not keyboard simulation: password fields and other
  direct-keyboard-only widgets require the RFB keyboard path. Runtime behavior
  is unchanged; a successful commit ACK does not guarantee application insertion.

## 0.5.2 — 2026-09-04

Target: `0.5.2`.

### Fixed

- The Release workflow now installs the `ripgrep` dependency required by its
  fail-closed release-archive sensitive-data check. This closes the only
  automation gap observed while publishing the accepted prerelease.
- The release metadata gate now accepts the current version in its finalized
  changelog section, allowing `Unreleased` to return to an honest empty state
  before an immutable stable tag is created.
- The Linux cgroup observer now wakes and joins its reader during shutdown,
  preventing leaked readers and intermittent missed-event regressions across
  repeated manager/test lifecycles.

### Validation

- Promoted the Human-UAT-accepted `v0.5.2-rc.1` runtime behavior without
  gateway, SDK, App Package, template, driver, or generated-asset changes. A
  gate-discovered Manager observer-shutdown resource leak is corrected and
  covered by repeated lifecycle tests. Stable publication is authorized;
  deployment remains a separate approval.

## 0.5.2-rc.1 — 2026-09-04

Target: `0.5.2-rc.1`.

### Security

- Production builds now require Go `1.26.8`; source and all four packaged
  binaries must pass the pinned `govulncheck` gate, and module checksums plus
  tidy state must be exact. GitHub Actions are pinned by full commit SHA.

### Changed

- Pull-request verification now enforces non-regressing Go/SDK coverage, while
  a nightly reliability workflow runs race, shuffled repeat, and bounded fuzz
  gates.
- Hosted test jobs install the Xvfb, X clipboard, D-Bus, and Clipman
  dependencies needed to run the existing X11 integration suite instead of
  silently lowering coverage when those tests skip.
- The Clipman integration test now uses the same session-manager-disabled
  launch mode as the production XFCE App, allows a bounded hosted cold start,
  and cleans up its complete private D-Bus process group.
- X11 integration tests ask Xvfb to allocate displays atomically instead of
  racing on a scan-then-bind display number during repeated and race gates.
- A candidate workflow builds and validates the release archive once. The tag
  workflow publishes only those unchanged, checksum- and commit-verified bytes
  and rejects lightweight, mismatched, or historically moved tags.
- The fixed-name SARIF report produced by the hosted Gitleaks action is ignored
  so it cannot falsely mark otherwise clean candidate binaries as modified.
- Candidate uploads use the full-SHA-pinned Node 24 generation of GitHub's
  artifact action, eliminating its hosted Node 20 deprecation fallback.
- Production builds require embedded VCS metadata instead of silently omitting
  it when repository discovery fails.
- Deployment shell syntax checking now covers every tracked shell script.

### Added

- Added a versioned evidence envelope, a generated current-source identity
  page, three boundary fuzz targets, and a candidate artifact verifier.

### Validation

- Exact commit `2e0dbbd87629fa034148a83d71f0ccf71fb13aca` passed hosted Verify
  and Candidate workflows, independent archive identity and sensitive-data
  checks, synthetic App Package ABI E2E, and the Edge, Firefox ESR,
  LibreOffice, and Mousepad real-App E2E. Human UAT was accepted on
  2026-09-04.
- Annotated `v0.5.2-rc.1` was published as a GitHub prerelease using the
  accepted archive with SHA-256
  `41ec9cbd58a09b0306c2bdca7d911a08fff8bc08b0803c6a4f5eb6ef8b04ae35`.
  The automated Release job verified candidate identity but lacked `ripgrep`;
  the unchanged artifact was published only after the same archive passed the
  local fail-closed sensitive-data check and post-publication download
  verification.

## 0.5.1 — 2026-09-03

Target: `0.5.1`.

### Fixed

- SDK `0.21.1` prevents a successful rich remote-to-local browser write from
  rebounding once as a false local-to-remote prompt when the browser omits,
  falls back, reorders, or normalizes representations.
- The optional prompt stack remains top-aligned and content-height under
  ordinary host wildcard child-sizing CSS instead of obscuring the Viewer.

### Changed

- Clipboard prompts use high-contrast direction cues: orange-red/up for
  local-to-remote and blue/down for remote-to-local, with explicit text and
  accessible state styling.

### Validation

- Promoted the Human-UAT-accepted `v0.5.1-rc.1` behavior without functional,
  SDK, App Package, template, driver, dependency, or generated-asset changes.
  Stable `v0.5.1` passed both hosted workflows and independent artifact
  verification. Its exact formal bytes were aligned to local 1991/2991,
  test-host-a 1991/2991, and test-host-c/03/07/10 production 1991 with unchanged
  policy, App selectors, and runtime identities and with clear warning logs.

## 0.5.1-rc.1 — 2026-09-03

Target: `0.5.1-rc.1`.

### Fixed

- SDK `0.21.1` prevents a successful rich remote-to-local browser write from
  rebounding once as a false local-to-remote prompt when the browser omits,
  falls back, reorders, or normalizes representations. Reconciliation is
  serialized with the write, and suppression remains local to one Client.
- The optional standard prompt stack retains content height when ordinary host
  CSS sizes every direct Viewer child, so it no longer becomes a full-screen
  input-blocking overlay.

### Changed

- Clipboard prompts now identify local-to-remote with orange-red/up cues and
  remote-to-local with blue/down cues. Success, failure, and expiry retain
  explicit direction text and use accessible distinct state colors.

### Documentation

- Scope-locked CLP-025 through CLP-029 for RemoteXApp `0.5.1-rc.1` / SDK
  `0.21.1`, including complete automated/local E2E validation and deployment to
  local 1991/2991. Human UAT was accepted on 2026-09-03 and formal GitHub
  prerelease publication authorized; sandbox rollout remains separately
  controlled.

### Validation

- Passed `make release-ci`, including 78 SDK subtests, Go/App tests, race, vet,
  sensitive-data, immutable staging, rollback, and packaging. The isolated
  real-browser App catalog passed two-Viewer Mousepad and LibreOffice rich
  clipboard rebound and wildcard-CSS prompt checks. Exact commit `b6e6b2fb19e4`
  was deployed to local 1991 and 2991; both passed the same post-deployment
  two-Viewer matrix with matching SDK asset hashes and clear warning logs.
  Human UAT was accepted on 2026-09-03.
- Published annotated `v0.5.1-rc.1` as a GitHub prerelease after both hosted
  workflows passed. The independently downloaded archive matched its attached
  checksum, embedded release commit and SDK/assets, passed the sensitive-data
  scan, and validated all five App Package checksums and seals. No sandbox was
  changed.

## 0.5.0 — 2026-09-03

Target: `0.5.0`.

### Added

- Added a multi-window Unified Console with independent Client, clipboard,
  diagnostics, connection and cleanup state in every Viewer window. It supports
  concurrent same- and different-runtime Viewers, move, resize, minimize,
  `Ctrl+F6` switching, and target-scoped controls; closing a Viewer does not
  stop its runtime.

### Changed

- SDK `0.21.0` gates local-to-remote clipboard detection on each Client's own
  real input focus. Inactive Clients keep their configured mode but do not
  read, fingerprint, or prompt. Activation reconciles once, background RFB
  connection cannot claim activity, and loop suppression remains local to the
  Client. Remote-to-local all-Viewer fanout is unchanged.

### Validation

- Passed `make release-ci`, including all 74 SDK subtests, Go/App tests, race,
  vet, sensitive-data, packaging, preflight, and offline upgrade/rollback
  gates. A real headed Chrome three-Viewer test passed inactive suppression,
  focus handoff, background connection, per-Client loop control, remote fanout,
  multi-window controls and Viewer-only close on local 1991. Local 2991 passed
  real Firefox RFB/input, dynamic resize, and reconnect with its Console-disabled
  kiosk policy. Both local managers run the exact candidate, and Human UAT was
  accepted on 2026-09-03 with formal GitHub prerelease publication authorized.
- Published annotated `v0.5.0-rc.1` after both hosted workflows passed. The
  independently downloaded archive matched its attached checksum, embedded
  commit and SDK/assets, passed the sensitive-data scan, and validated all five
  App Package checksums and seals.
- Accepted rc.1 without functional changes as the stable `0.5.0` release
  candidate. SDK `0.21.0`, App Package ABI V1, the five-App catalog, and all
  generated assets remain unchanged; deployment follows formal publication.
- Published `v0.5.0` as the normal Latest GitHub release after both hosted
  workflows and independent artifact verification passed. The exact formal
  archive was deployed to local 1991/2991, test-host-a 1991/2991, and
  test-host-c/03/07/10 production 1991; all eight endpoints passed version,
  binary, catalog, policy, runtime-adoption, and warning-log checks.

## 0.4.0 — 2026-09-02

Target: `0.4.0`.

### Added

- Added generation-qualified streamed clipboard APIs and an owner-only
  per-runtime Go X11/XFixes bridge for bounded plain-text, HTML, RTF, and PNG
  transfers in both directions. Remote changes are announced to every Viewer
  through reliable metadata events; bodies remain outside WebSocket and RFB.
- Added SDK `0.20.0` `client.clipboard` manual, prompt, and permission-dependent
  automatic policy, explicit-item sends, reconnect recovery, source-Viewer
  loop suppression, and the optional newest-first Yes/X prompt stack. The
  Unified Console exposes the same public API for UAT.
- Added side-effect-free `client.clipboard.checkAccess()` and explicit
  user-activated `requestReadAccess()` SDK methods. Read authorization discards
  content without decoding, returning, uploading, or writing it back; write
  access remains verified only by a real `syncToLocal()` operation.

### Security

- Clipboard content is transient, generation-scoped, size/type validated, and
  excluded from logs, status, manifests, diagnostics, and browser storage.
  Public unauthenticated listeners require the existing explicit insecure
  testing opt-in; normal deployments require same-origin authenticated HTTPS.

### Fixed

- Decoupled the 60-second offer/API lifetime from the active remote X11
  selection. The current bounded in-memory selection remains pasteable until
  replacement or session cleanup, and clean cancellation now holds an empty
  selection owner instead of allowing XFCE Clipman to replay stale text over a
  newer PNG image.
- Serialized offer response snapshots with asynchronous X11 request-state
  updates, eliminating a race exposed when Clipman requests newly owned
  content immediately.

### Validation

- Passed `make check`, including sensitive-data and generated-asset checks,
  all 68 SDK subtests, all Go/App tests, `go vet`, and deployment architecture
  validation. Focused permission tests prove that inspection performs no
  clipboard operation and authorization starts the read before any permission
  query, never decodes or writes content, and returns structured failure state.
  An exact rc.3 isolated loopback build also passed real-Chromium permission
  inspection and direct-click read authorization without changing the clipboard.
- Passed the complete release gate, 59 SDK tests, Go race/vet, uncached Xvfb
  normal and `INCR` transfers, isolated real-browser coverage for all four
  application Apps, and full two-Viewer XFCE validation on local port 1991.
  Human UAT was accepted on 2026-09-02 and formal GitHub publication was
  explicitly authorized. The subsequent operator-authorized rollout aligned
  local 1991/2991, both test-host-a environments, and test-host-c/03/07/10.
- Passed dedicated no-Clipman repeat-paste and generation cleanup tests, three
  consecutive real Clipman stale-replay tests including gateway exit, and a
  live XFCE/Clipman check past the complete 60-second offer lifetime. The
  expired offer list was empty while the current PNG remained exact and
  pasteable, with no old text target.
- Published annotated `v0.4.0-rc.3` as a GitHub prerelease after both hosted
  workflows passed. The independently downloaded archive, checksum, embedded
  commit and SDK, App Package checksums, and sensitive-data scan were verified.
- Accepted rc.3 without functional changes as the stable `0.4.0` release
  candidate. The stable tag retains SDK `0.20.0`, App Package ABI V1, and the
  exact five-App catalog; no deployment is included in the promotion.
- Published annotated `v0.4.0` as the normal Latest GitHub Release. Both hosted
  workflows passed, and the independently downloaded archive, checksum,
  embedded revision/SDK, App Package checksums, and sensitive-data scan were
  verified.

### Documentation

- Scope-locked CLP-001 through CLP-017 as the `0.4.0-rc.3` / SDK `0.20.0`
  bidirectional rich clipboard release train. The train defines streamed Manager offer APIs, a
  pure-Go per-runtime X11/XFixes bridge, remote-change broadcast to every
  Viewer, independent manual/prompt/automatic SDK policy, focus reconciliation,
  a newest-first prompt stack, feedback-loop suppression, and a non-persistent
  Unified Console validation surface for both directions and every mode.
  Implementation, complete automated and local E2E validation, and local port
  1991 UAT deployment were authorized. Human UAT, formal GitHub rc.3 and stable
  `v0.4.0` publication, and the operator-authorized stable fleet rollout are
  complete.

## 0.3.0 — 2026-09-02

Target: `0.3.0`.

### Changed

- Firefox ESR App Package `2.1.0` uses a 16-bit framebuffer. Its dynamic
  1280x720 display, 5 FPS, client resize, shared profile, six-hour detached
  lifetime, and loopback WebDriver BiDi contract are unchanged.

### Fixed

- A failed core selection requested with `--start` now restarts and verifies the
  restored release even when the operator deliberately stopped the service
  before beginning the paired core/App transition.

### Removed

- Retired the unused `xfce-desktop` App Package and public template ID. Upgrade
  tooling removes only this explicitly retired shipped selector, refuses while
  durable runtime or managed-instance references remain, and preserves
  independently installed Apps. The supported `xfce-user-desktop` template is
  unchanged.

### Documentation

- Scope-locked CAT-001 through CAT-008 for implementation, complete automated
  and local port-1991 E2E validation, and deployment to local port 1991 for
  Human UAT. No sandbox deployment, tag, or GitHub publication is authorized.
- Recorded the exact rc.1 release gates, full five-App E2E, real
  0.2.0/0.3.0 upgrade and rollback, failure recovery, and final local Firefox
  and user-home Desktop validation. Human UAT was accepted on 2026-09-02 and
  formal GitHub publication was explicitly authorized.
- Published annotated `v0.3.0` as the normal Latest GitHub release after the
  hosted release gate passed; the downloaded archive, checksum, embedded
  commit, sensitive-data scan, and exact five-App catalog were verified.

## 0.2.0 — 2026-09-01

Target: `0.2.0`.

### Fixed

- Installed the `ripgrep` dependency in the GitHub Verify workflow so the
  mandatory sensitive-data gate can run on clean hosted runners.
- Fixed system-release rollback to accept retained legacy releases that predate
  the optional operator helper and its manager flag. New releases carry a
  strict executable manifest and still fail closed when any declared binary is
  missing; service-restart policy now reaches current user-mode managers through
  their environment without making the shared systemd unit incompatible with
  rc.5.

### Added

- Added one unified operator console bundle behind the existing root, SDK
  console, minimal-launcher, and per-instance kiosk entry routes. Its generic
  template forms support declared parameters, profiles, and allowed overrides;
  its dashboard exposes managed registrations, runtimes, resources, bounded
  application status, viewer diagnostics, graceful/forced stop, and restart.
- Added generation-qualified runtime restart to the manager API and SDK 0.18.
  The server preserves runtime identity, parameters, profile, overrides,
  monotonic session generation, locked App/core snapshot, and allocated ports;
  a durable running manifest covers restart crash and creation-failure windows.
- Fixed same-ID singleton and user-home conflict detection found by the rc.6
  local E2E. Recovery now ignores only the in-memory record it is replacing,
  while retaining every cross-runtime ownership and allocation conflict.
- Fixed the empty-root prefix case found by rc.7 browser E2E so the root, SDK,
  kiosk, and reverse-prefixed compatibility entries all resolve the one console
  loader instead of constructing a nested URL.
- Fixed the Unix helper request framing found by rc.8 real-systemd E2E. The
  manager now half-closes its request stream after the single JSON object so
  the strict helper can prove EOF and return its operation response.
- Added the optional `remotexapp-operator-helper` for authenticated user-service
  restart. It uses an owner-only Unix socket, same-UID peer verification, one
  fixed `remotexapp.service` allowlist entry, idempotent operation IDs, rate
  limiting, bounded errors, and observable asynchronous status.

### Changed

- Reworked operator navigation around ownership rather than raw API resources.
  A managed application now appears once with its runtime nested under runtime
  details; only standalone temporary runtimes remain in the separate runtime
  list. Explicit `Open standalone and connect`, `Create managed application and
  connect`, `Start and connect`, `Connect`, and `Reconnect` labels distinguish
  creation, desired-state transitions, and viewer attachment.

### Security

- Service restart is disabled by default, unavailable in `auth-mode=none`, and
  excluded from dedicated system-service mode. The mutating endpoint requires
  trusted proxy identity, same-origin enforcement, and an explicit console
  confirmation header; neither the browser nor manager supplies a unit or
  command. Kiosk mode contains no lifecycle or operator actions.
- The unified console remains App-neutral and never automatically retrieves,
  stores, logs, exports, or places the EXP-007 environment in a URL.

### Documentation

- Scope-locked CON-001 through CON-010, now targeting `0.2.0-rc.10`, with implementation,
  complete local release validation, and deployment only to local port 1991.
  No sandbox deployment is authorized. Human UAT was accepted on 2026-09-01.
- Scope-locked the stability-only `0.2.0` train with SDK `0.18.0` and App
  Package ABI V1 unchanged. Its remaining UAT, issue-closure, documentation,
  compatibility, release, local, separately approved test-host-a, publication,
  and formal-artifact gates are explicit; no sandbox deployment or publication
  is authorized by the lock itself.
- Completed the stable-positioning audit across README, security, commercial,
  handover, integration, browser SDK, operations, and release policy. Historical
  rc identifiers remain only where they identify real artifacts, evidence,
  deployments, or rollback targets. GitHub Issues #4 and #5 were the only open
  blockers and were closed after exact stable-candidate evidence was attached;
  all experimental and deferred requirements remain outside the stable
  compatibility promise.
- Confirmed provider-side host application compatibility: App Package ABI V1, its parser,
  and all six App sources are unchanged from accepted rc.4; SDK 0.18 is an
  additive manager API over the unchanged viewer/input client. The isolated
  build-once package install, update, adoption, disable, and rollback gate
  passed without a host application build or core rebuild.
- Passed the first clean stable candidate gate on Ubuntu 24.04 linux/amd64:
  `make release-check`, `make release-ci`, race, preflight, immutable staging,
  archive inspection, and all six embedded App checksums. Repeated packaging
  produced the same candidate SHA-256; the final evidence commit must repeat
  the publication gate before tagging.
- Activated the immutable stable candidate locally through an rc.10
  upgrade/rollback/upgrade cycle and passed all six App, browser SDK, fixed
  scaling, reconnect, logout/relaunch, graceful/forced shutdown, and cleanup
  paths. Exact Issue #4 and #5 abnormal recovery retained their required
  profile or runtime identity without a restart loop; no sandbox was changed.
- Completed the separately approved replacement test-host-a automated staging
  gate: rc.5 upgrade/rollback, runtime adoption, EXP-007 policy, four App
  control/lifecycle probes, and managed logout/gateway recovery passed. The
  original rc.5 selectors and unit were restored before the separately
  approved production activation.
- Activated the same checksum-verified candidate on test-host-a after separate
  production approval. The managed Desktop identity, generation, and child
  processes were adopted without restart; health and production surface smoke
  checks passed.
- Recorded explicit Human UAT acceptance for Firefox ESR/WebDriver BiDi and
  LibreOffice/UNO/document launch, control, input, reconnect or relaunch,
  explicit-save boundary, destructive stop, and lock cleanup. Formal stable
  publication was separately authorized.

## 0.2.0-rc.5 — 2026-08-31

Target: `0.2.0-rc.5`.

### Fixed

- Managed reconciliation now recreates an unhealthy runtime with its existing
  runtime ID and locked snapshot. Unit cleanup failures stop replacement, and
  a failed creation remains bound to the same manifest for deterministic retry
  instead of leaving a second active record.
- Startup repairs duplicate managed runtime manifests left by pre-rc.5
  replacement. It preserves a unique live application, otherwise selects the
  managed pointer, a uniquely healthy runtime, or the newest recoverable
  snapshot, then retires only verified stale runtime state. Ambiguous multiple
  live applications continue to fail closed.

### Documentation

- Scope-locked the Issue #5 recovery train to RTM-010, core manager lifecycle
  behavior, abnormal-restart regression coverage, and test-host-a production
  validation before separately approved follower promotion. It does not change
  the SDK, App Package ABI, templates, drivers, host application, or network policy.
- Recorded exact local and test-host-a production evidence: real cgroup gateway
  failure recovered under one ID/manifest with no manager restart, followed by
  successful restart adoption.
- Recorded the separately approved follower deployment and all-runtime
  restart. Rc.5 repaired real duplicate-manifest restart loops on test-host-h
  and test-host-k, all four followers converged to one manifest per runtime, and
  final services reported zero restarts and warning-level entries.
- Published `v0.2.0-rc.5` as a GitHub prerelease and aligned test-host-a,
  test-host-c, test-host-d, test-host-h, and test-host-k to the checksum-verified formal
  archive. The prior same-commit candidate trees remain available for audit;
  Human UAT remains pending.
- Aligned local port 1991 to the same formal archive, gracefully recreated its
  managed user-home and isolated XFCE runtimes, and replaced the remaining
  `edge-browser@2.0.0` selector with the formal `edge@1.0.0` App Package.

## 0.2.0-rc.4 — 2026-08-30

Target: `0.2.0-rc.4`.

### Added

- Added App Package ABI v1: strict `remotexapp/v1` manifests, deterministic
  checksummed archives, immutable side-by-side installation, atomic activation,
  dependency checks, bounded readiness/status policy, and package-pinned runtime
  adoption. An ordinary trusted App can now be installed or upgraded after the
  three core binaries and SDK have already been built.
- Added generic named loopback TCP resources and bounded JSON status details.
  Microsoft Edge owns the reference CDP implementation; Firefox ESR owns BiDi,
  LibreOffice owns UNO, Mousepad proves no-control operation, and both XFCE Apps
  retain their fixed-display and `user-home` contracts.
- Added package/install/manage commands plus the build-once synthetic-package
  E2E gate and independent tests under each shipped `apps/<id>/tests/` tree.
- Added a fail-closed system core-release selector for dedicated and central
  real-user deployments. It stops the manager before switching both immutable
  core selectors and restores the previous pair and service state if startup
  or exact health verification fails.
- Added selector-free system release staging for coordinated upgrades. It
  publishes and validates immutable core and shipped App Package bytes without
  changing configuration, units, service state, core selectors, or enabled App
  selectors; exact restaging is idempotent and version-content drift fails.
- Added verified core selection: every selection that starts a manager requires
  a health endpoint, validates the target, and validates the previous version
  after an automatic restore.
- Added the independently deployable `edge@1.0.0` shared singleton with a
  persistent `default` profile, six-hour detached instance cleanup, dynamic
  loopback CDP allocation, and visible-window plus live-CDP readiness. It
  supersedes the `edge-browser` selector without changing RemoteXApp core or
  SDK artifacts.

### Changed

- Keep installed service commands compatible with retained pre-App-Package
  binaries by supplying V1 catalog/helper paths through environment defaults,
  so a core rollback can atomically repoint the existing `current` selectors.
- Fixed immediate fixed-display restart after browser disconnect by treating a
  gateway port in TCP `TIME_WAIT` as closed while retaining conservative
  bindability checks for arbitrary package-owned control ports.

- SDK 0.17 and the major HTTP projection replace protocol-specific top-level
  control fields with `instance.resources` and opaque
  `applicationStatus.details` JSON. There is no legacy public-field fallback;
  downstream protocol adapters must validate current generation, loopback
  allocation, status agreement, and their own endpoints.
- System and user installations now publish core releases immutably under
  versioned `releases/` directories. App Packages remain independently
  versioned and activated outside the core release selector.
- Override policy, readiness budgets, and executable/Python dependencies are
  manifest-owned and enforced through template-independent core paths.

### Fixed

- Release CI source-package and offline-staging tests now provide hermetic
  fixtures only for declared App executable and Python dependencies, while
  live catalog loading and preflight retain real dependency enforcement. The
  sensitive-data gate now requires `rg` and fails closed when it is unavailable.
- App Package archives now use a canonical default timestamp, so unrelated
  core commits do not change unchanged package bytes. Reinstalling the same
  version and content is idempotent even for a pre-canonical archive, while
  different content under an existing driver version still fails closed.
- Dynamic port allocation no longer treats a TCP `TIME_WAIT` socket as free.
- A blocked graceful shutdown now converges when the application exits before
  host enforcement runs.
- Core selection now allows the manager's locked runtime recovery to complete
  within a configurable 1–600 second health budget (120 seconds by default)
  instead of falsely failing every cold recovery that exceeds ten seconds.

### Documentation

- Scope-locked EDGE-001 through EDGE-004 as the `edge@1.0.0` App Package
  release train. It fixes the Microsoft Edge template ID as
  `edge`, preserves the existing shared singleton/profile/six-hour/CDP
  behavior, supersedes `edge-browser` without concurrent selectors, and keeps
  the implementation outside RemoteXApp core and SDK. Implementation, local
  verification, and deployment on test-host-a/02/03/07/10 are authorized; other
  sandboxes are excluded.
- Recorded test-host-a production activation of the exact `edge@1.0.0` archive,
  including independent selector migration, unchanged core/runtime identity,
  real viewer/CDP acceptance, cleanup, and the exclusion of every other
  sandbox.
- Published GitHub prerelease `v0.2.0-rc.4` and the independent stable App
  Package release `edge-v1.0.0` from the same accepted commit. The core archive
  embeds the exact independently checksummed Edge archive.
- Promoted the formal core archive and embedded Edge release to test-host-c,
  test-host-d, test-host-h, and test-host-k. All four passed real viewer/CDP,
  resize/reconnect, cleanup, restart-adoption, selector/seal, and fleet hygiene
  checks without changing test-host-a, host application, existing user profiles, or network
  policy.

- Scope, ABI ownership, downstream host application migration, release gates, and the
  explicitly deferred lifecycle redesign are recorded in the App Package major
  release design. APP-008 remains deferred.
- The downstream integration task cross-repository plan now assigns RemoteXApp provider and host application
  consumer ownership, classifies independent versus paired changes, freezes a
  checksummed handoff tuple, invalidates downstream evidence on tuple drift,
  and requires stopped-consumer activation plus two-direction paired rollback
  so no mixed ABI pair is served. The host application classifies the breaking migration as
  `staging-required`, tags its immutable candidate before its first live
  activation, and keeps test-host-a staging and production separately
  approval-gated.
- Breaking-major rollback now restores the pre-upgrade root/Home state snapshot
  before selecting the old pair. Older managers are never started on
  forward-written incompatible state, and post-snapshot changes are explicitly
  outside the downgrade guarantee.
- After separate operator approval, the exact `0.2.0-rc.4` artifact from
  `b21524c08d6e` (release SHA-256
  `9466197d170b9aa9c75a39711c6b5847e3764a5a6c0bc39c375071d3d8234a99`)
  was activated on test-host-a production with host application v2.0.91. All six V1 App
  Package selectors/templates, exact version/commit and SDK graph, managed
  Desktop adoption, service health, and read-only direct access checks pass.
  The stopped-consumer rollback pair is
  `webagenticos-v2.0.91-paired-20260830T190100Z-{root,home}` and preserves the
  prior rc.24/host application v1.0.88 pair. The operator accepted Human UAT on
  2026-08-30 and then explicitly approved ordered follower deployment. The
  byte-identical rc.4/host application v2.0.91 pair was activated on test-host-c,
  test-host-d, test-host-h, and test-host-k, in that order, after matched root/Home
  snapshots with base `webagenticos-v2.0.91-preprod-20260830T191230Z`. Their
  managed Desktop runtimes were intentionally stopped and recreated at the
  package-major boundary; all are server-ready on driver 2.0.0. Exact core/SDK
  provenance, all six package selectors, service health, configured roots,
  hygiene, and unchanged host application session identities pass. test-host-k's first
  remote storage root read transiently returned 503 while the mount reported
  `reading`; it recovered without service or mount changes and the complete
  repeated gate passed. No production-gateway or mutating application E2E was
  run.

## 0.1.0-rc.24 — 2026-08-29

Target: `0.1.0-rc.24`.

### Fixed

- EXP-007 environment lookup now honors the administrator's explicit
  `allow-insecure-public` opt-in. A non-loopback `auth-mode=none` manager still
  refuses to start without that opt-in, and direct unit construction without
  it still returns `403`; when enabled, the named environment operation is
  available through the same deliberately insecure sandbox API surface.

## 0.1.0-rc.23 — 2026-08-29

Target: `0.1.0-rc.23`.

### Added

- Added the generation-qualified
  `POST /api/instances/{id}/status/environment` operation and SDK 0.16
  `getApplicationEnvironment()` method. They return the validated canonical
  session owner's complete environment and working directory without executing
  a caller-selected command or exposing a PID.

### Documentation

- Proposed EXP-001 through EXP-006 and documented a test-host-a-only,
  default-disabled experimental status-command request for host application environment
  discovery. The design explicitly treats structured custom argv as same-UID
  remote execution, binds it to an active session generation, bounds and
  contains execution, prohibits command/output persistence and requires a
  security checkpoint before removal, operator isolation or replacement with
  named probes. No implementation or deployment is included.
- Accepted EXP-007: every template's existing `session.readinessPid` is the
  generic canonical environment-process contract. Environment lookup must use
  the validated live process and `/proc` rather than manager reconstruction,
  persisted snapshots or template-specific branches. This is a required
  implementation and six-template validation gate for the rc.23 release train;
  both gates now pass locally on port 1991.
  Its named manager endpoint and SDK method return instance/generation/state,
  the complete environment map and working directory, without exposing a PID
  or executing a caller-selected command. Because the complete result can
  contain secrets, unauthenticated non-loopback listeners reject the operation.

### Changed

- All six shipped templates now publish their stable session-owner process as
  the canonical environment source. Application PIDs remain private to each
  versioned shutdown bundle; this keeps the manager generic and handles apps
  such as Edge that overwrite their own procfs environment memory.

### Fixed

- Shipped manager units no longer create a filesystem mount namespace, which
  prevented the non-root manager from reading the validated same-UID canonical
  session process environment required by EXP-007. Non-mount service hardening,
  including `NoNewPrivileges` and the system service's empty capability set,
  remains enabled.

## 0.1.0-rc.22 — 2026-08-29

Target: `0.1.0-rc.22`.

### Fixed

- A managed instance already in `shutdown-blocked` now honors a later
  `force:true` desired-stop request, bypasses the graceful hook, and converges
  durably to `stopped` instead of preserving the blocked runtime indefinitely.
- Manager restart now adopts a managed runtime whose normal desired-stop is
  blocked, preserving the live application for reconnect or an explicit force;
  a runtime with an already durable forced-stop intent still finishes cleanup.

## 0.1.0-rc.21 — 2026-08-29

Target: `0.1.0-rc.21`.

### Added

- SDK 0.15 adds caller-controlled remote-resize scheduling through
  `resizeDebounce`, `resizeMaxWait`, and `flushResize()`. Declarative viewers
  expose matching attributes; initial negotiation stays immediate while a
  delayed resize locally scales the previous framebuffer.
- The `firefox-esr` template now enables Firefox's native WebDriver BiDi
  endpoint on one allocated loopback port. Instance and driver-status responses
  return `controlAddress`, `controlPort`, and `controlWebSocketUrl` for trusted
  same-host automation.
- SDK 0.14 declares the generic `webdriver-bidi` control contract and the new
  per-instance endpoint fields.
- Added the `firefox-esr` unmanaged singleton template. It starts Firefox on
  first attachment, reuses the persistent `default` shared profile, and stops
  the complete dynamic runtime after six hours without a client.
- Added the `libreoffice` temporary template: an isolated dynamic 1280x720
  depth-16 display at 10 FPS, client resize support, and whole-instance cleanup
  after 60 seconds vacant.
- SDK 0.13 adds manager-validated `file` launch parameters constrained to
  administrator-owned document roots, plus a persisted per-instance
  loopback-only LibreOffice UNO port returned as `controlPort`.

### Fixed

- Primary mouse, touch, and pen activation now makes its click position an
  effective native IME anchor before a fresh remote caret is available. Right
  and middle buttons no longer replace the fallback, and neither click nor
  caret correction interrupts composition or queued/in-flight text.
- LibreOffice driver 2.0.1 serializes launches of the same canonical document
  with an owner-PID lease, rejects files held by another local process, recovers
  dead leases, and removes only locks owned by its session. Concurrent launch
  failures now retain the precise driver error instead of risking another
  session's document lock.
- Complete instance shutdown now removes the per-runtime directory for both
  persistent and ephemeral workspaces while preserving a persistent profile,
  preventing stale runtime data from accumulating across Firefox recreations.
- Deployment preflight now requires the `firefox-esr` executable and identifies
  the package without assuming that every Ubuntu installation enables the same
  package source.
- LibreOffice now repeats file readability/open validation immediately before
  launch, removes the exact stale document lock, and fails before starting the
  application when the file or lock cannot be used.
- Current-generation driver errors now end session-readiness waiting promptly
  and retain the driver's cause instead of waiting 20 seconds and replacing it
  with a generic timeout. Stale-generation errors cannot end a new startup.
- LibreOffice now uses a dedicated destructive shutdown driver. Normal stop
  kills the readiness process without opening a save prompt and removes the
  document lock, so an unsaved application cannot retain the temporary runtime.
- Deployment preflight now requires `matchbox-window-manager`, `jq`,
  LibreOffice, and Python UNO bindings used by shipped single-application
  drivers, and reports the corresponding Ubuntu packages when one is missing.
- Manager restart no longer enters a fixed-display collision loop when an
  anonymous autostart runtime has surviving transient units. Healthy recorded
  runtimes are adopted before template autostart.
- Forced anonymous stop now aborts before process teardown when stopped intent
  cannot be written durably. Graceful stop durably records its application
  request before invoking the driver, then records stopped intent before server
  teardown, preventing unsafe crash-time resurrection or data loss.

### Changed

- The LibreOffice template's public `name` is now exactly `libreoffice`, matching
  its stable template ID and deployment-facing contract.
- LibreOffice driver 2.0.0 starts its session during instance creation, reports
  profile/input/application/document loading stages, initializes a minimal
  portable profile seed, and returns only after the requested document reaches
  visible-window and UNO readiness. Its dynamic 1280x720, depth-16, 10 FPS,
  client-resizable display contract is unchanged. The major driver bump marks
  the incompatible normal-stop data-loss policy; existing runtimes remain
  pinned to their previous driver until an explicit stop/start transition.

- Managed and anonymous active runtimes now share a versioned, private JSON
  manifest database. Managed registrations retain only desired state and a
  runtime reference.
- Manager restart now health-checks and adopts both managed and anonymous
  active runtimes from their locked manifests. Runtime IDs, unit PIDs, session
  generations, and running applications remain intact; browser connections
  use normal SDK reconnection.
- An incomplete or unhealthy recorded runtime without a live application is
  stopped and recreated with the same ID from its locked template and component
  snapshot, never from the newly loaded catalog. A live application is
  preserved for graceful host policy. Applying a new driver remains an explicit
  runtime stop/start transition.
- Restart adoption restores managed/session cgroup observation, blocked
  shutdown policy, clean-exit persistence, and vacancy timers while resetting
  transient attachment counts.
- The first restart automatically converts embedded managed runtime snapshots
  and removes pre-manifest anonymous runtime state while preserving profiles.
- For one rollback window, managed records retain a non-authoritative copy of
  their former runtime fields so the exact rc.15 manager can safely read and
  adopt a healthy managed runtime; unified manifests remain current authority.

### Security

- Application control configuration now accepts only the exact loopback
  address `127.0.0.1`. Firefox BiDi uses its fixed `/session` path, is never
  routed by the RemoteXApp gateway, and readiness requires a real WebSocket
  handshake plus a successful BiDi `session.status` command.
- Firefox automation guidance now requires `session.end` before closing the
  WebSocket. If an automation process dies while owning Firefox's single BiDi
  session, normal instance stop/recreate clears it while preserving the shared
  browser profile.

### Validation

- The LibreOffice 2.0.1 sandbox candidate passed normal startup, same-document
  RemoteXApp contention, dead-lease and stale-lock recovery, and contention
  with a live 2.0.0 session. Both conflicts returned their driver error in less
  than one second, the existing application remained ready, and every candidate
  runtime, profile, port, lock, and lease was removed after force stop.
- The sandbox LibreOffice 1.1.0 candidate passed stale and unremovable lock
  cases, file removal/readability races, unsaved UNO modification with a
  byte-identical source after normal stop, exact process/port cleanup, and five
  immediate create-to-ready runs averaging 9.020 seconds. Profile seeding made
  no measurable speed improvement and is not presented as one.
- The formal LibreOffice 2.0.0 repository build passed isolated real-systemd,
  Chrome/noVNC, dynamic resize, SDK reconnect, UNO exact-document readiness,
  unsaved destructive stop, symlink replacement, unremovable lock, and complete
  resource-cleanup checks on local port 2099. Human application UAT remains.
- The rc.19 isolated Firefox ESR candidate used a real Chrome/noVNC client to
  start the on-attach session, verified that BiDi listened only on
  `127.0.0.1`, completed `session.new`, context discovery, script evaluation,
  and `session.end`, preserved the Firefox PID and control port across manager
  restart, and released the listener on graceful stop.
- The rc.18 isolated Firefox ESR candidate used a real Chrome/noVNC client to
  verify visible-window readiness, stable version-independent WM_CLASS,
  mixed ASCII/Chinese input, resize, SDK reconnect, manager restart adoption,
  graceful API stop, user Alt+F4, singleton reuse, persistent-profile reuse,
  and both detached and never-attached whole-instance idle cleanup.
- The rc.17 sandbox central real-user deployment exposes port 1991 on all
  interfaces with intentional no-auth test policy. It adopted the running
  `primary-desktop` user-home runtime across manager restarts, and real
  Edge/noVNC sessions connected to both XFCE and `libreoffice`. The LibreOffice
  test reached exact-document UNO readiness and released its dynamic control
  port after graceful stop.
- The rc.16 local port-1991 deployment adopted the existing XFCE runtime
  without changing its VNC/server/gateway PIDs. A real Chrome/noVNC session
  opened the approved PPTX in Matchbox + LibreOffice Impress, verified the
  returned loopback UNO port, and completed clean resource removal.

## 0.1.0-rc.15 — 2026-08-28

Target: `0.1.0-rc.15`.

### Added

- SDK 0.12 configurable automatic-reconnect budgets through
  `maxReconnectAttempts`, including unlimited retries, finite limits, and a
  terminal `reconnectexhausted` event.
- Automatic same-origin base-path discovery for SDK assets, API calls, viewer
  URLs, health requests, and RFB/input WebSockets behind a strip-prefix proxy.
- Independent `REMOTEXAPP_DISABLE_CONSOLE` and
  `REMOTEXAPP_DISABLE_KIOSK` deployment controls that retain SDK and transport
  integration surfaces.
- Apache-2.0 project licensing, third-party attribution, downstream
  integration guidance, and explicit release/version policy.
- Deterministic Linux release archives with SHA-256 checksums, metadata gates,
  and tag-driven GitHub prerelease/publication automation.
- Monthly dependency update proposals for Go modules and GitHub Actions.
- GitHub workflows use the Node 24-based v7 checkout and toolchain setup
  actions, avoiding the runner's deprecated Node 20 compatibility path.
- Immutable system installations retain the project license/notices, Gorilla
  license, and complete corresponding noVNC source alongside runtime files.
- Release and CI gates reject high-confidence credential signatures, private
  deployment markers, suspicious credential filenames, and contaminated
  release archives; full Git history is also scanned by Gitleaks.

### Changed

- The default `xfce-user-desktop` template now uses a fixed 1280×720
  framebuffer. Its geometry and resize policy cannot be overridden, TigerVNC
  rejects desktop-size requests, and browsers scale the fixed display.
- SDK 0.11 routes reliably mapped physical printable ASCII keys through RFB
  and keeps IME composition, non-ASCII text, soft-keyboard fallback, and paste
  on the Unicode/IBus channel. Preventing the ASCII keydown default avoids a
  duplicate browser `input` commit.
- Build timestamps now derive from the source commit (or
  `SOURCE_DATE_EPOCH`), and the Go module uses its canonical GitHub path.
- The supported browser SDK topology is explicitly same-origin. Type
  declarations now reflect that internal driver paths are omitted unless the
  manager enables internal-field exposure.
- Removed obsolete WebRTC, FFmpeg, go2rtc, raw WebSocket, browser A/B, and
  legacy deployment PoCs from the release branch. Git history remains the
  recovery source; production tests and accepted evidence remain tracked.
- Anonymized environment-specific hostnames and HOME paths in documentation
  and test evidence, removed a private test-document default, and made the
  Unicode experiment launchers resolve the repository path dynamically.

### Validation

- Added routing regressions for ASCII, shifted punctuation, repeats,
  composition, direct non-ASCII, dead keys, unidentified keys, paste, and
  modifier cleanup. Live display `:2` validation uses a Polkit password field
  that accepts RFB keys but rejects IBus commits. Human interactive UAT was
  accepted on 2026-08-27; no alternative routing experiment remains planned.
- The complete DEP-010 through DEP-012 and SDK-001 through SDK-003 package
  passed the release/race gate, real fixed-framebuffer browser validation,
  finite and unlimited reconnect scenarios, nginx prefix deployment, and web
  exposure-policy tests. Human visual and interactive UAT was accepted on
  2026-08-28.

## 0.1.0-rc.9 — 2026-08-27

### Added

- A single trusted `runMode` selector. `user-home` resolves the manager Unix
  account's passwd HOME, reuses `/run/user/<uid>/bus`, and uses
  `~/.Xauthority`; `shared` and `isolated` retain the private-session model.
- The managed `xfce-user-desktop` template for a real Unix-user desktop.

### Changed

- Removed the split `profileMode` and template `dbusMode` schema. Server,
  session, and graceful-shutdown drivers receive the resolved launch-parameter
  path and run mode. Existing production driver bundles advance to `1.5.0`,
  the user-desktop bundle to `1.1.0`, and the SDK to `0.10.0`.

### Security

- `user-home` is limited to a fixed-display, persistent singleton managed
  instance. It changes only the display's entry in `~/.Xauthority`, refuses
  HOME purge, never owns the user bus, and cannot select another identity.

### Validation

- Added policy, strict old-schema rejection, multi-display Xauthority
  preservation, D-Bus ownership/cleanup, and user-HOME purge regressions. Live
  local testing passed SDK/RFB/input reconnect and a clean-environment
  `DISPLAY=:1` Mousepad launch without `XAUTHORITY`; human UAT remains pending.

## 0.1.0-rc.7 — 2026-08-27

### Fixed

- Mousepad and Edge publish `ready` only after a visible application window
  exists, preventing an immediate graceful stop from racing application map.
- X11 and XFCE shutdown hooks reserve one second inside the manager deadline,
  so an unsaved document reports `blocked` instead of an outer `timeout` at
  the production 15-second grace.
- A normal application exit discovered during channel reconnect now emits one
  terminal SDK event without reporting transient reconnect errors.

### Validation

- Added a real-browser SDK lifecycle harness covering text acknowledgements,
  diagnostics, disconnect/reconnect, terminal `sessionended`, manager stop,
  blocked error propagation, and force.

## 0.1.0-rc.6 — 2026-08-27

### Fixed

- Private session D-Bus sockets now live in each runtime's `/run/user/<uid>`
  socket directory. Graceful XFCE logout therefore remains reachable from a
  hardened manager using `PrivateTmp=yes`; rc.5 used an inaccessible `/tmp`
  socket on that deployment path.

## 0.1.0-rc.5 — 2026-08-27

### Added

- Contributor-facing requirements and design-decision registers.
- Version-pinned application shutdown hooks with host-owned grace, blocked
  warning, and optional force deadlines.
- Structured per-session shutdown state and explicit force support for
  temporary and managed lifecycle APIs.

### Changed

- Driver-confirmed application exit or desktop logout now applies the existing
  idle action immediately. The SDK ends the viewer session without automatic
  relaunch, while a later attachment can start a new generation.
- Shipped XFCE, Mousepad, and Edge driver bundles are version `1.1.0`; Edge now
  reports clean and failed application exits through the driver-status contract.
- Managed fault recovery now honors graceful application shutdown and pauses
  instead of discarding a session that reports unsaved-data blockage.
- X11 application shutdown uses a native Alt+F4 request against visible
  windows, preserving save prompts without destroying GTK internal windows.
- A managed runtime forced at the host deadline now synchronously converges its
  durable desired/observed state instead of depending on a cgroup wakeup race.

### Validation

- Isolated real-application testing passed Mousepad clean exit, unsaved-save
  blocking, reconnect/save, explicit and timed force, restart persistence,
  crash classification, Edge API close, and XFCE logout/relaunch/API stop. See
  `tests/go-live-validation/results/graceful-shutdown-rc5.json`.

## 0.1.0-rc.4 — 2026-08-27

### Added

- Semantic `driverVersion` metadata in template, runtime, SDK, and console
  responses.
- Managed applied/available driver reporting and explicit update status.
- Private persisted template/component snapshots for deterministic restart
  adoption and failure recovery.
- Immutable side-by-side system releases selected through paired `current`
  symlinks.
- Central non-root deployment for a dedicated service account or one manager
  per approved Unix user.

### Changed

- A managed driver update now occurs only on an explicit stopped-to-running
  transition; healthy adoption and failure recovery stay on the applied bundle.
- Any managed registration suppresses anonymous autostart for its template.
- Production noVNC is vendored from reviewed upstream release source, with a
  scheduled workflow that proposes stable updates for regression review.

### Security

- Production artifacts are root-owned while all application processes remain
  non-root. Applied internal paths stay in mode-0600 registry files and are not
  exposed by default through the API.

### Validation

- Automated driver-lifecycle deployment tests and full XFCE, Mousepad, Edge,
  Unicode, resize, reconnect, cleanup, and human UAT were accepted.
