# Production handover

This guide describes the current architecture and the checks needed to change
it safely. Source versions come from [current-state.md](current-state.md).
Historical measurements below are scoped experiments, not the identity or
health of a live installation. Private deployment diaries remain outside this
public guide.

Core 0.16.0 includes the opt-in Kasm-native display, input, clipboard, audio and
host SDK contracts. The owner accepted reference-host UAT on 2026-11-03 in
[Issue #57](https://github.com/woodegg/remotexapp/issues/57). Exact post-merge
qualification/publication is tracked in [Issue #59](https://github.com/woodegg/remotexapp/issues/59).
See [setup and release boundaries](native-0.16.0-release.md), the
[native migration guide](native-host-migration.md), [audio contract](native-audio.md)
and [candidate evidence](../tests/kasm-native/NATIVE-HOST.md).

Core 0.17 defaults new runtimes to KasmVNC with a separately pinned server/client
pair. The architecture and IBus/input notes below also describe the explicit
TigerVNC/noVNC path. See the [provider rollout instructions](operations.md#choose-the-display-provider). Lifecycle, generation, identity and
deployment ownership invariants apply to both. Actual downstream integration,
additional platform matrices and automatic multi-container UDP orchestration
remain outside this release qualification.

## Architecture and ownership

RemoteXApp manages Linux X11 applications through four boundaries:

1. `remotexappd` validates the App catalog, allocates displays and ports, exposes
   authenticated APIs, and persists generation-qualified runtime state.
2. KasmVNC or TigerVNC supplies the X11 display. `novnc-input` supplies the
   browser gateway. Legacy runtimes also use its IBus input/clipboard bridges.
3. The pinned Core session supervisor owns generation-local D-Bus/IBus/Unicode
   services. A user-home session borrows the account bus and never stops it.
4. Versioned App Packages own application launch, readiness, actions and
   shutdown; the served SDK embeds one Viewer per client and optionally
   coordinates runtime observation and keepalive interests.

Read [backend structure](backend-structure.md), [runtime manifests](runtime-manifest-design.md)
and [session services](session-services-release.md) before changing lifecycle.
Read [SDK behavior](browser-sdk.md) and [noVNC ownership](novnc-upstream.md)
before changing browser input or transport.

## Invariants

- Run the Manager and all owned Apps as one selected non-root UID. Use separate
  UIDs or containers for mutually untrusted tenants; HOME/profile separation
  alone does not isolate processes or files.
- Keep VNC and application-control endpoints host-local. Expose the Manager
  through authenticated TLS and validate trusted-proxy identity and origins.
- A Manager restart adopts compatible pinned runtimes. It is not an App or
  runtime upgrade. Explicit upgrades fence the current generation, preserve
  launch intent and apply shutdown policy before replacing components.
- Ordinary ASCII keys and shortcuts use RFB. IME composition and committed
  non-ASCII text use IBus. Text injection does not change the clipboard and is
  not a substitute for raw keys in controls without an input context.
- Session-owned input services are created and cleaned with the session, not
  the persistent display. Never terminate a borrowed account bus.
- RFB bytes and text acknowledgements are ordered, reliable traffic. Cursor
  snapshots may coalesce to the newest value; do not apply that policy to RFB.
- The development native clipboard output may replace its latest **unsent**
  selection cache before framing. It never drops or coalesces already-framed
  RFB bytes. One in-flight snapshot uses bounded delivery credit and an absolute
  receipt deadline; see [native self-recovery](native-self-recovery.md).
- Keep normal text logging at `errors`. Content logging requires a short,
  explicitly authorized diagnostic window and private evidence handling.
- A dead session leader does not prove its surviving children are disposable.
  Preserve populated components for review. Core 0.15.0 schedules
  bounded background recovery only for eligible, confirmed inactive managed
  user-home components. Fence registered old-generation Viewer channels before
  replacement; unknown Viewer ownership and unverified resources block it.
  See [managed recovery](managed-desktop-self-recovery-release.md) for scope
  and schema-3 rollback constraints.
- Publisher and deployment owner have separate responsibilities. This project
  develops, tests and publishes immutable artifacts; the target's owner
  installs, activates, restarts and records its own deployment evidence.

## Deployment and change verification

Use [dependencies](dependencies.md) and [operations](operations.md) for host
preparation. Systemd is the default backend. [Standalone/runit](standalone-runit-release.md)
requires explicit selection and a verified delegated cgroup v2 subtree for the
selected UID. Preflight is not proof that host reboot persistence was tested.

Before a change, read its requirement, accepted design and applicable measured
experiment. Add focused regression coverage, update the change records and run
`make check`. For a release, follow the [build-once process](release-process.md)
and exercise the downloaded candidate on a disposable target-like host.

Functional acceptance requires a real served Viewer: visible App readiness,
ASCII/raw shortcuts, committed Unicode and native IME switching, pointer,
clipboard readback, resize policy, reconnect, normal exit/logout, vacancy,
Manager adoption and applicable upgrade/rollback. `/healthz` alone is not App
acceptance. Fault injection owns only disposable accounts and runtimes.

See [validation harnesses](../tests/go-live-validation/README.md),
[session fault matrix](../tests/session-services/README.md) and
[test tiers](development-quality-process.md). Live checks depend on the
provisioned host, account services, real Apps and a browser. Record skipped
checks and separate automated evidence from human UAT.

## Measured engineering decisions

The following dated results retain their original experiment scope. “Live” in
an older result describes its historical acceptance, not a current deployment.
The authoritative register, result files and reproduction instructions are in
[performance experiments](performance-experiments.md) and the linked READMEs.

| Experiment | Measured result | Historical acceptance |
|---|---|---|
| P01 lean IBus | Mousepad end-to-end input and caret push passed; server layer fell from about 101 MiB to about 62 MiB | Live in common and Full XFCE server drivers |
| P02 opt-in input tracing | Input regression passed; 27 text commits and zero `client event:` journal entries; about 98 trace bytes avoided per synthetic event | Live in SDK 0.8 with tracing off by default |
| P03 no Clipman | Disposable Mousepad input and in-app clipboard passed; steady server layer about 39.5 MiB | Live for disposable single-app classes |
| P03b XFCE session Clipman | Three generations passed exactly-one ownership, cleanup, input, clipboard and reconnect | Accepted with adaptive panel/fallback ownership and exactly-one readiness |
| P04 display depth | Generic depth 16 used 4.52 MiB less memory; depth 24 required 71.5% more VNC CPU per scroll operation | Generic class default remains 16; WeChat remains 24 because depth 16 is visually incorrect for that app |
| P05 RFB relay queue | Capacity 8 cut measured slow-client heap growth from 16.18 MiB to 0.68 MiB; all interactive input/reconnect checks passed | Live; queue capacity 8 |
| P06 demand diagnostics | Hidden 5.2-second samples produced zero health requests, diagnostic events and DOM mutations; all input/toggle checks passed | Live; kiosk polls only while visible and console explicitly opts in |
| P07 bundled browser assets | Static requests fell 45 -> 3; cold transfer fell 551,233 -> 181,399 B; Unicode/readback and explicit reconnect passed | Live; matched post-live load was 3 requests/182,088 B |
| P08 direct Xtigervnc | Lean server layer fell 42,831,872 -> 32,141,312 B; failure propagation, wrapper fallback and interactive regression passed | Live with `direct`; `wrapper` remains explicit fallback |
| P09a managed persistence | Four healthy passes fell from four `fsync`/renames to zero; transitions, restart adoption, fault recovery and Unicode reconnect passed | Supported; the fixed XFCE uses the unified anonymous manifest path |
| P09b managed observation | 30-second `xdpyinfo`/health calls fell 6/6 -> 0/0; gateway/VNC recovery, restart adoption and interactive input passed | Live with cgroup events and 4-6 minute safety pass |
| P10 session observation | Per-session 30-second PID reads/`kill(0)` fell 60/60 -> 0/0; temp, managed/restart, fallback, Full XFCE and exact browser checks passed | Live with shared cgroup observer; `poll` remains fallback |
| P11 cursor fan-out | A 10 ms slow peer no longer delayed the publisher/fast peer by about 324 ms; newest snapshots coalesce at about 3.19 KiB per connected input peer | Live in current `novnc-input` |
| P12 text batching | Single ordinary timer latency fell 40.490 -> 16.278 ms and completed composition 40.307 ms -> 8.5 us; a five-event/10 ms burst remained one commit and native-IME regression passed | Live in SDK 0.8; `textBatchDelay:40` remains compatibility mode |
| P13 text logging | A 600-request run fell from 2,400 success lines/135,947 B to zero and removed 29.6% of gateway write syscalls; ACK latency was unchanged and native-IME regression passed | Live with default `errors` |
| P14 session-owned input stack | Live vacant server unit fell from 16,887,808 B/18 tasks to 212,992 B/1 task; isolated and production XFCE/Mousepad/Edge passed Unicode, clipboard, resize/reconnect and exact cleanup | Live for all repository classes; see the dated result |
| P15 remote resize scheduling | A 300 ms trailing run held `1000x613` through four viewport changes while scaling locally, then reached only `1100x740`; finite 400 ms max-wait advanced at 440.20 ms, flush and reconnect passed | Live in SDK 0.15; isolated E2E and human native-IME/resize UAT accepted 2026-08-29 |
| P16 Core-owned input services | Matched median launch/restart +530/+543 ms, memory +4.18 MiB, one extra supervisor, unchanged service counts and bounded cleanup | [Measured gates passed](../tests/performance/core-session-services/README.md); Core 0.12 candidate, human UAT separate |
| P17 native audio playback credits | Two-speaker synthetic burst: ten of ten frames delivered versus eight; per-stream queues remain bounded and the aggregate cap is 64 | [Deterministic selection accepted](../tests/performance/native-audio-burst/README.md); live WAN/resource and physical UAT evidence remain separate |
| P18 native Viewer retirement | Original +300 DOM/+240 listeners after twenty releases; repaired pair stays at 97 nodes/26 listeners over forty | [Short local resource gate passed](../tests/performance/native-viewer-retirement/README.md); new immutable component required, later #115 detached-input/backing-store controls are separate; exact-pair and human UAT gates remain |
| P19 native audio retirement | Exact Edge 157 control retains 6/6/6 native Context/Node/Proxy; terminal rendering plus awaited cleanup returns 0/0/0 | [Controlled and three-hour retirement accepted](../tests/performance/native-audio-retirement/README.md); fifty cycles and live idle pass, exact candidate and human UAT are separate |
| P20 native audio Worker clients | Direct native clients retain 51 Worker/port wrappers; the document bootstrap retains one after fifty logical retirements | [Controlled construction accepted](../tests/performance/native-audio-worker-clients/README.md); actual served SDK/Pulse and UAT separate |
| P37 legacy/native product comparison | Two-host paired native path saves server CPU/bandwidth with higher browser PSS/lower default static fidelity; latency similar | [Measured adoption with tradeoffs](../tests/performance/legacy-native-display/README.md); not equal-quality or final-release qualification |

Development [P22](../tests/performance/native-audio-jitter/README.md) additionally
primes three 20 ms frames per speaker before starting or re-starting rendering.
The existing queue/credit bounds and media fences remain. Frozen actual-arrival
replays eliminate processor-inserted silence with additional initial delay of
29.3–64.0 ms in the measured cases (about 40 ms lookahead at steady cadence).
This experiment is pending repaired immutable/browser qualification and does
not change any historical acceptance above or qualify downstream output faults.

For RFB queue changes repeat [P05](../tests/performance/rfb-queue/README.md).
For cursor fan-out changes repeat [P11](../tests/performance/cursor-fanout/README.md).
For batching/input changes repeat [P12](../tests/performance/text-batching/README.md)
and the real native-IME matrix. For performance changes update the experiment
README, result JSON and register, then run `make performance-docs-check`.


The pending development audio controls
[P22 priming](../tests/performance/native-audio-jitter/README.md) and
[P23 overflow](../tests/performance/native-audio-overflow/README.md) have separate
variables and retain the eight-frame playback bound. Their deterministic results
do not qualify native output, device/credit pressure or long-run recovery.


Development [P24 version descriptions](../tests/performance/native-version-description/README.md)
reuse at most64 metadata-fenced advisory identities. A description is not an
activation decision: launch/upgrade/recovery retain their verification entry
points, current pins stay unchanged and filesystem repair invalidates a cached
rejection. Portable and rebuilt native query-cost controls are recorded;
full fault/resource/long-run qualification remains pending.


Development [P25 microphone jitter](../tests/performance/native-microphone-jitter/README.md)
compares eager reading with three-frame priming at the same eight-frame capacity.
The replay removes one interior gap with 60 ms initial delay; native writer and
browser byte-budget changes require separate rebuilt default qualification.
This pending measurement is not an accepted long-run or resource baseline.


Development [P26 playback credits](../tests/performance/native-playback-credit/README.md)
isolates immediate drop versus bounded unsent PCM under the same delayed-ACK
timeline and eight in-flight credits. One otherwise dropped frame is retained
with20ms deferral in the virtual replay. Existing Worklet bounds remain; eight
additional unsent frames/30,720 PCM bytes and a200ms delivery age cap add bounded
buffering. Real default native/device, resource and long qualification remain
pending; this is not an accepted baseline.


Development [P27 route credits](../tests/performance/native-audio-route-credit/README.md)
pairs actual coordinator and Worklet source. Three enabled routes formerly let
one twelve-frame burst overflow its eight-frame receiver by four frames.
Per-route admission retains four unsent and renders all twelve in order.
Outstanding IDs are bounded8 per route/64 aggregate; unsent8/200ms stays bounded.
Native, privacy/retirement, resources and natural/stress acceptance are pending.


Development [P28 playback admission](../tests/performance/native-playback-admission/README.md)
isolates enqueue-before-admission from direct delivery under the same bounds.
With8 outstanding/8 unsent A frames, immediately deliverable B/C traffic used
to evict one A frame unnecessarily. The paired actual-source control preserves
all16 A frames instead of15 and all16 B/C frames without larger queues. Native,
fault, privacy/retirement, resource and long qualification remain pending.


Development [P29 silence admission](../tests/performance/native-playback-silence/README.md)
supersedes oldest-only unsent overload selection: discard declared compact
silence before waiting sound, while preserving eight unsent frames/200ms,
per-route credits, retained order and epoch/off/privacy fences. Paired actual
source replay preserves one otherwise-lost sound frame in each of two cases;
it is not rebuilt default/native, resource or long qualification. All-sound
pressure still drops whole frames. Microphone quality remains separate.

Development [P30 render cost](../tests/performance/native-playback-render-cost/README.md)
preserves exact samples/credits while rendering packet spans and advancing
declared compact silence without a retained PCM view. The full PCM envelope
keeps the optional internal hint compatible with old peers. Structural replay
is not native CPU, audio quality, actual memory or long qualification; current
caps, priming, Worker12, server framing and authority remain unchanged.


Development [P31 capture cost](../tests/performance/native-capture-channel-cost/README.md)
uses indexed channel access inside the per-sample microphone loop. Preserve
summation/rounding, exact PCM, silent local output, frames, credits, delivery
resets and disposal. Paired production-source replay removes96,000 structural
iterator requests per two seconds with identical replies; it is not proof of
native CPU/GC or audio-quality improvement. Capture graph/ownership, Context
latency, source/sample rate, buffers, authority and Worker12 remain unchanged.
Rebuilt default native and all final qualification remain pending.


Development [P32 native microphone clock](../tests/performance/native-microphone-clock/README.md)
adds bounded elapsed-deadline catch-up and requests100ms native buffering.
Short native controls separate clock-only/buffer-only failures from combined
positives; this does not qualify complete-browser/fault/long recovery or
physical latency. Existing intent, authority, FIFO and retirement fences stay.


Development [P33 callback headroom](../tests/performance/native-audio-callback-headroom/README.md)
requests 40 ms native latency for creation/replacement of SDK-owned 48 kHz
contexts, with healthy-context reuse and unchanged capture/queue/epoch fences.
Browsers select buffering; native delay and memory can increase. Two fresh
constructor-proxy controls and the factory regression pass, but exact rebuilt
default, fault/resource/long and final UAT qualification remain pending. This
is not a new host API, published tuple or completed performance experiment.

Development [P36 speaker reserve](../tests/performance/native-playback-render-batches/README.md)
supersedes only P22 priming/re-priming with the existing eight-frame window.
It addresses native batched rendering through real per-route credits, with
about100ms extra nominal lookahead and unchanged queue/age/privacy fences.
Model success does not qualify native input/output or default complete assets;
retain the original failed observations and require new native, platform,
full24, resource, natural/stress and final UAT evidence.
