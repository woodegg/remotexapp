# Native rich clipboard qualification

Current status: the feature is delivered and #55 is closed. The historical
checkpoints below retain their original candidate identities and limitations;
they do not identify the current release. The current contract is in
[native rich clipboard](../../docs/native-rich-clipboard.md). The
[0.17.7 train](../../docs/clipboard-0.17.7-release.md) retains this suite as
regression coverage while investigating the separate #111 delivery report.

Issue #55 / Draft PR #56 extends #54's native clipboard policy to plain text,
HTML and PNG. This is a development candidate, not a release or human UAT
acceptance. Use the [combined end-to-end checklist](NATIVE-RICH-CLIPBOARD-UAT.md)
for one physical pass covering both PRs.

## Exact candidate

The [sanitized result record](results-native-rich-clipboard-20261103.json)
contains archive and manifest hashes, case results, cleanup and limitations.

| Part | Source and identity |
| --- | --- |
| Core, SDK and test edge | `b1c4385fdb869a3155b6ef437e1aa8d6405e757f`; Core 0.16.0-dev.6, SDK 0.31.0-dev.6 |
| Workbench page | `24155a29deade6c82884f4e07081e6ba31639d2b`; separately pinned static page with the Writer startup timeout correction |
| Native server/client pair | `cc9f4a6877053d45884265a7ecaa88533cf2e127`; separate immutable amd64/arm64 component manifests |
| Writer test App | 1.0.0, source `cc9f4a6877053d45884265a7ecaa88533cf2e127` |
| Retained fixtures | Mousepad 1.0.3 and audio test App 1.0.1 retain their installed package bytes |

Later test/report commits do not replace those runtime artifacts. Australia
and China use amd64; US uses arm64. Deployment selected the new component for
new Apps. Existing running Apps retained their component pin, session generation,
process identity and documents. Expired stopped-instance records are not live
Apps and can be pruned by normal Manager retention.

## What is tested

All clipboard data and remote documents were synthetic. Browser profiles were
isolated; scoped authentication sessions were imported without using the user's
clipboard or physical microphone. Local Chrome 149 and public Chromium 156 ran
on Linux. Browser permission overrides do not test physical permission prompts.

| Suite | Coverage |
| --- | --- |
| Rich clipboard, 16 cases | Actual Writer HTML paste/copy with bold and Chinese; PNG dimensions and pixels; all three representations in one item; delayed/failed/timed-out and superseded X11 owners; INCR; aggregate limits; embedded NUL; file URI exclusion; normalization/no echo; empty no-op and explicit clear |
| WSS rich roundtrip, 2 cases | Actual Writer HTML and PNG in both directions with display explicitly set to WSS |
| Rich lifecycle, 7 cases | Automatic rich upload, same-runtime tabs, two runtimes, focused ownership, no background fan-out, inactive baseline, explicit source choice and reset |
| Public regression, 9 cases per region | Exact served candidate, text copy/paste, painted UDP frames, WSS fallback and UDP recovery, independent embedded Viewers, speaker/synthetic mic, remote Pulse tone detected in browser PCM, clipboard after audio disconnect |
| Old component compatibility, 15 cases | New Core/SDK with an actual old text-only component pin; Chinese/emoji, two runtimes, conflicts, permission revocation, delayed operations, reconnect, manual actions and the old 64 KiB boundary |

Rich clipboard remains on the reliable native control stream. UDP success was
checked using received display bytes and rendered frames during real rich
clipboard use, rather than just an ICE-connected label. The full public audio
regression used text; simultaneous HTML/PNG with physical audio belongs in the
combined UAT checklist.

The delayed-representation test records every browser clipboard write and
requires exactly one complete multi-format item. A fixed sleep after an SSH
fixture command cannot establish partial-state timing over a WAN. A new Writer
document and a fresh remote-copy notification prevent previous document or
clipboard contents from producing false positives.

![Synthetic bold text and PNG in Writer with actual UDP display traffic](native-rich-clipboard-writer.png)

## Failures and follow-up

- The initial workbench candidate registered rich sample buttons before its
  selector helper was initialized. `b1c4385` corrects startup ordering; subsequent
  page, embedded-Viewer and public tests use that exact corrected build.
- Australia Writer launch failures exposed a workbench deadline mismatch:
  the page canceled its request after 15 seconds while Writer allows 45 seconds
  for application readiness. A controlled 18-second dispatch delay reproduces
  cancellation on the old page. `24155a2` allows 60 seconds for Writer startup;
  the same delayed request then opens two ready Viewers in all three regions.
  The correction is a separately pinned page package; no Core/native binary,
  App pin or original process was changed for this follow-up.
- The US host's UDP proxy on the second test port accumulated queued datagrams
  while ICE failed. Recreating only that proxy with identical configuration
  restored actual UDP display traffic. Three subsequent fresh Writer cycles
  exercised UDP and WSS; both host proxy receive queues were then empty.
  This localizes the observed interruption to the forwarding path; it does not
  establish the internal proxy defect or prove automatic recovery/long-term
  stability. The container and the first proxy were not restarted.
- One US WSS HTML readback contained the expected text but lacked bold. Fresh
  Viewer, same-Viewer, explicit-clear and fresh-App repetitions subsequently
  passed without a runtime change. Its trigger remains unestablished. Keep this
  observation open in Issue #55 and explicitly repeat alternating plain text,
  HTML and image paste during physical UAT; do not call it a verified fix.
- A China delay assertion initially assumed fixture RPC completion preceded a
  one-second injected delay. Recording actual writes replaces that timing
  assumption; the subsequent run verifies atomic publication directly.

