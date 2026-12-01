# Native clipboard A-B-A regression

Issue [#117](https://github.com/woodegg/remotexapp/issues/117) records the original
SDK stale-echo defect; [#119](https://github.com/woodegg/remotexapp/issues/119) now
owns systematic repair/qualification. Tests use actual NativeClipboard with
synthetic browser/display APIs and content. They do not mutate an OS clipboard
or prove a particular WeChat incident's cause.

1. Enable both directions and acquire the focused baseline.
2. Copy local A; sync uploads A. An immediate actual echo is a no-op.
3. Copy remote B; sync writes B locally.
4. Copy remote A again. Expected: local becomes A without an upload loop.
   The old lastSent marker ignored this new A, leaving local B.
5. A later explicit paste could upload stale B and overwrite remote A.

The development repair removes permanent payload-based echo suppression. Actual
local-value/baseline comparison suppresses no-op echoes and protects concurrent
local copies; a new remote A replaces an older pending B. Run the mandatory tests:

```sh
node --test cmd/remotexappd/web/sdk/native-clipboard.test.mjs \
  cmd/remotexappd/web/sdk/native-clipboard-data.test.mjs
```

There are no A-B-A TODOs or opt-in flags now. The original d4eecb4 reproduction
had four desired assertions marked TODO by default and a strict environment flag
that produced four failures. That historical mode is not the current gate.
Current cases cover text, HTML plus text, PNG plus text, the subsequent paste,
rapid B/A offers, A arriving during B's delivery, a conflicting new local copy
and 100 repeated remote cycles. The genuine-echo controls must still pass.
PNG here tests representation identity, not decoding or a physical image copy.

[Real Chrome/X11 old/new control](../native-audio/results-clipboard-aba-20261128.json)
reproduces stale overwrite on the original SDK and passes on the development
module with 20 further cycles. It deliberately uses the same archived Core/Kasm
pair while changing the served SDK; it is not exact-release qualification.
Final immutable-candidate browser/format/normalization/size/multi-owner and
combined-fault qualification remains part of #119. Do not weaken assertions to
expect stale B or infer that the distinct concurrent-upload race is fixed.

## Actual application input and cancellation

The [eight-case immutable-product control](results-native-clipboard-input-20261128.json)
uses real headed sandboxed Chrome, the default bundled SDK, Kasm/X11 and an
owned Mousepad document. Browser Ctrl+V and remote GTK Edit/Paste each save the
expected document bytes. Actual GTK select/copy operations export A, B and A
again; the test waits for a new native destination revision and the corresponding
synchronization baseline before the next operation. Equal local text alone
does not prove that asynchronous application copy has completed.

The same attempt delays a browser clipboard read before native admission,
explicitly disables synchronization, then releases the result. The remote
destination remains unchanged and both requested directions remain off. A fresh
explicit enable subsequently restores real paste. This verifies cancellation
before admission; an already-started OS clipboard write cannot be undone and
must report uncertainty when its completion is unknown.

Earlier fixture failures remain separate: an out-of-root document was correctly
rejected, an initial empty selection was not awaited, and a later attempt did
not await GTK owner/baseline completion. No product or assertion was weakened
to pass them. The final functional attempt passes eight checks; its raw profile
removal flag is false, followed by a separate ownership-qualified cleanup audit.
These cases do not replace the remaining slow-receiver, compatibility,
multi-integration, long-duration, resource or final-candidate gates.


## Separate INCR source compatibility defect

The [matched native Append control](results-clipboard-append-20261128.json)
reproduces a different loss before a transferable offer exists. A 512 KiB source
using Replace reaches the browser; the same INCR source using Append remains
readable by an independent X11 client but leaves the previous browser value.
A fresh Replace source restores synchronization without reconnect. Patch 0031
accepts legitimate Append while bounding the resulting property before Xorg
allocation. Its regression compiles the applied Xorg guard with sanitizer
checks, including existing-property overflow and ownership negatives. Native
repair qualification requires a rebuilt immutable component and is still
pending; these controls do not establish a historical application's cause.


The subsequent [immutable repaired-component control](results-clipboard-append-fixed-20261128.json)
passes one complete eight-check run. Every declared INCR payload uses 32 KiB
chunks: 64 KiB, 512 KiB and 10 MiB reach the browser with matching independent
X11 readback. A 10 MiB plus one-byte source preserves the previous browser
value; a fresh legal Replace source still synchronizes. The new component's
89 tests and independent four-program/81-component-file/served-SDK/cleanup audit
also pass. Two earlier fixture failures remain excluded, not concatenated into
this run. Broader compatibility, fault, resource, natural/stress and final
candidate/UAT gates remain pending.
