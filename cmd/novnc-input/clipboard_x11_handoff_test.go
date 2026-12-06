package main

import (
	"bytes"
	"os"
	"os/exec"
	"path/filepath"
	"sync"
	"sync/atomic"
	"syscall"
	"testing"
	"time"

	"github.com/jezek/xgb"
	"github.com/jezek/xgb/xproto"
)

func startXClipboardPersistenceManager(t *testing.T, display string, bridge *xClipboardBridge) xproto.Window {
	t.Helper()
	for _, binary := range []string{"dbus-run-session", "xfsettingsd"} {
		if _, err := exec.LookPath(binary); err != nil {
			t.Skipf("%s is unavailable", binary)
		}
	}
	home := t.TempDir()
	runtime := filepath.Join(home, "run")
	if err := os.Mkdir(runtime, 0o700); err != nil {
		t.Fatal(err)
	}
	logPath := filepath.Join(home, "manager.log")
	logFile, err := os.Create(logPath)
	if err != nil {
		t.Fatal(err)
	}
	manager := exec.Command("dbus-run-session", "--", "xfsettingsd", "--no-daemon")
	manager.Env = append(xDisplayEnvironment(display), "HOME="+home,
		"XDG_CONFIG_HOME="+filepath.Join(home, "config"),
		"XDG_CACHE_HOME="+filepath.Join(home, "cache"),
		"XDG_DATA_HOME="+filepath.Join(home, "data"),
		"XDG_RUNTIME_DIR="+runtime, "GTK_USE_PORTAL=0", "GIO_USE_PORTALS=0")
	manager.SysProcAttr = &syscall.SysProcAttr{Setpgid: true}
	manager.Stdout, manager.Stderr = logFile, logFile
	if err := manager.Start(); err != nil {
		_ = logFile.Close()
		t.Fatal(err)
	}
	t.Cleanup(func() {
		_ = syscall.Kill(-manager.Process.Pid, syscall.SIGKILL)
		_ = manager.Wait()
		_ = logFile.Close()
		if fusermount, err := exec.LookPath("fusermount3"); err == nil {
			_ = exec.Command(fusermount, "-uz", filepath.Join(runtime, "doc")).Run()
		}
		if t.Failed() {
			data, _ := os.ReadFile(logPath)
			t.Logf("owned clipboard manager output: %s", data)
		}
	})
	// The process writes a file, not this buffer: avoid reading a live bytes.Buffer
	// from the race test while os/exec is concurrently appending diagnostics.
	waitForSelectionOwner(t, bridge, "CLIPBOARD_MANAGER", &bytes.Buffer{})
	atom, err := xproto.InternAtom(bridge.conn, false, uint16(len("CLIPBOARD_MANAGER")), "CLIPBOARD_MANAGER").Reply()
	if err != nil {
		t.Fatal(err)
	}
	owner, err := xproto.GetSelectionOwner(bridge.conn, atom.Atom).Reply()
	if err != nil {
		t.Fatal(err)
	}
	return owner.Owner
}

type xClipboardFaultManager struct {
	conn     *xgb.Conn
	window   xproto.Window
	requests atomic.Int32
	seen     chan xproto.SelectionRequestEvent
	done     chan struct{}
}

