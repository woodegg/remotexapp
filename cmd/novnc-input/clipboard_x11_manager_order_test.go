package main

import (
	"bytes"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"syscall"
	"testing"
	"time"

	"github.com/jezek/xgb/xproto"
)

// An external history app and a standards persistence manager are different
// owners. Exercise both startup orders on one private bus/display. An
// unsupported manager is a negative control, not a persistence success.
func TestXClipboardRealManagerStartupOrder(t *testing.T) {
	if testing.Short() {
		t.Skip("requires private X11, D-Bus, Clipman and xfsettingsd")
	}
	for _, binary := range []string{"Xvfb", "xclip", "dbus-run-session", "gdbus", "xfce4-clipman", "xfsettingsd"} {
		if _, err := exec.LookPath(binary); err != nil {
			t.Skipf("%s unavailable", binary)
		}
	}
	for _, clipmanFirst := range []bool{false, true} {
		name := "standards-first"
		if clipmanFirst {
			name = "history-first"
		}
		t.Run(name, func(t *testing.T) {
			display, bridge := xClipboardTestEmptyBridge(t)
			home := t.TempDir()
			runtime := filepath.Join(home, "run")
			if err := os.Mkdir(runtime, 0o700); err != nil {
				t.Fatal(err)
			}
			// Both private-bus clients can activate the portal despite the GTK
			// knobs. Detach its owned mount after process cleanup, before TempDir.
			t.Cleanup(func() {
				if binary, err := exec.LookPath("fusermount3"); err == nil {
					_ = exec.Command(binary, "-uz", filepath.Join(runtime, "doc")).Run()
				}
			})
			addressFile := filepath.Join(home, "bus-address")
			env := append(xDisplayEnvironment(display), "HOME="+home, "XDG_RUNTIME_DIR="+runtime,
				"XDG_CONFIG_HOME="+filepath.Join(home, "config"), "XDG_CACHE_HOME="+filepath.Join(home, "cache"),
				"XDG_DATA_HOME="+filepath.Join(home, "data"), "GTK_USE_PORTAL=0", "GIO_USE_PORTALS=0")
			first := []string{"xfsettingsd", "--no-daemon"}
			second := []string{"xfce4-clipman", "--sm-client-disable"}
			secondName := "org.xfce.clipman"
			if clipmanFirst {
				first, second = second, first
				secondName = "org.xfce.SettingsDaemon"
			}
			start := func(argv, environment []string, label string) *exec.Cmd {
				t.Helper()
				log, err := os.Create(filepath.Join(home, label+".log"))
				if err != nil {
					t.Fatal(err)
				}
				p := exec.Command(argv[0], argv[1:]...)
				p.Env = environment
				p.SysProcAttr = &syscall.SysProcAttr{Setpgid: true}
				p.Stdout, p.Stderr = log, log
				if err := p.Start(); err != nil {
					_ = log.Close()
					t.Fatal(err)
				}
				t.Cleanup(func() {
					_ = syscall.Kill(-p.Process.Pid, syscall.SIGKILL)
					_ = p.Wait()
					_ = log.Close()
					if t.Failed() {
						data, _ := os.ReadFile(filepath.Join(home, label+".log"))
						t.Logf("owned %s: %s", label, data)
					}
				})
				return p
			}
			argv := append([]string{"dbus-run-session", "--", "sh", "-c",
				`umask 077; printf '%s' "$DBUS_SESSION_BUS_ADDRESS" > "$1"; shift; exec "$@"`, "owned-manager", addressFile}, first...)
			start(argv, env, "first")
			waitForSelectionOwner(t, bridge, "CLIPBOARD_MANAGER", &bytes.Buffer{})
			address, err := os.ReadFile(addressFile)
			if err != nil || len(address) == 0 {
				t.Fatalf("private bus address: %v", err)
			}
			env = append(env, "DBUS_SESSION_BUS_ADDRESS="+string(address))
			start(second, env, "second")
			deadline := time.Now().Add(5 * time.Second)
			for {
				probe := exec.Command("gdbus", "call", "--session", "--dest", "org.freedesktop.DBus",
					"--object-path", "/org/freedesktop/DBus", "--method", "org.freedesktop.DBus.NameHasOwner", secondName)
				probe.Env = env
				data, err := probe.Output()
				if err == nil && strings.Contains(string(data), "true") {
					break
				}
				if time.Now().After(deadline) {
					t.Fatalf("second manager did not acquire its private bus name: %v", err)
				}
				time.Sleep(10 * time.Millisecond)
			}
			// Actual protocol outcome, not startup delay or an empty TARGETS reply.
			err = bridge.handoffEmptySelection()
			if !clipmanFirst && err != nil {
				t.Fatalf("standards-first composition did not confirm empty persistence: %v", err)
			}
			confirmed := err == nil
			t.Logf("historyFirst=%v standardHandoffConfirmed=%v", clipmanFirst, confirmed)
			bridge.conn.Close() // Avoid a second protocol attempt during Close cleanup.
			if confirmed {
				if data, err := readXClipboard(display, "UTF8_STRING"); err != nil || len(data) != 0 {
					t.Fatalf("confirmed empty persistence: bytes=%d err=%v", len(data), err)
				}
				assertXClipboardImageCleared(t, display)
			}
			// Querying the manager afterward must still be possible: the gateway
			// did not kill it or hold the shared X server while awaiting an ACK.
			reader, err := newXClipboardBridge(display, nil)
			if err != nil {
				t.Fatal(err)
			}
			defer reader.Close()
			b := reader.(*xClipboardBridge)
			atom, err := xproto.InternAtom(b.conn, false, uint16(len("CLIPBOARD_MANAGER")), "CLIPBOARD_MANAGER").Reply()
			if err != nil {
				t.Fatal(err)
			}
			owner, err := xproto.GetSelectionOwner(b.conn, atom.Atom).Reply()
			if err != nil || owner.Owner == xproto.WindowNone {
				t.Fatalf("external manager disappeared: %v %v", owner, err)
			}
		})
	}
}
