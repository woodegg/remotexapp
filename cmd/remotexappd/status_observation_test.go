package main

import (
	"encoding/json"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

func TestApplicationStatusObservationFailureNeverSynthesizesTerminalAppError(t *testing.T) {
	for _, failure := range []string{"missing", "unsafe-file", "malformed", "invalid-details", "stale-error"} {
		t.Run(failure, func(t *testing.T) {
			root := t.TempDir()
			class := classConfig{ID: "fixture", Session: sessionClassConfig{Status: statusClassConfig{Mode: "driver"}}}
			item := &instance{ID: "fixture-app", ClassID: class.ID, Spec: class, Runtime: root, State: "ready", SessionState: "running", SessionGeneration: 3}
			status := applicationStatus{Generation: 3, Revision: 2, State: "ready", UpdatedAt: time.Now()}
			switch failure {
			case "unsafe-file":
				if err := os.Mkdir(statusPath(root), 0700); err != nil {
					t.Fatal(err)
				}
			case "malformed":
				if err := os.WriteFile(statusPath(root), []byte("{"), 0600); err != nil {
					t.Fatal(err)
				}
			case "invalid-details", "stale-error":
				if failure == "invalid-details" {
					status.Details = map[string]any{"undeclared": "private-value"}
				} else {
					status.Generation = 2
					status.State = "error"
				}
				data, _ := json.Marshal(status)
				if err := os.WriteFile(statusPath(root), data, 0600); err != nil {
					t.Fatal(err)
				}
			}
			m := &manager{}
			m.refreshApplicationStatus(item)
			if item.ApplicationStatus == nil || item.ApplicationStatus.State != "unavailable" || item.ApplicationStatus.Generation != 3 {
				t.Fatalf("an uncertain observation must not retire a live generation: %#v", item.ApplicationStatus)
			}
			if item.State != "ready" || item.SessionState != "running" || item.SessionGeneration != 3 {
				t.Fatal("status observation changed runtime authority")
			}
			data, _ := json.Marshal(item.ApplicationStatus)
			if strings.Contains(string(data), root) || strings.Contains(string(data), "private-value") {
				t.Fatal("unavailable status exposes filesystem or invalid driver data")
			}
			// A valid publication restores observation without replacing the App.
			if err := os.RemoveAll(statusPath(root)); err != nil {
				t.Fatal(err)
			}
			status.Generation, status.State, status.Details = 3, "ready", nil
			data, _ = json.Marshal(status)
			if err := os.WriteFile(filepath.Join(root, "application-status.json"), data, 0600); err != nil {
				t.Fatal(err)
			}
			m.refreshApplicationStatus(item)
			if item.ApplicationStatus.State != "ready" || item.ApplicationStatus.Generation != 3 {
				t.Fatal("current status observation did not recover")
			}
		})
	}
}

func TestCurrentDriverErrorRemainsAnAuthoritativeError(t *testing.T) {
	root := t.TempDir()
	item := &instance{ID: "fixture-app", ClassID: "fixture", Spec: classConfig{ID: "fixture", Session: sessionClassConfig{Status: statusClassConfig{Mode: "driver"}}}, Runtime: root, SessionState: "running", SessionGeneration: 3}
	status := applicationStatus{Generation: 3, Revision: 4, State: "error", UpdatedAt: time.Now(), Summary: "Actual driver failure", Error: "driver-failed"}
	data, _ := json.Marshal(status)
	if err := os.WriteFile(statusPath(root), data, 0600); err != nil {
		t.Fatal(err)
	}
	(&manager{}).refreshApplicationStatus(item)
	if item.ApplicationStatus == nil || item.ApplicationStatus.State != "error" || item.ApplicationStatus.Error != "driver-failed" {
		t.Fatal("actual current driver failure was hidden")
	}
	if validApplicationState("unavailable") {
		t.Fatal("Manager observation projection must not become a writable driver state")
	}
}