// This peer deliberately refuses or corrupts the exit handshake. A successful
// persistence claim is tested separately against real xfsettingsd above.
func startXClipboardFaultManager(t *testing.T, display string, reply func(*xgb.Conn, xproto.SelectionRequestEvent)) *xClipboardFaultManager {
	t.Helper()
	conn, err := xgb.NewConnDisplay(display)
	if err != nil {
		t.Fatal(err)
	}
	window, err := xproto.NewWindowId(conn)
	if err != nil {
		conn.Close()
		t.Fatal(err)
	}
	if err := xproto.CreateWindowChecked(conn, 0, window, xproto.Setup(conn).DefaultScreen(conn).Root,
		0, 0, 1, 1, 0, xproto.WindowClassInputOnly, 0, 0, nil).Check(); err != nil {
		conn.Close()
		t.Fatal(err)
	}
	atom, err := xproto.InternAtom(conn, false, uint16(len("CLIPBOARD_MANAGER")), "CLIPBOARD_MANAGER").Reply()
	if err != nil {
		conn.Close()
		t.Fatal(err)
	}
	if err := xproto.SetSelectionOwnerChecked(conn, window, atom.Atom, xproto.TimeCurrentTime).Check(); err != nil {
		conn.Close()
		t.Fatal(err)
	}
	manager := &xClipboardFaultManager{conn: conn, window: window,
		seen: make(chan xproto.SelectionRequestEvent, 4), done: make(chan struct{})}
	go func() {
		defer close(manager.done)
		for {
			event, err := conn.WaitForEvent()
			if err != nil || event == nil {
				return
			}
			if request, ok := event.(xproto.SelectionRequestEvent); ok {
				manager.requests.Add(1)
				select {
				case manager.seen <- request:
				default:
				}
				if reply != nil {
					reply(conn, request)
				}
			}
		}
	}()
	t.Cleanup(func() {
		conn.Close()
		select {
		case <-manager.done:
		case <-time.After(2 * time.Second):
			t.Error("owned clipboard fault peer did not stop")
		}
	})
	return manager
}

func xClipboardTestEmptyBridge(t *testing.T) (string, *xClipboardBridge) {
	t.Helper()
	if testing.Short() {
		t.Skip("requires private Xvfb")
	}
	if _, err := exec.LookPath("Xvfb"); err != nil {
		t.Skip("Xvfb is unavailable")
	}
	display := startTestXvfb(t)
	t.Setenv("DISPLAY", display)
	t.Setenv("XAUTHORITY", "")
	value, err := newXClipboardBridge(display, func([]clipboardItem, string) {})
	if err != nil {
		t.Fatal(err)
	}
	bridge := value.(*xClipboardBridge)
	t.Cleanup(func() { _ = bridge.Close() })
	if err := bridge.Set([]clipboardItem{{Type: "text/plain", Data: []byte("retired")}}, nil); err != nil {
		t.Fatal(err)
	}
	bridge.Clear()
	return display, bridge
}

func TestXClipboardExitHandoffFaults(t *testing.T) {
	for _, test := range []struct {
		name      string
		mutate    func(*xproto.SelectionNotifyEvent)
		ignore    bool
		immediate bool
	}{
		{name: "unresponsive", ignore: true},
		{name: "refused", mutate: func(event *xproto.SelectionNotifyEvent) { event.Property = xproto.AtomNone }, immediate: true},
		{name: "wrong timestamp", mutate: func(event *xproto.SelectionNotifyEvent) { event.Time++ }},
		{name: "wrong requestor", mutate: func(event *xproto.SelectionNotifyEvent) { event.Requestor++ }},
		{name: "wrong selection", mutate: func(event *xproto.SelectionNotifyEvent) { event.Selection = xproto.AtomPrimary }},
		{name: "wrong target", mutate: func(event *xproto.SelectionNotifyEvent) { event.Target = xproto.AtomString }},
		{name: "wrong property", mutate: func(event *xproto.SelectionNotifyEvent) { event.Property = xproto.AtomString }},
		{name: "ack without saved selection", mutate: func(*xproto.SelectionNotifyEvent) {}, immediate: true},
	} {
		t.Run(test.name, func(t *testing.T) {
			display, bridge := xClipboardTestEmptyBridge(t)
			manager := startXClipboardFaultManager(t, display, func(conn *xgb.Conn, request xproto.SelectionRequestEvent) {
				if test.ignore {
					return
				}
				event := xproto.SelectionNotifyEvent{Requestor: request.Requestor, Selection: request.Selection,
					Target: request.Target, Property: request.Property, Time: request.Time}
				test.mutate(&event)
				// Wrong-requestor events are still sent to the real requestor, to
				// exercise event validation rather than an absent destination.
				_ = xproto.SendEventChecked(conn, false, request.Requestor, 0, string(event.Bytes())).Check()
			})
			start := time.Now()
			err := bridge.handoffEmptySelection()
			elapsed := time.Since(start)
			if err == nil {
				t.Fatal("invalid or absent handoff acknowledgement was accepted")
			}
			if elapsed > 1500*time.Millisecond {
				t.Fatalf("unresponsive manager held exit handoff for %s", elapsed)
			}
			if !test.immediate && elapsed < 250*time.Millisecond {
				t.Fatalf("a mismatching event completed the handoff early: %s", elapsed)
			}
			if manager.requests.Load() != 1 {
				t.Fatalf("SAVE_TARGETS submissions=%d, want one", manager.requests.Load())
			}
			select {
			case request := <-manager.seen:
				if request.Time == xproto.TimeCurrentTime {
					t.Fatal("exit handoff lacks a server timestamp")
				}
			default:
				t.Fatal("manager did not receive the handoff request")
			}
			// This focused peer test called the handshake directly. Close its X11
			// connection so cleanup cannot submit a second handshake as a retry.
			bridge.conn.Close()
		})
	}
}

