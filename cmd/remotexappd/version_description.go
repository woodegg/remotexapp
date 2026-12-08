package main

import (
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"sync"
	"syscall"
)

// Status descriptions are advisory. Activation, upgrade and recovery continue
// using identifyCore/validateDisplayComponents directly, never this cache.
const coreDescriptionCacheLimit = 64

type coreDescriptionEntry struct {
	signature string
	identity  *coreIdentity
	err       error
}

type coreDescriptionCache struct {
	mu      sync.Mutex
	entries map[string]coreDescriptionEntry
	order   []string
}

type componentFileStamp struct {
	Size                 int64
	Mode                 fs.FileMode
	Device, Inode        uint64
	UID, GID             uint32
	Modified, ModifiedNS int64
	Changed, ChangedNS   int64
}

func componentStamp(info fs.FileInfo) (componentFileStamp, error) {
	s, ok := info.Sys().(*syscall.Stat_t)
	if !ok {
		return componentFileStamp{}, errors.New("component metadata is unavailable")
	}
	v := componentFileStamp{Mode: info.Mode(), Device: uint64(s.Dev), Inode: uint64(s.Ino), UID: s.Uid, GID: s.Gid}
	// Tree membership is observed separately. Unrelated creations in an ancestor
	// directory must not invalidate all descriptions. Never include access time.
	if !info.IsDir() {
		v.Size, v.Modified, v.ModifiedNS = info.Size(), int64(s.Mtim.Sec), int64(s.Mtim.Nsec)
		v.Changed, v.ChangedNS = int64(s.Ctim.Sec), int64(s.Ctim.Nsec)
	}
	return v, nil
}

func coreDescriptionSignature(c runtimeComponents) (string, error) {
	if err := validateDisplayComponents(c, false); err != nil {
		return "", err
	}
	type observation struct {
		exists, targetExists bool
		file, target         componentFileStamp
	}
	observations := map[string]observation{}
	add := func(path string, optional bool) error {
		abs, err := filepath.Abs(path)
		if err != nil {
			return err
		}
		prefix := "/"
		for _, part := range append([]string{""}, strings.Split(strings.TrimPrefix(abs, "/"), "/")...) {
			prefix = filepath.Join(prefix, part)
			leafOptional := optional && prefix == abs
			if previous, ok := observations[prefix]; ok {
				if !previous.exists && !leafOptional {
					return os.ErrNotExist
				}
				continue
			}
			info, err := os.Lstat(prefix)
			if err != nil {
				if leafOptional && os.IsNotExist(err) {
					observations[prefix] = observation{}
					continue
				}
				return err
			}
			stamp, err := componentStamp(info)
			if err != nil {
				return err
			}
			v := observation{exists: true, file: stamp}
			// Core installation's "current" symlinks remain supported. Their link
			// and resolved object both participate; Kasm's strict verifier still
			// rejects symlinks when producing a verified description.
			if info.Mode()&os.ModeSymlink != 0 {
				target, err := os.Stat(prefix)
				if err != nil {
					if !leafOptional || !os.IsNotExist(err) {
						return err
					}
				} else {
					v.target, err = componentStamp(target)
					if err != nil {
						return err
					}
					v.targetExists = true
				}
			}
			observations[prefix] = v
		}
		return nil
	}
	paths := []string{c.GatewayBinary, c.StatusBinary}
	if displayProvider(c) != "kasm" {
		paths = append(paths, c.UnicodeEngine)
	}
	for _, path := range paths {
		if err := add(path, false); err != nil {
			return "", err
		}
	}
	binDir := filepath.Dir(c.GatewayBinary)
	optional := []string{filepath.Join(binDir, "remotexappd"), filepath.Join(binDir, "VERSION")}
	if filepath.Base(binDir) == "bin" {
		optional = append(optional, filepath.Join(filepath.Dir(binDir), "VERSION"))
	}
	for _, path := range optional {
		if err := add(path, true); err != nil {
			return "", err
		}
	}
	roots := []string{c.CoreDriverDir}
	if c.Kasm != nil {
		roots = append(roots, c.Kasm.Directory)
	}
	for _, root := range roots {
		if root == "" {
			return "", errors.New("core helpers unavailable")
		}
		if err := filepath.WalkDir(root, func(path string, _ fs.DirEntry, err error) error {
			if err != nil {
				return err
			}
			return add(path, false)
		}); err != nil {
			return "", err
		}
	}
	keys := make([]string, 0, len(observations))
	for path := range observations {
		keys = append(keys, path)
	}
	sort.Strings(keys)
	hash := sha256.New()
	for _, path := range keys {
		fmt.Fprintf(hash, "%q=%v\n", path, observations[path])
	}
	return hex.EncodeToString(hash.Sum(nil)), nil
}

func cloneCoreIdentity(id *coreIdentity) *coreIdentity {
	if id == nil {
		return nil
	}
	copy := *id
	return &copy
}

func (cache *coreDescriptionCache) describe(c runtimeComponents) (*coreIdentity, error) {
	c.Identity = nil
	key := contentRevision(c)
	cache.mu.Lock()
	defer cache.mu.Unlock()
	signature, err := coreDescriptionSignature(c)
	if err != nil {
		if _, exists := cache.entries[key]; exists {
			cache.entries[key] = coreDescriptionEntry{}
		}
		return nil, err
	}
	if entry, ok := cache.entries[key]; ok && entry.signature == signature {
		return cloneCoreIdentity(entry.identity), entry.err
	}
	identity, verifyErr := identifyCore(c)
	after, err := coreDescriptionSignature(c)
	if err != nil || after != signature {
		if _, exists := cache.entries[key]; exists {
			cache.entries[key] = coreDescriptionEntry{}
		}
		return nil, errors.New("core inputs changed during description")
	}
	if cache.entries == nil {
		cache.entries = map[string]coreDescriptionEntry{}
	}
	if _, ok := cache.entries[key]; !ok {
		if len(cache.order) == coreDescriptionCacheLimit {
			delete(cache.entries, cache.order[0])
			cache.order = cache.order[1:]
		}
		cache.order = append(cache.order, key)
	}
	cache.entries[key] = coreDescriptionEntry{signature, cloneCoreIdentity(identity), verifyErr}
	return cloneCoreIdentity(identity), verifyErr
}

func (m *manager) descriptionVersionFor(spec classConfig, c runtimeComponents) runtimeVersion {
	identity := c.Identity
	if identity == nil {
		identity, _ = m.coreDescriptions.describe(c)
	}
	return versionWithIdentity(spec, identity)
}
