package main

import (
	"bytes"
	"net"
	"os/exec"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/jezek/xgb"
	"github.com/jezek/xgb/xproto"
)

// Gate one real ownership request after the prior ownership reply has arrived.
// A second client then queues an actual X11 copy at this exact interval.
type xClipboardOwnershipGate struct {
	net.Conn
	owner   atomic.Uint32
	block   bool
	seen    chan struct{}
	release chan struct{}
	once    sync.Once
	unblock sync.Once
}

func (c *xClipboardOwnershipGate) resume() {
	c.unblock.Do(func() { close(c.release) })
}

func (c *xClipboardOwnershipGate) Write(data []byte) (int, error) {
	match := len(data) >= 16 && data[0] == 22 && xgb.Get32(data[4:8]) == c.owner.Load()
	if match && c.block {
		c.once.Do(func() { close(c.seen); <-c.release })
	}
	n, err := c.Conn.Write(data)
	if match && !c.block && n == len(data) && err == nil {
		c.once.Do(func() { close(c.seen) })
	}
	return n, err
}

func xClipboardGatedBridge(t *testing.T, display string, block bool) (*xClipboardBridge, *xClipboardOwnershipGate) {
	t.Helper()
	conn, err := net.Dial("unix", "/tmp/.X11-unix/X"+strings.TrimPrefix(display, ":"))
	if err != nil {
		t.Fatal(err)
	}
	gate := &xClipboardOwnershipGate{Conn: conn, block: block,
		seen: make(chan struct{}), release: make(chan struct{})}
	xconn, err := xgb.NewConnNet(gate)
	if err != nil {
		_ = conn.Close()
		t.Fatal(err)
	}
	value, err := newXClipboardBridgeConnection(xconn, func([]clipboardItem, string) {})
	if err != nil {
		t.Fatal(err)
	}
	bridge := value.(*xClipboardBridge)
	t.Cleanup(func() { gate.resume(); _ = bridge.Close() })
	return bridge, gate
}

func TestXClipboardClearIsAtomicAgainstExternalCopy(t *testing.T) {
	if testing.Short() {
		t.Skip("requires private Xvfb and xclip")
	}
	for _, binary := range []string{"Xvfb", "xclip"} {
		if _, err := exec.LookPath(binary); err != nil {
			t.Skipf("%s is unavailable", binary)
		}
	}
	display := startTestXvfb(t)
	t.Setenv("DISPLAY", display)
	t.Setenv("XAUTHORITY", "")
	bridge, clearGate := xClipboardGatedBridge(t, display, true)
	defer clearGate.resume()
	external, copyGate := xClipboardGatedBridge(t, display, false)
	if err := bridge.Set([]clipboardItem{{Type: "text/plain", Data: []byte("retired")}}, nil); err != nil {
		t.Fatal(err)
	}
	clearGate.owner.Store(uint32(bridge.emptyWindow))
	copyGate.owner.Store(uint32(external.window))
	cleared := make(chan struct{})
	go func() { bridge.Clear(); close(cleared) }()
	select {
	case <-clearGate.seen:
	case <-time.After(time.Second):
		t.Fatal("Clear did not reach the ownership transition")
	}
	copied := make(chan error, 1)
	go func() {
		copied <- external.Set([]clipboardItem{
			{Type: "text/plain", Data: []byte("fresh atomic copy")},
			{Type: "text/html", Data: []byte("<b>fresh atomic copy</b>")},
		}, nil)
	}()
	select {
	case <-copyGate.seen:
	case <-time.After(time.Second):
		t.Fatal("external ownership request was not written to the X server")
	}
	// The bytes are on the second connection, but the server must not process
	// them inside Clear's compare-and-change interval. This is an injected
	// scheduling interval, never a production waiting workaround.
	var copyErr error
	completedEarly := false
	select {
	case copyErr = <-copied:
		completedEarly = true
	case <-time.After(100 * time.Millisecond):
	}
	clearGate.resume()
	select {
	case <-cleared:
	case <-time.After(time.Second):
		t.Fatal("Clear did not release the X server")
	}
	if !completedEarly {
		select {
		case copyErr = <-copied:
		case <-time.After(time.Second):
			t.Fatal("queued external copy did not complete after Clear")
		}
	}
	if copyErr != nil {
		t.Fatal(copyErr)
	}
	if completedEarly {
		t.Error("external copy completed inside a non-atomic Clear interval")
	}
	owner, err := xproto.GetSelectionOwner(external.conn, external.atoms.clipboard).Reply()
	if err != nil || owner.Owner != external.window {
		t.Errorf("Clear displaced the queued fresh owner: owner=%v err=%v", owner, err)
	}
	if data, err := readXClipboard(display, "text/html"); err != nil || !bytes.Equal(data, []byte("<b>fresh atomic copy</b>")) {
		t.Fatalf("queued rich copy was changed: bytes=%d err=%v", len(data), err)
	}
}
