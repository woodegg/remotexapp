package main

import (
	"bytes"
	"context"
	"encoding/json"
	"net"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

func TestNativeTextRefusesUnownedViewer(t *testing.T) {
	m, item, grant := grantFixture(t)
	grant = issueGrant(t, m, item, grant)
	call := func(req nativeGrantRequest, principal, text string) int {
		t.Helper()
		raw, err := json.Marshal(nativeTextRequest{nativeGrantRequest: req, Text: text})
		if err != nil {
			t.Fatal(err)
		}
		request := httptest.NewRequest(http.MethodPost, "/native/text", bytes.NewReader(raw))
		request = request.WithContext(context.WithValue(request.Context(), requestIdentityKey{}, principal))
		w := httptest.NewRecorder()
		m.serveNativeText(w, request, item.ID)
		return w.Code
	}
	if received := call(grant, "alice", "未连接"); received != http.StatusForbidden {
		t.Fatalf("unclaimed grant status = %d", received)
	}
	key, err := m.claimNativeGrant(claimRequest(grant.Token, "alice"), item)
	if err != nil {
		t.Fatal(err)
	}
	channel := &viewerChannel{generation: grant.SessionGeneration, runtimeID: item.ID}
	m.viewerChannels[channel] = struct{}{}
	if err := m.attachNativeGrant(key, channel); err != nil {
		t.Fatal(err)
	}
	if received := call(grant, "alice", "握手未完成"); received != http.StatusForbidden {
		t.Fatalf("unbound channel status = %d", received)
	}
	if err := m.bindViewerChannel(channel, &http.Response{StatusCode: http.StatusSwitchingProtocols, Body: http.NoBody}); err != nil {
		t.Fatal(err)
	}
	if received := call(grant, "another-principal", "不应写入"); received != http.StatusForbidden {
		t.Fatalf("foreign principal status = %d", received)
	}
	stale := grant
	stale.ConnectionEpoch++
	if received := call(stale, "alice", "不应写入"); received != http.StatusForbidden {
		t.Fatalf("stale epoch status = %d", received)
	}
	if received := call(grant, "alice", strings.Repeat("界", 1366)); received != http.StatusBadRequest {
		t.Fatalf("oversize status = %d", received)
	}
	if received := call(grant, "alice", "现有组件"); received != http.StatusConflict {
		t.Fatalf("unpaired old component status = %d", received)
	}
	m.nativeGrants[key].readOnly = true
	if received := call(grant, "alice", "只读"); received != http.StatusForbidden {
		t.Fatalf("read-only grant status = %d", received)
	}
}

func TestNativeTextCommitBoundsAndReadback(t *testing.T) {
	socket := filepath.Join(t.TempDir(), "input.sock")
	server, err := net.ListenUnix("unix", &net.UnixAddr{Name: socket, Net: "unix"})
	if err != nil {
		t.Fatal(err)
	}
	defer server.Close()
	_ = server.SetDeadline(time.Now().Add(time.Second))
	if err := os.Chmod(socket, 0600); err != nil {
		t.Fatal(err)
	}
	got := make(chan string, 1)
	go func() {
		conn, err := server.AcceptUnix()
		if err != nil {
			return
		}
		defer conn.Close()
		var req struct{ Text string }
		err = json.NewDecoder(conn).Decode(&req)
		if err == nil {
			got <- req.Text
			_ = json.NewEncoder(conn).Encode(map[string]bool{"ok": true})
		}
	}()
	text := strings.Repeat("测", 1363) + "😀e\u0301"
	if len(text) != nativeTextLimit || !validCommittedText(text) {
		t.Fatalf("invalid test boundary: %d", len(text))
	}
	if result := commitNativeText(context.Background(), socket, text); result != "committed" {
		t.Fatalf("commit result = %q", result)
	}
	if value := <-got; value != text {
		t.Fatal("engine received different UTF-8")
	}
	for _, invalid := range []string{text + "!", "a\x00", "a\u009f", "\xff"} {
		if validCommittedText(invalid) {
			t.Fatal("invalid text accepted")
		}
	}
}
