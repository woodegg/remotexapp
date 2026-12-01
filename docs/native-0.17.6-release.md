# Core 0.17.6 / SDK 0.38 recovery release

This release pairs Core 0.17.6, SDK 0.38.0, audio Worker 12 / bootstrap registry
10 and the new immutable Kasm clipboard-v4 component. It incorporates the
AudioWorklet/Worker retirement work from the unpublished SDK 0.36/0.37
candidates and the systematic recovery work in
[#119](https://github.com/woodegg/remotexapp/issues/119).
[Release qualification #106](https://github.com/woodegg/remotexapp/issues/106)
records the selected post-merge archive, owner acceptance and publication.
Versions alone do not identify an accepted artifact.

| Paired Linux amd64 native asset | SHA-256 |
| --- | --- |
| `remotexapp-kasm-0.17.6-linux-amd64.tar.gz` | `3c2dbb0eeeb40f307390a1e259599fab201b43afca54b66fd42b303b061b28f0` |
| Extracted `manifest.json` | `6facfe465c5435fe0786aa122ff9663848bda4f7fd6caf97bea7e175683c645e` |

The native archive contains 86 files plus its manifest, corresponding source
archives, patches and notices. Publication fix #133 rebuilds the same native
sources with compiler path normalization; only the server binary, build recipe
and provenance differ from the accepted development component. Its browser
client and all other members remain unchanged. Exact-pair qualification is
separate from the original development-component natural interval. Core archive
checksums and clean source identity come from the separate release assets
`SHA256SUMS` and `candidate-evidence.json`.

## Behavior

- Keep requested clipboard, speaker and microphone intent across eligible
  transient faults. A Manager service epoch change is distinct from runtime
  replacement or an observed principal change. Restore fresh authorized
  channels without requiring the host to repeat every enable call.
- Recover eligible audio WSS, renewal, Worker, processor and graph failures.
  Retain a valid live source where possible; reacquire an ended source only
  when current intent, permission and ownership allow it. Distinguish ordinary
  background operation from document suspension and ownership loss.
- Keep display reconnects independent of healthy audio and other Viewers.
  Isolate unavailable App domains and competing microphone writers. Requested,
  effective, pending and action-required remain different states.
- Fix native clipboard A→B→A echo suppression, delayed selection revisions,
  stale destination uploads and invalidated browser reads. Accept bounded X11
  INCR Append chunks, keep partial uploads from blocking the display loop and
  bound slow-recipient output. Retired Viewer leases obtain fresh authorization
  rather than being mistaken for permanent access denial.
- Deliver audio PCM and credits directly between Worker and Worklet, with
  bounded queues and per-route admission. Scheduling headroom, speaker priming
  and microphone buffering improve tolerance of native callback/writer delays;
  buffering can increase latency and does not guarantee gap-free playback.
- Await bounded native audio retirement and detach released handles, failure
  objects, logical ports and retired graph realms. Stop capture and fence stale
  effects synchronously before asynchronous cleanup.
- Correct loopback endpoint reservations, baseline-amd64 build validation,
  Firefox ESR executable discovery and LightView's private control socket.
  The reference Host Workbench captures clipboard choices before focus, and
  its reference Edge forwards the current namespace-qualified audio cookie.
- Firefox App 3.0.3 protects owned BiDi session cleanup against repeated
  termination during cancellation or Manager death. Existing pinned Apps keep
  their prior handler until supported recreation or upgrade; foreign control
  sessions remain protected and ambiguous actions are never replayed.

## Adoption

Use the [native migration guide](native-host-migration.md) and its SDK 0.38
intent/fault-disposition section. Existing Kasm runtimes keep their pinned
component; installing new Core/SDK files does not rewrite those pins. Select
the newly published native component through supported upgrade/recreation
before relying on clipboard-v4 admission or native server fixes. Do not change
an immutable component directory in place.

Update the served SDK, Worker, Worklet and ingress asset pins together. Reload
documents using an older Worker protocol. A host supplies intent through the
supported SDK and displays the resulting state; it should not implement a
second reconnect loop or silently re-enable effects after logout/off.

Authentication remains ingress-owned. There is no newly required trusted-login
header. Fresh authorization still fences access denial, changed principal,
retired runtime/generation and stale grants. Browser permission and autoplay
rules can require a user action; automatic recovery does not bypass them.

Clipboard content remains text, HTML and PNG with a 10 MiB aggregate bound;
file and folder transfer are excluded. Direct UDP and coturn TURN remain
optional deployment modes. This release does not introduce a multi-container
UDP orchestration service or move audio/input onto UDP.

## Qualification and publication boundary

The owner accepted the assembled development composition on 2026-12-01.
Its [frozen qualification snapshot](../tests/native-audio/qualification-dc928fa.md)
records 24 semantic fault dispositions, two 90-minute mixed-pressure runs,
two default-processing audio hours and a naturally completed eight-hour WSS
interval with resource/continuity review. The separately pinned reference
Edge and fixed Host module were also exercised through authenticated public
native Viewer/audio/clipboard tests. These are scoped implementation inputs,
not an exact-archive result for an arbitrary later commit.

The final source integrates those accepted components. Before tagging it, run
the successful hosted candidate gate on its exact post-merge commit, verify
all four binaries and clean VCS identity, qualify the downloaded archive and
record that artifact's human acceptance under #106. Publish the same archive
without rebuilding and verify fresh release downloads.

Preserve observed short native output gaps, failed diagnostic attempts and
resource scope in the snapshot. Periodic PCM windows are not continuous
eight-hour recording; private direct/real-TURN checks are not public WAN/NAT
or UDP long-soak qualification. Physical devices, actual OS sleep, other CPU
architectures and downstream host adoption retain their own evidence boundary.

The shipped App packages are Edge 2.0.4, Firefox ESR 3.0.3, Kate 2.0.1,
KWrite 2.0.1, LibreOffice 4.0.0, LightView 1.0.15, Mousepad 4.0.1 and XFCE
user desktop 3.0.1. LightView's App version is separate from its upstream
executable version.