func TestXClipboardExitPreservesNewExternalCopy(t *testing.T) {
	display, bridge := xClipboardTestEmptyBridge(t)
	manager := startXClipboardFaultManager(t, display, nil)
	value, err := newXClipboardBridge(display, func([]clipboardItem, string) {})
	if err != nil {
		t.Fatal(err)
	}
	external := value.(*xClipboardBridge)
	t.Cleanup(func() { _ = external.Close() })
	if err := external.Set([]clipboardItem{{Type: "text/plain", Data: []byte("fresh external copy")}}, nil); err != nil {
		t.Fatal(err)
	}
	if err := bridge.Close(); err != nil {
		t.Fatal(err)
	}
	if manager.requests.Load() != 0 {
		t.Fatal("exit asked a manager to retain an external owner's copy")
	}
	owner, err := xproto.GetSelectionOwner(external.conn, external.atoms.clipboard).Reply()
	if err != nil || owner.Owner != external.window {
		t.Fatalf("new external owner was displaced: owner=%v err=%v", owner, err)
	}
	if data, err := readXClipboard(display, "UTF8_STRING"); err != nil || !bytes.Equal(data, []byte("fresh external copy")) {
		t.Fatalf("new external selection changed: bytes=%d err=%v", len(data), err)
	}
}

func TestXClipboardNewCopyDuringExitAndConcurrentClose(t *testing.T) {
	display, bridge := xClipboardTestEmptyBridge(t)
	manager := startXClipboardFaultManager(t, display, nil)
	closed := make(chan error, 1)
	go func() { closed <- bridge.Close() }()
	var request xproto.SelectionRequestEvent
	select {
	case request = <-manager.seen:
	case <-time.After(time.Second):
		t.Fatal("exit did not reach the clipboard manager")
	}
	if err := bridge.Set([]clipboardItem{{Type: "text/plain", Data: []byte("late gateway write")}}, nil); err == nil {
		t.Fatal("bridge accepted a new write during shutdown")
	}
	bridge.SetMonitoring(true)
	value, err := newXClipboardBridge(display, func([]clipboardItem, string) {})
	if err != nil {
		t.Fatal(err)
	}
	external := value.(*xClipboardBridge)
	t.Cleanup(func() { _ = external.Close() })
	if err := external.Set([]clipboardItem{
		{Type: "text/plain", Data: []byte("fresh during exit")},
		{Type: "text/html", Data: []byte("<b>fresh during exit</b>")},
	}, nil); err != nil {
		t.Fatal(err)
	}
	// The peer refuses rather than taking over the intervening external copy.
	notify := xproto.SelectionNotifyEvent{Requestor: request.Requestor, Selection: request.Selection,
		Target: request.Target, Property: xproto.AtomNone, Time: request.Time}
	if err := xproto.SendEventChecked(manager.conn, false, request.Requestor, 0, string(notify.Bytes())).Check(); err != nil {
		t.Fatal(err)
	}
	select {
	case err := <-closed:
		if err != nil {
			t.Fatal(err)
		}
	case <-time.After(time.Second):
		t.Fatal("exit did not finish after the manager refused")
	}
	var concurrent sync.WaitGroup
	for i := 0; i < 20; i++ {
		concurrent.Go(func() { _ = bridge.Close() })
	}
	concurrent.Wait()
	if manager.requests.Load() != 1 {
		t.Fatal("concurrent Close retried clipboard persistence")
	}
	owner, err := xproto.GetSelectionOwner(external.conn, external.atoms.clipboard).Reply()
	if err != nil || owner.Owner != external.window {
		t.Fatalf("exit displaced a new external copy: owner=%v err=%v", owner, err)
	}
	if data, err := readXClipboard(display, "text/html"); err != nil || !bytes.Equal(data, []byte("<b>fresh during exit</b>")) {
		t.Fatalf("external rich representation changed: bytes=%d err=%v", len(data), err)
	}
}

