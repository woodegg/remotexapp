# Core 0.17.9 maintenance release

Selected scope: **Core 0.17.9 / SDK 0.38.1 / Worker 12**.
Qualification and publication are tracked in
[Issue #147](https://github.com/woodegg/remotexapp/issues/147).
This is a release plan, not accepted UAT, publication or deployment evidence.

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
