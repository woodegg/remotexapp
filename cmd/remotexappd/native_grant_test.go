package main

import (
	"bytes"
	"context"
	"encoding/json"
	"io"
	"net"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync/atomic"
	"testing"
	"time"

	"github.com/gorilla/websocket"
	"github.com/woodegg/remotexapp/internal/testfixture"
)

func grantFixture(t *testing.T) (*manager, *instance, nativeGrantRequest) {
	t.Helper()
	pin := testfixture.KasmProtocol(t, "kasm-udp-text-v1")
	i := &instance{ID: "test-native", State: "ready", SessionState: "running", SessionGeneration: 3, Components: runtimeComponents{DisplayProvider: "kasm", Kasm: &pin, NativeUDP: true}}
	m := &manager{instances: map[string]*instance{i.ID: i}, viewerChannels: map[*viewerChannel]struct{}{}}
	t.Cleanup(func() {
		m.mu.Lock()
		defer m.mu.Unlock()
		for _, g := range m.nativeGrants {
			if g.timer != nil {
				g.timer.Stop()
			}
		}
	})
	return m, i, nativeGrantRequest{SessionGeneration: 3, ComponentDigest: pin.SHA256, ViewerID: "viewer-a", ConnectionEpoch: 7}
}
func grantCall(m *manager, i *instance, q nativeGrantRequest, principal, action string) *httptest.ResponseRecorder {
	b, _ := json.Marshal(q)
	r := httptest.NewRequest("POST", "/native/"+action, bytes.NewReader(b))
	r = r.WithContext(context.WithValue(r.Context(), requestIdentityKey{}, principal))
	w := httptest.NewRecorder()
	m.serveNativeGrant(w, r, i, action)
	return w
}
func issueGrant(t *testing.T, m *manager, i *instance, q nativeGrantRequest) nativeGrantRequest {
	t.Helper()
	w := grantCall(m, i, q, "alice", "grant")
	if w.Code != 200 {
		t.Fatal(w.Code, w.Body.String())
	}
	var v struct {
		Token string `json:"token"`
	}
	json.Unmarshal(w.Body.Bytes(), &v)
	q.Token = v.Token
	return q
}
func claimRequest(token, principal string) *http.Request {
	r := httptest.NewRequest("GET", "/native/websockify", nil)
	r.Header.Set("Sec-WebSocket-Protocol", nativeGrantProtocol+token)
	return r.WithContext(context.WithValue(r.Context(), requestIdentityKey{}, principal))
}
func TestNativeGrantPrincipalReplayAndBindings(t *testing.T) {
	m, i, q := grantFixture(t)
	q = issueGrant(t, m, i, q)
	if _, e := m.claimNativeGrant(claimRequest(q.Token, "mallory"), i); e == nil {
		t.Fatal("wrong principal claimed")
	}
	wrong := *i
	wrong.SessionGeneration++
	if _, e := m.claimNativeGrant(claimRequest(q.Token, "alice"), &wrong); e == nil {
		t.Fatal("wrong generation claimed")
	}
	key, e := m.claimNativeGrant(claimRequest(q.Token, "alice"), i)
	if e != nil {
		t.Fatal(e)
	}
	if _, e = m.claimNativeGrant(claimRequest(q.Token, "alice"), i); e == nil {
		t.Fatal("replayed one-use grant")
	}
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	c := &viewerChannel{runtimeID: i.ID, generation: i.SessionGeneration, cancel: cancel}
	m.viewerChannels[c] = struct{}{}
	if e = m.attachNativeGrant(key, c); e != nil {
		t.Fatal(e)
	}
	for _, modify := range []func(*nativeGrantRequest){func(v *nativeGrantRequest) { v.ViewerID = "other" }, func(v *nativeGrantRequest) { v.ConnectionEpoch++ }, func(v *nativeGrantRequest) { v.ComponentDigest = strings.Repeat("0", 64) }} {
		bad := q
		modify(&bad)
		if grantCall(m, i, bad, "alice", "lease").Code == 200 {
			t.Fatal("wrong grant binding renewed")
		}
	}
	if grantCall(m, i, q, "alice", "lease").Code != 200 {
		t.Fatal("valid lease failed")
	}
	if grantCall(m, i, q, "alice", "revoke").Code != 200 || ctx.Err() == nil {
		t.Fatal("revocation did not cancel")
	}
	if grantCall(m, i, q, "alice", "lease").Code == 200 {
		t.Fatal("revoked grant renewed")
	}
}

