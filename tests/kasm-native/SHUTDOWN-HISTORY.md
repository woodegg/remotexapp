# Native shutdown-history regression (#140)

`browser-shutdown-history.py` uses the served SDK in sandboxed headed Chrome,
a real managed on-attach App and an owned TLS loopback socket-fault adapter.
It closes one observed Viewer WSS; it does not change SDK code, forge Core
history, restart a session or reload the page to obtain a positive result.

Independent Managers can still collide on container-wide X11 display numbers
and TCP ports even under different UIDs. Run them in separate containers or
assign non-overlapping test display/port ranges before running suites in
parallel. Relocate a private fixture through a new immutable test App version;
never change the shipped or already sealed App in place.

The lab controller provisions a disposable account/Manager/native bundle and a
private test App copied from `tests/app-package/synthetic` with shared run mode,
on-attach activation and a 10-second vacancy stop-session policy. Install it
through the normal immutable App archive flow; never edit a sealed App. A test
adapter exposes Manager `/api/*`, served `/sdk/*` and a test-only POST
`/fixture?action=cut-viewer&runtime=ID` which closes exactly that Viewer socket
and returns 204. This route is not a shipped Manager API. Preserve gateway and
App PID/start-time evidence independently around each cut.

Run as a non-root browser owner with Xvfb, xauth, Chrome and the Python CDP
prerequisites from `tests/native-audio/headed_cdp.py`. Pass a private JSON file:

```json
{
  "purpose": "remotexapp-shutdown-history-disposable",
  "projectOwnedDisposable": true,
  "origin": "https://127.0.0.1:TEST_PORT",
  "output": "/private/new-evidence-directory",
  "managedId": "qa-shutdown-unique-run",
  "templateId": "synthetic-app",
  "coreVersion": "0.17.8",
  "sdkVersion": "0.38.1",
  "commit": "FULL_CANDIDATE_COMMIT",
  "chrome": "/path/to/chrome",
  "spki": "OWNED_LOOPBACK_CERTIFICATE_SPKI"
}
```

The script checks fresh-generation recovery, actual idle stop/start with
retained old shutdown history, three subsequent detach/new-epoch/frame/readiness
checks, and absence of browser lifecycle mutations. It writes raw results on
success or failure and requests a normal stop of its own managed registration.
The controller independently verifies process identity, shutdown completion,
retired services, browser profiles and cgroups before shutting down the owned
QA. Do not reinterpret a cleanup request as proof of cleanup.

Current/future/unproven shutdown, changed generation/component, authorization,
late-read cancellation and explicit reattach admission also have focused unit
regressions. Exact-archive qualification additionally exercises the shipped
user-home desktop and lifecycle faults; this small fixture alone is not a
full release, downstream deployment, physical-device or OS-sleep acceptance.
