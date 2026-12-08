# P37: released legacy versus Kasm-native display

Accepted as a **scoped measured adoption record**, not a claim that native is
faster, smaller or higher quality in every respect. The primary variable is
the whole released provider/Core/SDK path. This completes the deferred measured
comparison in [#28](https://github.com/woodegg/remotexapp/issues/28).

## Measured result

Two independent Ubuntu 24.04 guests used the same four-vCPU/four-GiB limits,
Chrome 158.0.8127.107, X11 workload and dependencies. Host A runs on Linux;
host B on WSL2. Each ran three legacy/native pairs in AB/BA/AB order. These
are short, foreground, loopback measurements with provider encoding defaults
retained. CPU100% means one logical core, not the whole four-vCPU guest.

Values below are medians of three motion phases; latency pools thirty probes.
Server PSS includes the measured product cgroups; browser PSS is separate.

| Host / provider | Server CPU | Browser CPU | Server PSS MiB | Browser PSS MiB | Down Mbit/s | Key→paint ms | Static sampled PSNR dB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| host-A / legacy | 28.7% | 63.5% | 94.7 | 784.3 | 19.81 | 96.1 | 52.15 |
| host-A / native | 19.1% | 38.8% | 86.1 | 959.5 | 2.71 | 97.5 | 33.78 |
| host-B / legacy | 39.4% | 80.4% | 94.9 | 745.5 | 18.40 | 95.4 | 52.29 |
| host-B / native | 21.9% | 49.9% | 87.6 | 960.2 | 2.77 | 95.7 | 33.78 |

Native used less measured server CPU/PSS and bandwidth and less sampled
browser CPU. Its browser PSS was higher and sampled static RGB fidelity was
lower. Input latency was similar. The bandwidth reduction is **not** proof of
equal-quality encoding superiority: the two provider defaults encode different
quality levels. Do not turn the server-only PSS saving into a total-memory
claim. The synthetic gradient/checker workload also does not predict text,
video, WAN, background or multi-Viewer results.

## Decision and architecture impact

Adopt the native architecture with those tradeoffs disclosed. Native IME,
bounded rich clipboard, per-App audio, intent recovery and host/App-template
integration have separate functional evidence in the [migration guide](../../../docs/native-host-migration.md),
[native host qualification](../../kasm-native/NATIVE-HOST.md),
[rich clipboard record](../../kasm-native/NATIVE-RICH-CLIPBOARD.md) and
[0.17.6 release scope](../../../docs/native-0.17.6-release.md). This experiment
does not replace those gates, requalify audio or change the default again.

Keep explicit TigerVNC compatibility and immutable existing runtime pins.
Hosts adapt to the native SDK and policy contracts rather than preserving
legacy method shapes. Runtime provider conversion remains an explicit
recreation/migration boundary; ordinary Manager restart must not change it.
Retain compatible previous releases and operator-owned state snapshots for
rollback. [Native provenance](../../../third_party/kasm/README.md) and
[third-party notices](../../../THIRD_PARTY_NOTICES.md) remain authoritative;
this experiment adds no upstream component or public App template.

## Reproduce

Use a disposable, non-root systemd user with a working user bus and the normal
X11/IBus/Core dependencies, Xvfb, sandbox-capable Chrome, GCC/libX11 headers,
Go and Python `websockets`. Download and verify the actual release0.15 archive
and the selected candidate/native pair. Do not recompile the legacy baseline.
Run from this checkout so the App fixture and browser helpers resolve:

```sh
python3 tests/performance/legacy-native-display/measure.py \
  --baseline /path/to/verified-0.15-core \
  --candidate /path/to/verified-candidate-core \
  --native /path/to/verified-native-component \
  --output /tmp/display-comparison-new
```

The output must be new and private. The harness compiles the same C workload
once, packages one synthetic App and installs those exact App bytes in both
catalogs. The 1280×720/depth24 display has a ten-FPS cap, no resize, no WM,
one foreground Viewer and no enabled audio/clipboard/UDP. It paints a fixed
gradient/checker reference or translates it at ten updates per second. One
raw `x` key increments a separately painted acknowledgement marker. Every
run uses its own state, profile, Manager and App; nothing attaches to an
existing user display. The two hosts produced identical fixture App hashes.

After five seconds warmup, sample ten seconds idle and twenty seconds motion.
Measure disjoint Manager/VNC/gateway/server/session cgroups and their live
descendants. Report cgroup CPU, PSS, anonymous PSS and RSS; report the Chrome
process tree separately. Account CPU as one-core percent. Shared account bus
services, the measurement proxy/controller and display compositor are outside
the product totals. Live browser process-tree CPU does not recover exited or
separately reparented child costs. Do not infer long-term memory slope.

An opaque Go reverse proxy counts WebSocket bytes after HTTP101, with no
payload parsing or frame rewriting. Include both legacy RFB and input/control
channels versus the native channel; exclude assets, HTTP handshakes and TLS/IP
overhead. Require the same connected socket IDs through each phase. A static
canvas snapshot samples2747 RGB pixels outside the marker against the C
reference; this is sampled static PSNR/MAE, not full-image/motion quality.

Ten key→paint probes per run use a renderer-monotonic rAF watcher. They include
CDP dispatch/scheduling, encoder/frame pacing and observation overhead; they
are not physical keyboard latency or network RTT. Resource sampling checks
changing markers at about five Hz; it does not observe every ten-Hz paint,
so distinct samples must not be called delivered FPS or a loss ratio.

Each run stops its synthetic App through that Core version's own stop API,
then closes the Manager, proxy, browser and Xvfb. Independent process/unit
inspection confirmed no test leftovers, removed profiles/authority files,
free measurement listeners and no guest OOM events on both hosts. No existing
UAT/production service, public route or Gateway was changed.

## Provenance and limits

[results.json](results.json) contains per-run CPU/PSS/anonymous-PSS/RSS, bytes,
input probes and static quality plus source/artifact identities and the
conditional recommendation. [manifest.json](manifest.json) binds the harness,
counter, C source, result and privately retained raw-result digests. Raw
profiles, paths, process IDs and host identifiers stay outside Git.

The baseline is the published0.15.0 Core built with Go1.27.3, using the pinned
host TigerVNC1.13.1 package. The measured native candidate is Core0.17.7 at
`a0f890281e34bc19f1a4e4291c55745608e81686`, built with Go1.27.4, SDK0.38.0,
and the unchanged published native manifest `6facfe46…`. Therefore this is a
whole-product comparison, not attribution to one codec or source change.
Exact post-merge build/UAT/publication qualification remains separate.

Earlier failed pilots are retained privately. They corrected the accounting
of legacy `/rfb-compat` plus `/input`, generation fields unsupported by the
old stop API, and a port-availability check that mistook TIME_WAIT for a live
listener. Owned leftover pilot components were stopped and independently
checked before final measurement. A completed preliminary series used an
80ms Python input-observation poll; its CPU/bandwidth results are retained,
but the final series uses the renderer watcher to avoid that quantization.
No failed or preliminary trial is silently relabelled as a final pass.
