package main

import (
	"context"
	"encoding/json"
	"io"
	"net"
	"net/http"
	"os"
	"path/filepath"
	"syscall"
	"time"
	"unicode"
	"unicode/utf8"
)

const nativeTextLimit = 4096

type nativeTextRequest struct {
	nativeGrantRequest
	Text string `json:"text"`
}

func validCommittedText(text string) bool {
	if len(text) == 0 || len(text) > nativeTextLimit || !utf8.ValidString(text) {
		return false
	}
	for _, char := range text {
		if unicode.IsControl(char) && char != '\n' && char != '\t' {
			return false
		}
	}
	return true
}

func (m *manager) serveNativeText(w http.ResponseWriter, r *http.Request, id string) {
	if r.Method != http.MethodPost {
		methodNotAllowed(w, "POST")
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	var req nativeTextRequest
	if err := decodeStrictJSON(http.MaxBytesReader(w, r.Body, 28<<10), &req); err != nil || !validCommittedText(req.Text) {
		writeError(w, http.StatusBadRequest, "invalid committed text request")
		return
	}
	key, valid := grantKey(req.Token)
	if !valid || req.ReadOnly || grantIdentity(r) == "" {
		writeError(w, http.StatusForbidden, "native Viewer grant rejected")
		return
	}
	// Never queue an input behind a generation transition or another
	// commit. Once admitted, the bounded IPC finishes before replacement.
	if !m.lifecycleMu.TryLock() {
		writeError(w, http.StatusConflict, "native text input busy")
		return
	}
	defer m.lifecycleMu.Unlock()

	item := m.get(id)
	m.mu.RLock()
	g := m.nativeGrants[key]
	now := time.Now()
	grantOK := g != nil && !g.readOnly && g.claimed && g.channel != nil && g.channel.body != nil &&
		g.principal == grantIdentity(r) && g.login == m.viewerLoginBinding(r) &&
		g.runtime == id && g.generation == req.SessionGeneration &&
		g.component == req.ComponentDigest && g.viewer == req.ViewerID &&
		g.epoch == req.ConnectionEpoch && now.Add(time.Second).Before(g.expires)
	if grantOK {
		_, grantOK = m.viewerChannels[g.channel]
	}
	m.mu.RUnlock()
	if !grantOK {
		writeError(w, http.StatusForbidden, "native Viewer grant rejected")
		return
	}
	if !isKasm(item) || item.Components.Kasm == nil || item.Components.UnicodeEngine == "" ||
		item.SessionState != "running" || item.SessionGeneration != req.SessionGeneration ||
		item.Components.Kasm.SHA256 != req.ComponentDigest {
		writeError(w, http.StatusConflict, "native text generation unavailable")
		return
	}
	services, err := m.readSessionServices(item)
	if err != nil || services.State != "ready" || m.checkServiceIdentity(item, services.Services["engine"]) != nil {
		writeError(w, http.StatusServiceUnavailable, "native text service unavailable")
		return
	}
	switch commitNativeText(r.Context(), filepath.Join(item.SocketRuntime, "unicode.sock"), req.Text) {
	case "committed":
		writeJSON(w, http.StatusOK, map[string]any{"status": "submitted", "count": utf8.RuneCountInString(req.Text)})
	case "refused":
		writeError(w, http.StatusConflict, "focused application cannot accept committed text")
	default:
		writeError(w, http.StatusServiceUnavailable, "native text submission unavailable or unconfirmed")
	}
}

func commitNativeText(ctx context.Context, path, text string) string {
	info, err := os.Lstat(path)
	if err != nil || info.Mode()&os.ModeSocket == 0 || info.Mode().Perm() != 0600 {
		return ""
	}
	owner, ok := info.Sys().(*syscall.Stat_t)
	if !ok || owner.Uid != uint32(os.Getuid()) {
		return ""
	}
	ctx, cancel := context.WithTimeout(ctx, 750*time.Millisecond)
	defer cancel()
	conn, err := (&net.Dialer{}).DialContext(ctx, "unix", path)
	if err != nil {
		return ""
	}
	defer conn.Close()
	stop := context.AfterFunc(ctx, func() { _ = conn.Close() })
	defer stop()
	deadline, _ := ctx.Deadline()
	_ = conn.SetDeadline(deadline)
	if ctx.Err() != nil || json.NewEncoder(conn).Encode(map[string]string{"text": text}) != nil {
		return ""
	}
	var reply struct {
		OK *bool
	}
	if err := json.NewDecoder(io.LimitReader(conn, 4096)).Decode(&reply); err != nil || reply.OK == nil {
		return ""
	}
	if !*reply.OK {
		return "refused"
	}
	return "committed"
}
