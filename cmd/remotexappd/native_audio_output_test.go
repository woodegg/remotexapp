package main

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/gorilla/websocket"
	"github.com/woodegg/remotexapp/internal/sessionaudio"
)

func audioOutputTestConnection(t *testing.T) (*audioConnection, *websocket.Conn, func()) {
	t.Helper()
	accepted := make(chan *websocket.Conn, 1)
	upgrader := websocket.Upgrader{}
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		socket, err := upgrader.Upgrade(w, r, nil)
		if err == nil {
			accepted <- socket
		}
	}))
	client, _, err := websocket.DefaultDialer.Dial("ws"+strings.TrimPrefix(server.URL, "http"), nil)
	if err != nil {
		server.Close()
		t.Fatal(err)
	}
	c := newAudioConnection(nil, nil)
	c.socket = <-accepted
	stop := func() { c.once.Do(func() { close(c.done); _ = c.socket.Close() }) }
	t.Cleanup(func() { stop(); _ = client.Close(); server.Close() })
	_ = client.SetReadDeadline(time.Now().Add(3 * time.Second))
	return c, client, stop
}

func TestAudioOutputPCMPressurePreservesControlAndFIFO(t *testing.T) {
	c, client, stop := audioOutputTestConnection(t)
	// Hold the writer: eight slots/frames can arrive together before it runs.
	for i := 0; i < 8; i++ {
		c.sendPCM(sessionaudio.Packet(1, byte(i+1), uint32(i), make([]byte, sessionaudio.SpeakerBytes)))
	}
	c.sendPCM(sessionaudio.Packet(1, 1, 9, make([]byte, sessionaudio.SpeakerBytes)))
	if c.dropped != 1 {
		t.Fatalf("PCM pressure must retain its eight-frame bound: dropped=%d", c.dropped)
	}
	// Reconfiguring all eight routes can issue an old-state removal and a new
	// state acknowledgment per route before the writer is scheduled again.
	var requests []string
	for slot := 1; slot <= 8; slot++ {
		requests = append(requests, fmt.Sprintf("route-%d-off", slot), fmt.Sprintf("route-%d-on", slot))
	}
	for _, request := range requests {
		c.sendJSON(map[string]any{"type": "ack", "request": request})
	}
	finished := make(chan struct{})
	go func() { defer close(finished); c.writeLoop() }()
	t.Cleanup(func() {
		stop()
		select {
		case <-finished:
		case <-time.After(time.Second):
			t.Error("audio writer did not retire")
		}
	})
	for i := 0; i < 8; i++ {
		kind, data, err := client.ReadMessage()
		if err != nil {
			t.Fatalf("PCM pressure closed the shared channel before mic-off acknowledgment: %v", err)
		}
		slot, seq, _, parseErr := sessionaudio.ParsePacket(data, 1)
		if kind != websocket.BinaryMessage || parseErr != nil || slot != byte(i+1) || seq != uint32(i) {
			t.Fatalf("PCM/control ordering changed at frame %d: kind=%d slot=%d seq=%d error=%v", i, kind, slot, seq, parseErr)
		}
	}
	for _, request := range requests {
		var ack map[string]any
		if err := client.ReadJSON(&ack); err != nil || ack["request"] != request {
			t.Fatalf("missing ordered %s acknowledgment: %v %v", request, ack, err)
		}
	}
	// Consuming the backlog must return admission capacity for fresh PCM.
	c.sendPCM(sessionaudio.Packet(1, 1, 99, make([]byte, sessionaudio.SpeakerBytes)))
	_, data, err := client.ReadMessage()
	if err != nil {
		t.Fatal(err)
	}
	_, seq, _, err := sessionaudio.ParsePacket(data, 1)
	if err != nil || seq != 99 {
		t.Fatalf("fresh PCM did not resume after draining: seq=%d error=%v", seq, err)
	}
}

func TestAudioOutputControlFloodRemainsBounded(t *testing.T) {
	c, client, _ := audioOutputTestConnection(t)
	for i := 0; i < cap(c.output); i++ {
		c.sendJSON(map[string]any{"type": "ack"})
	}
	c.sendJSON(map[string]any{"type": "ack"})
	if _, _, err := client.ReadMessage(); err == nil {
		t.Fatal("control-only overload must close instead of dropping acknowledgments")
	}
}

func TestAudioOutputFailedAdmissionReturnsPCMCredit(t *testing.T) {
	c, _, _ := audioOutputTestConnection(t)
	for i := 0; i < cap(c.output); i++ {
		c.sendJSON(map[string]any{"type": "ack"})
	}
	for i := 0; i < 20; i++ {
		c.sendPCM([]byte{1})
	}
	// Free one control slot; failed PCM admissions must not consume its budget.
	<-c.output
	c.sendPCM([]byte{2})
	var tail audioOutput
	for len(c.output) > 0 {
		tail = <-c.output
	}
	if tail.kind != websocket.BinaryMessage || string(tail.data) != string([]byte{2}) || c.dropped != 20 {
		data, _ := json.Marshal(tail)
		t.Fatalf("failed admission leaked capacity: tail=%s dropped=%d", data, c.dropped)
	}
}