type closeCounter struct{ closed atomic.Int32 }

func (c *closeCounter) Close() error             { c.closed.Add(1); return nil }
func (c *closeCounter) Read([]byte) (int, error) { return 0, io.EOF }
func TestNativeGrantExpiryClosesBoundAndPendingUpgrades(t *testing.T) {
	for _, bound := range []bool{true, false} {
		t.Run(map[bool]string{true: "bound", false: "pending"}[bound], func(t *testing.T) {
			m, i, q := grantFixture(t)
			q = issueGrant(t, m, i, q)
			key, e := m.claimNativeGrant(claimRequest(q.Token, "alice"), i)
			if e != nil {
				t.Fatal(e)
			}
			ctx, cancel := context.WithCancel(context.Background())
			defer cancel()
			c := &viewerChannel{runtimeID: i.ID, generation: i.SessionGeneration, cancel: cancel}
			m.viewerChannels[c] = struct{}{}
			if e = m.attachNativeGrant(key, c); e != nil {
				t.Fatal(e)
			}
			body := &closeCounter{}
			response := &http.Response{StatusCode: 101, Body: body}
			if bound {
				if e = m.bindViewerChannel(c, response); e != nil {
					t.Fatal(e)
				}
			}
			m.mu.Lock()
			g := m.nativeGrants[key]
			g.expires = time.Now().Add(10 * time.Millisecond)
			m.scheduleNativeGrantLocked(key, g)
			m.mu.Unlock()
			select {
			case <-ctx.Done():
			case <-time.After(time.Second):
				t.Fatal("expiry did not cancel")
			}
			if !bound && m.bindViewerChannel(c, response) == nil {
				t.Fatal("late upstream upgraded after expiry")
			}
			deadline := time.Now().Add(time.Second)
			for body.closed.Load() == 0 && time.Now().Before(deadline) {
				time.Sleep(time.Millisecond)
			}
			if body.closed.Load() != 1 {
				t.Fatal("owned socket not closed exactly once")
			}
		})
	}
}
func TestNativeGrantCapacityAndExpiredPendingReclamation(t *testing.T) {
	m, i, q := grantFixture(t)
	for n := 0; n < nativeGrantLimit; n++ {
		issueGrant(t, m, i, q)
	}
	if grantCall(m, i, q, "alice", "grant").Code != 429 {
		t.Fatal("unbounded grants")
	}
	for _, g := range m.nativeGrants {
		g.expires = time.Now().Add(-time.Second)
	}
	issueGrant(t, m, i, q)
	if len(m.nativeGrants) != 1 {
		t.Fatal("pending grant expiry leak")
	}
	fresh, _, _ := grantFixture(t)
	for key := range m.nativeGrants {
		if fresh.nativeGrants[key] != nil {
			t.Fatal("grants survived Manager restart")
		}
	}
}

