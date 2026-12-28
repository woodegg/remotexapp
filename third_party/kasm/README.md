# Experimental Kasm WSS component

The default recipe remains WSS. The explicitly selected `--transport udp`
development profile adds patches 0020/0021, authenticated native UDP negotiation,
loopback-only UDP sockets, bounded client reassembly and measured transport
counters. Development recipes now emit `kasm-routed-udp-clipboard-v4`; it requires Core's bounded endpoint and
Viewer grant contract plus an outside-container trusted edge. See
[bounded UDP UAT](../../docs/native-udp-uat.md). Neither profile alone qualifies browser integration, audio or QOI workers.
Rich clipboard integration and its exact candidate tests are tracked in #55/#56.

The UDP assembler also exposes bounded, payload-free display-block loss
observations. These are receiver delivery estimates, not IP packet loss; they
do not alter the server wire format or the decoder/reassembly policy.

Both profiles include patch 0022 and the latency adapter. Explicit diagnostic
sampling uses native RFB Fence echo for WebSocket RTT and selected-pair ICE
statistics for UDP RTT, with bounded timeouts, stale-result rejection and
connection retirement. Native server binaries and user-activity policy are
unchanged by this client diagnostic extension. See the
[SDK statistics contract](../../docs/browser-sdk.md#native-connection-statistics-development-sdk-0310-dev3).

This directory is the D1 integration recipe, not an upstream release or a
qualified RemoteXApp distribution. Core 0.17 selects KasmVNC for new runtimes
by default. Server and browser client form one separately installed,
manifest-pinned pair.
Do not update files inside an installed component directory.

Patch 0032 makes native connection output nonblocking with a 64 MiB maximum
buffer that grows only when needed. Unlike merely setting descriptor output to
nonblocking, it also removes the stream's buffer-overrun wait. Clipboard output
reserves a complete framed message and permits one in-flight snapshot plus the
latest pending cache. A standard RFB Fence request after the body supplies the
delivery receipt; the paired browser already echoes it. An absolute monotonic
120-second deadline retires only a receiver with missing credit; new selections
and invalid receipts cannot extend it. Receipt credit never
deduplicates equal content or changes destination revision/CAS admission. This
does not change the public SDK API or protocol identifier, but it requires a
new immutable component. Actual slow-recipient, healthy-peer and resource
qualification remains required; the focused sanitizer tests are not acceptance.

Patch 0025 closes per-Viewer control/display BroadcastChannels, removes global
window listeners and cancels gesture/resize timers during retirement.
Previously those channels retained disconnected RFB objects, detached canvases
and listeners even after the SDK released all handles. The repeated-window
[recovery qualification](../../tests/kasm-native/RECOVERY-EXPERIENCE.md) checks
actual browser DOM/listener counts after collection. Existing component pins
remain immutable; this fix needs a newly built and selected component.

Patch 0026 scopes mouse capture to its active canvas within a document.
Viewers keep independent runtime module URLs and use the same document
capture state. Capture is established before the input queue can defer
delivery. Disconnect releases only the retiring canvas's capture. The
fixed browser client ships in a new component manifest with the same
server protocol and SDK surface.

Patch 0027 observes each Viewer's display viewport and fits its local canvas
when an embedded host panel changes size. It batches layout per animation
frame and releases its observer and scheduled work on disconnect. Remote
framebuffer resize requests continue through the existing authorization path.

The standalone adapter also unregisters its own keyboard blur listener before
detaching the input (#115). Some browser event queues retain a removed input;
an anonymous constructor listener could then retain the old RFB and its frame
buffers through its lexical context. This is separate from patch 0025's global
listeners/channels and the SDK's audio Worker lifetime. Build and select a new
component; changing Core/SDK alone cannot repair an existing runtime pin.

Patch 0033 keeps browser IME candidate changes local and submits the completed
text through the authenticated Core Viewer. The paired client orders committed
text after prior RFB keys and defers later physical keys while submission is
pending. A failed commit retires those deferred keys. Core validates the live
writable Viewer and sends the bounded text to its session-owned IBus engine.
The Kasm server and clipboard protocol stay compatible with the verified
0.17.6 parent. Select the new client/Core pair as an immutable component.
See [#154](https://github.com/woodegg/remotexapp/issues/154).

Source inputs:

| Input | Immutable source |
| --- | --- |
| Kasm server | [17265facc40ab50db5740cdf0d12c61173edafc9](https://github.com/kasmtech/KasmVNC/tree/17265facc40ab50db5740cdf0d12c61173edafc9) |
| Kasm browser client | [475ecfa5356579ef222983c7ce4619a7576a3bce](https://github.com/kasmtech/noVNC/tree/475ecfa5356579ef222983c7ce4619a7576a3bce) |
| Xorg server | [21.1.12](https://www.x.org/archive/individual/xserver/xorg-server-21.1.12.tar.xz) |
| Browser dependency/build tool | pako 2.1.0 / esbuild 0.20.1, locked by `package-lock.json` |

The build script checks archive SHA-256 before extraction. Download the commit
archives from `https://codeload.github.com/kasmtech/KasmVNC/tar.gz/COMMIT` and
`https://codeload.github.com/kasmtech/noVNC/tar.gz/COMMIT`, naming them
`server.tar.gz` and `client.tar.gz`; name the Xorg archive `xorg.tar.xz`.
Do not substitute a tag archive: different archive root names change its hash.

For a client-only change, `scripts/rebuild-kasm-client.py` can reuse the binary
and libraries from an explicitly SHA-256-pinned parent component. It verifies
every parent manifest member and source archive, rejects changed server patches,
reconstructs the client in a fresh directory, runs applied-client tests and
emits a new complete component manifest. `SOURCE.json` records the parent,
unchanged server hash and client build tools; server recompilation is explicitly
false. Keep that provenance and all corresponding sources/notices. For example:

```sh
python3 scripts/rebuild-kasm-client.py --parent /var/tmp/verified-component \
  --parent-sha256 "$parent_manifest_sha256" \
  --work /var/tmp/client-build-new --output /var/tmp/component-new
```

This never changes the parent or a running service. Server changes still require
the full recipe below; browser integration must qualify the resulting new pair.

On a disposable Ubuntu 24.04 amd64 build host with the Kasm/Xorg build
dependencies, GCC 13, CMake, autotools, Node/npm and binutils installed:

```sh
python3 scripts/build-kasm-component.py \
  --inputs /var/tmp/kasm-inputs \
  --work /var/tmp/kasm-build-new \
  --output /var/tmp/kasm-component-new
```

The work/output paths must be new. The script never installs or restarts a
service. It uses a clean source tree and `npm ci` with integrity-checked locked
packages; npm registry access is required unless the packages are cached.
Tool versions and bundled library package versions are retained in `SOURCE.json`.
This is a source reconstruction recipe, not a claim of byte-identical builds
across toolchains. Distribution review remains tracked by Issue #26.

The output includes the original source archives, ordered patches, adapter,
build recipe, manifest, upstream licenses and bundled library/pako notices.
The server is a GPL derivative and the browser client retains MPL notices;
preserve corresponding source and all notices when sharing a component.
Audit unbundled runtime libraries on the actual target before use.

An experimental `--platform alpine` recipe uses native musl libraries rather
than bundling Ubuntu shared objects. See the [Alpine UAT build boundary](../../tests/kasm-native/ALPINE.md).
Patch 0018 selects CMake's supported transitive-link policy for newer build
tools; it does not enable a transport or change the wire protocol.

## Patch boundary

- 0001/0004/0005 retain the frozen research server hardening changes.
- 0006 disables the UDP worker/discovery and rejects UDP upgrade messages in
  this WSS-only component; 0007 fixes static-library link ordering.
- 0010 preserves the research input, reconnect and bounded frame-callback
  changes without importing the research site or its deployment configuration.
- 0011 disables browser WebRTC setup and QOI workers and emits an actual-paint
  event from the display; 0012 removes the full menu UI dependency and gives
  each Viewer its own window-channel identity.
- 0013 makes completed control handlers continue the receive loop, uses the
  bounded transactional codec parser in `server-messages.mjs`, and removes
  printer/smartcard subscriptions. Applied-source tests run during the build.
- 0015-server fixes encoding-cache key ordering and replaces both the stored
  length and owned allocation for repeated rectangles. The applied C++ test
  exercises every ordering of conflicting rectangle keys, growing/shrinking
  replacements, clearing and destruction under ASan/UBSan with leak detection.
  It requires `KASM_SERVER_SOURCE`; ordinary CI skips it without that build tree.
- 0016-server defers a resize after ServerInit until the first SetEncodings has
  supplied the client's capabilities. It then publishes the latest dimensions;
  a client that actually omits resize support still receives the normal refusal.
- `client-entry.js` is the only adapter that uses pinned upstream internals.
  It initializes required DOM-to-X11 mouse-button mapping otherwise supplied
  by the upstream UI. It exposes connection/input policy and native text actions to the SDK;
  clipboard requires explicit server selection and per-Viewer consent.

The initial component does not enable UDP, audio, rich clipboard, extra
windows, QOI workers or video codec qualification. Physical IME and host
workspace acceptance belong to later gates. Research test passes are not
product qualification.

## Manager selection

Supply the bundle path to the Manager with the direct launcher:

```sh
-kasm-bundle /opt/remotexapp-components/kasm-DIGEST
```

In service configuration set `REMOTEXAPP_KASM_BUNDLE` to that path. Core 0.16
also requires `-display-provider kasm`. Core 0.17 accepts explicit
`-display-provider tigervnc` with the native settings unset.

The path must be absolute and canonical, without symlinks or group/world
writable files/directories. The Manager hashes the manifest and every member;
native manifests retain that pin. Missing/changed files fail startup or
adoption. Native runtime records use schema 4; older Core cannot adopt them.
The browser uses `RemoteXAppNativeClient`, not the legacy `RemoteXAppClient`.
The native kiosk displays actual WSS state (or explicit loopback WS for local
development). Stop and snapshot state before provider/Core rollback; do not
point an older Core at native runtime records or share a live profile writer.

## D2 input and text checkpoint

Patch 0009 removes ordinary content-bearing keyboard mapping logs.
The initial D2 recipe emitted protocol `kasm-wss-text-v1`. Patch 0008 bounds incoming
UTF-8 text before allocation/mutation and filters outgoing formats/sizes.
Patch 0014 uses the bounded transactional browser parser. The adapter exposes
keyboard policy and explicit native text sends; it never accesses the browser
clipboard itself. Policy tests exercise the exact patch in portable CI and
the actual applied file during a component build.

Core also recognizes the older WSS-only component for adoption, but rejects
text policy on it. Add `-native-clipboard` explicitly for new runtimes; without
it the server keeps clipboard off. Restarting Manager is not a runtime upgrade.
Browser clipboard actions require separate per-Viewer consent/user gesture.
The native kiosk exposes those actions. HTML/PNG/RTF/files are not supported
by this checkpoint; no passive browser clipboard synchronization is enabled.

The automatic text integration adds `clipboard-input.mjs` and the adapter's
`prepareClipboardPaste` callback. The bounded input gate holds paste and
subsequent key events until SDK permission/focus checks and native submission
finish; retirement releases submitted keys without replay. Browser access
remains exclusively in SDK policy. The binary native clipboard messages and
server bounds are unchanged. `clipboardAutomatic` is a distinct capability,
requiring a newly packaged, qualified immutable component; old components
remain manual-only. Qualification is tracked in #50 / #54.

## Rich clipboard development component

Patches 0023/0024 extend new paired components to `text/plain`, `text/html` and
`image/png`. Current development builds use `kasm-wss-clipboard-v4` or
`kasm-routed-udp-clipboard-v4`, adding conditional native destination admission.
The earlier v3 pins also provide the large rich formats. The aggregate limit is 10 MiB on those
component pairs and 2 MiB on existing clipboard-v2 pins.
Patch 0028 also permits bounded inline PNG in a file-marked selection.
File references and alternate text or HTML in that selection are omitted.
At either limit, duplicate/unsupported representations and
malformed text are rejected before destination mutation. The SDK owns browser
access, consent and focus; the native adapter does not call clipboard browser APIs.
Existing immutable text-only components and their 64 KiB contract remain valid.

The native server stages incoming representations before selecting an X11 owner.
Outgoing snapshots collect a complete owner revision, including bounded INCR
transfers, with a fresh requestor window and a five-second deadline. Only the
completed snapshot is sent; the old 100 ms per-format aggregation timer is not
used for this path. Invalid, oversize, failed or superseded snapshots preserve
the destination. X11 file/URI-list selections are excluded. Empty reads remain
no-ops in automatic policy; explicit clear uses empty plain text.

`clipboard-payload.mjs` supplies shared bounded byte validation/equality to the
adapter and SDK. The build retains it, both patches and the applied reader's
ASan/UBSan test in the component provenance. HTML is data, never SDK DOM;
Browser clipboard sanitization/re-encoding is reconciled by SDK readback.
The limit covers encoded clipboard representations, not decoded image memory.
See the [contract and qualification scope](../../docs/native-rich-clipboard.md).

The v4 development pair adds `clipboardConditional`, content-free revision
metadata and correlated admission on private versioned RFB Fence messages.
Complete body validation precedes destination comparison and all clipboard
mutation. One fixed-size arm per connection and one coalescing metadata timer
bound state; snapshots cannot be relabelled with a later selection revision.
Explicit source choice remains distinct from conditional automatic upload.
New server patches require a full rebuild; the client-rebuild helper refuses
to reuse a parent server whose patch recipe differs. See
[destination ordering](../../docs/native-clipboard-ordering.md) for uncompleted
native qualification and older-component manual fallback.

Development patch `0030-server-nonblocking-clipboard.patch` replaces synchronous
rich-body reads with incremental, bounded staging. Partial input yields the
shared X11 event loop; a per-connection absolute 50-second timer closes a stalled
body. Complete validation still precedes the v4 revision admission and mutation.
A new complete immutable server/client build is required; the prior v4 prototype
without this patch is not the final qualified pair. See the
[ordering contract](../../docs/native-clipboard-ordering.md#partial-native-uploads-development-repair)
and retained native failure. Real split-body/peer, slow-link and resource
qualification remain required; portable tests do not close those gates.
