package main

import (
	"context"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strings"
	"sync"
	"testing"
)

// External routes differ even when independent container images use identical
// state directories and listen addresses. Cookies share a hostname, not a port.
func TestAudioCanonicalNamespaceSeparatesIndependentManagers(t *testing.T) {
	for _, layout := range []string{"ports", "paths"} {
		t.Run(layout, func(t *testing.T) {
			same := config{stateDir: "/var/lib/remotexapp", listen: "127.0.0.1:8080"}
			managers := []*audioService{(&manager{cfg: same}).audioService(), (&manager{cfg: same}).audioService()}
			if managers[0].cookie != managers[1].cookie {
				t.Fatal("test must use identical legacy cookie selectors")
			}
			var bases [2]string
			if layout == "ports" {
				for i, a := range managers {
					bases[i] = audioTestServer(t, a).URL
				}
			} else {
				server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
					i := 0
					prefix := "/left"
					if strings.HasPrefix(r.URL.Path, "/right/") {
						i = 1
						prefix = "/right"
					}
					r = r.Clone(context.WithValue(r.Context(), requestIdentityKey{}, "alice"))
					r.URL.Path = strings.TrimPrefix(r.URL.Path, prefix)
					managers[i].serve(w, r)
				}))
				t.Cleanup(server.Close)
				bases = [2]string{server.URL + "/left", server.URL + "/right"}
			}
			client := audioTestClient(t)
			scopes := [2]string{}
			principals := [2]string{}
			connections := [2]string{}
			for i, base := range bases {
				status, reply := audioPost(t, client, base, "context", "alice", map[string]any{"namespace": base})
				if status != 200 || reply["namespace"] != base {
					t.Fatalf("namespace context %d: status=%d reply=%v", i, status, reply)
				}
				scopes[i] = reply["scope"].(string)
				principals[i] = reply["principal"].(string)
				body := map[string]any{"namespace": base, "scope": scopes[i], "client": "client"}
				status, grant := audioPost(t, client, base, "grant", "alice", body)
				if status != 200 {
					t.Fatalf("grant %d: %d %v", i, status, grant)
				}
				socket, status := audioDial(t, client, &httptest.Server{URL: base}, grant["token"].(string), "alice")
				if status != 101 {
					t.Fatalf("upgrade %d: %d", i, status)
				}
				var hello map[string]any
				if err := socket.ReadJSON(&hello); err != nil {
					t.Fatal(err)
				}
				connections[i] = hello["connection"].(string)
			}
			if principals[0] == principals[1] {
				t.Fatal("independent public Manager namespaces shared a principal correlation")
			}
			for range 5 {
				for i, base := range bases {
					status, reply := audioPost(t, client, base, "context", "alice", map[string]any{"namespace": base})
					if status != 200 || reply["scope"] != scopes[i] {
						t.Fatalf("independent context replaced scope %d: %d %v", i, status, reply)
					}
					status, reply = audioPost(t, client, base, "renew", "alice", map[string]any{"namespace": base, "scope": scopes[i], "client": "client", "connection": connections[i]})
					if status != 200 {
						t.Fatalf("live socket renewal %d rejected: %d %v", i, status, reply)
					}
				}
			}
			status, _ := audioPost(t, client, bases[0], "logout", "alice", map[string]any{"namespace": bases[0], "scope": scopes[0]})
			if status != 200 {
				t.Fatal("logout failed")
			}
			status, reply := audioPost(t, client, bases[1], "renew", "alice", map[string]any{"namespace": bases[1], "scope": scopes[1], "client": "client", "connection": connections[1]})
			if status != 200 {
				t.Fatalf("other Manager logout broke healthy connection: %d %v", status, reply)
			}
		})
	}
}