The original failure results remain in private evidence, with digests in the
sanitized record. Passing later attempts does not erase those observations.

## Remaining gates

Human acceptance remains pending, including the open formatting observation,
real clipboard prompts, physical OS input-method shortcuts, real microphones
and audible playback. Actual embedding-host/workspace behavior, other OS and
browser combinations, and a new long-duration soak are outside these runs.
RTF, arbitrary MIME, file/folder copy and drag-and-drop are excluded features.

Keep #56 stacked on #54 until its dependency is merged. Merge, qualification of
the exact post-merge candidate, immutable publication and downstream deployment
remain separate steps. No release tag or acceptance is implied by this report.


## 2026-11-23 local fault reproduction

Core 0.17.3 (`2bf172d49e81`), SDK 0.34.0 and the pinned Kasm component
served two disposable Mousepad Viewers over WSS to an isolated Chrome
149.0.7827.102 profile. The existing `rich-selection.py` helper supplied
synthetic selections on the real X11 servers. Chrome's actual system
clipboard was used for reads and writes.

| Case | Observed baseline |
| ---- | ----------------- |
| File-only selection, then file markers with an inline PNG | The file-only selection preserved the local sentinel. For the mixed selection, Kasm requested `TARGETS` but never requested `image/png`. A direct X11 read confirmed the 120-byte PNG was available, and Chrome received no Viewer offer. |
| The same PNG without file markers | The SDK reported `copied-to-local`; the PNG read back from Chrome had the same decoded pixels. |
| Browser PNG encoding expands beyond the transfer limit | The remote PNG had 1,520,454 bytes and reached Chrome. Its 4,561,677-byte clipboard readback had identical decoded pixels. The SDK reported `clipboard-uncertain` after writing the PNG. |
| Short text after switching to the second Viewer | The second Viewer reported `clipboard-size` on focus. A new 27-byte X11 text offer reached that Viewer; the oversized image remained on the local clipboard. |
| The short text with a plain local baseline | Replacing the local image with plain text and refocusing the second Viewer allowed a fresh remote offer to replace it. |
| Same-generation Viewer reconnect | The connection epoch advanced and the runtime generation stayed the same. The SDK reset both requested clipboard directions to `off`. |

These are reproductions of the existing behavior. They use synthetic clipboard
data, separate App runtimes, and a dedicated browser profile. The
[follow-on design and acceptance criteria](../../docs/native-rich-clipboard.md#clipboard-faults-and-recovery-follow-on)
record the desired recovery behavior.


## 10 MiB clipboard candidate

The 0.17.4 development build and a new routed Kasm component ran over
loopback TLS/WSS with Chrome 149 on Linux amd64. The Manager and SDK
advertised a 10,485,760-byte aggregate clipboard limit. Existing 2 MiB
rich and 64 KiB text capability pairs were covered by pin and SDK tests.

- The full Writer WSS suite passed 17 cases. Writer copy and paste
  preserved styled Unicode HTML and PNG pixels in both directions.
  X11 INCR and browser uploads accepted the exact 10 MiB limit.
  Excess content, delayed or failed representations, stale X11 ownership
  and file-only selections preserved the destination. One mixed item
  retained all three supported representations. A file-marked selection
  supplied only inline PNG to the browser.
- Seven live lifecycle cases covered two tabs of one runtime, an
  independent runtime, blur and return, explicit source choice and reset.
  A separate two-Viewer run confirmed that short Unicode local text reached
  only the focused remote selection.
- A 4,228,016-byte PNG read back from Chrome as 12,692,239 bytes with the
  same decoded pixels. The SDK reported `copied-to-local`. The next
  27-byte remote text offer from the second Viewer replaced that image
  successfully.

Same-generation reconnect still resets configured clipboard modes.
Clipboard intent recovery remains KNC-011. The local matrix used
synthetic clipboard fixtures and automated browser permissions. Actual
permission prompts, other operating systems, the downstream embedding host
and active WebRTC display transport remain separate qualification work.

## 2026-12-05 fixture compatibility follow-up

The newer SDK's ephemeral browser-local receipt is separate from the three
user content representations. Type assertions exclude only that exact receipt
type and additionally assert it is absent from remote X11 TARGETS. Atomic write,
format, pixel and byte-bound assertions remain unchanged.

Create the helper and synthetic spec as the selected test UID, including under
a private controller umask. A root-owned unreadable spec is a fixture failure,
not a missing remote clipboard offer. Select the actual pasted synthetic Writer
image before Copy: a visible image with a remaining text caret is not an image
selection. Both corrections affect the test driver, not production policy.

The preceding exact 0.17.6 pair passed three 17-case actual-data runs on each
of Ubuntu 24.04 and 26.04. Installed historical Alpine amd64/arm64 pairs passed
16 cases each in three isolated fixtures. These are prior-audit inputs, not
qualification of this edited test driver or a future 0.17.7 artifact; repeat
the actual-data suite before relying on the new driver. Raw operational
records remain private; #55 records sanitized counts and scope.

After those fixture corrections, the edited source was run on both Ubuntu
24.04 and 26.04 against the same published 0.17.6/0.38.0 pair: 17/17 actual
Writer/WSS cases and 40/40 no-SDK native browser-control operations passed on
each. The only template adapter selected the equivalent released LibreOffice
class; the executed suite's SHA-256 matched the edited source after that class
selection. Both controllers removed their browser profiles and stopped their
Apps without cleanup errors. This is fresh evidence for the edited fixture;
it still does not qualify an unbuilt 0.17.7 candidate or the separate supplied
browser's OS clipboard path.
