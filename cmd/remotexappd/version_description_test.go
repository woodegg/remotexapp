package main

import (
	"bytes"
	"encoding/json"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/woodegg/remotexapp/internal/kasmbundle"
	"github.com/woodegg/remotexapp/internal/testfixture"
)

func versionDescriptionFixture(t testing.TB) (*manager, *instance, string, []byte) {
	t.Helper()
	pin := testfixture.Kasm(t)
	manifestPath := filepath.Join(pin.Directory, "manifest.json")
	data, err := os.ReadFile(manifestPath)
	if err != nil {
		t.Fatal(err)
	}
	var manifest kasmbundle.Manifest
	if err := json.Unmarshal(data, &manifest); err != nil {
		t.Fatal(err)
	}
	payload := bytes.Repeat([]byte{0x5a}, 4<<20)
	binary := filepath.Join(pin.Directory, manifest.Binary)
	if err := os.WriteFile(binary, payload, 0700); err != nil {
		t.Fatal(err)
	}
	manifest.Files[manifest.Binary] = kasmbundle.Digest(payload)
	data, _ = json.Marshal(manifest)
	if err := os.WriteFile(manifestPath, data, 0600); err != nil {
		t.Fatal(err)
	}
	pin.SHA256 = kasmbundle.Digest(data)
	root := t.TempDir()
	for _, name := range []string{"gateway", "status", "VERSION"} {
		if err := os.WriteFile(filepath.Join(root, name), []byte("2.0.0\n"), 0700); err != nil {
			t.Fatal(err)
		}
	}
	common := filepath.Join(root, "common")
	if err := os.Mkdir(common, 0700); err != nil {
		t.Fatal(err)
	}
	spec := classConfig{ID: "description-test"}
	m := &manager{cfg: config{displayProvider: "kasm", kasmPin: &pin, gatewayBinary: filepath.Join(root, "gateway"), statusBinary: filepath.Join(root, "status"), coreDriverDir: common, classes: map[string]classConfig{spec.ID: spec}}}
	c := m.currentComponents()
	c.Identity, err = identifyCore(c)
	if err != nil {
		t.Fatal(err)
	}
	return m, &instance{TemplateID: spec.ID, Spec: spec, Components: c}, binary, payload
}

func descriptionReadBytes(t testing.TB) uint64 {
	t.Helper()
	data, err := os.ReadFile("/proc/self/io")
	if err != nil {
		t.Fatal(err)
	}
	for _, line := range strings.Split(string(data), "\n") {
		if fields := strings.Fields(line); len(fields) == 2 && fields[0] == "rchar:" {
			n, err := strconv.ParseUint(fields[1], 10, 64)
			if err != nil {
				t.Fatal(err)
			}
			return n
		}
	}
	t.Fatal("own process read-byte counter unavailable")
	return 0
}

func TestVersionDescriptionDoesNotRehashUnchangedBundle(t *testing.T) {
	m, item, _, payload := versionDescriptionFixture(t)
	first := m.versionView(item)
	if first.Available == nil || first.Available.Core == nil {
		t.Fatal("verified available identity missing")
	}
	before := descriptionReadBytes(t)
	for i := 0; i < 3; i++ {
		view := m.versionView(item)
		if view.Available == nil || view.Available.Core == nil || *view.Available.Core != *first.Available.Core {
			t.Fatal("unchanged status changed release identity")
		}
	}
	if read := descriptionReadBytes(t) - before; read >= uint64(len(payload)) {
		t.Fatalf("three warm descriptions reread bundle content: %d bytes for a %d-byte fixture", read, len(payload))
	}
}

func TestComponentDigestDetectsSameSizeTimestampReplacement(t *testing.T) {
	path := filepath.Join(t.TempDir(), "helper")
	if err := os.WriteFile(path, []byte("first"), 0700); err != nil {
		t.Fatal(err)
	}
	before, err := componentDigest(path)
	if err != nil {
		t.Fatal(err)
	}
	info, _ := os.Stat(path)
	replacement := path + ".new"
	if err := os.WriteFile(replacement, []byte("other"), 0700); err != nil {
		t.Fatal(err)
	}
	if err := os.Chtimes(replacement, info.ModTime(), info.ModTime()); err != nil {
		t.Fatal(err)
	}
	if err := os.Rename(replacement, path); err != nil {
		t.Fatal(err)
	}
	after, err := componentDigest(path)
	if err != nil || after == before {
		t.Fatalf("replacement with preserved size/mtime reused obsolete digest: %v", err)
	}
}

