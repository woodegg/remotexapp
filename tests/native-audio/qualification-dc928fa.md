# SDK 0.38 recovery candidate: qualification snapshot

Snapshot: 2026-12-01 UTC. Development qualification is tracked under
[#119](https://github.com/woodegg/remotexapp/issues/119), including the clipboard
repair in [#117](https://github.com/woodegg/remotexapp/issues/117). This is not a
formal release or final human UAT acceptance. Engineering qualification,
activated UAT readiness and human acceptance are separate recorded decisions.

## Exact runtime identity

| Item | Value |
| --- | --- |
| Assembled source | `dc928fa95ed17135e3e9a59d1422e0907b2a5d55` / [#126](https://github.com/woodegg/remotexapp/pull/126) |
| Core development version | 0.17.6; distinguish it from another build using the full commit and archive hash |
| SDK / audio Worker / bootstrap registry | 0.38.0 / 12 / 10 |
| Core archive SHA-256 | `93e47c2702986e8b8bd6e1ac5a413abc2ca58bcf92691604d63d4ce905cc85cc` |
| Manager SHA-256 | `90bb075c41a1fc43b5b64d5c45ad11efd71dc771e6a776ffc1410f443b970927` |
| Native component manifest SHA-256 | `727f25d9260dc3750ac3fa76702d1b73cf2aa19bff322636c8f57fbbfc8f4de4`; 86 files |
| Reference Edge adapter | `fd36bffd84f8d4fac935e28f1d98eb27c29e47f9` / [#131](https://github.com/woodegg/remotexapp/pull/131); qualified separately from the frozen Core archive |
| Reference host application module | `ada56b4cd335fd10f231153c9e8e688c28e9f2cc` / [#132](https://github.com/woodegg/remotexapp/pull/132); `host-workbench.mjs` SHA-256 `28b80e7d5e6c05057936ec158a2bd4fded7cce33dde62bb3b8c790268bf74545`, served separately without replacing the runtime |
| Audio Worklet SHA-256 | `b2d70823c62e04cc351e367bfc9388c4dd8636a4b98664dc65b530d1edef5838` |
| Default SDK bundle SHA-256 | `151671da161769c5f9c434d99ef29357ae0fbe43adf3481282fa5f7525e6aff2` |
| Build baseline | Ubuntu 24.04, Linux amd64, `GOAMD64=v1` |
| App packages | Edge 2.0.4, Firefox ESR 3.0.2, Kate 2.0.1, KWrite 2.0.1, LibreOffice 4.0.0, LightView 1.0.15, Mousepad 4.0.1, XFCE user desktop 3.0.1 |

The LightView App package version differs from its upstream executable version.
Match the App archive as well as the executable and its distribution ABI.
This documentation follow-up references the frozen runtime artifact. A rebuild
from another commit needs its own qualification; the document's commit does not
replace the runtime identity above.

## Completed scoped verification

Headed sandboxed Chrome, X11 and private synthetic Pulse devices exercised the
actual served SDK, Core and pinned native pair. Private records bind program,
asset, raw PCM, process identity and cleanup hashes. They contain synthetic
signals, not a physical-device or entire-stream audio-quality measurement.

| Scope | Actual result | Boundary |
| --- | --- | --- |
| Exact App admission | Eight actual App templates and two legacy TCP controls independently checked on each supported Ubuntu version | Does not accept every downstream host or custom App |
| Ubuntu 24.04 pressure | 5,410.926 s; 52 rounds; 3,596 operations; 657 PCM records independently recomputed | Scoped functional/native cleanup and next-phase resource admission |
| Ubuntu 26.04 pressure | 5,423.318 s; 53 rounds; 3,664 operations; 674 PCM records independently recomputed | Same scoped boundary; not global resource acceptance |
| Fresh data after pressure faults | Each of 105 recovered occurrences precedes the next fault and has fresh three-App speaker/mic, three actual Viewers and bidirectional clipboard evidence | Injection names are not a bijection with the semantic 24-class inventory |
| Native clipboard ordering | Pressure runs record 1,040 and 1,060 A→B→A cycles, plus rich and exact 10 MiB clipboard checks | Actual native ownership/readback; external clipboard writers remain a separate boundary |
| Current Worker hang / browser pause | Actual Worker busy loop replaced automatically; bounded whole-Chrome process-family suspension recovered; 48 PCM records independently checked | No caller re-enable/retry; not proof of physical OS sleep |
| Default-processing hour, Ubuntu 26.04 | 3,600.076 s; visible and hidden phases each at least 1,800 s; nine preceding recovery cases, 30 natural four-second windows and 235 PCM records | Actual default AEC/noise suppression/gain control; periodic measurements |
| Default-processing hour, separate Ubuntu 24.04 execution | 3,600.213 s; same phase/case/window requirements; 235 PCM records | Separate execution and cleanup; not concatenated with another attempt |
| Original natural WSS interval | 28,800.353 s in one unchanged process; four declared two-hour states; six functional probes; 48 PCM records independently recomputed; 1,872 resource and 5,415 continuous observations | Actual natural completion, fresh periodic data, live-page native retirement and cleanup; not continuous eight-hour PCM or WAN qualification |
| Current direct UDP and real coturn TURN | Twelve finite checks per mode: three simultaneous painted UDP Viewers on Mousepad and KWrite, native clipboard A→B→A, new WSS paint on fallback and return to UDP, retained audio connection and cleanup | Private protocol regression; not WAN/NAT, physical audio quality or long-duration qualification |
| Reference Host Workbench | Nine full workflow checks, all eight App templates, actual automatic local-to-remote and remote A→B→A clipboard readback; complete eleven-check simultaneous speaker/mic/clipboard flow | Separate pinned host application module; local finite checks, not a rebuilt-Core or duration claim |

The default-processing recovery cases cover a Viewer-only cut, audio WSS cut,
actual Manager epoch replacement, closed graph, ordinary background operation,
permission restoration, document freeze/resume and explicit new intent after
all-off. The initial baseline and explicit-off checks remain separate. No caller
re-enable/retry is used to repair the eligible transient failures.

Both hour runs independently verified nine native media object classes at zero
after disposal in the live document. One document bootstrap Worker/port remains
allowed. Original process identities, profiles, private Pulse roots, Apps,
Viewers and sockets were checked clean. Natural interval timing finishes before
the final retirement snapshot/GC; no forced interval GC is used.

## Quality and resource observations remain explicit

Each default-processing run contains 30 four-second natural windows: 120 seconds
of captured PCM per channel. Each has native output near-zero spans in two of
those windows. Observed maxima are approximately 23 and 46 ms. Summed near-zero
spans occupy approximately 0.039% and 0.145% of the captured PCM respectively.
Do not divide by the whole hour or double-count identical stereo spans to claim
a whole-stream loss rate.

All 39 measured source/pre-destination windows per run lack the declared
near-zero spans. That does not prove every render deadline was met, distinguish
every upstream phase discontinuity, or establish a universal cause. The original
microphone criteria pass against the same granted stream after actual browser
processing. The lowest natural speech-envelope correlation is approximately
0.670 and the maximum missing-voiced-envelope observation is 80 ms; neither is
a physical voice-quality score or proof that all audio samples were identical.
Keep original coherent-tone diagnostics and strict failures unchanged. The two
earlier long attempts stopped in their finite prelude and did not run a natural
hour; the new measurements do not retrospectively pass them.

Same-phase first/last five-minute comparisons show browser anonymous PSS median
increases of approximately 2.5–4.5 MiB. Document DOM/listener medians remain
109/116 and SwapPss is zero. Heap behavior and native cleanup are reviewed
separately; these short observations do not establish an eight-hour memory
slope, allocator cause or whole-product resource acceptance.

See [recovery acceptance and audio quality](../../docs/native-audio-faults.md#recovery-acceptance-and-audio-quality)
for the prospective functional/quality split. Observed short gaps stay recorded;
recurring or sustained ordinary degradation requires review. No gap-free,
physical-device, real OS-sleep or universal WAN guarantee is claimed here.

## Original eight-hour resource and continuity review

The original interval finished naturally before retirement snapshots or final
GC. Independent raw, functional, transport and resource reports bind the same
source and artifact throughout. All resource observations are readable, with
no process-family membership changes in the compared samples. Maximum resource
sample separation is approximately 29.55 seconds. The controller is CPython;
there is no Node observer or internal Go heap/goroutine instrumentation.

The original review compares each declared state's first and last 30 minutes,
with 117 samples in each window. It does not mix active audio and all-off states.
All 56 comparisons remain within their predeclared review triggers. The full
sixteen half-hour bins, peaks, heap/DOM/FD behavior and native retirement were
also reviewed; green trigger booleans alone do not grant resource acceptance.

| Declared two-hour state | Browser anonymous PSS + SwapPss median change, KiB | Complete backend UID change, KiB |
| --- | ---: | ---: |
| Visible duplex | +4,504 | +808 |
| Hidden duplex | -388 | +44 |
| Hidden speaker only | +120 | +20 |
| Visible all off | +3,500 | -96 |

SwapPss remains zero. Whole-interval browser PSS changes from 623,697 to
659,614 KiB, including startup and state changes; it is not presented as a
constant-state leak slope. Within-state document heap median increases peak at
182,196 bytes; DOM and listener medians do not increase within a state. Worker
heap/backing storage remain bounded, backing storage falls after microphone
disable, and observer FD count stays at 23. Final snapshots in both still-live
documents show all nine required native audio classes at zero, with only the
allowed bootstrap Worker/port/document objects. Profiles, private Pulse roots,
original probes, Apps, Viewers and sockets are independently checked clean.

Continuity review preserved 936 repeated capture-counter notices. They reflect
one persistent counter change of **two requests**, first observed across the
three sequential microphone-off actions, rather than 936 acquisitions or
reconnects. Counts remain unchanged through the final four hours, whose actual
capture observations are zero. The three Viewer epochs and sockets and the
selected audio connection remain unchanged; the only logged audio close occurs
inside the acknowledged all-off controls.

Separate native call/resolve/stop controls reproduce one- and two-request
handoffs while another independent App still requests microphone input. Every
new call has an eligible current interest; the old track ends before another
resolved source is live. After the final interest turns off, capture is zero.
The two-request control waits for actual remaining-App recovery, not a guessed
delay. These controls independently verify raw data, native retirement and
cleanup. A preceding 300 ms control did not reproduce the exact two-request
count; that incomplete reproduction remains recorded. The original interval
did not collect individual call timestamps: the controls explain the mechanism
without inventing retrospective timing or rewriting the original notices.

## Final gates and host adoption

The long-running display checks use WSS; they do not extend the separate finite
direct UDP or TURN checks to eight hours. Those protocol checks use a temporary
documentation-range guest address
for direct mode and a real private coturn relay for TURN. They verify the
matched native pair's relay-only client behavior, not public NAT traversal.
Final engineering qualification requires disposition of all 24 semantic classes,
the same-artifact/platform audit and resource decisions. Final UAT readiness
also requires an activated, browser-verified complete workbench. A fresh local
browser check confirms the current composed workbench paints a native Viewer,
shows Core/SDK versions and connection statistics, offers eight templates and
starts with audio off. Its independent state audit rechecks all eight installed
App payloads, the native component's 86 files, actual Core/reference executables,
served SDK/Worklet/host-module hashes and cleanup. Human acceptance remains a
separate owner decision. No merge, publication or downstream deployment is
implied by this snapshot.

Hosts retain current Session/audio interests, express user intent through the
public SDK and render its requested/effective/pending/action-required state.
The SDK owns eligible reconnect and reconciliation; the host adds no clipboard
revision cache, audio retry loop or Worker-generation management. An extra
verified-login-session header is not required for eligible recovery. Current
access/runtime authority, explicit off, permission and ownership still apply.
A fresh document starts off, and recovery does not reverse logout or resurrect
a retired App.

The reference Edge originally filtered out current namespace-qualified audio
cookies: a real Viewer could paint while audio returned `audio scope rejected`.
Its separately pinned adapter fix passes the prior failing HTTP proxy regression
and the real browser checks above, without changing the Core/SDK/native bytes.
Keep the native audio cookie's public mount path and exclude account/Access
credentials. Check custom ingress forwarding when adopting the
[audio namespace contract](../../docs/native-audio.md#automatic-public-manager-partition-sdk-038--worker-11-development).
The protocol lane observes retained audio connection/activity; the fresh-PCM,
quality and resource measurements retain their separate scope above.

Real mouse/keyboard control testing also reproduced a reference Workbench bug:
focusing the Viewer synchronously rendered old clipboard modes before its
callback read the chosen dropdown values. The separately pinned host module
captures both choices before focus and submits them through the existing SDK.
The new regression fails against the original host module and passes after
this ordering fix; actual native clipboard readback verifies the requested
effect. Permissions, SDK consent and native ordering remain unchanged. Keep
that host-module identity separate from the frozen Core archive: these results
do not qualify a rebuilt Core or apply the completed eight-hour runtime evidence
to a different binary.

Use the [current development adoption section](../../docs/native-host-migration.md#sdk038-development-adoption-intent-and-fault-disposition)
and [24-class disposition](../../docs/native-audio-faults.md#development-disposition-for-the-same-24-classes).
Their historical numbered checkpoints retain their original artifact scope.
