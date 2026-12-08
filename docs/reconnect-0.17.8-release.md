# Generation-scoped native recovery — 0.17.8

Target: Core **0.17.8 / SDK 0.38.1**, implementation [#140](https://github.com/woodegg/remotexapp/issues/140),
qualification [#141](https://github.com/woodegg/remotexapp/issues/141).
The owner accepted and published the exact candidate at
`76bba35b3c19ab6daba6b9d163c21feede003e37` on 2026-12-08:
[formal release](https://github.com/woodegg/remotexapp/releases/tag/v0.17.8).
Core archive SHA-256:
`3673b2722b2d2f5b309f87acfdb33cc2a3aa8ce7f91a60615d925f19f4e841be`.
Published archive, checksum and evidence match the accepted candidate unchanged.
This documentation follow-up does not change that tag/artifact identity or
assert downstream deployment. #141 retains the qualification and scope record.

A managed runtime can stop normally at generation N and later run at N+1 while
retaining shutdown history. SDK 0.38.0 interpreted that history as a current
shutdown: an ordinary display interruption stopped with `stale-generation`,
retry disappeared and even a new painted Viewer could report displayReady false.

SDK 0.38.1 shares one internal rule between reconnect and recovery view: ignore
only a record whose generation is proven strictly older than the fresh current
generation. Both numbers must be nonnegative safe integers. Current, future,
missing and malformed non-cancelled shutdown remains a veto. Cancelled shutdown
keeps its existing non-veto semantics. Automatic reconnect still requires the
original running generation, App, component and current authority. It cannot
start an App, follow a replacement generation or replay input/lifecycle actions.

## Adoption and compatibility

Use the new served SDK and matching generated assets. Existing host code,
public API/types, Core descriptor/state format, templates, native component and
UDP configuration need no change. Keep using mount state and offered actions;
no custom retry loop, descriptor cleanup, reload or App restart is required.
See [the migration guide](native-host-migration.md#adopt-generation-scoped-recovery-core-0178--sdk-0381).
Retain the exact published 0.17.6 native bundle; do not relabel it as 0.17.8.

## Qualification boundary

- Committed regressions cover historical completed/failed/timed-out/blocked/
  requested records, conservative malformed/current/future negatives, readiness,
  retry, explicit replacement and authorization/cancellation fences.
- Real sandboxed-browser verification must exercise actual managed idle stop/start,
  retained history, repeated WSS detach/reattach and new frames on the same App
  generation/process. Include real desktop, current-generation shutdown and
  lifecycle/authorization negatives; no descriptor fabrication as a positive test.
- Run required source/CI gates, then build and verify the exact post-merge archive
  and test its actual Apps/served SDK before one consolidated owner UAT.
- Only accepted immutable bytes may be tagged and published. Record full commit,
  archive SHA-256, candidate evidence and remaining scope in #141. QA cleanup
  receipts stay private; no deployment identifiers or credentials belong in Git.

Natural OS sleep, physical devices, all browser/OS combinations and downstream
host adoption are separate qualifications. Tests do not reserve clipboard
ownership or override application retention policy. No sandbox deployment is
included in this repository's release operation.
