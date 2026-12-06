//go:build ignore

// Byte counting only: no WebSocket payload parsing or protocol modification.
package main

import (
	"encoding/json"
	"flag"
	"io"
	"log"
	"net/http"
	"net/http/httputil"
	"net/url"
	"strings"
	"sync"
	"sync/atomic"
)

type counted struct {
	io.ReadWriteCloser
	Path   string
	Rx     atomic.Int64
	Tx     atomic.Int64
	Closed atomic.Bool
}

func (c *counted) Read(b []byte) (int, error) {
	n, e := c.ReadWriteCloser.Read(b)
	c.Rx.Add(int64(n))
	return n, e
}
func (c *counted) Write(b []byte) (int, error) {
	n, e := c.ReadWriteCloser.Write(b)
	c.Tx.Add(int64(n))
	return n, e
}
func (c *counted) Close() error { c.Closed.Store(true); return c.ReadWriteCloser.Close() }
func main() {
	listen := flag.String("listen", "127.0.0.1:22782", "loopback only")
	up := flag.String("upstream", "http://127.0.0.1:22781", "loopback Manager")
	flag.Parse()
	if !strings.HasPrefix(*listen, "127.0.0.1:") {
		log.Fatal("loopback required")
	}
	target, err := url.Parse(*up)
	if err != nil || target.Hostname() != "127.0.0.1" {
		log.Fatal("loopback upstream required")
	}
	var mu sync.Mutex
	sockets := []*counted{}
	proxy := httputil.NewSingleHostReverseProxy(target)
	proxy.ModifyResponse = func(r *http.Response) error {
		if r.StatusCode == 101 {
			log.Printf("owned upgrade path=%s", r.Request.URL.Path)
			c := &counted{ReadWriteCloser: r.Body.(io.ReadWriteCloser), Path: r.Request.URL.Path}
			r.Body = c
			mu.Lock()
			sockets = append(sockets, c)
			mu.Unlock()
		}
		return nil
	}
	http.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/_measure" {
			mu.Lock()
			defer mu.Unlock()
			rows := []map[string]any{}
			for i, c := range sockets {
				rows = append(rows, map[string]any{"id": i, "path": c.Path, "rx": c.Rx.Load(), "tx": c.Tx.Load(), "closed": c.Closed.Load()})
			}
			w.Header().Set("Content-Type", "application/json")
			_ = json.NewEncoder(w).Encode(rows)
			return
		}
		proxy.ServeHTTP(w, r)
	})
	log.Fatal(http.ListenAndServe(*listen, nil))
}
