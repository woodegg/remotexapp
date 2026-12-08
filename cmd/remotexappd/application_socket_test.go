package main

import (
	"errors"
	"net"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func applicationSocketFixture(t *testing.T, owned bool) (*manager, *instance, string) {
	t.Helper()
	ipc, err := os.MkdirTemp("", "rx-ipc-")
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = os.RemoveAll(ipc) })
	item := &instance{ID: "application-socket-fixture", Runtime: t.TempDir(), SocketRuntime: ipc,
		Spec: classConfig{ID: "fixture", APIVersion: appPackageAPIVersion}, Components: runtimeComponents{ApplicationSocket: owned}}
	path := filepath.Join(ipc, applicationSocketName)
	listener, err := net.ListenUnix("unix", &net.UnixAddr{Name: path, Net: "unix"})
	if err != nil {
		t.Fatal(err)
	}
	listener.SetUnlinkOnClose(false)
	if err := listener.Close(); err != nil {
		t.Fatal(err)
	}
	return &manager{}, item, path
}

func TestApplicationSocketEnvironmentUsesPinnedShortRoot(t *testing.T) {
	_, item, path := applicationSocketFixture(t, true)
	item.Runtime = filepath.Join(t.TempDir(), strings.Repeat("long-state-", 20))
	if !(&manager{}).newRuntimeComponents().ApplicationSocket {
		t.Fatal("new Core did not reserve its application endpoint")
	}
	for _, test := range []struct {
		name   string
		args   []string
		prefix string
	}{
		{"systemd", appSystemdEnvironmentArgs(item, item.Spec), "--setenv="},
		{"process", appendAppProcessEnvironment([]string{"UNRELATED=preserved"}, item, item.Spec), ""},
	} {
		t.Run(test.name, func(t *testing.T) {
			want := test.prefix + "REMOTEXAPP_APPLICATION_SOCKET=" + path
			found := false
			for _, arg := range test.args {
				if arg == want {
					found = true
				}
			}
			if !found {
				t.Fatalf("missing short reserved path: %v", test.args)
			}
		})
	}
	item.Components.ApplicationSocket = false
	if applicationSocketPath(item) != "" {
		t.Fatal("old pin acquired a new socket capability")
	}
	legacy := appendAppProcessEnvironment([]string{"REMOTEXAPP_APPLICATION_SOCKET=/unexpected/inherited.sock"}, item, item.Spec)
	if legacy[len(legacy)-1] != "REMOTEXAPP_APPLICATION_SOCKET=" {
		t.Fatal("old pin did not fence the inherited endpoint")
	}
	for _, arg := range appSystemdEnvironmentArgs(item, item.Spec) {
		if strings.HasPrefix(arg, "--setenv=REMOTEXAPP_APPLICATION_SOCKET=") && arg != "--setenv=REMOTEXAPP_APPLICATION_SOCKET=" {
			t.Fatal("old pin received application endpoint")
		}
	}
}

func TestApplicationSocketCrashCleanupRetiresOnlyReservedEndpoint(t *testing.T) {
	m, item, path := applicationSocketFixture(t, true)
	unknown := filepath.Join(item.SocketRuntime, "unknown-control")
	if err := os.WriteFile(unknown, []byte("preserve"), 0o600); err != nil {
		t.Fatal(err)
	}
	if err := m.cleanupSessionComponent(item); err != nil {
		t.Fatal(err)
	}
	if _, err := os.Lstat(path); !errors.Is(err, os.ErrNotExist) {
		t.Fatalf("dead session socket survived: %v", err)
	}
	if data, err := os.ReadFile(unknown); err != nil || string(data) != "preserve" {
		t.Fatal("unknown IPC was changed")
	}
	if err := m.stopUnits(item); err == nil {
		t.Fatal("unknown IPC must still block final directory retirement")
	}
	if _, err := os.Lstat(unknown); err != nil {
		t.Fatal("unknown IPC was removed")
	}
}

func TestApplicationSocketFullCrashCleanupRemovesEmptyRoot(t *testing.T) {
	m, item, _ := applicationSocketFixture(t, true)
	if err := m.stopUnits(item); err != nil {
		t.Fatal(err)
	}
	if _, err := os.Lstat(item.SocketRuntime); !errors.Is(err, os.ErrNotExist) {
		t.Fatalf("owned socket root remained: %v", err)
	}
}

func TestApplicationSocketLegacyPinPreservesUnknownEndpoint(t *testing.T) {
	m, item, path := applicationSocketFixture(t, false)
	if err := m.cleanupSessionComponent(item); err != nil {
		t.Fatal(err)
	}
	if _, err := os.Lstat(path); err != nil {
		t.Fatalf("old pin's unknown endpoint was removed: %v", err)
	}
	if err := m.stopUnits(item); err == nil {
		t.Fatal("legacy unknown endpoint must block final retirement")
	}
}

func TestApplicationSocketIsPreservedUntilOwnedUnitsStop(t *testing.T) {
	m, item, path := applicationSocketFixture(t, true)
	bin := t.TempDir()
	if err := os.WriteFile(filepath.Join(bin, "systemctl"), []byte("#!/bin/sh\necho 'injected stop failure' >&2\nexit 1\n"), 0o700); err != nil {
		t.Fatal(err)
	}
	t.Setenv("PATH", bin+":"+os.Getenv("PATH"))
	item.SessionUnit = "remotexapp-application-socket-fixture-session.service"
	if err := m.cleanupSessionComponent(item); err == nil {
		t.Fatal("failed unit stop was accepted")
	}
	if _, err := os.Lstat(path); err != nil {
		t.Fatalf("socket removed before session stopped: %v", err)
	}
	if err := m.stopUnits(item); err == nil {
		t.Fatal("failed full unit stop was accepted")
	}
	if _, err := os.Lstat(path); err != nil {
		t.Fatalf("socket removed before units stopped: %v", err)
	}
}