func TestNativeGrantRetiredLeaseIsGoneAndRequiresFreshAuthorization(t *testing.T) {
	for _, retired := range []string{"transport-closed", "expired"} {
		t.Run(retired, func(t *testing.T) {
			m, item, request := grantFixture(t)
			request = issueGrant(t, m, item, request)
			key, _ := grantKey(request.Token)
			if retired == "expired" {
				m.nativeGrants[key].expires = time.Now().Add(-time.Second)
				if w := grantCall(m, item, request, "mallory", "lease"); w.Code != http.StatusForbidden {
					t.Fatalf("foreign identity on an existing expired grant: %d", w.Code)
				}
			} else {
				delete(m.nativeGrants, key)
			}
			if w := grantCall(m, item, request, "alice", "lease"); w.Code != http.StatusGone {
				t.Fatalf("retired lease classified as %d, want410: %s", w.Code, w.Body.String())
			}
			if _, err := m.claimNativeGrant(claimRequest(request.Token, "alice"), item); err == nil {
				t.Fatal("retired credential authorized another channel")
			}
			fresh := request
			fresh.Token = ""
			fresh.ConnectionEpoch++
			fresh = issueGrant(t, m, item, fresh)
			if fresh.Token == request.Token {
				t.Fatal("fresh authorization reused the retired token")
			}
			if w := grantCall(m, item, fresh, "mallory", "lease"); w.Code != http.StatusForbidden {
				t.Fatalf("foreign identity recovered a live credential: %d", w.Code)
			}
		})
	}
}

func TestNativeGrantBackpressureRetirementIsNotAuthorizationLoss(t *testing.T) {
	m, item, request := grantFixture(t)
	start := make(chan struct{})
	backend := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		upgrader := websocket.Upgrader{Subprotocols: []string{"binary"}, CheckOrigin: func(*http.Request) bool { return true }}
		c, err := upgrader.Upgrade(w, r, nil)
		if err != nil {
			return
		}
		defer c.Close()
		if c.WriteMessage(websocket.BinaryMessage, []byte("RFB 003.008\n")) != nil {
			return
		}
		<-start
		_ = c.SetWriteDeadline(time.Now().Add(22 * time.Second))
		payload := make([]byte, 1024*1024)
		for n := 0; n < 64; n++ {
			if c.WriteMessage(websocket.BinaryMessage, payload) != nil {
				return
			}
		}
	}))
	defer func() {
		select {
		case <-start:
		default:
			close(start)
		}
		backend.Close()
	}()
	item.GatewayAddr = strings.TrimPrefix(backend.URL, "http://")
	request = issueGrant(t, m, item, request)
	key, _ := grantKey(request.Token)
	front := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		r = r.WithContext(context.WithValue(r.Context(), requestIdentityKey{}, "alice"))
		m.serveNativeInstance(w, r, m.get(item.ID), "native/websockify")
	}))
	defer front.Close()
	dialer := websocket.Dialer{Subprotocols: []string{nativeGrantProtocol + request.Token}}
	c, _, err := dialer.Dial("ws"+strings.TrimPrefix(front.URL, "http")+"/?sessionGeneration=3&componentDigest="+request.ComponentDigest, nil)
	if err != nil {
		t.Fatal(err)
	}
	defer c.Close()
	if tcp, ok := c.UnderlyingConn().(*net.TCPConn); ok {
		if err := tcp.SetReadBuffer(1024); err != nil {
			t.Fatal(err)
		}
	}
	if _, payload, err := c.ReadMessage(); err != nil || string(payload) != "RFB 003.008\n" {
		t.Fatal("real upgraded channel did not become ready", err)
	}
	close(start)
	// The client deliberately stops reading. Exercise the production15s write
	// deadline, not a test-only shortened timer or a synthetic grant deletion.
	deadline := time.Now().Add(21 * time.Second)
	for time.Now().Before(deadline) {
		m.mu.RLock()
		retired := m.nativeGrants[key] == nil
		m.mu.RUnlock()
		if retired {
			if w := grantCall(m, item, request, "alice", "lease"); w.Code != http.StatusGone {
				t.Fatalf("bounded transport retirement became authorization loss: %d %s", w.Code, w.Body.String())
			}
			return
		}
		time.Sleep(10 * time.Millisecond)
	}
	t.Fatal("nonreading client retained its channel/grant past the production write bound")
}

