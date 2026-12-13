# Core 0.17.10 security maintenance

Selected scope: **Core 0.17.10 / SDK 0.38.1 / Worker 12**.
The owner authorized correction and a new release on 2026-12-13 under
[#151](https://github.com/woodegg/remotexapp/issues/151). Exact-candidate human
UAT and publication remain required; this plan is not release acceptance.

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