func TestXClipboardEmptyMultipleBounds(t *testing.T) {
	display, bridge := xClipboardTestEmptyBridge(t)
	reader, err := xgb.NewConnDisplay(display)
	if err != nil {
		t.Fatal(err)
	}
	defer reader.Close()
	window, err := xproto.NewWindowId(reader)
	if err != nil {
		t.Fatal(err)
	}
	if err := xproto.CreateWindowChecked(reader, 0, window, xproto.Setup(reader).DefaultScreen(reader).Root,
		0, 0, 1, 1, 0, xproto.WindowClassInputOnly, 0, 0, nil).Check(); err != nil {
		t.Fatal(err)
	}
	atom := func(name string) xproto.Atom {
		reply, err := xproto.InternAtom(reader, false, uint16(len(name)), name).Reply()
		if err != nil {
			t.Fatal(err)
		}
		return reply.Atom
	}
	property, destA, destB := atom("TEST_MULTIPLE"), atom("TEST_EMPTY_A"), atom("TEST_EMPTY_B")
	text := bridge.atoms.byName["UTF8_STRING"]
	valid := []xproto.Atom{text, destA, bridge.atoms.byName["image/png"], destB,
		bridge.atoms.multiple, property, text, destA, text, xproto.AtomNone}
	oversize := make([]xproto.Atom, 2*xClipboardMultiplePairs+2)
	for _, test := range []struct {
		name   string
		typeID xproto.Atom
		format byte
		data   []byte
		valid  bool
	}{
		{"valid with rejected pairs", bridge.atoms.atomPair, 32, atomsToBytes(valid), true},
		{"empty", bridge.atoms.atomPair, 32, nil, false},
		{"odd atom list", bridge.atoms.atomPair, 32, atomsToBytes([]xproto.Atom{text, destA, text}), false},
		{"oversize", bridge.atoms.atomPair, 32, atomsToBytes(oversize), false},
		{"wrong type", xproto.AtomString, 32, atomsToBytes([]xproto.Atom{text, destA}), false},
		{"wrong format", bridge.atoms.atomPair, 8, []byte{1, 2, 3, 4}, false},
	} {
		t.Run(test.name, func(t *testing.T) {
			if err := xproto.ChangePropertyChecked(reader, xproto.PropModeReplace, window, destA,
				xproto.AtomString, 8, 4, []byte("keep")).Check(); err != nil {
				t.Fatal(err)
			}
			if err := xproto.ChangePropertyChecked(reader, xproto.PropModeReplace, window, property,
				test.typeID, test.format, uint32(len(test.data)*8/int(test.format)), test.data).Check(); err != nil {
				t.Fatal(err)
			}
			bridge.mu.Lock()
			ok := bridge.serveEmptyMultiple(window, property)
			bridge.mu.Unlock()
			if ok != test.valid {
				t.Fatalf("MULTIPLE success=%v, want %v", ok, test.valid)
			}
			readback, err := xproto.GetProperty(reader, false, window, destA, xproto.GetPropertyTypeAny, 0, 16).Reply()
			if err != nil {
				t.Fatal(err)
			}
			if !test.valid {
				if !bytes.Equal(readback.Value, []byte("keep")) {
					t.Fatal("invalid MULTIPLE mutated a destination")
				}
				return
			}
			if readback.Type != text || readback.Format != 8 || len(readback.Value) != 0 {
				t.Fatal("valid empty target did not replace its destination with empty text")
			}
			result, err := xproto.GetProperty(reader, false, window, property, bridge.atoms.atomPair, 0, 64).Reply()
			if err != nil {
				t.Fatal(err)
			}
			pairs := bytesToAtoms(result.Value)
			if len(pairs) != len(valid) || pairs[1] != destA {
				t.Fatal("MULTIPLE lost the accepted pair")
			}
			for i := 3; i < len(pairs); i += 2 {
				if pairs[i] != xproto.AtomNone {
					t.Fatal("MULTIPLE accepted an unsupported, duplicate or recursive destination")
				}
			}
		})
	}
}