func TestNativeGrantRealUpgradeAcknowledgesProtocolAndRevokeClosesWire(t *testing.T) {
	m, item, request := grantFixture(t)
	backend := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("Sec-WebSocket-Protocol") != "binary" {
			t.Error("grant was not replaced by the required native binary protocol")
		}
		u := websocket.Upgrader{Subprotocols: []string{"binary"}, CheckOrigin: func(*http.Request) bool { return true }}
		c, err := u.Upgrade(w, r, nil)
		if err != nil {
			return
		}
		defer c.Close()
		if c.WriteMessage(websocket.BinaryMessage, []byte("RFB 003.008\n")) != nil {
			return
		}
		for {
			if _, _, err = c.ReadMessage(); err != nil {
				return
			}
		}
	}))
	defer backend.Close()
	item.GatewayAddr = strings.TrimPrefix(backend.URL, "http://")
	request = issueGrant(t, m, item, request)
	front := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		r = r.WithContext(context.WithValue(r.Context(), requestIdentityKey{}, "alice"))
		m.serveNativeInstance(w, r, m.get(item.ID), "native/websockify")
	}))
	defer front.Close()
	protocol := nativeGrantProtocol + request.Token
	d := websocket.Dialer{Subprotocols: []string{protocol}}
	c, _, err := d.Dial("ws"+strings.TrimPrefix(front.URL, "http")+"/?sessionGeneration=3&componentDigest="+request.ComponentDigest, nil)
	if err != nil {
		t.Fatal(err)
	}
	defer c.Close()
	if c.Subprotocol() != protocol {
		t.Fatal("browser grant protocol was not acknowledged")
	}
	_, payload, err := c.ReadMessage()
	if err != nil || string(payload) != "RFB 003.008\n" {
		t.Fatal("native handshake unavailable", err)
	}
	if grantCall(m, item, request, "alice", "revoke").Code != 200 {
		t.Fatal("revoke failed")
	}
	c.SetReadDeadline(time.Now().Add(time.Second))
	if _, _, err = c.ReadMessage(); err == nil {
		t.Fatal("revoked socket remained readable")
	}
}

func TestNativeClipboardContinuityBindsViewerGrantToTheVerifiedLogin(t *testing.T) {
	m, item, req := grantFixture(t)
	item.Components.NativeClipboard = "text"
	withLogin := func(r *http.Request, login string) *http.Request {
		return r.WithContext(context.WithValue(r.Context(), audioLoginKey{}, login))
	}
	issue := func(manager *manager, login string) (token, binding string) {
		t.Helper()
		payload, _ := json.Marshal(req)
		r := httptest.NewRequest(http.MethodPost, "/native/grant", bytes.NewReader(payload))
		r = r.WithContext(context.WithValue(r.Context(), requestIdentityKey{}, "alice"))
		w := httptest.NewRecorder()
		manager.serveNativeGrant(w, withLogin(r, login), item, "grant")
		var result struct {
			Token          string `json:"token"`
			ClipboardLogin string `json:"clipboardLogin"`
		}
		if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &result) != nil {
			t.Fatalf("grant issue failed: %d", w.Code)
		}
		return result.Token, result.ClipboardLogin
	}
	token, binding := issue(m, "verified-login-example")
	_, same := issue(m, "verified-login-example")
	_, next := issue(m, "different-login-example")
	_, anonymous := issue(m, "")
	if len(binding) != 64 || same != binding || next == binding || anonymous != "" || strings.Contains(binding, "example") {
		t.Fatal("incorrect clipboard correlation")
	}
	if _, err := m.claimNativeGrant(withLogin(claimRequest(token, "alice"), "different-login-example"), item); err == nil {
		t.Fatal("grant accepted after the login changed")
	}
	if _, err := m.claimNativeGrant(withLogin(claimRequest(token, "alice"), "verified-login-example"), item); err != nil {
		t.Fatal(err)
	}
}