func TestAudioCanonicalNamespaceValidationAndAuthority(t *testing.T) {
	a := newAudioService("same-internal-settings", nil)
	server := audioTestServer(t, a)
	client := audioTestClient(t)
	base := server.URL
	for _, namespace := range []string{"relative/path", "ftp://example.test", "https://user:secret@example.test", "https://example.test/?q=1", "https://example.test/#fragment", "https://example.test/a;b", "https://example.test/a%0Ab", "https://example.test/" + strings.Repeat("a", 2048)} {
		if status, _ := audioPost(t, client, base, "context", "alice", map[string]any{"namespace": namespace}); status != 400 {
			t.Errorf("malformed namespace accepted: %d", status)
		}
	}
	_, first := audioPost(t, client, base, "context", "alice", map[string]any{"namespace": base})
	scope, ok := first["scope"].(string)
	if !ok {
		t.Fatalf("context unavailable: %v", first)
	}
	// Even a copied valid cookie value under another namespace's selector must
	// not borrow or revoke the original scope, including the context-refresh path.
	endpoint, _ := url.Parse(base)
	var originalCookie string
	for _, cookie := range client.Jar.Cookies(endpoint) {
		if cookie.Name == a.cookieName(base) {
			originalCookie = cookie.Value
		}
	}
	if originalCookie == "" {
		t.Fatal("missing original namespace cookie")
	}
	client.Jar.SetCookies(endpoint, []*http.Cookie{{Name: a.cookieName(base + "/other"), Value: originalCookie, Path: "/"}})
	// A valid but different namespace is not a substitute for the cookie/scope.
	for _, namespace := range []string{"", base + "/other"} {
		for _, action := range []string{"grant", "logout"} {
			if status, _ := audioPost(t, client, base, action, "alice", map[string]any{"namespace": namespace, "scope": scope, "client": "client"}); status != 403 {
				t.Errorf("wrong namespace %s admitted: %d", action, status)
			}
		}
	}
	if status, _ := audioPost(t, client, base, "grant", "bob", map[string]any{"namespace": base, "scope": scope, "client": "client"}); status != 403 {
		t.Fatal("namespace bypassed authenticated principal")
	}
	// A context in another namespace must not retire the original scope.
	if status, _ := audioPost(t, client, base, "context", "alice", map[string]any{"namespace": base + "/other"}); status != 200 {
		t.Fatal("independent scope failed")
	}
	if status, next := audioPost(t, client, base, "context", "alice", map[string]any{"namespace": base}); status != 200 || next["scope"] != scope {
		t.Fatal("another namespace retired original scope")
	}
	status, grant := audioPost(t, client, base, "grant", "alice", map[string]any{"namespace": base, "scope": scope, "client": "client"})
	if status != 200 {
		t.Fatalf("valid original scope rejected: %v", grant)
	}
	if _, status := audioDial(t, audioTestClient(t), server, grant["token"].(string), "alice"); status != 403 {
		t.Fatal("namespace grant without its cookie authorized upgrade")
	}
	socket, status := audioDial(t, client, server, grant["token"].(string), "alice")
	if status != 101 {
		t.Fatal("valid cookie+grant upgrade failed")
	}
	var hello map[string]any
	if err := socket.ReadJSON(&hello); err != nil {
		t.Fatal(err)
	}
	if _, status := audioDial(t, client, server, grant["token"].(string), "alice"); status != 403 {
		t.Fatal("one-use grant replay admitted")
	}
	_, changed := audioPost(t, client, base, "context", "bob", map[string]any{"namespace": base})
	if changed["principal"] == first["principal"] || changed["scope"] == scope {
		t.Fatal("namespace retained old authority across an authenticated account change")
	}
	if status, _ := audioPost(t, client, base, "renew", "alice", map[string]any{"namespace": base, "scope": scope, "client": "client", "connection": hello["connection"]}); status != 403 {
		t.Fatal("old account connection renewed after context retirement")
	}
}

func TestAudioNamespaceSupportsCanonicalEscapedPublicBasePaths(t *testing.T) {
	for _, test := range []struct{ namespace, path string }{
		{"https://example.test", "/"},
		{"https://example.test/proxy/manager", "/proxy/manager"},
		{"https://example.test/%E5%BA%94%E7%94%A8", "/%E5%BA%94%E7%94%A8"},
		{"https://example.test/app%20one", "/app%20one"},
	} {
		path, err := audioNamespacePath(test.namespace)
		if err != nil || path != test.path {
			t.Fatalf("public namespace path %q: got %q, %v", test.namespace, path, err)
		}
	}
}

func TestAudioCanonicalNamespaceSurvivesOneManagerRestart(t *testing.T) {
	const identity = "identical-container-config"
	var mu sync.Mutex
	a := newAudioService(identity, nil)
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		mu.Lock()
		current := a
		mu.Unlock()
		current.serve(w, r.WithContext(context.WithValue(r.Context(), requestIdentityKey{}, "alice")))
	}))
	t.Cleanup(server.Close)
	client := audioTestClient(t)
	body := map[string]any{"namespace": server.URL}
	status, first := audioPost(t, client, server.URL, "context", "alice", body)
	if status != 200 {
		t.Fatalf("initial context rejected: %v", first)
	}
	mu.Lock()
	a = newAudioService(identity, nil)
	mu.Unlock()
	status, next := audioPost(t, client, server.URL, "context", "alice", body)
	if status != 200 || next["principal"] != first["principal"] || next["scope"] == first["scope"] || next["service"] == first["service"] {
		t.Fatalf("restart namespace correlation failed: %d %v", status, next)
	}
}
