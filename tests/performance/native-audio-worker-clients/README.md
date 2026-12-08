# P20: bounded native audio Worker clients

[#110](https://github.com/woodegg/remotexapp/issues/110) follows the independent
[P19 AudioWorklet retirement](../native-audio-retirement/README.md) repair.
Closing an individual SharedWorker port can leave a native SharedWorkerClient
root alive for the shared runtime's lifetime. Repeating that construction for
each Host grows native wrappers even when its logical references were removed.

The selected worker-v6 architecture caches one native bootstrap per document,
canonical Manager base and worker generation. Each audio controller transfers
an independent disposable MessageChannel to the coordinator. The bootstrap
has no audio route/capture authority. Other controllers and documents retain
their own interests. One inert native bootstrap is deliberately retained for
the document; media WSS and native audio objects retain their separate all-off
and awaited retirement contracts.

Run equal owned-browser controls with the selected source and browser:

```sh
python3 tests/native-audio/browser-worker-hub-retirement.py \
  --browser /path/to/chrome --output /private/control --legacy
python3 tests/native-audio/browser-worker-hub-retirement.py \
  --browser /path/to/chrome --output /private/candidate
```

The harness serves only a temporary loopback test directory, loads the actual
product hub module, keeps another peer usable through fifty retirements, then
retires that peer and idles five seconds before the final native snapshot.
It performs no audio capture, does not enable CDP Network and does not close
the page to obtain its endpoint. Only its owned browser/server are cleaned up.
Raw heaps stay outside Git. `--legacy` changes the construction boundary to
one direct native SharedWorker client per owner, retaining the same logical
echo/disposal control.

| Chrome 149 endpoint | Direct native clients | Document bootstrap |
| --- | ---: | ---: |
| After fifty retirements with one live peer | 51 native clients / 51 ports | 1 native client / 2 ports |
| After final peer retirement and live idle | 51 / 51 | 1 / 1 |

These are browser-native client wrappers; the named shared runtime remains
one in both controls. They are not counts of Worker processes.

An actual supplied Chrome 158 source-module control independently returns
1/2 with a live peer and 1/1 after all logical peers retire. Its private source
and raw-report digests are bound in [results](results.json) and
[manifest](manifest.json). Audio object counts are zero because this minimal
mechanism probe does not create audio; it is not proof of full audio cleanup.

The first development callback closure shared a lexical environment with the
first logical client and retained its port. Moving native-hub creation into a
separate factory removed that root; retain this rejected observation. A
separate idle observer socket closure is not a product-media event.

Accepted scope is bounded native client construction in these controls. Actual
served SDK/Worker pairing, cross-tab speaker/mic continuity, Worker failover,
full resource trends, immutable archive and human UAT are separate gates.
Do not interpret counts as whole-browser RSS/PSS or zero-cost idle behavior.

## Worker 8 repeated silent-exit control (2026-11-28)

The [Worker 7 real SDK control](../../native-audio/results-worker-silent-exit-20261128.json)
reproduced a second-exit recovery block. Worker 8 adds a same-name native
bootstrap probe after a cached logical init timeout, qualified by the new
Worker's random incarnation ID. An unknown or unchanged incarnation cannot
reset that budget. This replaces the fixed lifetime failover-name limit while
preserving the native-client bound.

```sh
python3 tests/native-audio/browser-worker-hub-retirement.py \
  --browser /path/to/chrome --output /private/silent-exits \
  --silent-exits --cycles 50
```

The actual product hub now passes fifty actual `self.close()`/recovery cycles
under one name in Chrome 158.0.8127.88. Every cached logical init must time out;
a fresh bootstrap must report a distinct incarnation. Native snapshots retain
one SharedWorker client/two ports with the live logical owner and one client/one
port after owner retirement and live idle. Playback/capture native counts are
zero because this mechanism probe creates no audio. Headless mode, disabled
sandbox and diagnostic GC snapshots are explicit limits of this control; the
separate real headed SDK/Kasm/Pulse repeated-exit control and long-duration,
multi-owner, resource and release gates still apply. The earlier accepted
measurements and failed Worker 7 evidence are retained.

## Actual hung-Worker current-pair control (2026-11-28)

[Current-pair fault evidence](../../native-audio/results-multidoc-worker-hang-20261128.json)
adds actual busy-loop failure with the served SDK, real Kasm and private Pulse.
The first hung Worker is replaced while preserving capture and restoring new
data. Two hung names reach bounded failure with four native SharedWorker
clients and six MessagePorts at a live-page diagnostic endpoint. Explicit off
still commits and stops capture; final owner retirement returns the nine sampled
audio classes to zero. Six ports include the full SDK graph/owner path and are
not the earlier minimal no-audio one-port endpoint. Do not compare them as equal
workloads or infer whole-browser allocation from their counts.

A separate two-document/two-App ownership control verifies one audio channel,
one capture, selected routes and authorized handoff. Neither run replaces the
unresolved earlier anonymous-PSS review, natural/stress gates or exact final
candidate acceptance. Prior accepted minimal results remain unchanged.

## Retained terminal-handle follow-up (2026-11-28)

The [full SDK follow-up](../../native-audio/results-terminal-handle-freeze-20261128.json)
finds one additional logical MessagePort after real audio use and Host disposal
while the caller retains its public interest handle. A strong heap path leads
through the handle's private binding; the other port belongs to the permitted
native bootstrap. Both the continuous-audio and twenty-Worker-exit endpoints
have one client/two ports and zero of the nine sampled native audio classes.
The timed controls are not resource acceptance: these endpoints fail the
one-port retirement gate. Six red model regressions and the targeted repair
cover release, dispose, logout, runtime retirement and late acknowledgements.
The repaired actual SDK/native/Pulse control follows one real Worker exit and
returns to one client/one port with all nine sampled audio classes zero while
the page stays alive and the caller keeps its terminal handle. A separate
eight-check two-document/two-App run verifies actual suspension handoff with
one Chrome capture, domain epoch replacement, fresh data and final cleanup.
Neither control qualifies twenty repeated exits, whole-process memory or full
natural/stress acceptance. The accepted minimal no-audio baseline above is
unchanged.

A later [matched three-profile resource control](../../native-audio/results-matched-audio-resources-20261128.json)
uses that repaired product. Both actual-Worker-exit lanes complete twenty exits
with new mic data and the original source/processor/capture request; each returns
to one bootstrap/one port/nine audio classes zero. The no-exit lane completes its
twenty mic checks and the same native endpoint but fails final browser-speaker
readback. **The entire matched attempt is failed**, despite the two scoped
repeated-exit passes. All observed PCM windows are retained. Warmed anonymous-PSS
endpoint decreases in these short samples do not qualify long-term allocation;
common blank-browser allocation is not attributed to a particular subsystem.
Natural/stress, steady-PCM attribution and final acceptance remain open.

The [Worker 10 native follow-up](../../native-audio/results-duplex-native-bootstrap-20261128.json)
passes seven scoped audio recovery cases but fails a two-name native bootstrap
retirement endpoint (2workers/2ports). All nine audio classes are zero. Native
port close and JS reference removal do not retire the old browser client; a
separate owner-realm mechanism control does. Implementation/requalification is
pending. Keep this failed full-audio case separate from the accepted minimal
no-audio constructor/incarnation controls above.


The [owned bootstrap realm follow-up](../../native-audio/results-bootstrap-realm-recovery-20261128.json) qualifies the new immutable
Worker 10 / registry 9 single-exit native endpoint: all nine audio classes zero,
one SharedWorker and one MessagePort after same-page owner disposal. Seven
scoped fresh-data/ownership recovery cases precede that endpoint. This implements
the selected realm mechanism while preserving other logical owners and bounded
probe metadata. It does not overwrite the earlier failed attempt. The actual
1500ms UI-stall window still has poor signal quality despite later fresh
recovery; repeated retirement, layered output/resource review, all fault classes
and natural/stress gates remain open.


The [complete fifty-retirement/twenty-five-exit follow-up](../../native-audio/results-statistics-realm-retention-20261128.json)
passes fresh audio and the one-Worker/one-port endpoint, then fails Document
retirement: 52 HTMLDocuments remain. Released public handles retain child-owned
statistics object shapes. A separate four-owner parent-copy counterfactual
reduces Documents from six to two. This is an independent full-audio resource
result, not acceptance of whole-process growth or a rewrite of the minimal
constructor baseline. The targeted repair still needs new artifact/duration
qualification, including retained public observer snapshots.


The [new immutable parent-statistics control](../../native-audio/results-parent-statistics-native-20261128.json) passes four
owner retirements and two actual Worker exits while retaining released handles
and public playback receipts. Final HTMLDocuments return to two, all nine audio
classes are zero and one Worker/port remains. Every retained receipt has a
parent-owned prototype. This repairs the demonstrated ownership boundary; it
does not qualify complete fifty-cycle resources, all fault classes or final
natural/stress intervals. Earlier failed controls remain separate.

## Retained failure diagnostics (2026-11-28)

The [retained-error controls](../../native-audio/results-retained-worker-errors-20261128.json)
find another ownership path: a cached rejected Promise retains a native callback
through the Error's raw VM call-site frames. Independent direct-module,
default-bundle and actual nine-App quota counterfactuals reduce ports from two
to one by replacing only the error with equivalent scalar diagnostics.

The corrected immutable product queues error construction outside the native
callback and copies only safe diagnostic values. Eleven actual contract/no-ACK
checks pass with both direct and default bundled SDK paths. A separate five-case
real nine-App quota control keeps twelve rejected public Promises and twelve
Errors reachable through disposal: healthy audio continues, freeing one slot
admits the same ninth App, and final native counts are one bootstrap/one port,
two Documents and zero of the nine sampled audio classes. The caller's failures
are retained, not cleared to manufacture retirement. Diagnostic GC occurs only
at the retirement endpoint. These controls qualify the demonstrated lifetime
boundary; full-class, natural/stress, whole-process and final-candidate gates
remain separate. Earlier failed controls and the minimal baseline stay intact.

## Two public Manager bases and Worker 11 (2026-11-28)

The [multi-Manager native control](../../native-audio/results-multi-manager-audio-20261128.json)
retains two audio owners in one document at distinct public bases. The new
Worker 11 names and registry 10 isolate old protocol reservations. Both live
channels independently renew and carry real synthetic duplex data; one-service
replacement and partial off preserve the other channel. After awaited disposal,
all nine sampled audio classes are zero, with exactly two permitted Manager
bootstrap Workers/ports and three documents. Those counts are per two Manager
bases, not an increase in one Manager's accepted budget. No in-interval GC is
used; the final native snapshot is diagnostic. This is a finite endpoint control,
not fifty replacement cycles, whole-browser trends, natural8h, mixed stress,
full24 or final release qualification. Original single-Manager baselines remain
unchanged.
