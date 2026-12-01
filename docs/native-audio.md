# Native audio integration

Development contract for Core `0.16.0-dev.4` / SDK `0.31.0-dev.4`, tracked in
[Issue #45](https://github.com/woodegg/remotexapp/issues/45) and
[PR #49](https://github.com/woodegg/remotexapp/pull/49). The opt-in standalone
integration is implemented and automatically qualified at
[immutable candidate 7926949](../tests/native-audio/qualification-7926949.md).
The owner reported the current standalone audio UAT passed on 2026-11-01.
That human decision is separate from automated measurements; no per-device,
per-browser or per-region checklist was supplied. Actual embedding-host
acceptance, post-merge qualification and publication remain separate.

## Ownership and compatibility

Development SDK 0.38 / Worker 12 implements the selected
[self-recovery contract](native-self-recovery.md): the owner expresses intent
once, and valid intent may survive Worker replacement or reacquire an ended
source when current permission is granted and a fresh target writer is reserved.
The initial browser permission remains explicit; automatic recovery never
prompts. A ready source and a current processor delivery ACK are both required
for `actualMic`. `microphonePending` reports setup/recovery separately from
`microphoneActionRequired`. Temporary access rejection stops capture and parks
intent; an observed identity change retires old interests. This supersedes
the older manual-resume statements below for this new SDK only. Its real browser,
full fault/resource and release qualification are not complete. Twenty actual
silent exits now pass a scoped headed SDK control; see the self-recovery plan
for the separate resource observation and remaining graph defects.

This development SDK primes eight 20 ms frames independently for each speaker
before playback and after starvation. This reserves the existing160ms credit
window for native render batches, adding about140ms of lookahead relative to
immediate rendering and100ms relative to the earlier three-frame policy.
[P36](../tests/performance/native-playback-render-batches/README.md) supersedes
that priming policy; its credit-aware regression preserves ordered PCM, while
separate native input/output and immutable/long qualification remain open. The queue cap remains eight frames per speaker, with at most64
aggregate playback credits. Waiting does not acknowledge unconsumed frames;
explicit off, media reset and retirement discard the queue. Other speakers
continue while one route re-primes. This is separate from microphone capture,
browser/device output faults and the remaining immutable/long-run qualification.

For failure causes, the distinct epoch fences, automatic-recovery limits and
isolated fault-injection steps, see [audio faults and recovery](native-audio-faults.md).

Core 0.17.5 / SDK 0.35.0 implements
[integration intent recovery](integration-intent-recovery.md). Fresh accepted
requests and runtime grants permit transient recovery without a login-session
header. Requested microphone state survives an ended capture and is exposed as
`requested.microphone` with `microphoneActionRequired`. The login-header recovery
conditions below describe the Core 0.17.4 implementation.

`-native-audio` opts new Kasm runtimes into `pcm-s16le-48k-v1`. The default provider
and existing runtime pins are preserved. Audio pins use durable schema 6;
old Core rejects that format. Existing schema 2–5 records retain their original
audio capability. A runtime upgrade cannot silently change its audio contract;
stop/recreate the selected owned runtime under normal shutdown policy.

The selected non-root account needs `pulseaudio`, `pactl`, `pacat` and `parec`.
These are external distribution packages; Go remains statically buildable.
The supervisor creates a private Pulse domain before App launch, including
separate runtime/state/configuration/cookie paths and virtual speaker and mic
devices. It passes explicit PULSE variables to the App without editing HOME or
the account's audio configuration. `autospawn=no` prevents a failed private
domain falling back to an account mixer. Applications that explicitly override
their Pulse endpoint are outside this routing contract.

Audio-only recovery is independent of D-Bus, input and the App. A temporarily
unavailable domain pauses only that App’s route; other Apps retain playback and
explicit microphone targets on the same connection. A recovered domain may
restore its requested speaker, but its microphone target stays off. Scope
authentication or shared-transport failure still fences all capture. A replacement
has a new domain ID at the App's stable private endpoint. Retries back off to
30 seconds after three failures. Normal session cleanup closes owned audio;
borrowed account audio remains untouched. Same-UID separation is functional
routing, not security between malicious applications. Use UIDs/containers for
mutually untrusted tenants.

## Audio interests and browser behavior

`RemoteXAppAudio` is independent of `RemoteXAppNativeClient`. Acquire an audio
interest for a prepared runtime ID and generation; call `setSpeaker` or
`setMicrophone` from a user action. Releasing a Viewer does not release an
explicitly retained audio interest. Releasing the last reference for a session
removes its routes. Hidden workspaces retain their interests; page retirement
releases that page's references. Audio does not attach a Viewer, launch an App,
cancel a shutdown or renew its vacancy/keepalive lease.

The coordinator scope is canonical same-origin Manager base, browser profile /
storage partition, current authenticated account and service/login epoch.
SharedWorker deduplicates same-session switches across tabs and chooses a single
playback owner. A microphone is captured once and sent only to explicitly enabled
targets. Each remote domain has one server-enforced writer. Another profile sees
a conflict unless it explicitly requests takeover. A lost microphone owner,
revoked permission or ended device stops capture. A transport-only outage can
retain the live owner for up to 12 seconds under current ingress access, browser
permission and fresh Manager route grants for the same runtime generation. Playback handoff requires a previously unlocked
AudioContext; a page without a user gesture must report that limitation.

No capture, AudioContext or audio WebSocket is created by merely launching an
App. The first enabled speaker/mic opens one WSS; additional sessions reuse it.
All off releases the WSS and capture. Server-side retirement of the last
enabled App also releases the WSS on the next coordinator reconciliation;
retained references alone do not keep an empty audio connection open. Enabled silence retains the connection.
An unresponsive SharedWorker has a ten-second active-page watchdog.
Worker failure stops capture and playback and retains the live handle.
Tabs rejoin the same named worker. If the existing worker fails to respond to
initialization, browsers with Web Locks and writable origin storage can agree
on one replacement name. The Manager grants at most one socket per audio scope.
The SDK restores requested speaker routes for the same live owner and runtime
generation after current access and fresh route grants succeed. Optional login
metadata can fence a changed identity; a separate login-session header is not
required. A fresh page starts with audio off, and retired ownership cannot replay
an earlier request. A live microphone may resume only after a fresh route
acknowledgement. Recovery never starts a new browser capture. A recovered
browser page allows heartbeat
grace before its references can be retired. A page that stays unresponsive
while the worker is running may lose its references and need an explicit action.
Ordinary background visibility changes leave healthy audio alone.

A restarted Manager changes its service epoch. The worker obtains fresh
connection and route grants for previously requested speakers under current
ingress access and the same runtime generation. Explicit logout, owner release
and generation replacement cancel recovery. Transport recovery pauses delivery
and fences old capture frames. Worker replacement, page suspension and
permission loss can end the live capture and require another action.
Page unload releases its interests. The same live page can reconcile after
suspension or a back/forward-cache return. A fresh page starts with audio off.

Browsers lacking a secure context, SharedWorker or AudioWorklet fail explicitly;
there is no fallback that silently duplicates playback or channels.

## SDK use

```js
import {RemoteXAppAudio} from '/sdk/index.js';
const audio = new RemoteXAppAudio({baseURL: location.origin});
// instance comes from the host's prepared, running App; acquire does not start it.
// Acquisition owns bootstrap recovery; do not await a separate startup attempt.
const controller = new AbortController();
const interest = await audio.acquire(instance, {signal:controller.signal});
speakerButton.onclick = () => interest.setSpeaker(true);
micButton.onclick = () => interest.setMicrophone(true);
// Explicit release when this host no longer retains the session audio.
releaseButton.onclick = () => interest.release();
// The SDK also disposes on page unload.
closeAudioButton.onclick = () => audio.dispose();
```

In the SDK 0.38 development contract, `acquire` owns automatic bootstrap recovery
while its request remains live. Abort its optional signal when the host cancels
a pending acquisition; the Host Session API supplies its own lifetime signal.
The low-level `ready` property observes the current individual bootstrap attempt
and can reject; it is not a prerequisite or a host-managed recovery loop.
Release a returned interest explicitly. An aborted uncertain registration is
released on its original logical port and cannot create a later interest.

Observe `statechange` (`CustomEvent<RemoteXAudioSnapshot>`) for actual route,
owner, conflict and playback-blocked status. A requested switch is distinct from
`actualSpeaker` / `actualMic`. The TypeScript declarations accompany the named
SDK export. Serve the pinned `audio-worker.js`, `audio-coordinator.js` and
`audio-worklet.js` at the same Manager base as the SDK.

## Authentication and protocol

Separate audio grants never reuse display/UDP credentials. The Manager issues an
HttpOnly, SameSite cookie epoch tied to its authenticated principal. One-use
connection tokens travel in `Sec-WebSocket-Protocol`, not URLs. One-use route
tokens bind the connection, principal/scope, runtime generation and current
private audio domain. Browsers cannot supply backend socket paths, URLs or
commands. Stop/generation retirement removes corresponding routes and grants;
other sessions on the shared channel continue.

The development self-recovery implementation adds `principal` to the context
and Worker binding: a 64-character opaque correlation derived from the existing
authenticated principal and stable Manager namespace. It survives native-cookie
refresh and service restart, allowing a live SDK owner to distinguish those
events from an observed account change. It is not a credential or proof of a
distinct login session. With `auth-mode=none` it represents only the configured
development trust domain; the Manager cannot infer a Cloudflare user's identity
that ingress does not pass. Explicit host logout remains a revocation boundary.
No new header or setting is required. Previously observed principal/login
bindings changing or disappearing fence old intent; older servers without a
principal correlation retain conservative same-service scope-change behavior.
At the 64-scope cap, only inactive scopes with no pending unexpired grants may
be reclaimed. Live connections/reservations remain protected and can exhaust
capacity honestly. This development contract is not full AUD-006 qualification.

### Automatic public Manager partition (SDK 0.38 / Worker 11 development)

Independent containers often use identical internal state paths and listen ports.
Those values cannot identify browser cookies: cookies ignore TCP ports and can
be shared by several public proxy paths. The coordinator automatically sends its
canonical Manager base as `namespace` on audio HTTP requests and requires the
exact context echo. The server binds scopes and principal correlation to it,
derives independent cookie names, and limits each cookie to its escaped public
base path. The WebSocket's existing one-use grant selects its scope/namespace;
no token or namespace credential is added to its URL.

Deployment-owned ingress must retain these native audio cookies on both HTTP
control and WebSocket upgrade requests. The `/rx` reference Edge accepts the
legacy `rxa_audio_<12 hex>` name and the current name with an additional
`_<32 hex>` namespace suffix. Preserve current cookies' `/rx` or `/rx/` path;
do not widen them to `/` or forward them into another mounted Manager. The
legacy cookie retains its original root path. Access/account cookies, signing
material and arbitrary identity/address headers remain outside the App boundary.
An ingress that allows only the legacy name can serve a Viewer successfully yet
drop the audio context cookie, producing `audio scope rejected`. Updating that
ingress filter does not require a Core/SDK rebuild or a new login header.

This metadata partitions routes; it authenticates nobody. Trusted ingress,
current principal/login, cookie, one-use grants and runtime/domain checks still
apply. Restarting one Manager refreshes its service/scope and preserves its
stable principal correlation without invalidating another Manager. Logout clears
only the selected namespace's scope/cookie. No operator or embedding host must
assign unique internal paths or introduce another recovery loop.

Use the matched Core/SDK/Worker assets. Worker 11 uses new coordinator names and
bootstrap registry 10 so old live Worker 10 implementations and their reservation
budgets cannot process the new contract. Empty-namespace requests preserve the
legacy API only; they do not gain the new multi-Manager guarantee. A new SDK
rejects a missing/mismatched echo before acquiring media authority. These are
development contracts. The [twelve-check native control](../tests/native-audio/results-multi-manager-audio-20261128.json)
passes two actual services, real duplex data, independent renewal, single-service
recovery and retirement; full App lifecycle and long-duration qualification remain
separate.

Fresh authenticated HTTP renewal is required within 30 seconds, normally every
10 seconds. Audio packets and Ping/Pong do not renew authorization. Explicit SDK
logout revokes the epoch. Out-of-band identity-provider logout is observed when
authentication/renewal fails; it is not claimed to revoke an already upgraded
socket instantaneously. Server restart changes the service epoch. The optional
`-audio-login-header NAME` with `-auth-mode trusted-header` adds a verified login
epoch fence; it is not required for automatic speaker recovery. The
trusted reverse proxy must strip client-supplied values and set exactly one
opaque, non-secret session identifier derived from its verified login. Use a
fresh high-entropy identifier for each login, stable across requests and
Manager restarts. The value must be 16–128 ASCII letters, digits, dots, dashes
or underscores. A username or a bearer credential cannot serve this role.
The Manager returns an opaque binding to the SDK and checks the current
login on scope, grant and renewal requests. Without that optional header, ingress still owns authentication and the live
SDK owner reconciles intent through fresh grants. See the current
[integration recovery contract](integration-intent-recovery.md), which
supersedes the mandatory-header recovery condition from Core 0.17.4.

The existing
selected-UID Manager access model remains the authority for its App catalog;
this feature does not introduce a new multi-tenant ACL model.

PCM16LE uses 48 kHz and 960-sample / 20 ms frames. Speaker is stereo, mic mono.
Each packet has an eight-byte header: version 1, kind (1 speaker / 2 mic), slot,
exact-silence flag, little-endian uint32 sequence. Speaker slots are 1–8; the
single mic upstream uses slot 0 and server routing to authorized targets. Full
payloads are 3840 / 1920 bytes. Digital zero frames use only the header. Invalid
versions, sizes, slots and sequences are rejected. Valid microphone packets can
arrive together after transport buffering; their arrival rate does not close
the shared connection. The released Pulse writer retains at most five queued frames
(100 ms), dropping the oldest under pressure. The development microphone policy
below supersedes that bound for the next candidate. Packet read bounds and the
independent control-message limit remain in place.

The development server reserves sixteen additional entries for control replies
in its ordered output queue. At most eight queued entries may contain PCM;
ordinary PCM pressure drops excess frames instead of closing shared audio on a
microphone or speaker switch acknowledgment. Control and PCM keep one FIFO:
priority replies must not overtake already admitted media across an off/rebind
boundary. The writer returns PCM admission capacity when dequeuing a frame.
The total queue remains bounded at twenty-four entries; control-only overload still
closes the channel rather than silently losing acknowledgments. Wire format,
browser credits, route authorization and microphone writer bounds are unchanged.
The deterministic saturated-queue regression is separate from real-browser
recovery, waveform quality and long-run qualification.

On development Worklet overflow, finish a partially rendered head packet and
discard the next complete older packet. If the head has not started, discard
that whole head. Retain eight queued frames and return exactly one credit for
each discarded packet. This can discard more samples than the former partial
head eviction; pressure can still lose PCM. Explicit off, reset/epoch and
retirement continue discarding all applicable media immediately.
[P23](../tests/performance/native-audio-overflow/README.md) separates the
deterministic packet-boundary proof from pending repaired native qualification.

Non-silent PCM payload is 1.536 Mbit/s per speaker and 0.768 Mbit/s for one mic
before WebSocket/TLS/IP overhead. Silence markers reduce quiet traffic, not
connection lifetime. The audio rate display counts protocol packets including their PCM headers,
excluding WebSocket/TLS/IP overhead. Its discard counter reports local credit or
queue pressure, not network packet loss. No MP2/Opus codec or third-party player
is imported. Eight
session slots, bounded queues and HTTP/grant/message limits prevent unbounded
buffer growth. Browser playback/capture use worklet credits so a stalled page
cannot accumulate unlimited queued audio. Playback has eight credits per
enabled speaker (at most 64 for eight slots), matching the unchanged eight-frame
queue per stream; microphone credits remain eight. [P17](../tests/performance/native-audio-burst/README.md)
records the deterministic burst comparison. PCM quality, WAN buffering and actual
bandwidth remain measured qualification items rather than codec assumptions.

## Verification

[Native audio tests](../tests/native-audio/README.md) distinguish real Pulse
routing, synthetic browser audio, full Manager lifecycle, deployment, resource
observations and physical human UAT. Test fixture hooks are compiled only into
the Go test binary. They are never product HTTP routes. Runtime cookies, tokens,
raw audio, device identities and private deployment records are not committed.

The UAT edge must explicitly permit audio routes and pinned worker/worklet
assets, preserve only the audio scope cookie, and terminate/filter external
address and authentication metadata before the desktop container. Audio WSS
must bypass the display-wire parser. Existing display UDP ports and host
forwarding rules remain unchanged.


## Awaitable audio retirement (SDK 0.36)

`await audio.dispose()` stops local capture immediately and resolves only after
terminal playback/capture acknowledgements, port cleanup and Context close.
Repeated calls return the same Promise. `await host.dispose()` and
`await host.logout()` join this cleanup; no host-side Worklet patch is needed.
Direct audio logout fences its handles immediately, attempts server revocation
and joins the same local retirement. A failure remains a rejected Promise,
including a bounded terminal-ACK timeout; local teardown still runs.

Final suspended-context disposal first mutes the output gain and stops every
capture track, then drains only the existing graph. It does not request new
capture, create a Context, enable a route or restore intent. Capture-only stop
does not resume paused playback; a silent terminal processor waits for the next
explicit resume or final disposal. An outstanding browser permission prompt cannot be cancelled by the SDK and
is not awaited indefinitely. A late grant is fenced: its tracks stop immediately
and no processor or route is created. Close the owning Host when retiring its login/server resources;
releasing one session leaves audio resources available for the remaining owners.

Unload cleanup is best effort: browsers cannot await a closing page. Explicitly
await the public lifecycle when a host needs a completed retirement boundary.
Native object release must be tested in a live browser with test-owned refs
removed; closed track state and mock close call counts alone do not prove it.


## Development graph recovery (SDK 0.38)

See [the graph lifecycle contract](native-self-recovery.md#audio-graph-recovery-development)
for source-preserving resume/rebuild and bounded native operations. Failed module
loads and closed Contexts are retired before a replacement; processor errors
reconcile valid intent without a new device request solely for graph failure.
Browser operation timeout is not cancellation. Unresolved native work remains
quarantined, late settlement can wake recovery, and disposal reports unproven
retirement. No automatic permission prompt or cancellation replay is permitted.

`actualSpeaker` requires an authorized route and a ready playback owner; graph
failure cannot report effective playback merely because the media WSS is open.
Local `contextState`/`contextReason` supplement shared route/transport state.
Models pass; real browser/native-resource, mixed faults and full production
qualification remain separate gates.

## Document-scoped bootstrap (SDK 0.37 / worker v6)

The #110 follow-up supersedes one native SharedWorker connection per audio
controller. A document reuses one native bootstrap for a canonical Manager base
and worker generation, with disposable transferable MessageChannels for its
independent controllers. Only logical ports join AudioCoordinator. Native
bootstrap lifetime alone grants no audio interest, lease, route or capture.
One bounded inert bootstrap may remain until document retirement. Owner cleanup
still stops tracks and retires native processors/Contexts; last media interest
still releases the WSS. Other owners and tabs are not terminated to reclaim a
local wrapper. Worker v6 names isolate the bootstrap protocol from v5 peers.

The development graph controls distinguish isolated processor repair from
whole-Context retirement. Ten actual processor throws preserve the same source
and Context and retire nine sampled native audio classes to zero. The earlier
Context-only rebuild control retains native objects and remains recorded as a
failed implementation. Context `closed` is not terminal-render proof.

SDK 0.38 now implements the measured same-origin graph-realm boundary: Context
and processor construction happen in an SDK-owned hidden child; parent intent,
permissions, transport and live capture survive replacement. Normal render ACK
remains the graceful path. Closed/stuck graphs retire their owned execution
environment and detach obsolete callbacks; they do not reload the host or claim
a native Promise resolved. Current scoped headed control passes complete Context
replacement with one parent capture and native audio retirement. See the
[owned graph contract](native-self-recovery.md#owned-graph-execution-environment-sdk-038-development)
for limits and remaining production qualification. The earlier failed graph
control is historical evidence, not the current implementation's disposition.

### Retained terminal audio handles

A caller can retain an audio interest after `release()`, Host disposal, logout
or authoritative runtime retirement to inspect its `released` state. The SDK
must clear the handle's internal logical Worker port and replay/application
state at that boundary. A late operation result cannot reattach that state or
continue microphone restoration. Releasing one handle preserves other live
interests. The inert document Worker bootstrap has a separate lifetime and
carries no media or capture authority. Native heap inspection must distinguish
that permitted bootstrap from a logical port retained by a terminal handle.

Actual document freeze or BFCache suspension stops that document's microphone
source before handing ownership to another eligible participant. Requested
intent remains available for authorized recovery. A hidden but running tab
keeps its existing source. This differs from a transport outage in a responsive
owner, where retaining a valid live source avoids unnecessary device requests.

A delayed document watchdog tick fences local delivery and notifies the shared
coordinator before waking reconciliation. This invalidates the old delivery
nonce at both ends, then rebinds a valid live source and processor under current
intent, permission and route grants. Merely clearing the local token/epoch can
leave a disabled track behind a coordinator that still reports effective mic.
Timer lateness alone does not require a new device request; off, revoked access,
ended sources and actual document suspension retain their separate boundaries.

### Committed off and Worker loss (development)

An off operation first commits the current speaker/microphone intent to the
shared journal and fences its local route/source. If its old Worker port then
retires while the RPC is pending, the SDK may finish the operation from that
same committed off epoch. An obsolete reply cannot undo the cancellation. This
receipt does not certify physical media delivery; use `getAudioState()` and
state events to observe effective routes and recovery. A live-port rejection,
journal failure, newer intent, released handle or disposed controller is not
covered by this exception. Hosts retain one desired on/off state and do not
add an off retry loop or restore on after a failed reply.


### Bounded microphone jitter buffering (development)

The browser admits one eight-frame capture-credit batch, at most 15,424 pending
wire bytes including headers. Exact digital silence costs eight bytes. Genuine
pressure drops fresh PCM while preserving the healthy granted source/socket;
network drain never restores an explicitly disabled route.

The native writer holds at most twelve complete 20 ms frames (240 ms queued
PCM, 23,040 payload bytes), primes six before starting and re-primes after
starvation. Six admitted frames retain 100 ms behind the first emitted frame,
versus 40 ms with the earlier three-frame policy. Increasing priming and
capacity together covers the measured scheduling bursts without filling the
old queue; true overload still drops the oldest complete frame. Valid digital
silence remains input. This adds startup latency; native buffering and hardware
delay are not guaranteed. [P34](../tests/performance/native-microphone-reservoir/README.md)
supersedes only the earlier queue/priming policy. The elapsed-deadline catch-up
budget remains independently capped at eight writes. The later
[P35 native reserve](../tests/performance/native-microphone-prebuffer/README.md)
requests 200 ms of native Pulse latency instead of 100 ms. A total latency
request is not the negotiated prebuffer: the measured earlier target left
about 50 ms before playback. This adds native buffering/latency to cover the
tested 100 ms reader stall; actual negotiation remains platform-dependent.
Off/retirement still cancels the owned writer immediately instead of draining
stale speech. Host intent APIs and SDK/capture authority do not change.


### Development playback credit buffering (#119)

Worker11 keeps up to eight additional unsent stereo frames in one FIFO across
routes (30,720 PCM payload bytes). A short consumption-ACK delay no longer
immediately drops current sound. Existing per-speaker eight-frame Worklet queues
and aggregate64 in-flight credits remain unchanged. Only actual available
credits admit pending frames to the Worklet. Sustained pressure drops the oldest
unsent whole frame; delivery older than200ms is rejected using monotonic browser time. Extra buffering can
add latency and is not lossless playback.

Connection, playback owner/reset epoch, route identity/domain and speaker-intent
revision fence every pending frame. Off, retirement, disconnect and rebinding
discard old pending sound. Direct reset/removal uses the actual bound media
port. Host intent APIs, permissions and media wire format do not change.
[P26](../tests/performance/native-playback-credit/README.md) proves only the
deterministic ACK-delay mechanism; default native quality, resource, fault and
long-run qualification remain pending.


### Development per-route playback admission (#119, Worker12)

The coordinator admits at most eight outstanding frame IDs per runtime route
and64 in total. Each ACK names its playback reset epoch, route epoch and exact
frame ID; only an outstanding current ID releases one credit. Off, domain
replacement, owner/rebind/reset and retirement invalidate old IDs. Quiet routes
cannot lend their queue space to a busy speaker. Keep at most eight additional
unsent stereo frames/30,720 PCM bytes across routes; each route retains FIFO
order, while another eligible route can drain independently. The monotonic
200ms delivery-age cap and whole-frame overload behavior remain.

This supersedes aggregate-only admission in Worker11 and global head-of-line
draining in P26. Three-frame priming, eight-frame Worklet queues and the server
PCM format are unchanged. Worklet credits include the consumed/dropped frame
identity; the parent fallback relay preserves the same fields. The SDK selects
a new Worker12 name and rejects an older handshake. Hub registry10 is unchanged
because its existing worker-name key already isolates generations. Serve the
matching SDK/Worker/Worklet and reload development Worker11 documents. Hosts
continue using speaker/microphone intent methods; the SDK owns all credit IDs.

[P27](../tests/performance/native-audio-route-credit/README.md) uses paired
production sources: a twelve-frame burst formerly admitted twelve frames into
one eight-frame queue and lost four. The new path admits eight, retains four
unsent, then renders all twelve in order. This deterministic proof is separate
from native scheduling, observed capture impairments, all faults, privacy,
retirement, natural/stress/resource review and final UAT.

Worker12 also keeps consumed-credit starvation progress per route. A healthy
route's ACK cannot hide three seconds of missing ACKs on another route with
continued current PCM. Quiet routes do not trigger that watchdog. Recovery
rebinds the existing playback graph/media; no new capture authorization or
transport heartbeat is introduced.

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

Development [P30 render cost](../tests/performance/native-playback-render-cost/README.md)
renders contiguous packet spans and advances declared silence by duration.
Only validated compact wire silence receives optional internal `silent:true`;
its3840-byte envelope remains, so old Worklets still render zeros and new ones
accept old unhinted PCM. Silent queued frames retain no PCM view, but keep their
normal timed credits. Host intent APIs, Worker12, capture, priming and all queue,
age and off/epoch fences remain unchanged. Structural parity is not native or
long-duration acceptance.

The [rebuilt P30 native controls](../tests/native-audio/results-current-render-input-boundaries-20261129.json)
still fail the original microphone gate. Separate creation-time zero-output
capture and zero-output with actual40ms Context base latency also fail; these
are diagnostic controls and do not change the default graph. A matched trace
on the default graph observes native input FIFO overruns and impaired PCM
before Worker handling, without coordinator drops or WSS backlog. A later
speaker window also fails. Structural optimization, connected state and zero
SDK drop counters cannot establish actual audio quality or final recovery
qualification.


Development [P31 capture cost](../tests/performance/native-capture-channel-cost/README.md)
uses indexed channel access inside the per-sample microphone loop. Preserve
summation/rounding, exact PCM, silent local output, frames, credits, delivery
resets and disposal. Paired production-source replay removes96,000 structural
iterator requests per two seconds with identical replies; it is not proof of
native CPU/GC or audio-quality improvement. Capture graph/ownership, Context
latency, source/sample rate, buffers, authority and Worker12 remain unchanged.
Rebuilt default native and all final qualification remain pending.


### Owned graph callback scheduling (development)

Initial and replacement SDK-owned 48 kHz AudioContexts request 40 ms native
latency rather than `interactive`. Reuse a healthy context and retire its owned
execution realm when replacing it. Do not borrow host Context constructors or
capture another microphone to obtain scheduling headroom. Current permission,
source and route authorization still control capture; no host method, Worker12
or PCM wire contract changes.

Browsers select actual buffers and timing. This request can increase native
latency and memory; it neither guarantees a 40 ms callback nor preserves the
old physical delay. There is no additional SDK PCM queue. Two short diagnostic
controls and the creation/replacement regression are recorded in
[P33](../tests/performance/native-audio-callback-headroom/README.md). Exact
rebuilt default-browser, fault, privacy/retirement, resource and long qualification
remain required. Hosts reload the matching served SDK to adopt this internal
policy and keep the existing intent/observation integration.