func TestXClipboardExitDoesNotStartNewCapture(t *testing.T) {
	if testing.Short() {
		t.Skip("requires private Xvfb")
	}
	if _, err := exec.LookPath("Xvfb"); err != nil {
		t.Skip("Xvfb is unavailable")
	}
	display := startTestXvfb(t)
	t.Setenv("DISPLAY", display)
	t.Setenv("XAUTHORITY", "")
	captured := make(chan []clipboardItem, 4)
	value, err := newXClipboardBridge(display, func(items []clipboardItem, _ string) { captured <- items })
	if err != nil {
		t.Fatal(err)
	}
	bridge := value.(*xClipboardBridge)
	t.Cleanup(func() { _ = bridge.Close() })
	bridge.SetMonitoring(true)
	value, err = newXClipboardBridge(display, func([]clipboardItem, string) {})
	if err != nil {
		t.Fatal(err)
	}
	external := value.(*xClipboardBridge)
	t.Cleanup(func() { _ = external.Close() })
	if err := external.Set([]clipboardItem{{Type: "text/plain", Data: []byte("positive control")}}, nil); err != nil {
		t.Fatal(err)
	}
	select {
	case items := <-captured:
		if !bytes.Equal(findClipboardItem(items, "text/plain"), []byte("positive control")) {
			t.Fatal("positive capture control did not preserve its source")
		}
	case <-time.After(2 * time.Second):
		t.Fatal("positive capture control was not observed")
	}
	if err := bridge.Set([]clipboardItem{{Type: "text/plain", Data: []byte("retired")}}, nil); err != nil {
		t.Fatal(err)
	}
	bridge.Clear()
	manager := startXClipboardFaultManager(t, display, nil)
	closed := make(chan struct{})
	go func() { _ = bridge.Close(); close(closed) }()
	select {
	case <-manager.seen:
	case <-time.After(time.Second):
		t.Fatal("exit did not reach manager-confirmation waiting")
	}
	bridge.SetMonitoring(true)
	if err := external.Set([]clipboardItem{{Type: "text/plain", Data: []byte("new external copy")}}, nil); err != nil {
		t.Fatal(err)
	}
	select {
	case <-captured:
		t.Fatal("closing bridge started a new external clipboard capture")
	case <-time.After(100 * time.Millisecond):
	}
	select {
	case <-closed:
	case <-time.After(time.Second):
		t.Fatal("unresponsive manager prevented closing")
	}
}

func TestXClipboardDelayedExitTimestampCannotReplaceFreshCopy(t *testing.T) {
	display, bridge := xClipboardTestEmptyBridge(t)
	manager := startXClipboardFaultManager(t, display, nil)
	value, err := newXClipboardBridge(display, func([]clipboardItem, string) {})
	if err != nil {
		t.Fatal(err)
	}
	external := value.(*xClipboardBridge)
	t.Cleanup(func() { _ = external.Close() })
	closed := make(chan struct{})
	go func() { _ = bridge.Close(); close(closed) }()
	var request xproto.SelectionRequestEvent
	select {
	case request = <-manager.seen:
	case <-time.After(time.Second):
		t.Fatal("exit did not reach persistence submission")
	}
	if err := external.Set([]clipboardItem{
		{Type: "text/plain", Data: []byte("new timestamped copy")},
		{Type: "text/html", Data: []byte("<b>new timestamped copy</b>")},
	}, nil); err != nil {
		t.Fatal(err)
	}
	// Model a manager handling the original request late. The X server must
	// reject its old acquisition time even if it sends a success notification.
	if err := xproto.SetSelectionOwnerChecked(manager.conn, manager.window,
		external.atoms.clipboard, request.Time).Check(); err != nil {
		t.Fatal(err)
	}
	notify := xproto.SelectionNotifyEvent{Requestor: request.Requestor, Selection: request.Selection,
		Target: request.Target, Property: request.Property, Time: request.Time}
	if err := xproto.SendEventChecked(manager.conn, false, request.Requestor, 0, string(notify.Bytes())).Check(); err != nil {
		t.Fatal(err)
	}
	select {
	case <-closed:
	case <-time.After(time.Second):
		t.Fatal("exit did not finish after delayed notification")
	}
	owner, err := xproto.GetSelectionOwner(external.conn, external.atoms.clipboard).Reply()
	if err != nil || owner.Owner != external.window {
		t.Fatalf("delayed exit timestamp displaced a new copy: owner=%v err=%v", owner, err)
	}
	if data, err := readXClipboard(display, "text/html"); err != nil || !bytes.Equal(data, []byte("<b>new timestamped copy</b>")) {
		t.Fatalf("delayed persistence changed fresh rich content: bytes=%d err=%v", len(data), err)
	}
}

