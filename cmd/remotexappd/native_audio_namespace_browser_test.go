package main

import (
	"context"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"io"
	"io/fs"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/woodegg/remotexapp/internal/sessionaudio"
)

// Private overlay fixture, not a product endpoint. Both actual production
// manager.audioService constructors use identical internal settings. Only the
// private synthetic domain resolver and loopback test ingress are supplied here.
func TestAudioCanonicalNamespaceBrowserFixture(t *testing.T) {
	output := os.Getenv("REMOTEXAPP_AUDIO_NAMESPACE_FIXTURE")
	if output == "" {
		t.Skip("owned browser fixture not requested")
	}
	if os.Getuid() == 0 {
		t.Fatal("non-root fixture required")
	}
	if err := sessionaudio.CheckDependencies(); err != nil {
		t.Fatal(err)
	}
	root, err := os.MkdirTemp("", "rxa-namespace-")
	if err != nil {
		t.Fatal(err)
	}
	defer os.RemoveAll(root)
	names := []string{"left", "right"}
	domains := map[string]*sessionaudio.Domain{}
	for _, name := range names {
		d, err := sessionaudio.Prepare(root, 1, os.Environ())
		if err != nil {
			t.Fatal(err)
		}
		defer d.Close()
		if err = d.Start(context.Background()); err != nil {
			t.Fatal(err)
		}
		domains[name] = d
	}
	makeService := func(name string) *audioService {
		a := (&manager{cfg: config{stateDir: "/var/lib/remotexapp", listen: "127.0.0.1:8080"}}).audioService()
		a.resolve = func(id string, generation int64) (sessionaudio.Record, error) {
			d := domains[name]
			if id != "session" || generation != 1 {
				return sessionaudio.Record{}, errAudioGenerationRetired
			}
			if err := sessionaudio.Validate(d.Record, root, generation); err != nil {
				return sessionaudio.Record{}, err
			}
			return d.Record, nil
		}
		return a
	}
	services := map[string]*audioService{"left": makeService("left"), "right": makeService("right")}
	var mu sync.Mutex
	closeService := func(a *audioService) {
		a.mu.Lock()
		defer a.mu.Unlock()
		a.closed = true
		for _, scope := range a.scopes {
			if scope.connection != nil {
				scope.connection.closeLocked("owned-fixture-retirement")
			}
		}
	}
	defer func() {
		mu.Lock()
		defer mu.Unlock()
		for _, a := range services {
			closeService(a)
		}
	}()
	sdkRoot, err := fs.Sub(sdkFiles, "web/sdk")
	if err != nil {
		t.Fatal(err)
	}
	sdk := http.StripPrefix("/sdk/", http.FileServer(http.FS(sdkRoot)))
	stop := make(chan struct{})
	var once sync.Once
	server := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if strings.HasPrefix(r.URL.Path, "/fixture/") {
			if r.Method != "POST" {
				methodNotAllowed(w, "POST")
				return
			}
			if r.URL.Path == "/fixture/stop" {
				once.Do(func() { close(stop) })
				writeJSON(w, 200, map[string]bool{"ok": true})
				return
			}
			if r.URL.Path == "/fixture/restart" {
				name := r.URL.Query().Get("manager")
				mu.Lock()
				defer mu.Unlock()
				old := services[name]
				if old == nil {
					writeError(w, 400, "unknown owned manager")
					return
				}
				closeService(old)
				services[name] = makeService(name)
				writeJSON(w, 200, map[string]bool{"replaced": true})
				return
			}
			if r.URL.Path == "/fixture/status" {
				mu.Lock()
				defer mu.Unlock()
				result := map[string]map[string]int{}
				for _, name := range names {
					a := services[name]
					a.mu.Lock()
					counts := map[string]int{"connections": 0, "readers": 0, "writers": 0}
					for _, scope := range a.scopes {
						if scope.connection != nil {
							counts["connections"]++
						}
					}
					for _, hub := range a.hubs {
						if hub.reader != nil {
							counts["readers"]++
						}
						if hub.writer != nil {
							counts["writers"]++
						}
					}
					a.mu.Unlock()
					result[name] = counts
				}
				writeJSON(w, 200, result)
				return
			}
			http.NotFound(w, r)
			return
		}
		segments := strings.SplitN(strings.TrimPrefix(r.URL.Path, "/"), "/", 2)
		if len(segments) != 2 {
			http.NotFound(w, r)
			return
		}
		name := segments[0]
		mu.Lock()
		a := services[name]
		mu.Unlock()
		if a == nil {
			http.NotFound(w, r)
			return
		}
		r = r.Clone(context.WithValue(r.Context(), requestIdentityKey{}, "fixture-user"))
		r.URL.Path = "/" + segments[1]
		r.URL.RawPath = ""
		w.Header().Set("Cache-Control", "no-store")
		switch {
		case strings.HasPrefix(r.URL.Path, "/api/audio/"):
			a.serve(w, r)
		case r.URL.Path == "/sdk/index.js":
			serveSDKEntry(w, r)
		case strings.HasPrefix(r.URL.Path, "/assets/"):
			serveBundledAsset(w, r)
		case strings.HasPrefix(r.URL.Path, "/sdk/"):
			sdk.ServeHTTP(w, r)
		case r.URL.Path == "/":
			w.Header().Set("Content-Type", "text/html")
			io.WriteString(w, `<!doctype html><meta charset="utf-8"><title>Owned multi-Manager audio fixture</title><button id="enable">Enable synthetic audio</button>`)
		default:
			http.NotFound(w, r)
		}
	}))
	defer server.Close()
	spki := sha256.Sum256(server.Certificate().RawSubjectPublicKeyInfo)
	metadata := map[string]any{"url": server.URL, "pid": os.Getpid(), "spki": base64.StdEncoding.EncodeToString(spki[:]), "domains": map[string]sessionaudio.Record{"left": domains["left"].Record, "right": domains["right"].Record}, "sameLegacyCookieSelector": services["left"].cookie == services["right"].cookie, "bundledSDK": builtAssetManifest.SDK}
	data, err := json.Marshal(metadata)
	if err != nil {
		t.Fatal(err)
	}
	if err = os.WriteFile(output, data, 0600); err != nil {
		t.Fatal(err)
	}
	select {
	case <-stop:
	case <-time.After(15 * time.Minute):
		t.Error("owned namespace browser fixture timed out")
	}
}
