module github.com/woodegg/remotexapp

go 1.26.0

toolchain go1.27.4

require github.com/gorilla/websocket v1.5.4-0.20240701034025-d67f41855da4

require (
	github.com/jezek/xgb v1.3.1
	golang.org/x/mod v0.43.0
	golang.org/x/sys v0.50.0
)

require (
	golang.org/x/net v0.62.0 // indirect
	golang.org/x/sync v0.24.0 // indirect
	golang.org/x/telemetry v0.0.0-20261009151841-97e8ea77aa2a // indirect
	golang.org/x/tools v0.52.0 // indirect
	golang.org/x/vuln v1.7.0 // indirect
)

tool golang.org/x/vuln/cmd/govulncheck