func TestXClipboardExpiredHandoffDoesNotSubmitOrHoldServer(t *testing.T) {
	display, bridge := xClipboardTestEmptyBridge(t)
	manager := startXClipboardFaultManager(t, display, nil)
	requested, err := bridge.requestEmptyHandoff(&xClipboardHandoff{}, manager.window, 1,
		time.Now().Add(-time.Millisecond))
	if err == nil || requested || manager.requests.Load() != 0 {
		t.Fatal("expired exit handshake submitted work")
	}
	value, err := newXClipboardBridge(display, func([]clipboardItem, string) {})
	if err != nil {
		t.Fatal(err)
	}
	external := value.(*xClipboardBridge)
	t.Cleanup(func() { _ = external.Close() })
	if err := external.Set([]clipboardItem{{Type: "text/plain", Data: []byte("copy after expired handoff")}}, nil); err != nil {
		t.Fatal(err)
	}
	if data, err := readXClipboard(display, "UTF8_STRING"); err != nil || !bytes.Equal(data, []byte("copy after expired handoff")) {
		t.Fatalf("expired handshake retained the server or changed the next copy: bytes=%d err=%v", len(data), err)
	}
}

func TestXClipboardEmptyExitHandoffToRealManager(t *testing.T) {
	if testing.Short() {
		t.Skip("requires private Xvfb, xclip, D-Bus and xfsettingsd")
	}
	for _, binary := range []string{"Xvfb", "xclip"} {
		if _, err := exec.LookPath(binary); err != nil {
			t.Skipf("%s is unavailable", binary)
		}
	}
	display := startTestXvfb(t)
	t.Setenv("DISPLAY", display)
	t.Setenv("XAUTHORITY", "")
	value, err := newXClipboardBridge(display, func([]clipboardItem, string) {})
	if err != nil {
		t.Fatal(err)
	}
	bridge := value.(*xClipboardBridge)
	t.Cleanup(func() { _ = bridge.Close() })
	bridge.SetMonitoring(true)
	manager := startXClipboardPersistenceManager(t, display, bridge)
	if err := bridge.Set([]clipboardItem{{Type: "text/plain", Data: []byte("synthetic retired clipboard")}}, nil); err != nil {
		t.Fatal(err)
	}
	bridge.Clear()
	if err := bridge.Close(); err != nil {
		t.Fatal(err)
	}
	reader, err := xgb.NewConnDisplay(display)
	if err != nil {
		t.Fatal(err)
	}
	defer reader.Close()
	atom, err := xproto.InternAtom(reader, false, uint16(len("CLIPBOARD")), "CLIPBOARD").Reply()
	if err != nil {
		t.Fatal(err)
	}
	owner, err := xproto.GetSelectionOwner(reader, atom.Atom).Reply()
	if err != nil || owner.Owner != manager {
		t.Fatalf("empty selection did not survive gateway exit in its manager: owner=%v err=%v", owner, err)
	}
	if data, err := readXClipboard(display, "UTF8_STRING"); err != nil || len(data) != 0 {
		t.Fatalf("persisted empty selection is not readable: bytes=%d err=%v", len(data), err)
	}
	assertXClipboardImageCleared(t, display)
	// Closed is a lifecycle fence, including callers that still hold the bridge.
	if err := bridge.Set([]clipboardItem{{Type: "text/plain", Data: []byte("late")}}, nil); err == nil {
		t.Fatal("closed bridge accepted a new selection")
	}
	bridge.SetMonitoring(true)
	if err := bridge.Close(); err != nil {
		t.Fatal(err)
	}
}
