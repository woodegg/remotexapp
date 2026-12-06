# Core 0.17.7: clipboard reliability and qualification

Status: [Core 0.17.7 is published](https://github.com/woodegg/remotexapp/releases/tag/v0.17.7).
The owner accepted the exact final candidate on 2026-12-06. Publication promotes
source `81b35dce548aad6637f4269f454b152c00548dfe` without rebuilding; this
publication record is a documentation-only follow-up and does not change the
accepted artifact's identity. Core archive SHA-256:
`8f48028392642f0cbbf7c59bb66e959d3701d3eab2fded295d3fcf22d34557a0`.
SDK 0.38.0 and the [published 0.17.6 native bundle](https://github.com/woodegg/remotexapp/releases/download/v0.17.6/remotexapp-kasm-0.17.6-linux-amd64.tar.gz)
are unchanged; native manifest SHA-256:
`6facfe465c5435fe0786aa122ff9663848bda4f7fd6caf97bea7e175683c645e`.

[Issue #137](https://github.com/woodegg/remotexapp/issues/137) tracks this train
under [Milestone 0.17.7](https://github.com/woodegg/remotexapp/milestone/11).
The starting release is Core 0.17.6 / SDK 0.38.0 at
`3044a028e29f2491878f27f458cd26d6a9fcc7ab`. Core source now targets 0.17.7.
The legacy-only correction keeps SDK 0.38.0 and the published native component
pair unchanged; it supersedes the initially provisional SDK 0.38.1 target.
Record any later browser-contract change and its version impact first.

## Scope and ownership

| Work | Required outcome |
| --- | --- |
| [#111](https://github.com/woodegg/remotexapp/issues/111), native delivery | Separate browser/native admission, another document's writes, focus/permission behavior and SDK races. Repair a reproduced RemoteXApp-owned defect with an old/new regression; retain unresolved external behavior with a precise supported boundary. |
| [#64](https://github.com/woodegg/remotexapp/issues/64), legacy Clipman | Establish a reproducible lifecycle/ownership counterexample or a justified issue disposition. Preserve external clipboard/history ownership; repeated passes alone cannot establish a root-cause fix. |
| [#28](https://github.com/woodegg/remotexapp/issues/28), measured adoption | Compare released 0.15 and the native candidate on equivalent host/workloads/settings, recording CPU, PSS, bandwidth, latency and image quality. Separate different defaults and incomplete measurements. Record the result even when native is not faster. |
| [#4](https://github.com/woodegg/remotexapp/issues/4), historical release | Document the later delivered toolchain objective and retired old branch. Resolve the obsolete train explicitly as superseded; do not invent a 0.14.5 candidate, manual acceptance or publication. |

The owner has accepted and published the rich-clipboard feature from #55.
Keep text, HTML and PNG, the current 10 MiB aggregate limit, old-pin capability
limits and file/folder exclusions in regression coverage. This train does not
select a new display provider, move input/audio to UDP, change authentication
ownership or authorize downstream deployment.

## Clipboard invariants

KNC-001–014 and CLP-016 remain authoritative. Requested mode, current ownership,
an accepted write, verified readback and subsequent clipboard replacement are
different observations. A verified write does not reserve the global OS
clipboard against later changes. Preserve fresh local copies and external X11
owners; never add a periodic unconditional rewrite or a parallel legacy bridge
to mask another writer.

Keep operations bounded and single-flight. Preserve explicit off, permission
revocation, focus/visibility, runtime/generation and principal fences. A
read-only transient failure may recover under current eligible intent; an
uncertain write cannot be replayed as if no mutation occurred. Retain the
published receipt verification and destination revision admission. Any changed
recovery rule needs a dated decision and a regression before adoption.

An isolated document with no SDK is only one negative control. Other documents,
browser subsystems, extensions, native brokers and OS clipboard synchronizers
can still participate. Attribute a cause only after controlling the relevant
participants. Record parsed writes, verification results and later losses
separately, without clipboard bodies, stable fingerprints or credentials in
public diagnostics.

CLP-044 clarifies the legacy exit boundary that supersedes CLP-016's implied
unconditional post-exit replay prevention. Stop new captures before attempting
to hand an explicitly cleared, still-owned selection to the current manager.
Use the standard `CLIPBOARD_MANAGER` / `SAVE_TARGETS` protocol, a server timestamp,
correlated acknowledgements and a 500 ms confirmation-wait budget. Support only
bounded empty-text `MULTIPLE` transfers for this handoff; do not persist a live
payload or add a second native clipboard path.

Wait for observed server-clock advancement and choose a preceding nonzero tick
before a short final owner-check/submission section. This lets X11 reject a
protocol-respecting manager's late ownership claim after a new current-time
copy, including same-millisecond copies. It does not lock the global clipboard
against unrelated writers or a manager that ignores timestamp ordering.

No manager means normal exit. Refusal, replacement, an invalid reply or timeout
is reported as an unconfirmed handoff, followed by connection closure. A manager
that does not implement the protocol may restore its own history afterward.
The gateway cannot guarantee that such external history is erased without
violating the ownership boundary. The wait budget concerns manager/event
confirmation on a responsive X server; it does not replace the outer process
supervisor's handling of a stopped or broken X server.

CLP-045 separately corrects a reproduced ownership race in Clear: checking
ownership and installing the empty owner must form one short X-server critical
section, with local ownership operations serialized as well. A fresh copy
queued by another client then completes afterward and retains its rich formats.
This is distinct from an external manager restoring its own cache after exit.

This follows the [clipboard-manager specification](https://www.freedesktop.org/specifications/clipboard-manager-spec/).
See the [dated decision](design-log.md#2026-12-05--hand-off-a-cleared-legacy-selection-before-exit)
and the reproducible diagnostic's unsupported-manager controls.

## Qualification

1. Freeze exact baseline and candidate bytes, browser identity, component pins
   and the question each experiment tests. Retain failed attempts and fixture
   corrections separately from product changes.
2. Reproduce with synthetic content and actual browser/X11/App readback.
   Include concurrent copies, MIME normalization, A–B–A, late snapshots,
   unsupported/oversize data, timeouts, ownership changes and retirement.
3. Exercise same/different runtime and document ownership, ordinary foreground
   and background transitions, denied/revoked access, explicit off and reconnect.
   Do not disable other user applications to obtain an unexplained pass.
4. For Clipman, retain normal repeated race tests and controlled manager/process
   ordering. Test external identical-copy ownership independently from clearing
   a gateway-owned selection. Do not purge another process's history.
5. For performance, record workload/configuration hashes, architecture and
   actual resource owners, sampling intervals, warmup, repeated paired order,
   rendered data and image reference. Separate measurement gaps and different
   defaults; an idle/connection smoke is not an application performance result.
6. Update focused tests, requirements, adoption guidance and Unreleased notes;
   run `make check` and relevant race, coverage and vulnerability gates.
   Applicable target-like checks must use the actual paired artifact.
7. Finish automation and clean up owned resources before one consolidated UAT.
   Qualify the exact post-merge candidate and publish its unchanged accepted
   bytes only through the existing release process.

Project-private environment matrices, browser/OS traces and deployment records
stay outside Git. Physical devices, OS sleep and unavailable platforms remain
explicitly unverified until tested. Passing an older regional pair does not
qualify a new native component on that platform.

## Investigation checkpoints — 2026-12-05

- A deterministic legacy fault interval now reproduces #64: the empty owner
  has served `TARGETS`, but exits before Clipman obtains empty text. The first
  private overlay reproduced stale replay in 10/10 iterations. See the
  [reproducible diagnostic](../tests/clipman-replay/README.md). A tested
  `SAVE_TARGETS` prototype received no acknowledgement from the Clipman-only
  manager; a fixed waiting interval is not a confirmed handoff or a chosen fix.
- The current rich-clipboard fixture corrects test-UID file ownership, real
  Writer image selection and the browser-private receipt/user-format split.
  Both Ubuntu 24.04 and 26.04 passed all 17 actual Writer/WSS cases against
  published Core 0.17.6 / SDK 0.38.0 with the same pinned native pair. Each also
  passed 40 native browser-control operations. This qualifies the corrected
  fixture on those inputs, not a future 0.17.7 product artifact.
- [Wayland no-SDK and actual served-SDK controls](../tests/kasm-native/WAYLAND-CLIPBOARD.md)
  each reproduce ten matching browser reads with no native selection/request
  before compositor input. A native pointer event admits ten subsequent native
  writes/readbacks per lane; five later native copies per lane stay authoritative.
  This is a browser/native admission boundary, not a new SDK fix or exclusive
  attribution of the original empty-browser-read symptom. The original host's
  compositor/synchronizer controls remain unavailable. Published SDK0.38.0's
  uncertain-readback/concurrent-copy guards remain the product correction.
- The real Xfce manager-order regression confirms empty persistence with
  `xfsettingsd` first; Clipman-first stays unconfirmed. Ten race repetitions in
  local and independent QA lanes retain that explicit external support boundary.
- [P37](../tests/performance/legacy-native-display/README.md) completes #28's
  measured comparison: two independent hosts, twelve runs and120 synthetic
  key-to-painted-marker probes. Native saves server CPU/bandwidth but increases
  browser PSS and lowers default sampled static fidelity; input latency is
  similar. This is a conditional adoption record, not equal-quality superiority,
  final release qualification or a new provider-default change.
- #4 is closed as superseded; its compiler goal shipped in a later release.
  No unperformed0.14.5 acceptance/publication is claimed. Completed #55 remains
  a rich-clipboard regression baseline.

## Issue and release disposition

Close an implementation issue only when its scope is complete, with evidence.
Close an obsolete release plan as superseded rather than completed publication.
If a report cannot be reproduced or exclusively attributed, record that result
and the remaining boundary; do not declare it repaired by retry count.
The new release qualification Issue remains open through exact-artifact UAT,
publication and fresh-download verification. Publication and downstream
adoption are separate decisions.