func TestVersionDescriptionInvalidatesCorruptionAndCachesRejection(t *testing.T) {
	m, item, binary, payload := versionDescriptionFixture(t)
	first := m.versionView(item)
	info, _ := os.Stat(binary)
	time.Sleep(2 * time.Millisecond)
	corrupt := append([]byte(nil), payload...)
	corrupt[0] ^= 1
	if err := os.WriteFile(binary, corrupt, 0700); err != nil {
		t.Fatal(err)
	}
	if err := os.Chtimes(binary, info.ModTime(), info.ModTime()); err != nil {
		t.Fatal(err)
	}
	view := m.versionView(item)
	if view.Available == nil || view.Available.Core != nil || view.Current.Core == nil || *view.Current.Core != *first.Current.Core {
		t.Fatal("changed bundle must invalidate availability without replacing the runtime pin")
	}
	if validateDisplayComponents(m.currentComponents(), true) == nil {
		t.Fatal("a warm description bypassed strict activation validation")
	}
	before := descriptionReadBytes(t)
	for i := 0; i < 3; i++ {
		if v := m.versionView(item); v.Available == nil || v.Available.Core != nil {
			t.Fatal("an unchanged rejected input became available")
		}
	}
	if read := descriptionReadBytes(t) - before; read >= uint64(len(payload)) {
		t.Fatalf("negative description cache repeatedly rehashed corrupt input: %d bytes", read)
	}
	if err := os.WriteFile(binary, payload, 0700); err != nil {
		t.Fatal(err)
	}
	if v := m.versionView(item); v.Available == nil || v.Available.Core == nil || *v.Available.Core != *first.Available.Core {
		t.Fatal("repaired input did not automatically restore its verified description")
	}
	// Additional unlisted libraries must invalidate the tree even when all
	// manifest-listed file metadata is unchanged.
	extra := filepath.Join(item.Components.Kasm.Directory, "lib", "unexpected.so")
	if err := os.WriteFile(extra, []byte("unlisted"), 0700); err != nil {
		t.Fatal(err)
	}
	if v := m.versionView(item); v.Available == nil || v.Available.Core != nil {
		t.Fatal("an added unlisted library reused a valid description")
	}
	if err := os.Remove(extra); err != nil {
		t.Fatal(err)
	}
	if v := m.versionView(item); v.Available == nil || v.Available.Core == nil {
		t.Fatal("removing the unlisted library did not restore availability")
	}
}

func TestVersionDescriptionConcurrentReadersVerifyOnce(t *testing.T) {
	m, item, _, payload := versionDescriptionFixture(t)
	before := descriptionReadBytes(t)
	var joined sync.WaitGroup
	for i := 0; i < 12; i++ {
		joined.Add(1)
		go func() {
			defer joined.Done()
			if v := m.versionView(item); v.Available == nil || v.Available.Core == nil {
				t.Error("concurrent description lost its verified identity")
			}
		}()
	}
	joined.Wait()
	if read := descriptionReadBytes(t) - before; read >= uint64(2*len(payload)) {
		t.Fatalf("concurrent descriptions duplicated expensive verification: %d bytes", read)
	}
}

func TestVersionDescriptionRejectsUnavailableAndUntrustedInputs(t *testing.T) {
	for _, name := range []string{"missing-gateway", "missing-helpers", "invalid-manifest", "Kasm-symlink", "helper-symlink", "invalid-pin", "capability-change"} {
		t.Run(name, func(t *testing.T) {
			m, item, _, _ := versionDescriptionFixture(t)
			first := m.versionView(item)
			var err error
			switch name {
			case "missing-gateway":
				err = os.Remove(m.cfg.gatewayBinary)
			case "missing-helpers":
				err = os.Rename(m.cfg.coreDriverDir, m.cfg.coreDriverDir+".away")
			case "invalid-manifest":
				err = os.WriteFile(filepath.Join(m.cfg.kasmPin.Directory, "manifest.json"), []byte("{"), 0600)
			case "Kasm-symlink":
				path := filepath.Join(m.cfg.kasmPin.Directory, "web", "client.js")
				data, readErr := os.ReadFile(path)
				if readErr != nil {
					t.Fatal(readErr)
				}
				target := filepath.Join(t.TempDir(), "same-client")
				if err = os.WriteFile(target, data, 0700); err == nil {
					err = os.Remove(path)
				}
				if err == nil {
					err = os.Symlink(target, path)
				}
			case "helper-symlink":
				err = os.Symlink(m.cfg.gatewayBinary, filepath.Join(m.cfg.coreDriverDir, "helper"))
			case "invalid-pin":
				m.cfg.kasmPin = &kasmbundle.Pin{Directory: m.cfg.kasmPin.Directory, SHA256: "invalid"}
			case "capability-change":
				m.cfg.nativeUDPCapable = true // This fixture has only WSS capability.
			}
			if err != nil {
				t.Fatal(err)
			}
			view := m.versionView(item)
			if view.Available != nil && view.Available.Core != nil {
				t.Fatal("an unavailable or invalid input retained its available identity")
			}
			if view.Current.Core == nil || *view.Current.Core != *first.Current.Core {
				t.Fatal("an advisory failure rewrote the runtime's locked identity")
			}
		})
	}
}

