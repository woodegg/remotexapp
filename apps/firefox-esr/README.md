# Firefox ESR App Package

This package runs Firefox ESR under Matchbox as an anonymous singleton with
shared persistent profile `default`. The session starts on first attach. Six
detached hours stop the complete runtime; the next create reuses the profile.
The dynamic framebuffer starts at 1280x720, depth 16, and 5 FPS and accepts
client resize requests.

App 3.0.2 resolves the declared `firefox-esr` executable from the Manager
account's runtime `PATH` once per session launch. It supports installations
outside `/usr/bin`, including paths containing spaces, and fails before
starting the window manager when the executable is unavailable. Install this
App package and its declared dependencies independently of Core/SDK; restart
the Manager to reload the catalog. Existing runtimes keep their pinned App
version until explicitly stopped and recreated.

The manager allocates a generic loopback `resources.control` port. The driver
binds WebDriver BiDi to it and reports a bounded control object only after a
visible Firefox window and a successful `session.status` exchange. Consumers
must validate the current-generation ready status and use
`applicationStatus.details.control.endpoints.webSocketUrl`; the old top-level
`controlAddress`, `controlPort`, and `controlWebSocketUrl` fields do not exist
in the major API.

`startUrl` accepts HTTP, HTTPS, or exactly `about:blank`:

```json
{"templateId":"firefox-esr","parameters":{"startUrl":"https://example.com"}}
```

Firefox permits one active BiDi session. Automation must send `session.end`
and wait for success before closing its WebSocket. The endpoint can control
pages, cookies, and browser state and must remain loopback-only.

App 3.0.3 makes termination cleanup resistant to repeated SIGTERM: the first
signal prevents further termination exceptions before unwinding into the
handler's owned-session cleanup. Cancellation and Manager death may both signal
the handler. Cleanup remains bounded and best effort for an unresponsive
browser; it never takes over a foreign controller or restarts Firefox.
