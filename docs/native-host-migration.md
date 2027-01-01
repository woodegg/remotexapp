# Embedding-host migration to RemoteXApp 0.17

## Current release selection

Use **Core 0.17.12 / SDK 0.38.2 / Worker 12** with the matching native Kasm
component from [v0.17.12](https://github.com/woodegg/remotexapp/releases/tag/v0.17.12).
The accepted release commit is `c04239b6450d1d9813b25021d16d97ab49dd185d`.
Install the Core and native archives listed in the release and verify each
against its published checksum. Serve the SDK, Worker and worklet from the
same Core archive. For an existing runtime, use the supported explicit
upgrade to select the new Kasm component pin. Follow the
[native committed text integration](#adopting-native-committed-text-in-01711).
Downstream host qualification and deployment remain separately owned.

## Security maintenance adoption — Core 0.17.10

The prior published baseline paired Core 0.17.10, SDK 0.38.1 and Worker 12.
See [formal v0.17.10](https://github.com/woodegg/remotexapp/releases/tag/v0.17.10),
[security maintenance and adoption](security-0.17.10-release.md) and
[qualification #151](https://github.com/woodegg/remotexapp/issues/151).
The owner confirmed publication of the presented final candidate at
`5b5fdfd751f8346e0406641157fe4dab43fd04e1`; the downloaded public archive
matches that candidate (SHA-256
`f3ea980045f9d1fb30e9869afce84e0f4c820b998f7ce473788a03b7673723d0`).
This maintenance release uses Go 1.27.5 and x/net 0.64.0 and adds current
source/archived-binary security qualification immediately before publication.
SDK APIs, App versions/ABI, default KasmVNC and native 0.17.6 stay unchanged.
The earlier
[generation-scoped recovery adoption](#adopt-generation-scoped-recovery-core-0178--sdk-0381)
remains applicable to the unchanged SDK.

For 0.17.10, keep your existing view, desired-state, clipboard and audio
integration. Install the accepted immutable Core archive and serve its matching
SDK/Worker/worklet assets together. Reuse the verified published 0.17.6 native
bundle unchanged. Actual downstream host qualification and deployment remain
separately owned.

Published 0.17.9 has known Go 1.27.4 findings; its functional UAT does not
qualify it against the current advisory database. The published 0.17.10
archive was the successor at the time. Its source and all four archived
binaries passed fresh scans before tagging and in the publication workflow.
Retain those time-scoped receipts and recheck against current advisories when
deploying.

Existing runtimes retain their old pinned Core/gateway; a Manager-only restart
does not replace them with the patched executables. After saving work, use the
supported explicit runtime upgrade or a new runtime to select the patched
components, retaining the documented generation, ownership, shutdown and
rollback fences. Verify the actual selected gateway/Core, matching assets and
native manifest. Do not overwrite a pinned release or force process replacement
to align a version label. Project qualification exercised this supported
upgrade with runtime/managed identity, App/profile and HOME preserved, followed
by actual native Viewer painting.

## Adopting native committed text in 0.17.11

The 0.17.11 release pairs Core 0.17.11 with SDK 0.38.2 and a new native component.
On this pair, await `viewer.sendText(text)` before saving or performing other
dependent operations. The result confirms that the local input service
accepted the text. Check the application for delivery when that matters.
A failure or disconnect can leave the outcome uncertain. Ask the user to
check before retrying. Text includes literal newlines and tabs. Use
`viewer.sendKey('Enter')` or `viewer.sendKey('Tab')` for keyboard actions.
Handle the `inputerror` event to surface manual IME commit failures.

Provision the existing IBus/GTK input dependencies and select the verified new
native component. A route allowlist must forward POST to
/remotexapps/{id}/native/text under the existing authenticated Viewer prefix.
Treat the request body as private input and retain the usual same-origin
policy. Start a new runtime or explicitly upgrade an old native session to
obtain the new pin. Application support depends on a focused IBus input
context. Existing pinned components retain their original behavior.
See [Issue #154](https://github.com/woodegg/remotexapp/issues/154) for release
qualification and scope.

Legacy 0.17.10 native sessions can lose the first Unicode character when the
first RFB text stroke coincides with an X11 keyboard-device switch. Select a
committed-text component, then start a new runtime or explicitly upgrade the
affected runtime. Verify the selected component pin and test the first
confirmed character as well as punctuation confirmed before local keyup.
The component that includes [#161](https://github.com/woodegg/remotexapp/issues/161)
also handles an IME that consumes punctuation keydown and delivers confirmed
text while Shift is held. For manual qualification, type two consecutive
full-width question marks with Shift held, then release and press Shift
again. Verify the first and second marks appear once in each cycle. The
native Viewer preserves the browser default for Shift-only keydown in
local IME mode while retaining the raw Shift used by remote shortcuts.
See the [legacy reproduction](https://github.com/woodegg/remotexapp/issues/162).

The published 0.17.12 Kasm component covers both input cases. SDK 0.38.2
and audio Worker protocol 12 remain compatible. Use the paired component
from the release and verify the pin on each upgraded runtime.

## Historical recovery composition context

The following recovery-composition and development notes describe their original
selection. Published 0.17.7 and 0.17.8 status is recorded in their release
records and the current selection above; chronological mechanism notes retain
their original qualification boundaries.

The selected recovery release is **Core 0.17.6 / SDK 0.38.0 / Worker 12**.
Start with the [0.17.6 release and adoption boundary](native-0.17.6-release.md).
It supersedes the older development-readiness labels below for that selected
pair; chronological mechanism/experiment sections keep their original status.
The final archive identity, acceptance and publication are recorded under
[#106](https://github.com/woodegg/remotexapp/issues/106), separately from the
accepted assembled-candidate inputs. Upgrade the matching Core/SDK/native pair;
a Core-only change does not replace existing runtime component pins.

The [0.17.7 development train](clipboard-0.17.7-release.md) currently changes
the legacy X11 gateway's exit handoff only. It keeps SDK 0.38.0, native transport
and integration-intent APIs; no new host adapter method is required for that
correction. Existing runtimes keep their pinned gateway/Core until an explicit
supported runtime upgrade or a new runtime. For legacy sessions, an actual
SAVE_TARGETS-capable clipboard manager is required to confirm persistence of
the cleared empty selection across gateway exit. A Clipman-only manager claim
does not prove that capability; unsupported/unconfirmed persistence is reported
without erasing external history. This train is not yet an accepted release or
a downstream deployment instruction.

Use this guide to move a host application from the Core 0.15 legacy SDK or a
Core 0.16 native integration to the **Core 0.17 series**. For the
Core 0.17.3 / SDK 0.34.0 appearance update, see
[adopt the native panel appearance](#adopt-the-native-panel-appearance).
The host retains file routing, template selection, window and workspace state,
and user consent. The native SDK handles Viewer attachment and recovery.
The [host requirements](native-host-integration.md) define the integration
scope. Verify the workflows in the reference workbench and then in your own
application.

Core 0.17 defaults newly created runtimes to KasmVNC. Provision a verified
server/client bundle before switching the Manager. To continue using TigerVNC
for new runtimes, select it explicitly. Existing runtimes keep their provider
and component pins. See the
[provider rollout instructions](operations.md#choose-the-display-provider).

## Development LightView socket capability

The development LightView App Package 1.0.15 requires the matching Core's
pinned `REMOTEXAPP_APPLICATION_SOCKET` capability. It avoids long state-path
Unix socket failures and permits Core-owned crash cleanup. The host SDK and
LightView JSON protocol do not change: keep using generation-qualified
`session.connections()` rather than constructing a path. Manager restart
preserves old pins; explicitly create or upgrade a runtime to select the new
capability and package. Adopt only the qualified pair. Before rolling Core
back, retire new capability-bearing runtimes with the matching Core. See the
[App Package capability boundary](host-app-package-migration.md#development-capability-short-application-control-socket).

## Choose the exact migration target

The development target is Core 0.17.6 / SDK 0.38 / audio Worker 12 under
[the systematic recovery plan](native-self-recovery.md). It remains an unpublished
development composition. The [exact-candidate snapshot](../tests/native-audio/qualification-dc928fa.md)
records completed engineering measurements; engineering qualification, an
activated final UAT environment and human acceptance are separate decisions.
Initial speaker/mic enables remain
user actions; the host should keep the same live interest and render requested
state rather than resend enables after every connection event. The SDK journal
orders shared off/on, and recovery uses current permission and fresh writer
authorization. Render `microphonePending` as setup/recovery, `actualMic` as
acknowledged delivery readiness, and `microphoneActionRequired` as a browser
block. `connection: 'blocked'` may instead mean current ingress access is needed;
it does not request another mic permission prompt. Pin and reload SDK/Worker/
worklet assets together; the Worker12 / hub10 internal contract requires its matching assets.
Full candidate, fault and resource qualification remains required before adoption.

SDK 0.38 development also reconciles suspended/closed Contexts and failed audio
processors without discarding a still-valid microphone source. Do not recreate
Hosts to repair a graph. Render `actualSpeaker` only as eligible playback graph
and route readiness, with `playbackBlocked` and optional local `contextState` /
`contextReason` for policy/graph diagnostics; physical audibility needs its own
check. Native module/resume/close operations have bounded observation and may
remain quarantined until their real completion. Await disposal and surface
incomplete native retirement rather than reporting successful cleanup. These
changes still require full candidate/fault/resource qualification.


Load the SDK served by the matching Manager's authenticated `/sdk/index.js`,
under its proxy prefix if one is configured. Record the
Core commit and archive SHA-256, served SDK version, native component digest
and enabled App Package versions. See the
[0.17.0 qualification record](https://github.com/woodegg/remotexapp/issues/75)
for the release artifact and its verification.

| Target | Integration entry | Recovery and qualification boundary |
| --- | --- | --- |
| Core 0.15 legacy provider | Release-matched `RemoteXAppManager`, optional Coordinator and `RemoteXAppClient` | Existing TigerVNC/noVNC integration; native features require an explicit migration |
| Published Core 0.16.0 / SDK 0.31.0 | `RemoteXAppHost.open()` → `session.attach()` | Native host baseline; November 3 reference-host UAT is scoped to this baseline; `host.mount()` is absent |
| Core 0.16.1 / SDK 0.32.0 | `host.mount()` → SDK-owned panel/model → `view.release()` | Includes the 0.31.1 lease-renewal fix and the #70 recovery extension |
| Core 0.17.0 / SDK 0.33.0 | Same native entry points and recovery model | KasmVNC default for new runtimes. Optional direct and TURN screen acceleration. `webRTCPath` reports the route after UDP paint |
| Core 0.17.2 / SDK 0.33.0 | Same native entry points and recovery model | The [0.17.2 KasmVNC component](https://github.com/woodegg/remotexapp/releases/tag/v0.17.2) includes independent mouse capture and local viewport fitting. Runtime component pins determine which client is served. |
| Core 0.17.3 / SDK 0.34.0 | `host.mount()` with optional `panelLocale` and scoped CSS properties | Localizes and themes the SDK overlay. The 0.17.2 KasmVNC component is reused by the qualified pair. [Candidate and component identity](https://github.com/woodegg/remotexapp/issues/91) |
| Core 0.17.4 / SDK 0.34.1 | Native host/audio entries plus requested integration recovery | Historical login-header recovery conditions; use the following version for ingress-owned recovery without that extra header. |
| Core 0.17.5 / SDK 0.35.0 | Same native Host, Session and Viewer entries | Published ingress-owned intent recovery and valid buffered microphone admission; awaitable cleanup and bounded Worker clients are added by the later repair candidate. |
| Core 0.17.6 candidate / SDK 0.37.0 | Await Host/audio retirement; worker v6 bootstrap; verified clipboard receipt | Supersedes the unpublished 0.36.0 candidate. Manual unverified writes can return write-accepted. Exact archive, human acceptance and publication remain tracked in #106. |

For the 0.16.1 recovery target, record the **Core commit/archive hash,
SDK version and asset hashes, native component manifest hash and App pins**.
The [November 20 qualification](../tests/kasm-native/RECOVERY-EXPERIENCE-20261120.md)
identifies Core source `89697ec597435330b02880770fc4c4f8252b7f4d` and component
manifest `12fd950b5b31c3c710471f61006ac90ce085d657fbc3b04824fcdda584646804`.
That record covers SDK 0.32.0-dev.1 on the development Core. Verify the formal
archive checksum and see [0.16.1 release qualification](https://github.com/woodegg/remotexapp/issues/72)
for the exact release candidate and acceptance evidence.

**The recovery target requires all three changes together:**

1. Adopt the SDK-owned window recovery flow instead of adding client retry
   timers and lifecycle decision logic.
2. Pair the SDK with its matching Core. Native template launches include a
   `launchIntent`; older strict APIs reject that field. The Core persists a
   principal-scoped reservation before launch to suppress browser transport
   replay. Uncertain outcomes require inspection, never automatic relaunch.
3. Select a new immutable native component containing patch 0025. It fixes
   retained channels and global listeners after Viewer retirement. An SDK/Core
   update alone cannot repair an existing runtime's old component pin.

See the [recovery contract](native-recovery-experience.md) and
[launch reservation limits](native-recovery-experience.md#launch-response-loss-and-transport-retries).
Keep the launch-intent ledger in the Manager's durable state; do not erase it
as routine reconnect or upgrade cleanup.

## Ownership and initialization

Create one `RemoteXAppHost` per authenticated login/server **in each Tab**.
Its `scope` is a non-secret cross-Tab coordination namespace. Authorization remains with the
Manager; a scope is never a credential. Cooperating Tabs use the same login
scope but own separate JavaScript objects. A normal window uses `mount()` in the
recovery target; the returned View owns its Session and Viewer. A background
task still calls `open()` for a separate Session/keepalive interest. A Session
owns a runtime handle, attached Viewers and explicitly acquired audio interests.

The recommended recovery-target window adapter is:

```js
import {RemoteXAppHost} from '/rx/sdk/index.js';

if (typeof RemoteXAppHost.prototype.mount !== 'function') {
  throw new Error('This adapter requires the qualified recovery SDK/Core pair');
}
const host = new RemoteXAppHost({baseURL:'/rx', scope:loginScope});
const view = host.mount(document.querySelector('#display'), {
  templateId:'edge', parameters:{startUrl:'https://example.com'},
});
view.addEventListener('change', () => updateWindowBadge(view.getState()));
view.addEventListener('request', ({detail}) => {
  if (detail.kind === 'authenticate') showHostLogin();
  if (detail.kind === 'help') showOperatorHelp(detail.reason);
});
await view.settled; // First attempt finished; failure may leave an attention panel.
if (view.getState().displayReady) enableWindowTools();
// Bind this callback to actual window close, not workspace hiding.
async function closeWindow() {
  await view.release();
}
```

`loginScope` and the UI functions above belong to the embedding host. Update
tool availability from later `change` events too. Login/account changes retire
the old Host and create a fresh login scope. Use `view.session` / `view.viewer`
only when available, and read them again after `attached`; a replacement can
create new generation-bound objects. Do not call `open()`/`attach()` again for
the same window or cache a retired Session for input/audio actions.

For the published SDK 0.31.0 baseline or deliberately lower-level integration,
the existing entry remains supported:

```js
import {RemoteXAppHost} from '/rx/sdk/index.js';

const host = new RemoteXAppHost({baseURL:'/rx', scope:'workspace-login'});
const catalog = await host.templates();
const session = await host.open({
  templateId:'edge', parameters:{startUrl:'https://example.com'}, keepAlive:false,
});
const viewer = await session.attach(document.querySelector('#display'));
// attach resolves only after current App readiness AND a painted frame.
```

`open()` performs explicit on-attach preparation when necessary and binds the
resulting generation. It does not acquire an audio channel or attach a hidden
Viewer. A lifecycle observer never starts a stopped application. Managed
attachment requires an explicitly running managed target; use the existing
Manager managed-state API for a separate start/stop decision.
The workbench resolves a selected `user-home` template using the current managed
catalog, then calls `host.open({managedId})` for its unique running registration.
The recovery adapter supplies the same explicit `{managedId}` target to `mount()`.
Missing or multiple registrations require explicit selection/configuration;
stopped targets require the separate Start action. `host.open({templateId})`
remains the ordinary App creation API and cannot create user-home desktops.

## Workflow changes for the recovery target

SDK 0.33.0 keeps the `host.mount()` window API introduced in SDK 0.32.0.
Hosts upgrading from the 0.31.0 baseline can qualify that API alongside their
existing `open()`/`attach()` adapter. Use the served SDK and the selected
instance's actual provider when dispatching an attachment.

| Existing host responsibility | Native integration | Retained contract / host change |
| --- | --- | --- |
| SDK loader and capability/version checks | Load the served `index.js`; require `RemoteXAppHost` and the needed Viewer capabilities | Adapt exports and event handling; fail visibly when capability is unavailable |
| Browser window and shared profile | `host.mount(container, {templateId, parameters})`; use the current `view.session` for `actions()` / `invoke('openUrl', {url})` | Keep template singleton/profile semantics. Never replay an uncertain action |
| File-editor window | Map the selected host file on the host backend, then `mount(container, {templateId, parameters:{filePath}})` | Preserve canonical root mapping and editor classification. Manager independently enforces document roots |
| Restoring an editor | Validate saved template/path identity before `mount(container, {instanceId})` | An instance ID alone is insufficient proof that it represents the selected document |
| Managed desktop | Resolve the intended registration, then `mount(container, {managedId})` | Respect desired/observed state, HOME and explicit stop. Never create a user-home desktop through an ordinary template launch |
| Connection mask and recovery dialogs | Default View panel, `change` and `getState()` | Five states and SDK-owned actions replace client recovery orchestration; `settled` alone is not readiness |
| Hidden workspace/window | Retain the View and DOM Viewer; blur inactive input | Hidden is not closed. Deliberate unloading needs separately retained interests and fresh attachment/consent; keep the existing lower-level path if the host needs that control |
| Background agent/task | A separate `host.open({instanceId, keepAlive:true})` handle | Closing a window cannot release the task's interest. Generation invalidation ends its authority |
| Close window | `view.release()` | Releases this window's owned Session/Viewer/audio interests; does not stop a shared App or release a separate background task |
| Close-and-stop editor | Explicit stop through the current `view.session`, then `view.release()` | Keep the separate user decision and pinned shutdown policy. A stale generation cannot stop its replacement. Do not force automatically |
| Text/shortcut injection | `viewer.sendText(text)` / `viewer.sendKey(key, {modifiers})` | Await text submission on SDK 0.38.2; key controls remain synchronous RFB. Validate the receipt target and check the App when delivery matters. |
| Clipboard prompts | `configureClipboard`, `requestClipboardPermission`, manual directional actions | Replace legacy prompt/offer UI. Explain auto/manual/off, focus ownership, permissions and verified recovery |
| Speaker/microphone | Prepare `session.audio()` when the current Session is ready. Call `setSpeaker()` or `setMicrophone()` from the user's click | The host can initialize in the background and expose a single click for either direction |
| Agent control endpoints | `session.connections()` and a trusted local executor | CDP, BiDi, UNO and D-Bus stay distinct, loopback-only protocols. Revalidate generation before control |
| Logout | `await host.logout()` | Release this host's windows/tasks and retire the authenticated audio login epoch |

The Manager owns the current native text service. Embedding hosts call the
served Viewer and use its submission result. Keep one clipboard and IME
controller per Viewer. The legacy provider exposes its own input socket and
remote-caret contracts.

Closing a window only releases its references. Explicit App stop follows the
pinned package shutdown contract: several shipped editor packages deliberately
terminate the process without saving. The host must tell the user to save first;
it cannot infer an unsaved-document veto from an editor name. A package that
reports a veto remains blocked unless an independently authorized force is used.

## Native input and display

`sendText()` accepts non-empty UTF-8 text up to 4096 bytes per submission.
The committed-text component preserves newlines and tabs as text. Older
components transmit those characters as Return and Tab. Unsupported control
characters and unpaired surrogates are rejected before any write.
`sendKey()` accepts a single
printable Unicode character or Enter, Tab, Escape, Backspace, Delete, Insert,
Home, End, PageUp, PageDown, Arrow keys, Space and F1–F12. Modifiers are Control,
Shift, Alt and Meta. Chords release only their own modifiers in reverse order.

Input rejects a disconnected/read-only Viewer, stale ownership, an aborted
signal, held human keys, active IME composition, pending native paste/keyboard
events or excessive queued socket traffic. A returned `submitted` receipt names
the instance, generation and connection epoch; it is **not an application ACK**.
Transport failure during submission is uncertain. Reconnect never replays input.

`configureDisplay({scale:true, resize:true})` requests native resize only when
the template permits it. `flushResize()` asks the component to apply its current
container size; actual dimensions remain observable in `getStats()`. Two
resizing Viewers share one remote framebuffer, so a host should select one
resize owner and use scale-only secondary windows.

`session.attach(container, {readOnly:true})` requires paired component and Core
support. Its immutable one-use grant selects a server filter that rejects keys,
pointer events, clipboard writes and desktop resize. Display negotiation,
per-client codec limits, statistics and optional UDP remain permitted. This is
an attachment restriction, not a new account/tenant role: an authenticated user
with existing write authority can deliberately create another writable Viewer.
It does not confer read-only access to separate Manager or audio APIs.
The high-level equivalent passes `{readOnly:true}` as the third argument to
`host.mount(container, target, options)`; it uses the same enforced Viewer policy.

All new Core native connections use generation/component-qualified, renewable
grants, including WSS-only components. Old Core builds lacking this capability
cannot promise server-enforced read-only attachment. There is no silent downgrade.

## Adopt generation-scoped recovery (Core 0.17.8 / SDK 0.38.1)

This maintenance pair is [published and owner-accepted](reconnect-0.17.8-release.md).
Adopt its matching Core/SDK archive; retain the published 0.17.6 native bundle.


[Issue #140](https://github.com/woodegg/remotexapp/issues/140) corrects native
reconnect and the high-level recovery view after an idle-stop/start cycle.
A healthy current generation may retain a prior generation's shutdown record.
SDK 0.38.1 ignores only proven older history when checking reconnect eligibility,
readiness and offered actions. Current/future/unknown or malformed non-cancelled
shutdown still vetoes recovery. Explicit cancellation retains its prior meaning.

Adopt the new served SDK and its matching generated assets as one release.
Existing `RemoteXAppHost.mount()`, low-level Viewer options and public types do
not change. Do not delete shutdown history, restart Apps to clear it, or add
host-side retry loops. Automatic reconnect remains on the same original
runtime/generation/component; a different generation requires the existing
explicit reattach flow. A rejected grant, logout, disconnect or disposal still
stops recovery. The native bundle and App versions remain unchanged.

Qualify an actual idle stop/start followed by a display disconnect, verify a
new frame without reload, and verify current-generation shutdown and revoked
authority remain blocked. See the [release contract](reconnect-0.17.8-release.md)
for exact-candidate acceptance; source version alone is not a deployment record.

## Connection recovery

Core 0.17.5 / SDK 0.35.0 changes automatic reconnect and integration intent as defined
in [integration intent recovery](integration-intent-recovery.md). Host automatic
reconnect continues in bounded bursts with a 30-second cooldown. An explicit
finite retry-policy object retains its budget. The historical bounded-only and
consent-reset descriptions below apply to earlier SDK versions.

The recovery development pair incorporates the SDK 0.31.1 fix, applying the
configured bounded native reconnect policy to transient
lease-renewal failures as well as display disconnects. A renewal HTTP request
has a ten-second deadline. A transient renewal failure keeps a healthy channel within its last confirmed
absolute grant window, with single-flight delays of 1, 2, 5 and capped 10 seconds,
clipped to actual expiry. A failed request never extends that window. On expiry,
a lost channel or HTTP 410, reconnect obtains a fresh authenticated descriptor
and grant for the same running App generation/component; it never reuses an
expired token, restarts the App or replays input/actions. The server retains its
20-second renewal schedule and 90-second grant lifetime.

Explicit authorization/generation rejection stays terminal. Disconnect,
dispose, logout or runtime release cancels recovery. After `reconnectexhausted`,
show an explicit reconnect action. A direct `RemoteXAppNativeClient` keeps
`reconnect:false` by default; `RemoteXAppHost` uses its configured reconnect
policy. Clipboard consent resets on connection replacement. A display-only
reconnect preserves separately held audio according to the audio contract;
runtime replacement retires old-generation interests and never silently
reopens microphone capture.

With `mount()`, use the default panel or render `getState()` with `{panel:false}`.
The five states are `connecting`, `ready`, `recovering`, `attention` and `closed`.
Custom controls call the current `run(action.id)`, `confirm(confirmation.id)` and
`cancelConfirmation()`; do not recreate action admission or persist action IDs.

| Condition | SDK/Manager behavior | Embedding-host responsibility |
| --- | --- | --- |
| Transient display/renewal outage | Bounded same-generation reconnect with fresh authority | Display current state/stats; retain the window |
| Authorization loss or exhausted retries | Attention; no implicit credential reuse or budget reset | Route login/help requests and let the user choose an offered action |
| Empty eligible managed failure | Manager may recover; a replacement needs an explicit verified reattach | Use the panel; do not silently bind an old Session to a new generation |
| `session-populated-or-unknown` | Preserve potentially live applications; recheck cannot kill or bypass policy | Explain the blocker and offer operator help |
| Confirmed restart | Fresh identity/generation checks and normal shutdown admission | Let the SDK explain the shared-runtime/unsaved-work impact; no implicit force or upgrade |
| Lost create/restart/action response | Observe and report uncertainty; no automatic replay | Inspect the outcome; never guess the new App or generate a replacement launch to hide the error |

Remove duplicated retry timers, grant renewal, legacy readiness inference and
per-window repair state machines from the native adapter. Keep authentication,
template/file mapping, window restoration and normal App stop policy. Neither
the SDK nor a recovery button hot-repairs borrowed buses or ambiguous processes.

## Adopt the native panel appearance

For Core 0.17.3, load the served SDK 0.34.0 and keep the existing mounted-window
adapter. Use the host's current language when opening a window. Subscribe each
window to the host locale while its View is mounted. Apply the host's theme
through CSS on the mount container or an ancestor.

```js
function mountRemoteWindow(container, target, appearance) {
  container.classList.add('remote-window-display');
  const view = host.mount(container, target, {
    panelLocale: appearance.getLocale(),
  });
  const unsubscribe = appearance.subscribeLocale(locale => view.setPanelLocale?.(locale));

  return {
    view,
    async close() {
      unsubscribe();
      await view.release();
    },
  };
}
```

`appearance` stands for the host's preferences store. Bind `close()` to
closing the window. A hidden workspace can retain its View and receive the
same preferences as a visible window. Map CSS tokens on the mount container
and let inherited values update when the host theme changes.

```css
.remote-window-display {
  --remotexapp-recovery-font-size: var(--window-text-size, 15px);
  --remotexapp-recovery-background: var(--window-surface, rgba(15, 23, 42, .96));
  --remotexapp-recovery-foreground: var(--window-text, #e5edf6);
}
```

Set the control fill, text, border and focus tokens if the host uses a
different control palette. See the
[SDK appearance contract](browser-sdk.md#native-connection-and-recovery-panel-appearance)
and [the complete token list](recovery-panel-appearance-proposal.md#theme-contract).

Use `en` or `zh-CN` for the first two language catalogs. Locale variants
are normalized by the SDK. Omitting `panelLocale`, or clearing it with
`view.setPanelLocale()`, restores the default display. The optional method call
allows the same host adapter to load SDK 0.33.0. The host localizes its title,
footer status line and other window chrome through its own UI. Hosts with
`panel: false` own the panel copy and render the existing recovery snapshot.

For this appearance update, the tested pair uses the published
0.17.2 KasmVNC component. Stage Core 0.17.3 and its SDK assets, then verify the
served version on a freshly loaded host page. Continue to use the 0.17.2
component pin for compatible existing runtimes. Test UI rollback by disabling
the host locale and theme mapping, then reload the host page with the default
panel configuration.

Start in `/sdk/recovery.html` under the authenticated Manager prefix. Choose a
language, palette and font size before opening a test App, open a second
Viewer, and give it a different appearance. Disconnect one Viewer, switch
locale and theme on its panel, then retry and verify a fresh frame on the
same generation. On a disposable App, open and cancel a restart confirmation.
Check keyboard focus, large type, narrow panes and whether the warning remains
readable at 200% browser zoom. Repeat the same checks in the embedding host
and record that acceptance separately.

## Audio, clipboard and transport

An audio interest alone does not open transport. At least one session must
enable speaker or mic. Different sessions have independent switches; multiple
Tabs of the same session share its desired route, with explicit playback/capture
ownership. Removing a display does not remove its separately retained audio
interest. Capture cannot silently restart after a failure.

In an embedding host, obtain the audio interest in the background when the
current Session becomes available. Keep both switches off by default and show
a loading or retry state until the interest is ready. Invoke
`interest.setSpeaker(enabled)` or `interest.setMicrophone(enabled)` directly
from the corresponding user click. Preparing the interest leaves playback,
capture and the audio WebSocket idle. The first enabled switch starts the
shared connection. On generation change, discard the old interest, prepare
the new Session's interest and require a fresh microphone action. A late
preparation result for a closed window must be released.

Native clipboard supports plain text, HTML and PNG within the component's
aggregate limit. The new rich component advertises 10 MiB, older rich
components advertise 2 MiB, and text-only pins advertise 64 KiB.
Read `getClipboardState().maxBytes` to display the current limit.
It excludes file/folder transfer. Automatic directions require explicit opt-in
and browser permissions; only the active Viewer synchronizes. Empty local reads
preserve the remote clipboard, and conflicts remain visible rather than guessed.

Optional UDP changes screen delivery. WSS still owns the display connection and
control/input path; audio retains its independent multiplexed transport. The
0.16 deployment model uses an operator-supplied endpoint catalog and host
forwarding. In 0.17 the [WebRTC routing modes](native-webrtc-routing.md)
automatically allocate a listener from the Manager's configured range. TURN
lets multiple containers on a shared private relay network reuse the same
range. Relay deployment, peer access and host firewall rules remain the
deployment owner's responsibility. SDK 0.33.0 exposes the observed
`webRTCPath` of `direct` or `turn` only while actual UDP display is active.
Display stats distinguish actual painted UDP from WSS, active RTT probes,
bandwidth counters, paint FPS and scoped display-block loss. Missing/stale values
are unavailable, never fabricated zeroes.

## Deployment-owner rollout and rollback

On Ubuntu, install `x11-utils` so the Manager can use `xdpyinfo` for display
readiness. For the LightView template on Ubuntu 26.04, provision the
distribution-specific LightView v0.1.13 host binary and verify its checksum.
Earlier candidates used `lightview@1.0.13`. The development train selects
`lightview@1.0.15` with the matching Core capability described
[above](#development-lightview-socket-capability); do not upgrade the package
alone on an older Core. See
[host dependencies and LightView](dependencies.md#must-have-when-the-corresponding-app-is-installed)
and [Ubuntu preparation](dependencies.md#ubuntu-2404--2604-preparation).

1. Inventory Core/SDK/component/App identities and the actual provider, runtime
   generations, active Viewers, managed intent and document/profile owners.
   Snapshot compatible state and persistent data; retain the previous artifacts.
2. Stage the matched Core/SDK and the selected native component in separate
   immutable directories. Preserve their manifests, hashes and corresponding
   source. For the 0.17.3 appearance update, reuse the verified 0.17.2 component.
   Do not overwrite an installed component or bypass a mismatch with cached
   browser files. Reload host documents after changing the served SDK.
3. Update the authenticated proxy's SDK asset graph and, where it serves native
   assets, its component-digest allowlist. Keep old mappings while old pinned
   runtimes remain. Verify served hashes and real browser paint: the November 20
   deployment initially failed because the edge still allowed only the old client.
4. Restarting Manager adopts compatible runtime pins; it does not update them.
   After saving work and reviewing all affected windows, inspect
   `getRuntimeVersions()` and perform an eligible same-profile
   `upgradeAndRestartInstance()` with fresh `sessionGeneration` and
   `targetRevision`, following the [upgrade API](runtime-upgrade-api.md).
   The recovery panel's ordinary Restart action is not this upgrade operation.
   Never calculate the next generation or automatically retry an uncertain POST.
5. Migrate display providers one runtime at a time, after saving work and closing
   its Viewers. Start with WSS and verify the actual instance reports
   `displayProvider: "kasm"` and paints a fresh frame.

   - **Ordinary Apps.** Stop the old runtime and wait for it to stop. Open the
     same template with the original parameters. Retain its `profileRef`
     wherever the App uses a persistent profile.
   - **Managed desktops.** Retain the registration, `managedId`, Unix user and
     HOME. Set the registered desktop's desired state to `stopped` using the
     Console or managed-instance API. Wait for an observed `stopped` state
     and completed runtime teardown, then set the desired state to `running`.
     Resolve any unsaved-work or shutdown veto before proceeding.
   - **Previous UDP deployments.** Compatible WSS Kasm runtimes with no UDP
     lease can be adopted with the same pins and generation. Retire old
     catalog-backed UDP runtimes before installing 0.17. A registration that
     pins an old UDP slot needs the specific
     [legacy-slot migration](native-webrtc-routing.md#migration-and-rollback).
     For direct UDP or TURN, the deployment owner sets the selected listener
     range, routing and firewall rules.
6. Verify current pins, managed intent, fresh frames, input/file readback,
   consented clipboard/audio and cleanup through the reference pages, then the
   real embedding host. For rollback, stop affected native runtimes with a
   compatible Core and use a verified compatible state/profile snapshot. An old
   Core must not read unsupported native schemas; restoring binaries alone does
   not roll back documents or migrate state.

These are handoff instructions for the deployment owner. Repository publication,
local reference-host UAT and downstream deployment are separate operations.

## Reference host and remaining acceptance

Open `/sdk/host.html` under the authenticated Manager prefix. The workbench uses
public SDK APIs for catalog/parameters, existing and managed attachment,
workspaces, duplicate windows, unload/restore, background ownership, native
input, clipboard, audio and actions. It exports content-free observations;
its export explicitly says `acceptance: not-evaluated`.

The host must still supply its own file picker/backend mapping, application
selection rules, durable window restoration, permission UX and trusted Agent
executor. The standalone workbench does not substitute for downstream product
acceptance. Exact candidate qualification and the consolidated UAT checklist
are recorded in the [candidate evidence](../tests/kasm-native/NATIVE-HOST.md)
and [single UAT checklist](../tests/kasm-native/NATIVE-HOST-UAT.md) for Issue #57.

For Core 0.17, use both `/sdk/host.html` and `/sdk/recovery.html` under the same
prefix. Verify the version and provider, discover templates through
`GET /api/templates`, exercise ordinary App and managed-desktop opens, then
check input, clipboard, audio with explicit consent, reconnect and window
release. If the deployment enables WebRTC, confirm the expected
`webRTCPath` after UDP paint and verify WSS fallback. Repeat the relevant
workflow in the embedding application and record its result separately.
The [0.17.0 qualification record](https://github.com/woodegg/remotexapp/issues/75)
tracks the exact release artifact.

For the earlier recovery qualification, use `/sdk/recovery.html` under the same prefix.
The [November 20 results](../tests/kasm-native/RECOVERY-EXPERIENCE-20261120.md)
record 24 fault modes, default/custom panels, multi-Viewer isolation, protected
managed recovery and resource cleanup on the exact development pair. Earlier
375-check legacy evidence is separately identified; it is not relabeled as that
pair. Physical IME/audio devices, a new long soak, WAN loss/MTU and OOM/CPU
starvation remain outside that qualification.

The host migration is complete only after its own file/template routing,
managed selection, workspace/window/task ownership, recovery actions, logout,
clipboard/audio consent and generation-qualified controls pass end to end.
**Reference-page automation and the previous 0.16.0 UAT do not constitute
acceptance of either this recovery extension or the downstream adapter.**


## Adopt 0.17.5 integration intent recovery

Use Core 0.17.5 with its served SDK 0.35.0. Keep the existing pinned KasmVNC
component; this release changes Manager-served SDK behavior and requires no
Kasm runtime upgrade. The 0.17.4 component provides the 10 MiB clipboard limit.

The ingress continues to authenticate public requests. An additional
-audio-login-header is optional for recovery. The SDK uses fresh accepted grants
for the same runtime generation. Existing optional identity-change metadata is
still honored. A host switching accounts calls host.logout() before replacing
its binding.

Keep the same live Viewer and audio interest during transient outages. Host
reconnect:true continues in bounded bursts with a 30-second cooldown; an explicit
policy object retains a finite budget. Explicit disconnect/release/logout ends
recovery. Never enable integrations again from reconnect listeners.

Render route.requested.speaker and route.requested.microphone as switch values.
Use actualSpeaker, actualMic, playbackBlocked, microphoneActionRequired and reason
for activity and status. Existing speaker/mic fields remain available; mic tracks
eligible capture while requested.microphone survives ended capture. A still-live
microphone can resume within 12 seconds, while expired or retired capture needs a
user action. Recovery never opens getUserMedia automatically. A fresh page starts
with integrations off.

The SDK uses SharedWorker protocol v5. Retire old SDK tabs as part of adoption
so their old audio owner cannot temporarily occupy the shared channel. Per-App
speaker and mic switches and last-reference cleanup keep their existing scope.

Rollback selects the retained Core/SDK pair. This release changes no durable
runtime schema or component pin. Reopen the host page after switching the served
SDK to obtain its matching worker and initialize integration choices explicitly.
See [architecture and tests](integration-intent-recovery.md).

### Buffered microphone delivery

The 0.17.5 audio burst fix ([#102](https://github.com/woodegg/remotexapp/issues/102))
removes the server's binary arrival-rate disconnect. A network backlog of valid
microphone frames no longer closes every speaker/mic route on the shared WSS.
The 0.17.5 five-frame microphone queue drops old PCM. Keep using served SDK
0.35.0, the same intent APIs and the pinned Kasm component; no new host option,
port mapping, heartbeat or queue setting is required. Qualification binds this
fix to a new exact candidate, not the earlier 0.17.5 candidate. Verify continuous
speaker output and the requested microphone target during buffered ingress,
then repeat foreground/background recovery and explicit off.

## Adopt 0.17.4 audio recovery

Use Core 0.17.4 with its served SDK 0.34.1. Keep the existing
`session.audio()` handle and call the speaker and mic methods from user
gestures. Remove host code that disposes and reacquires the entire audio
controller for a Manager restart or worker failure. Render the desired
`speaker` separately from `actualSpeaker`, and offer an explicit play action
when `playbackBlocked` or `speaker-action-required` is reported. A failed
worker channel can rebind automatically for previously enabled speakers when
the Manager proves login continuity. Offer an explicit action if the browser
requires playback activation or the login lacks that proof. A short transport outage can restore a live microphone under the same verified
login and route ownership. An ended capture requires explicit activation.

Display and audio snapshots expose optional `lastDisconnect` records with a
reason, timestamp, optional HTTP status and observed recovery time. Keep
showing the latest record after recovery. A transient Viewer lease retry can
preserve the original Viewer when it finishes within the granted lease.

Enable automatic speaker recovery at the trusted reverse proxy only when it
can supply a verified login-session identifier as described in the
[audio contract](native-audio.md#authentication-and-protocol). Application
window and Viewer integration use the same APIs.


### Integration continuity

Core 0.17.5 / SDK 0.35.0 follows the
[integration intent recovery contract](integration-intent-recovery.md).
An ingress login-session header is optional for transient recovery. Keep the
same logical Viewer and audio interests, and let the SDK obtain fresh grants
for the existing runtime. Render audio `requested` separately from
`actualSpeaker` / `actualMic`; `microphoneActionRequired` preserves an enabled
request when capture needs a user action. Call logout before switching accounts.
The following login-header conditions describe the Core 0.17.4 contract.

The SDK separates requested clipboard directions from current activity.
Render requested settings as the controls' values and use phase and activity
to show paused, recovering and permission-required states. Keep using the
same live Viewer across a transient interruption. When the Manager verifies
the same login, component pin and session generation, the Viewer restores
settings after focus and accepts only fresh offers. On a 10 MiB component,
make sure the reverse proxy and any native message filter accept that size
plus protocol framing in both directions. The trusted ingress uses
the existing `-audio-login-header` setting to provide verified per-login
continuity for both clipboard and audio. An installation without the header
requires fresh clipboard and microphone activation after channel loss.

A live microphone track can survive up to 12 seconds of transport recovery.
The SDK pauses the capture worklet's delivery during the outage and discards
frames from the old route. Playback uses the existing shared audio channel.
Browser capture retirement, worker replacement, explicit off and logout
end microphone recovery. A new Viewer or a new runtime requires fresh consent.

### Display keepalive

The SDK now schedules a per-Viewer RFB Fence heartbeat over WSS every 15
seconds. An embedding host can use the default through `host.mount()`. Set
`heartbeatIntervalMs` in the Viewer options passed to `host.mount()` or
`session.attach()` to choose a different interval. Use `0` to stop the
automatic SDK heartbeat for that Viewer. Remove any separate host timer
calling `measureLatency()` solely for keepalive. Existing on-demand
measurements and statistics can use the same SDK methods.

The browser must be able to run the Viewer. On wake the SDK attempts one
overdue probe, then resumes its schedule. Continue showing reconnect
state and the last disconnect reason. For the option bounds and protocol
details, see the [browser SDK reference](browser-sdk.md#native-viewer-heartbeat).


## Adopt awaitable audio cleanup (Core 0.17.6 / SDK 0.36.0)

Issue #104 fixes native Worklet retention after repeated Host retirement.
Adapters already awaiting `host.dispose()` or `host.logout()` keep their call
shape; the SDK now joins audio retirement internally. Replace fire-and-forget owner cleanup with `await host.dispose()` or
`await host.logout()` before considering the owner fully released. Direct audio
owners use `await audio.dispose()`, which now returns `Promise<void>` instead of
`void`; ignored return values remain usable for unload best effort. Repeated
calls join the same operation. Handle rejection as incomplete cleanup, without
reopening audio automatically. Capture stops and pending permission is fenced
synchronously when cleanup starts.

Do not patch Worklets, close SDK internals or add embedding-host timers to implement this.
Continue expressing speaker/microphone intent through the current public
controls. An individual window/session release must not dispose the shared
Host while other windows still use it. No Manager options, Pulse packaging,
UDP/TURN mapping, ingress authentication, worker protocol or Kasm component
change is required. Serve the new SDK and Worklet from the same Core artifact.
See [audio retirement](native-audio.md#awaitable-audio-retirement-sdk-036).


## Adopt bounded Worker owners and clipboard receipts (SDK 0.37)

The Core 0.17.6 repair candidate pairs SDK 0.37.0 with audio worker protocol v6
(#110/#111/#112). Earlier unpublished 0.36.0 candidates are not this pair. Serve
the SDK, Worker and Worklet from the same archive; refresh deployment-owned
asset pins and retire old SDK owners/tabs during adoption. Do not patch worker
names, add host retry loops or terminate the shared worker on window close.
Continue awaiting Host/audio disposal as described above.

The SDK reuses one native Worker bootstrap per document/Manager/generation;
each Host still owns independent logical audio interests. A small inert
bootstrap remains for that document's lifetime. All off releases the media WSS
and capture; another Host/tab's audio is not ended by local owner disposal.

Also select the new immutable native client component containing #115's
adapter-owned input-listener cleanup. Older component pins can retain retired
RFB buffers through a browser-retained detached keyboard input even when audio
and Worker counts are bounded. A Core/SDK refresh does not replace those pins:
use the supported runtime component upgrade/recreation path and verify the
new manifest digest. No host event-listener patch or forced browser GC is
required. Exact component qualification remains tracked in #106/#115.
If the deployment ingress pins native decoder assets, install and trust the
new component digest there too. Retain decoder pins required by existing
runtimes; a Manager default change alone does not update that external list.

Automatic clipboard copied-to-local now means verified readback, including a
browser-local receipt for rich normalization where supported. If readback is
empty, stale, unrelated or unverifiable, phase is clipboard-uncertain, requested
modes remain intact, and the SDK does not overwrite the clipboard again. Present
that phase as attention required; let the user choose the source using the
existing explicit copy/paste controls. Do not reset intent or blindly retry.
Without custom receipt support, exact readback can still succeed; transformed
rich content that cannot be tied to its write stays uncertain.

`copyClipboardToLocal()` returns copied-to-local only when read permission was
already granted and verification succeeds. Otherwise its ordinary browser write
can return write-accepted: admission without verification, not proven delivery.
The SDK does not prompt for new read access during that manual action. Render
write-accepted as unverified rather than success. Real browser/OS focus and
clipboard synchronizers remain environment prerequisites; SDK state is not a
substitute for actual paste/readback testing.

Wayland qualification explicitly separates **browser readback** from
**native App delivery**. A reproduced no-SDK and served-SDK control showed
matching browser reads while the compositor still had no selection; a native
compositor pointer event admitted subsequent writes. CDP focus or injected
browser clicks alone did not provide that admission. Hosts automating a remote
browser must use its native input path and verify a real native paste; the SDK
cannot infer or bypass the compositor's input state. This does not change SDK
0.38.0 APIs or justify clipboard rewrite retries. See the
[Wayland controls and original-report limits](../tests/kasm-native/WAYLAND-CLIPBOARD.md).

For the explicit TigerVNC/noVNC path, Core 0.17.7 serializes Clear against
new external copies and attempts bounded empty-selection persistence on exit.
Reliable standard persistence requires the actual `CLIPBOARD_MANAGER` owner to
support `SAVE_TARGETS`. Tested Xfce composition confirms the handoff when
`xfsettingsd` starts first; starting it after Clipman does not establish that
ownership. Unconfirmed handoff is reported and exit remains bounded; external
history is not erased. This legacy fix changes neither SDK calls nor the
Kasm-native clipboard transport. See the
[manager-order regression and support boundary](../tests/clipman-replay/README.md).

The current SDK 0.38 development graph repair is not ready for adoption.
The earlier Context-only replacement has a reproduced native-retention defect;
connected sound and `contextState: 'closed'` do not accept resource cleanup or
the complete release. Keep the
[current qualification scope](native-self-recovery.md#owned-graph-execution-environment-sdk-038-development)
with the version decision.

The subsequent SDK 0.38 development graph-realm implementation supersedes that
failed Context-only teardown. The SDK owns a same-origin, hidden audio execution
environment; intent, media transport and permission/capture ownership stay in
the parent. Recreating a graph does not require recreating a Host or another
microphone prompt. Permit the SDK's same-origin child execution and delegated
playback in the embedding policy; it introduces no new origin or login endpoint.
Always await cleanup and distinguish a recovered owned-realm termination from
an unproven missing ACK. Scoped real Context replacement/native retirement now
passes; full policy/mixed-fault/long-duration/candidate qualification is still
required. Do not adopt this development tuple as a formally qualified release.

SDK 0.38 development also releases an audio interest when its exact runtime
generation is authoritatively retired. The host must acquire a fresh interest
for a newly opened runtime, rather than reuse that released handle or repeatedly
enable it. SDK/Worker own retirement propagation, local replay cancellation and
late microphone fencing; the host does not need another recovery loop. Other
live runtime interests remain independent. A
[scoped new-Manager control](../tests/native-audio/results-new-manager-recovery-20261128.json)
now verifies actual stop, old-target HTTP 410 and Worker rebind without disturbing
another capture route, along with cookie/service/access recovery and observed
identity-change fencing. Complete fault, long-duration and final-candidate
qualification remain pending; this is not an adoption-ready formal tuple.

## Adopt conditional clipboard admission (SDK 0.38 development)

KNC-013 closes a separate passive-upload race: an X11 copy may change the
destination before its remote offer reaches the browser. SDK checks alone cannot
make that upload atomic. A new immutable `kasm-wss-clipboard-v4` or
`kasm-routed-udp-clipboard-v4` server/client pair compares the observed destination
revision before native mutation. Core understands those protocols; runtime
`nativeClipboard: 'rich-v2'` still means text/HTML/PNG with a 10 MiB aggregate cap.
Restarting Manager alone adopts the existing component pin. Explicitly upgrade
or recreate the runtime to use the new pair, following generation fencing.

The host continues requesting clipboard directions through `configureClipboard`.
`capabilities.clipboardConditional` and `getClipboardState().ordering`
(`ready`, `waiting`, `unavailable`, `unsupported`) describe native ordering support/readiness.
Render requested and effective directions separately. With an older component,
requested automatic upload has effective `manual`; automatic download and
explicit copy/paste source choices remain available. The host does not implement
revision tracking, retries or another clipboard transport.

`clipboard-conflict` preserves the remote copy and asks for an explicit source
choice. `clipboard-uncertain` means the outcome cannot be proved and is not
replayed. A native admission acknowledgement proves neither application paste
nor browser/OS clipboard delivery; actual readback remains part of qualification.
`submitting` exposes a pending native transfer. Its size-based 10–50 second
budget is separate from five-second browser I/O. A timeout remains uncertain and
is not retried as another copy. Blur/freeze/off cancel pending paste keys and
resume establishes a fresh focused baseline. The existing browser-local receipt, permission, focus and normalization rules
remain. This implementation and its full native/long-duration/candidate gates
are still in development; do not treat it as a published adoption tuple.

## Development audio ownership follow-up (SDK 0.38)

The current development SDK keeps duplex PCM, delivery acknowledgements and
consumed credits on direct Worker/Worklet MessageChannels. The host still owns
its UI and declares speaker/microphone intent through the existing interest.
Do not add a reconnect loop, resend enabled switches from Viewer events, or
implement media-port and Worker-generation management in the host. Show requested
intent separately from effective delivery and required action; a connected mux
alone is not proof of sound or microphone delivery.

Native bootstrap construction now uses an SDK-owned same-origin hidden child
realm, in addition to the graph execution realm. The parent retains permission,
capture source, logical audio channels and cancellation authority. Retiring an
obsolete native client does not terminate another document's SharedWorker or
remove another live logical owner. One healthy inert bootstrap remains reusable
until document retirement; exhausted metadata retains retry limits rather than
creating unlimited replacement names.

Use SDK, Worker and Worklet from the same immutable archive and refresh the
embedding document when adopting it. Replacing scripts in a live document does
not retire an older SDK's permitted inert native client. Allow the SDK's existing
same-origin child execution and Worker policy; no new origin, public port or
login header is introduced. The host must not remove the SDK-owned processing
and connection frames as part of its window UI cleanup; release its SDK handles
and await Host disposal instead.

[Single-document native retirement](../tests/native-audio/results-bootstrap-realm-recovery-20261128.json)
and [two-document recovery](../tests/native-audio/results-bootstrap-multidoc-recovery-20261128.json)
pass for their exact development artifact. They do not qualify repeated resource
bounds, all fault classes, long-duration/stress behavior or a formal adoption
release. The host's integration acceptance and physical-device checks remain
separate; the final immutable tuple and one complete UAT are still pending.


### Pending audio acquisition recovery (SDK 0.38 development)

Use the Host Session's audio acquisition directly. The SDK maintains bootstrap
recovery and cancels pending work when that Session is released; the host does
not await a separate `ready` attempt or add a retry loop. Low-level integrations
can pass an AbortSignal to `audio.acquire(instance, {signal})` and must release
the returned interest. A cancelled registration cannot return a late handle or
open capture. Requested off and runtime/authority retirement still win during
retry. Module-loading failure uses bounded backoff while unknown/hung Workers
retain their strict bootstrap budget. This is a development adoption contract;
complete native and long-duration qualification and formal publication are
pending in #119/#118.


### Writer conflict and retained microphone intent (SDK 0.38 development)

Render the requested switch separately from effective delivery and conflict.
A denied new writer does not acquire a device. If a previously authorized source
is still valid and its owner remains requested, contention can disable its track
and delivery while retaining that source. The SDK automatically retries current
writer authorization; a later release resumes a fresh delivery fence without a
host enable loop. Explicit off, release, permission loss or owner retirement
still stops the source. Independent browser profiles are separate coordination
scopes and the server permits one writer per remote domain. Do not turn requested
intent off merely because `actualMic` is temporarily false. See the
[actual independent-profile proof](../tests/native-audio/results-writer-contention-20261128.json).

### Partial off during capture recovery (SDK 0.38 development)

Keep using the same explicit boolean intent APIs. Subscription retirement is an
SDK/server responsibility; the host does not add a cleanup loop or turn off
healthy targets to repair a failed one. The SDK must unsubscribe an off or
unavailable target even when source retirement has invalidated its route cache.
It retains that obligation until acknowledgement or connection retirement.
An off switch and `actualMic:false` alone cannot prove the remote writer is gone.

Include this functional sequence in adoption testing: enable microphones for A
and B, close A's microphone while B remains requested, wait for B's automatic
capture recovery, and verify fresh remote B audio while A stays silent. Also
cover device loss followed by off, unavailable A with healthy B, and a failed
unsubscribe followed by recovery. No new host API, public port or login header
is needed. This remains part of the unqualified development train; use the
eventual exact published tuple rather than an earlier release with the same
feature name.


### Failure diagnostics and lifecycle ownership (SDK 0.38 development)

The SDK owns rejection cleanup as well as successful handle cleanup. A host may
keep a failed-operation Promise or error for its UI; it must not need to clear
those references or trigger GC to release SDK ports. The development repair
preserves diagnostic name/message/code/status and primitive stack text while
detaching native callback frames and arbitrary internal references. Use the
documented diagnostic fields rather than error object identity or undocumented
properties. No additional host recovery/cleanup loop or permission call is
required. This behavior still awaits exact repaired-artifact and final release
qualification under #119.

### Automatic multi-Manager audio isolation (SDK 0.38 development)

Keep supplying the normal same-origin Manager `baseURL`; no additional setting
is needed. Worker 11 automatically sends/verifies that canonical public base as
the audio namespace. Cookie selectors, public paths and correlation are isolated
even when separate containers have identical internal state/listen settings.
The existing trusted ingress authenticates requests; the namespace is not a
credential or another login requirement.

Deploy Core, SDK, Worker and Worklet from one exact archive and refresh cached
assets together. New coordinator names and bootstrap registry 10 isolate old
Worker 10 implementations/reservations. The new SDK requires the matching Core's
namespace echo; do not mix it with a legacy server. Legacy paired clients retain
their original empty-namespace API, without the new isolation guarantee. Changing
the public Manager base creates a different coordination scope; retire old host
owners explicitly rather than transferring old microphone authority to a new URL.
Qualification must show fresh playback/microphone data across two Managers,
renewal continuity and independent logout/retirement. Final release/UAT remains
pending under #119; no downstream deployment is implied by this document.

### Application observation uncertainty (SDK 0.38 development)

The Manager can return `applicationStatus.state: unavailable` when its status
read/validation is temporarily unavailable or belongs to another generation.
It describes observation, not an App exit. The SDK retains the current runtime
owner and clipboard/speaker/microphone intent, then observes recovery; no host
retry/reacquire loop or repeated enable call is needed. Render this state as
unknown/unavailable metadata, rather than application failure or readiness.
The Manager's bounded diagnostic code contains no failed filesystem path.
Drivers keep their existing writable state set; they must not publish
`unavailable` themselves. Actual current errors/exits, account change, logout,
access rejection and runtime-generation replacement retain their existing
retirement behavior. Adopt the paired Core and SDK assets; this remains part of
the incomplete development qualification, not a downstream release acceptance.

If all requested microphone routes temporarily lose delivery eligibility, the
SDK keeps an eligible existing source across a simultaneous transport outage;
it does not turn pending routes into off requests. Delivery stays fenced until
new route grants and a delivery nonce are acknowledged. This avoids another
device acquisition when the original owner, permission and track remain valid.
Explicit off/release and actual permission/access revocation retain their stop
behavior. The embedding host continues to declare intent only.

### Native X11 clipboard source compatibility (development)

The development recipe also repairs valid X11 INCR owners that write Append
chunks. The old native requestor accepted only Replace, so remote application
copy could work locally while the browser retained an older value. The repair
accepts bounded Append without changing host intent calls, MIME policy or the
10 MiB aggregate limit; it does not add file or folder transfer. Existing native
component pins remain immutable. Installing Core/SDK alone cannot change an
already running native server: build and verify the new complete component,
select its manifest and replace the affected runtime through the normal pinned
lifecycle. Full candidate and consolidated UAT qualification remain pending.

### Retired native Viewer leases (SDK 0.38 development)

An HTTP 410 from `/remotexapps/{id}/native/lease` means the old connection
credential is gone. The SDK closes that attachment and immediately enters its
configured reconnect policy, rechecking the current authorized App generation
and component before requesting a fresh grant. It retains requested clipboard
directions, rechecks permission/focus and establishes a fresh baseline; it does
not replay the clipboard copied during an unavailable interval. No host enable
loop or extra login header is required. The same-App audio coordinator remains
independent of the display attachment.

Adopt the paired Core/SDK: the repaired Core returns 410 for a retired lease;
the SDK avoids retrying that obsolete credential. Genuine 401/403, generation
or component replacement, explicit disconnect/release/logout and the selected
retry budget retain their stop behavior. Revoking a grant invalidates that
credential and channel; fresh grants still require current authorization.
HTTP 410 on an App/audio retirement endpoint remains terminal for that exact
target. These endpoint-specific meanings must not be combined into a global
"retry every 410" rule. Complete candidate qualification remains pending.


### Bounded native output and clipboard delivery (development)

Adopt a newly built component containing patch 0032 with the qualified Core/SDK
pair. Updating Core/SDK while retaining an old component does not remove its
native blocking output. The SDK and host call surface is unchanged: the paired
browser already echoes standard RFB Fence requests. Hosts must not implement
clipboard receipt retries, cache/replay intermediate content or add a second
Viewer recovery loop. The component bounds connection output and retains one
in-flight clipboard snapshot plus the latest pending selection. Clipboard
admission, local permission/focus requirements and the aggregate 10 MiB limit
remain in effect. The 64 MiB output-buffer ceiling is not an expanded clipboard
limit. Exact new-component repeated slow-recipient and combined/long resource
qualification remains pending; this development note is not a release or
migration acceptance record.


Delivery credit has an absolute 120-second receipt deadline in the development
follow-up. A receiver that fails to acknowledge cannot leave later clipboard
content waiting indefinitely: Core/SDK treat its native connection retirement
through ordinary authorized recovery. Hosts must keep their existing requested
intent and must not replay clipboard history or add deadline timers. The bound
is internal to the native connection; healthy Viewers and audio remain separate.
Actual final-artifact deadline and long-duration qualification is required.


### Automatic clipboard observation failures (development SDK 0.38)

Host controls must capture their selected `toRemote` and `toLocal` modes before
calling `viewer.focus()`. Focusing can synchronously emit clipboard state and
rerender those controls. Pass the captured choices to `configureClipboard`;
render subsequent requested/effective state from the SDK. The reference Host
Workbench includes this ordering repair. No extra consent store or clipboard
retry mechanism belongs in the embedding host. Verify actual bidirectional
copy/readback separately from the control's successful callback.

The SDK owns recovery from a browser-invalidated automatic read snapshot and
from a read-only timeout after the quarantined call settles. Hosts keep the
requested directions and render current phase, such as clipboard-read-changed
or clipboard-timeout; they do not disable the integration or run a retry loop.
Fresh observation still needs current permission/focus and an eligible Viewer.
Expired data is not pasted or replayed. True content conflicts and uncertain
writes retain explicit source-choice requirements.

Manual clipboard methods require a fresh user gesture. A clipboard-busy result
means an earlier operation is still pending, not that the integration was turned
off. Render that result and permit a new explicit action after settlement; do
not automatically replay a failed or uncertain manual transfer. Returning focus
starts a fresh baseline, and offers from that acquisition interval are not replayed.
The implementation and finite regressions are in development; exact current/old
component and complete combined/long artifact qualification remains required.


For conditional-capable components, the SDK also rejects late content for the
selection revision already captured by the local baseline. A remote copy made
while inactive does not become new merely because format discovery finishes
after focus returns. Hosts need no additional filter or reconnect loop. New
post-baseline copies, including A-B-A, still synchronize. Old component pins
without destination revisions cannot provide this specific ordering guarantee.


### Recovery does not override application retention policy

Automatic integration recovery applies to a still-live runtime generation.
If an App's configured vacant timeout expires during a disconnected interval,
its retirement is terminal: the SDK releases the old routes and presents
runtime-invalidated. It must not restart the App or transfer old microphone or
clipboard authority to a replacement. A new App needs an explicit host launch
and fresh intent. A background keepalive also depends on reaching the Manager;
it cannot renew while that control path is unavailable.

Account for this distinction when choosing template retention for long-lived
workspaces. The shipped Mousepad and KWrite defaults retire a vacant instance
after 60 seconds; a longer outage can legitimately outlive them. Test full-network
outage and audio-only outage separately, checking actual runtime state and stop
reason rather than treating both as a stuck audio connection. Do not extend an
idle policy inside an audio retry loop or count an explicit replacement as
automatic recovery of the retired runtime.

### Recovery follow-up: committed off receipt

The development SDK completes speaker/microphone off from its current committed
journal epoch if the attempted Worker port retires before replying. Hosts need
no retry loop for this race and must not restore on because an obsolete RPC was
lost. Continue displaying requested, pending and effective state from SDK audio
state/events; an intent cancellation receipt is not physical delivery proof.
Live-port rejection, journal failures, newer intent and released/disposed
handles retain their existing error and retirement boundaries. Exact immutable
compound recovery and long-duration qualification remain prerequisites for UAT.

### SDK0.38 development adoption: intent and fault disposition

The [assembled-candidate verification snapshot](../tests/native-audio/qualification-dc928fa.md)
separates completed pressure, default-processing-hour and natural eight-hour
evidence from qualification and final-UAT decisions. Its full commit and hashes
identify the runtime; a shared
Core version string alone does not select the repaired pair.

The [same24-class disposition table](native-audio-faults.md#development-disposition-for-the-same-24-classes)
prospectively supersedes the SDK0.37 manual-resume baseline for the development
pair. It distinguishes automatic eligible recovery from genuine permission,
capability, access and lifecycle boundaries. It is not a formal release tuple
or a claim that every physical-device/platform scenario has been qualified.

Keep a live Host/Session and its audio interest across transient failures. Prepare
`session.audio()` when the Session is ready, then send `setSpeaker()` and
`setMicrophone()` from user intent. Render the current snapshot from `audiochange`
and `getAudioState()`: route `requested`, `actualSpeaker`/`actualMic`, pending
recovery and genuine action-required are different observations. A committed off
receipt can precede final Worker delivery observation; reflect current state
instead of restoring on because an obsolete RPC reply was lost.

The SDK/Core own fresh grants, service/domain/Worker reconciliation and permitted
source reuse or reacquisition. Same live-generation recovery needs no additional
login header and no host retry/keepalive loop. Ingress continues to own access.
Observed account change/logout and runtime retirement fence old intent. A new
App launch remains an explicit host decision; an SDK reconnect cannot resurrect
an App already stopped by its configured vacancy policy.

The host must not clear requested switches, send off, recreate the Host or
request another device solely because of a transient connection event, an
aggregate dropped-frame counter or a short gap during an injected scheduling
fault. Keep rendering the current SDK snapshot. Genuine action-required,
explicit off, access rejection and terminal runtime retirement remain distinct.
The SDK owns eligible recovery; no application heartbeat, clipboard revision
cache, audio-device retry loop or Worker-generation management is required.

For qualification, separate functional recovery from fault-period audio quality.
Preserve original strict diagnostic failures and verify the post-fault fresh
media, clipboard ordering, correct routes and bounded retirement. A run that
stopped early cannot prove later checks. Periodic captured windows divided by
whole-run wall time are not a whole-stream loss measurement. Natural repeated
or sustained impairment still needs investigation. See
[recovery acceptance](native-audio-faults.md#recovery-acceptance-and-audio-quality).

Audio and display converge independently. After an outage, show each current
state until fresh media and Viewer readiness arrive; an audio connection alone
cannot certify either audible output or a restored display. The
[current finite mixed proof](../tests/native-audio/results-current-mixed-preflight-20261129.json)
records24injections/480acknowledged operations and actual retirement/cleanup on
its exact development artifact. Final collector/harness, natural eight-hour,
separate90-minute/1000-operation stress/resource review and one final human UAT
remain required; choose a published exact Core/SDK/Worker/component tuple when
that release becomes available.

Development speaker playback now collects eight20ms frames independently for
each App before initial playback or re-priming after starvation. This adds about
140ms lookahead at steady cadence,100ms more than the earlier development
policy, while retaining the existing queue/credit/age bounds. The pending
[P36 render-batch record](../tests/performance/native-playback-render-batches/README.md)
supersedes P22 priming; native memory and end-to-end latency still need exact
candidate measurement.
The host keeps the same audio interest and sends intent once; do not add a host
timer, toggle sequence or reconnect to implement this buffering. An accepted
speaker request or route state alone is still not proof of acoustic output.
The [pending P22 record](../tests/performance/native-audio-jitter/README.md)
separates measured arrival replay from repaired immutable and long-run proof.


### Development microphone jitter refinement

The next candidate retains twelve complete 20 ms microphone frames and primes
six before playout/restart, superseding the earlier eight/three policy. The
Go FIFO retains at most23,040PCM payload bytes; the media lookahead rises from
40 to100ms behind the first emitted frame. It now requests200ms native
writer latency and catches up at most eight writes per wake independently of
queue capacity. Actual startup/total delay depends on scheduling and Pulse. The served SDK admits one eight-frame capture batch including wire
headers. This is internal bounded scheduling; hosts retain the same intent API,
current grants and explicit off semantics. Do not add reconnect/re-enable loops
or change capture permissions. True overload may still drop PCM. Default native,
long-run/resource and final UAT qualification remain pending; see
[the audio contract](native-audio.md#bounded-microphone-jitter-buffering-development).


### Development #119: delayed playback credits

The SDK internally retains at most eight extra unsent stereo frames across
routes while waiting for consumption credits (30,720 PCM payload bytes).
Worklet queue and in-flight credit caps are unchanged. Extra buffering may add
latency; overload still drops whole frames and delivery older than200ms is
rejected. Off, source domain, playback owner/reset epoch, reconnect and
retirement fence pending sound. No host retry loop, extra capture permission,
SDK method or wire-version change is required. Actual bound media ports receive
reset/removal commands. See [audio contract](native-audio.md) and
[P26](../tests/performance/native-playback-credit/README.md). This development
change is not yet a qualified release or downstream adoption tuple.


### Development #119: Worker12 route-credit isolation

SDK0.38 development now selects Worker12 for playback-credit isolation. Use
the matching served SDK, raw coordinator and Worklet together; reload documents
using the development Worker11 candidate. The existing hub registry10 already
keys each Worker generation separately. No host speaker/microphone method,
consent policy or backend PCM framing changes. The SDK manages route epochs and
frame IDs internally and retains requested intent through supported recovery.

Each route has eight outstanding frame IDs,64 aggregate. Only a matching
current ACK frees that exact frame once. Keep eight unsent stereo frames across
routes, with per-route FIFO and independent draining; the monotonic200ms age
cap and whole-frame overload policy still apply. Off, domain changes, owner
replacement and retirement discard old sound. [P27](../tests/performance/native-audio-route-credit/README.md)
proves the twelve-frame burst repair, while native/fault/resource/natural/stress
and final UAT acceptance remain pending. This is not a published adoption tuple.


### Development #119: native writer scheduling recovery

Core counts elapsed20ms deadlines even when timer receives coalesce, catching
up at most eight frames and leaving no old replay debt. The later
[P35 native reserve](../tests/performance/native-microphone-prebuffer/README.md)
requests200ms native Pulse latency, superseding the earlier100ms request.
The request is not a negotiated prebuffer or guaranteed hardware delay; native
latency can increase. This is not a new SDK option. Hosts keep
the same speaker/mic intent APIs and add no polling/reconnect/capture logic.
Worker12, current SDK pairing, grants and off/retirement fences stay unchanged.
[P34](../tests/performance/native-microphone-reservoir/README.md) separately
supersedes the earlier FIFO/priming policy while retaining the eight-write cap.
[P32](../tests/performance/native-microphone-clock/README.md)
records scoped native controls. Complete-product/fault/resource/long/UAT gates
remain pending; there is no new published adoption tuple yet.


### Development #119: owned audio callback headroom

The development SDK requests 40 ms native latency for new/replacement 48 kHz
contexts in its own execution realm. No host retry loop, capture permission,
method, Worker12 or backend wire-version change is needed. Serve matching raw
SDK/default bundles and reload adopting documents; an already loaded old SDK
keeps its old policy. Capture still follows current intent, permission and
source authorization. Browsers choose actual buffering, so latency and native
memory can increase. [P33](../tests/performance/native-audio-callback-headroom/README.md)
records the tradeoff and diagnostic controls. Exact changed-source and long
qualification remain pending; this is not a published adoption tuple.

### Development #119: internal listener allocation

New dynamic runtimes use loopback gateway ports 22010–22099, below Linux's usual
ephemeral-client range. Core now checks reusable bindability rather than only
whether a listener accepts a connection. Existing pinned endpoints and fixed
site allocations keep their ports, including recovery/restart. SDK callers
continue using the Manager's same-origin Viewer routes; no host retry, port
mapping, UDP or audio API change is required. A customized kernel ephemeral
range or multiple Managers still requires coherent server allocation. Startup
readiness fails closed on later races; an uncertain create is never replayed.
Full rebuilt fault/resource/long qualification remains pending.

For custom templates, Core accounts for named resources, legacy controls and
its own listener reservations together, including listeners deferred until
attachment. Fixed requirements take precedence over new dynamic allocations;
unsatisfiable fixed overlaps fail before launch. Use returned `resources`
endpoints rather than assuming a numeric port. This changes no host SDK method
and does not remap existing valid pinned allocations.
