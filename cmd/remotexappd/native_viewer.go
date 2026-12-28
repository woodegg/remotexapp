package main

import (
	"net/http"
	"net/http/httputil"
	"net/url"
	"path"
	"strings"
)

// Authentication and Origin validation are applied by the Manager's secure
// handler. This allowlist prevents the upstream server's management API from
// becoming part of the public Viewer surface.
func (m *manager) serveNativeInstance(w http.ResponseWriter, r *http.Request, item *instance, route string) {
	if route == "native/grant" || route == "native/lease" || route == "native/revoke" {
		m.serveNativeGrant(w, r, item, strings.TrimPrefix(route, "native/"))
		return
	}
	if route == "native/text" {
		m.serveNativeText(w, r, item.ID)
		return
	}
	if route == "native/prepare" {
		m.prepareNativeViewer(w, r, item.ID)
		return
	}
	if route == "kiosk.html" {
		if r.Method != http.MethodGet && r.Method != http.MethodHead {
			methodNotAllowed(w, "GET, HEAD")
			return
		}
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.Header().Set("Cache-Control", "no-store")
		if r.Method == http.MethodGet {
			_, _ = w.Write(nativeViewerHTML)
		}
		return
	}
	if !strings.HasPrefix(route, "native/") || path.Clean(route) != route {
		http.NotFound(w, r)
		return
	}
	member := strings.TrimPrefix(route, "native/")
	if member != "websockify" && member != "client.js" && !strings.HasSuffix(member, ".wasm") {
		http.NotFound(w, r)
		return
	}
	digests := r.URL.Query()["componentDigest"]
	if item.Components.Kasm == nil || len(digests) != 1 || digests[0] != item.Components.Kasm.SHA256 {
		writeError(w, http.StatusConflict, "stale native component descriptor")
		return
	}
	var channel *viewerChannel
	readOnly := false
	if member == "websockify" {
		if r.Method != http.MethodGet || !isWebSocket(r) {
			writeError(w, http.StatusBadRequest, "WebSocket upgrade required")
			return
		}
		var grant [32]byte
		var err error
		if isKasm(item) {
			grant, err = m.claimNativeGrant(r, item)
			if err != nil {
				writeError(w, http.StatusForbidden, "native Viewer grant rejected")
				return
			}
		}
		if isKasm(item) {
			defer func() {
				m.mu.Lock()
				defer m.mu.Unlock()
				if g := m.nativeGrants[grant]; g != nil && g.channel == nil {
					delete(m.nativeGrants, grant)
				}
			}()
		}
		channel, r, err = m.openViewerChannel(item.ID, true, r)
		if err != nil {
			writeError(w, http.StatusConflict, "Viewer channel unavailable: "+err.Error())
			return
		}
		defer m.closeViewerChannel(channel)
		if isKasm(item) {
			if err := m.attachNativeGrant(grant, channel); err != nil {
				writeError(w, http.StatusForbidden, "native Viewer grant retired")
				return
			}
			m.mu.RLock()
			g := m.nativeGrants[grant]
			readOnly = g != nil && g.readOnly
			m.mu.RUnlock()
		}
	} else if r.Method != http.MethodGet && r.Method != http.MethodHead {
		methodNotAllowed(w, "GET, HEAD")
		return
	} else if member != "client.js" && !strings.HasSuffix(member, ".wasm") {
		http.NotFound(w, r)
		return
	}
	if channel != nil && isKasm(item) {
		m.serveKasmNative(w, r, item, channel, readOnly)
		return
	}
	target := &url.URL{Scheme: "http", Host: item.GatewayAddr}
	proxy := httputil.NewSingleHostReverseProxy(target)
	director := proxy.Director
	proxy.Director = func(request *http.Request) {
		director(request)
		if channel != nil {
			// Terminate the Viewer credential here. The pinned Kasm HTTP parser
			// requires a protocol header even for an ordinary binary stream.
			request.Header.Set("Sec-WebSocket-Protocol", "binary")
		}
		request.URL.Path, request.URL.RawPath = "/"+member, ""
	}
	if channel != nil {
		proxy.ModifyResponse = func(response *http.Response) error {
			if err := m.bindViewerChannel(channel, response); err != nil {
				return err
			}
			if response.StatusCode == http.StatusSwitchingProtocols {
				response.Header.Set("Sec-WebSocket-Protocol", r.Header.Get("Sec-WebSocket-Protocol"))
			}
			return nil
		}
	}
	proxy.ErrorHandler = func(writer http.ResponseWriter, _ *http.Request, _ error) {
		writeError(writer, http.StatusBadGateway, "native display unavailable")
	}
	proxy.ServeHTTP(w, r)
}

func (m *manager) prepareNativeViewer(w http.ResponseWriter, r *http.Request, id string) {
	if r.Method != http.MethodPost {
		methodNotAllowed(w, "POST")
		return
	}
	var request struct {
		SessionGeneration *int64 `json:"sessionGeneration"`
		ComponentDigest   string `json:"componentDigest"`
	}
	if err := decodeStrictJSON(r.Body, &request); err != nil || request.SessionGeneration == nil || *request.SessionGeneration < 0 {
		writeError(w, http.StatusBadRequest, "sessionGeneration is required")
		return
	}
	m.lifecycleMu.Lock()
	defer m.lifecycleMu.Unlock()
	item := m.get(id)
	if !isKasm(item) || item.Components.Kasm == nil || request.ComponentDigest != item.Components.Kasm.SHA256 || (item.State != "server-ready" && item.State != "ready") || item.SessionGeneration != *request.SessionGeneration {
		writeError(w, http.StatusConflict, "stale native Viewer descriptor")
		return
	}
	if item.SessionState != "running" && item.SessionState != "stopped" && item.SessionState != "failed" {
		writeError(w, http.StatusConflict, "session transition is in progress")
		return
	}
	m.cancelBlockedShutdown(id)
	if err := m.startSession(id); err != nil {
		writeError(w, http.StatusConflict, "native session could not start")
		return
	}
	// Preparation is not an attachment. A client which abandons this response
	// must still obey the App's vacancy policy.
	m.scheduleVacancy(id)
	w.Header().Set("Cache-Control", "no-store")
	writeJSON(w, http.StatusOK, m.publicInstance(m.get(id)))
}
