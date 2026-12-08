// Private-domain native writer control; never connects to an account sound server.
package main

import (
	"bufio"
	"context"
	"encoding/json"
	"fmt"
	"github.com/woodegg/remotexapp/internal/sessionaudio"
	"os"
	"os/exec"
	"os/signal"
	"sync/atomic"
	"syscall"
	"time"
)

func main() {
	if err := run(); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}
func run() error {
	ctx, cancel := signal.NotifyContext(context.Background(), syscall.SIGTERM, syscall.SIGINT)
	defer cancel()
	if len(os.Args) != 2 {
		return fmt.Errorf("parent required")
	}
	if err := os.MkdirAll(os.Args[1], 0700); err != nil {
		return err
	}
	defer os.Remove(os.Args[1])
	d, err := sessionaudio.Prepare(os.Args[1], 1, os.Environ())
	if err != nil {
		return err
	}
	defer d.Close()
	if err = d.Start(ctx); err != nil {
		return err
	}
	w, err := sessionaudio.OpenWriter(d.Record)
	if err != nil {
		return err
	}
	defer func() { w.Close(); <-w.Done() }()
	var count atomic.Uint64
	r, err := sessionaudio.OpenReader(d.Record, func(p []byte) {
		mono := make([]byte, sessionaudio.MicBytes)
		for i := 0; i < sessionaudio.Samples; i++ {
			copy(mono[i*2:i*2+2], p[i*4:i*4+2])
		}
		if w.Push(mono) {
			count.Add(1)
		}
	})
	if err != nil {
		return err
	}
	defer func() { r.Close(); <-r.Done() }()
	c := exec.CommandContext(ctx, "pactl", "load-module", "module-sine", "sink="+sessionaudio.Speaker, "frequency=811")
	c.Env = sessionaudio.Environment(d.Record, os.Environ())
	if b, e := c.CombinedOutput(); e != nil {
		return fmt.Errorf("sine %s: %w", b, e)
	}
	emit := func(kind string) {
		json.NewEncoder(os.Stdout).Encode(map[string]any{"kind": kind, "at": time.Now().UnixNano(), "pid": os.Getpid(), "record": d.Record, "frames": count.Load(), "dropped": w.Dropped.Load()})
	}
	emit("ready")
	commands := make(chan string, 1)
	go func() {
		s := bufio.NewScanner(os.Stdin)
		for s.Scan() {
			commands <- s.Text()
		}
		close(commands)
	}()
	for {
		select {
		case <-ctx.Done():
			emit("final")
			return nil
		case c, ok := <-commands:
			if !ok || c == "stop" {
				emit("final")
				return nil
			}
			emit("stats")
		}
	}
}
