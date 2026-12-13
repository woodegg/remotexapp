# Core 0.17.9 maintenance release

Published **2026-12-13: Core 0.17.9 / SDK 0.38.1 / Worker 12**.
The owner accepted the exact candidate; [formal v0.17.9](https://github.com/woodegg/remotexapp/releases/tag/v0.17.9)
promotes its unchanged archive. Qualification and release completion are tracked
in [Issue #147](https://github.com/woodegg/remotexapp/issues/147).

- Accepted source: `629e781c6b1f414fd9181067ebd71dc6c64aaed0`.
- Core archive SHA-256:
  `db7c64ec60c408cce796eb99e1df7e8b02f8de147fd02814ce1a09d8ef0a6cca`.
- [Candidate build](https://github.com/woodegg/remotexapp/actions/runs/48412649389)
  and [unchanged-byte publication](https://github.com/woodegg/remotexapp/actions/runs/49069071424)
  succeeded. All three published files were downloaded again and matched the
  accepted inputs; binary VCS/compiler/ISA and archive privacy checks passed.
- Native remains the published 0.17.6 archive,
  SHA-256 `3c2dbb0eeeb40f307390a1e259599fab201b43afca54b66fd42b303b061b28f0`;
  manifest `6facfe465c5435fe0786aa122ff9663848bda4f7fd6caf97bea7e175683c645e`.
  Its fresh published download and all 86 manifest files were verified.

Publication is not downstream deployment or a change to existing runtime pins.

**Post-publication security follow-up:** the current source vulnerability gate
reports five Go 1.27.4 advisories; scans of the published binaries report six
linked-symbol findings. These results have different precision and do not
demonstrate exploitability in every deployment. The official advisories predate
publication; the old candidate scan pass is historical evidence, not current
security clearance. Release notes disclose the finding. The separately
qualified and published [0.17.10 security release](security-0.17.10-release.md)
provides the patched Core and fresh publication checks; select it for new
rollout and explicitly upgrade old runtime pins as described in the migration
guide. [#151](https://github.com/woodegg/remotexapp/issues/151) records correction.
The 0.17.9 tag and assets remain unchanged.

## Included changes

- Dependency maintenance #127/#128/#129: pin setup-go 7.1.0, select
  `golang.org/x/sys` 0.50.0 and `golang.org/x/mod` 0.43.0 with its matching
  tools/sync/telemetry graph. Go language 1.26 and compiler 1.27.4 stay fixed.
- CI/fixture hardening #145/#146: retain the original ordinary directory while
  constructing a replacement identity, and share bounded Ubuntu/npm dependency
  preparation across verification, Nightly, candidate and publication profiles.
  Runtime identity checks, signed packages and release gates are preserved.

The historical Nightly runner did not log its two inode values. An offline
ext4 control demonstrates allocator reuse, not an exact reconstruction of that
runner or a cgroup-v2 product fault. Full source checks, repeated/race controls,
Nightly and a builder check passed for #146; they do not qualify a different
version's final archive.

The distributed notices identify the exact selected versions of the four
compiled third-party Go modules. Their license texts were compared with those
modules (the XGB text retains upstream formatting with unchanged terms), and
release metadata checks reject version drift. This metadata correction changes
no runtime dependency or host API.

## Qualification evidence

The exact archive passed canonical E2E on Ubuntu 24.04 and 26.04, eight actual
native reconnect/history phases and four authority/shutdown/cancellation
negative controls. Sixteen isolated reference-workbench checks exercised
bidirectional text/HTML/PNG clipboard, PNG bytes/pixels, A-to-B-to-A remote
preservation, actual virtual-device speaker/microphone data, display changes,
explicit off/logout and resource cleanup. A separately authenticated public
browser verified exact versions and dual-Viewer painting; it did not enable
media/clipboard for that public-path probe. Human UAT accepted the exact final
candidate. These data checks are not a new natural long-soak or physical-device
qualification.

## Adoption

SDK 0.38.1, Worker/worklet, public API, App Package ABI and all eight App
versions are unchanged. Hosts keep the existing native view/intent interfaces;
no new adapter method, browser permission, heartbeat, clipboard or audio toggle
is required. Serve the matching assets from the accepted Core archive and
retain the existing ingress and coordination policy.

New runtimes still default to KasmVNC. Reuse the exact published 0.17.6 native
archive and its verified manifest; do not relabel or rebuild that component.
Manager restart adopts existing compatible runtime/component pins and is not
an implicit runtime or provider upgrade. Retain state and immutable rollback
artifacts. See the [migration guide](native-host-migration.md).

## Qualification and promotion

1. Merge the reviewed version/document PR through required current-head CI.
2. Build one candidate from the selected exact post-merge commit. Record the
   full commit, archive checksum, hosted run and candidate evidence.
3. Exercise that downloaded archive with canonical Ubuntu 24.04 and 26.04
   E2E and real native Viewer/input/rich clipboard/speaker/microphone controls,
   reconnection, Manager adoption and current-generation safety negatives.
   Retain failure attempts and process/resource/cleanup evidence privately.
4. Stage the same bytes in the project-owned reference UAT and obtain one
   consolidated human acceptance bound to the exact commit and SHA-256.
5. Only then create an annotated `v0.17.9` tag on that commit and promote its
   unchanged candidate. Download the published files again and verify them.

No downstream host deployment, new TURN/UDP endpoint management, natural OS-sleep
qualification, physical-device acceptance or all-browser/platform guarantee
is included. Private environment identities and deployment records stay
outside Git. The prior v0.17.8 release remains immutable.
