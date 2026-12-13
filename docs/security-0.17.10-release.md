# Core 0.17.10 security maintenance

Published **2026-12-13: Core 0.17.10 / SDK 0.38.1 / Worker 12** under
[#151](https://github.com/woodegg/remotexapp/issues/151).
The owner confirmed formal publication after the exact final candidate was
presented for acceptance. [v0.17.10](https://github.com/woodegg/remotexapp/releases/tag/v0.17.10)
promotes those bytes unchanged.

- Commit: `5b5fdfd751f8346e0406641157fe4dab43fd04e1`.
- Archive SHA-256:
  `f3ea980045f9d1fb30e9869afce84e0f4c820b998f7ce473788a03b7673723d0`.
- [Hosted candidate](https://github.com/woodegg/remotexapp/actions/runs/49071968826)
  and [publication](https://github.com/woodegg/remotexapp/actions/runs/49077487798)
  passed. Current source and all four archived binary scans passed before
  tagging and again in publication, with unchanged official database metadata
  and pinned tool identities. Publication retains its separate security artifact.
- The archive, checksum and candidate evidence were downloaded again and
  matched the accepted candidate byte for byte; VCS/Go/ISA/privacy gates passed.
- Native 0.17.6 is reused unchanged: archive
  `3c2dbb0eeeb40f307390a1e259599fab201b43afca54b66fd42b303b061b28f0`,
  manifest `6facfe465c5435fe0786aa122ff9663848bda4f7fd6caf97bea7e175683c645e`.
  A fresh public download verified all 86 manifest files.

These are time-scoped security results, not a guarantee against future
advisories. The old 0.17.9 tag/assets remain immutable.

## Problem and correction

The required current vulnerability gate reports five source-call advisories
against Go1.27.4. Fresh scans of all four published0.17.9 executables report six
linked-symbol findings: GO-2026-7037/7038/7039/7049/7051/7052. Source and binary
analysis have different precision; no malicious-traffic reproduction or
universal exploitability is claimed. Official advisory dates predate our
publication, so the prior scan pass does not establish current security.

Use the official [Go1.27.5 security fixes](https://go.dev/doc/devel/release#go1.27.5)
and select x/net0.64.0 for affected dependency paths. Keep the Go1.26 language
baseline, Ubuntu24.04/amd64-v1 publication baseline and all test gates.
Update build, workflows, packaging, candidate verification and current build
instructions together. Do not replace0.17.9 assets or move its tag.

QCI-004 adds a current security gate both before tagging and immediately before
publication. Revalidate the accepted commit/checksums/compiler/ISA; scan source
and the four executables extracted from that archive. The scanner uses the
official database, with before/after metadata, pinned tool identities, bounded
process groups and retained failure logs. Reject findings, network/metadata
failure, changing database, dirty source or changed candidate inputs. Never
rebuild during promotion or reuse an old passing receipt. Publication retains
separate security evidence without altering the accepted archive/evidence.

## Adoption and qualification

The SDK/Worker/worklet, public APIs, eight App versions/ABI, KasmVNC default and
published native0.17.6 component stay fixed. Hosts retain existing integration
intent and consent. Serve matching assets and verify immutable component pins.
A Manager-only restart adopts compatible old runtimes; it does not patch their
old pinned gateway/Core executables. Save work and use a supported explicit
runtime upgrade or new runtime to select the rebuilt components. Do not
overwrite pinned files or bypass generation/shutdown/ownership safeguards.
See the [host migration guide](native-host-migration.md).

Require source and all-four-binary clean scans, failure controls, full portable,
race and coverage gates, one exact post-merge hosted candidate, canonical
Ubuntu24.04/26.04 archive E2E and real native app/reconnect/clipboard/audio
checks. Obtain one consolidated human UAT result for those exact bytes, run
fresh pre-tag qualification, publish a distinct annotated version and verify
the downloaded public files and native reuse. Publication is not downstream
deployment or physical-device/all-platform qualification.


## Completed qualification and limits

Both Ubuntu 24.04 and 26.04 passed the unchanged canonical downloaded-archive
E2E, after full portable/race/coverage checks. Native managed browser and XFCE
completed eight reconnect phases with retained shutdown history and stable
current-generation App identities. Four real negative controls covered ingress
authorization loss/restoration, driver-refused shutdown and release during
backoff. Sixteen isolated real browser/X11/Pulse checks exercised bidirectional
text/HTML/PNG, A-to-B-to-A preservation, actual speaker/mic data, shared audio
continuity and explicit-off/logout cleanup. A separately authenticated public
browser verified exact assets and actual dual-Viewer/upgraded-desktop frames.

Owned temporary probes/media resources were retired and dedicated QA normally
stopped. Original fixture/audit failures remain recorded. One monitor sample
after positive tests in the negative-control interval returned HTTPError
without a captured status; it is unavailable evidence, not a successful
connection. The disposable TLS fixture later reached its configured maximum
runtime; its timeout is retained separately from completed data-test results.

No new natural one-hour/eight-hour WAN soak, physical audio-device/OS-IME,
all-browser/platform, regional UDP/TURN or downstream host qualification is
claimed. The owner's final publication confirmation does not manufacture
separate physical-device measurements.