func TestVersionDescriptionTracksCoreSymlinkActivation(t *testing.T) {
	m, item, _, _ := versionDescriptionFixture(t)
	firstRoot := filepath.Dir(m.cfg.gatewayBinary)
	link := filepath.Join(t.TempDir(), "current")
	if err := os.Symlink(firstRoot, link); err != nil {
		t.Fatal(err)
	}
	m.cfg.gatewayBinary = filepath.Join(link, "gateway")
	m.cfg.statusBinary = filepath.Join(link, "status")
	m.cfg.coreDriverDir = filepath.Join(link, "common")
	first := m.versionView(item)
	if first.Available == nil || first.Available.Core == nil || first.Available.Core.Version != "2.0.0" {
		t.Fatal("supported Core current symlink failed")
	}
	secondRoot := t.TempDir()
	for _, name := range []string{"gateway", "status", "VERSION"} {
		if err := os.WriteFile(filepath.Join(secondRoot, name), []byte("3.0.0\n"), 0700); err != nil {
			t.Fatal(err)
		}
	}
	if err := os.Mkdir(filepath.Join(secondRoot, "common"), 0700); err != nil {
		t.Fatal(err)
	}
	if err := os.Symlink(secondRoot, link+".new"); err != nil {
		t.Fatal(err)
	}
	if err := os.Rename(link+".new", link); err != nil {
		t.Fatal(err)
	}
	view := m.versionView(item)
	if view.Available == nil || view.Available.Core == nil || view.Available.Core.Version != "3.0.0" || view.Available.Core.SHA256 == first.Available.Core.SHA256 {
		t.Fatal("Core symlink replacement retained obsolete metadata")
	}
	view.Available.Core.Version = "caller mutation"
	if next := m.versionView(item); next.Available.Core.Version != "3.0.0" {
		t.Fatal("a caller mutated the shared cached identity")
	}
}

func TestVersionDescriptionCacheRemainsBounded(t *testing.T) {
	m, item, _, _ := versionDescriptionFixture(t)
	root := filepath.Dir(m.cfg.gatewayBinary)
	for i := 0; i < coreDescriptionCacheLimit+2; i++ {
		gateway := filepath.Join(root, "gateway-"+strconv.Itoa(i))
		if err := os.WriteFile(gateway, []byte("gateway"), 0700); err != nil {
			t.Fatal(err)
		}
		m.cfg.gatewayBinary = gateway
		if view := m.versionView(item); view.Available == nil || view.Available.Core == nil {
			t.Fatal("distinct configured component description failed")
		}
		if len(m.coreDescriptions.entries) > coreDescriptionCacheLimit {
			t.Fatal("component description cache retained an unbounded history")
		}
	}
}

func BenchmarkVersionDescriptions(b *testing.B) {
	for _, cached := range []bool{false, true} {
		name := "verify-every-description"
		if cached {
			name = "metadata-fenced-description"
		}
		b.Run(name, func(b *testing.B) {
			m, item, _, _ := versionDescriptionFixture(b)
			components := m.currentComponents()
			describe := func() runtimeVersion { return versionFor(item.Spec, components) }
			if cached {
				describe = func() runtimeVersion { return m.descriptionVersionFor(item.Spec, components) }
			}
			if describe().Core == nil {
				b.Fatal("description unavailable")
			}
			b.ReportAllocs()
			b.ResetTimer()
			before := descriptionReadBytes(b)
			for i := 0; i < b.N; i++ {
				if describe().Core == nil {
					b.Fatal("description lost its verified identity")
				}
			}
			after := descriptionReadBytes(b)
			b.StopTimer()
			b.ReportMetric(float64(after-before)/float64(b.N), "read-B/op")
		})
	}
}
