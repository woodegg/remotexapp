# Browser verification and native Wayland clipboard admission (#111)

`copied-to-local` verifies the browser's clipboard readback. It cannot reserve
the operating system clipboard or independently prove another native App's
paste. A browser can retain its own write while its Wayland connection has
not submitted a selection to the compositor.

An owned labwc 0.7.1 / sandboxed headed Chrome 158.0.8127.107 control reproduced
that distinction on Ubuntu 24.04. Neither the browser sandbox nor its clipboard
API was replaced. With only CDP navigation/focus/clicks, ten browser writes and
readbacks matched, but ten independent `wl-paste` reads were empty. There were
no `wl_data_device.set_selection` requests in those write intervals. After a
native virtual-pointer click on the owned compositor, all ten browser and
native reads matched, and all ten writes submitted selections with a nonzero
input serial. The same comparison with the actual served SDK 0.38.0 produced
the same outcome; five later independent native copies remained authoritative
in each lane. See [the content-free record](wayland-clipboard-results.json).

This is a reproduced **browser/native input-admission boundary**, not proof
that every original supplied-browser failure has that cause. The original
report also contained empty browser reads; these controls instead demonstrate
successful browser readback with unsuccessful native delivery. The original
host's compositor, remote desktop synchronizer, extensions and concurrent
writers were not exclusively controlled. Keep those distinctions when
interpreting the investigation.

The RemoteXApp-owned empty/unrelated-readback and concurrent-copy corrections
were delivered in Core 0.17.6 / SDK 0.38.0. The current served-pair regression
also places an independent native copy between a real admitted browser write
and verification: verification reports `clipboard-uncertain`, preserves the new
copy and does not rewrite it. A later native copy after a verified delivery
also remains authoritative. This is a separate regression from compositor
admission; do not attribute either result to the other.

For Wayland automation or another remote browser host, supply input through the
compositor's supported native input path and verify an actual destination
paste or native read. CDP `Page.bringToFront`, renderer focus, injected clicks
and a resolved Clipboard API call are insufficient substitutes. An ordinary
native click in the tested browser admitted later writes; this is not a
universal browser workaround or a new RemoteXApp login requirement. Hosts
retain the existing SDK intent, permission, focus, manual and off contracts.
Do not continuously rewrite the clipboard, bypass consent or install another
legacy bridge to hide a failure outside the SDK's observable boundary.

## Reproduce in isolated QA

Install labwc, wlrctl, wl-clipboard, wayland-utils, a sandbox-capable Chrome,
and the Python `websockets` package. SDK mode also needs the regular Core,
native component and Mousepad dependencies. Run as a disposable **non-root**
account, with a working user bus. The harness creates a separate compositor,
Chrome profile, loopback Manager, catalog and synthetic App; it never connects
to an existing user display or clipboard.

```sh
python3 tests/kasm-native/wayland-clipboard-control.py \
  --output /tmp/wayland-control-new --count 10 --protocol-trace
python3 tests/kasm-native/wayland-clipboard-control.py \
  --core /path/to/verified-core \
  --native /path/to/verified-native-component \
  --output /tmp/wayland-sdk-new --count 10 --protocol-trace
```

`--protocol-trace` is for synthetic, privately retained logs only. Publish
counts and sanitized conclusions, not raw protocol logs or browser profiles.
The compositor has a headless output; Chrome is headed with namespace and
seccomp sandboxing. Virtual-pointer input is native software input, not a
physical-device qualification. Earlier keyboard-only probes did not verify
the intended DOM input target and remain inconclusive; they are not accepted
clipboard or keyboard regressions. Missing tools, setup errors and failed
cleanup must not count as product passes.

The final controls are short experiments, not an audio, resource, natural
one-hour/eight-hour, original-host, GNOME/KDE, other-browser or hardware result.
