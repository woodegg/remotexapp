package main

import (
	"errors"
	"time"

	"github.com/jezek/xgb/xproto"
)

const (
	xClipboardHandoffTimeout = 500 * time.Millisecond
	xClipboardMultiplePairs  = 16
)

type xClipboardHandoff struct {
	clock     chan xproto.Timestamp
	ack       chan bool
	timestamp xproto.Timestamp
}

// handoffEmptySelection implements the clipboard-manager exit protocol only
// for an explicitly cleared, still-owned selection. An unavailable, refusing
// or unresponsive manager cannot hold shutdown open indefinitely. This never
// persists a live payload, acquires another application's selection or purges
// an external manager's history. X11 connection failure remains authoritative.
func (b *xClipboardBridge) handoffEmptySelection() error {
	owner, err := xproto.GetSelectionOwner(b.conn, b.atoms.clipboard).Reply()
	if err != nil {
		return err
	}
	if owner.Owner != b.emptyWindow {
		return nil
	}
	manager, err := xproto.GetSelectionOwner(b.conn, b.atoms.manager).Reply()
	if err != nil {
		return err
	}
	if manager.Owner == xproto.WindowNone {
		return nil
	}
	h := &xClipboardHandoff{clock: make(chan xproto.Timestamp, 1), ack: make(chan bool, 1)}
	b.mu.Lock()
	b.handoff = h
	b.mu.Unlock()
	defer func() {
		b.mu.Lock()
		b.handoff = nil
		b.mu.Unlock()
	}()
	expires := time.Now().Add(xClipboardHandoffTimeout)
	timer := time.NewTimer(time.Until(expires))
	defer timer.Stop()
	// First observe the server clock, then wait for it to advance. The exit
	// timestamp can lie strictly before subsequent copies, including copies in
	// the same millisecond as the final observation. CurrentTime or the final
	// clock value cannot provide that ordering fence.
	first, err := b.handoffClock(h, timer.C)
	if err != nil {
		return err
	}
	tick := time.NewTicker(time.Millisecond)
	defer tick.Stop()
	var timestamp xproto.Timestamp
	for timestamp == xproto.TimeCurrentTime {
		select {
		case <-tick.C:
		case <-b.loopDone:
			return errors.New("event loop stopped before exit handoff")
		case <-timer.C:
			return errors.New("exit handoff clock did not advance")
		}
		now, err := b.handoffClock(h, timer.C)
		if err != nil {
			return err
		}
		if int32(now-first) > 0 && now-1 != xproto.TimeCurrentTime {
			timestamp = now - 1
		}
	}
	requested, err := b.requestEmptyHandoff(h, manager.Owner, timestamp, expires)
	if err != nil || !requested {
		return err
	}
	select {
	case confirmed := <-h.ack:
		if !time.Now().Before(expires) {
			return errors.New("exit handoff confirmation arrived after its deadline")
		}
		if !confirmed {
			return errors.New("clipboard manager refused empty-selection handoff")
		}
		owner, err := xproto.GetSelectionOwner(b.conn, b.atoms.clipboard).Reply()
		if err != nil {
			return err
		}
		if owner.Owner == b.emptyWindow || owner.Owner == xproto.WindowNone || owner.Owner == b.window {
			return errors.New("clipboard manager acknowledged without retaining the selection")
		}
		return nil
	case <-b.loopDone:
		return errors.New("event loop stopped during exit handoff")
	case <-timer.C:
		return errors.New("clipboard manager did not confirm empty-selection handoff")
	}
}

func (b *xClipboardBridge) handoffClock(h *xClipboardHandoff, deadline <-chan time.Time) (xproto.Timestamp, error) {
	if err := xproto.ChangePropertyChecked(b.conn, xproto.PropModeReplace,
		b.emptyWindow, b.atoms.clockProp, xproto.AtomInteger, 32, 0, nil).Check(); err != nil {
		return 0, err
	}
	select {
	case timestamp := <-h.clock:
		return timestamp, nil
	case <-b.loopDone:
		return 0, errors.New("event loop stopped before exit handoff")
	case <-deadline:
		return 0, errors.New("exit handoff clock timed out")
	}
}

func (b *xClipboardBridge) requestEmptyHandoff(h *xClipboardHandoff, manager xproto.Window, timestamp xproto.Timestamp, expires time.Time) (bool, error) {
	// Only metadata and request enqueueing belong inside this short section.
	// Clock advancement and manager confirmation always happen without a grab.
	if err := xproto.GrabServerChecked(b.conn).Check(); err != nil {
		return false, err
	}
	defer func() { _ = xproto.UngrabServerChecked(b.conn).Check() }()
	owner, err := xproto.GetSelectionOwner(b.conn, b.atoms.clipboard).Reply()
	if err != nil {
		return false, err
	}
	if owner.Owner != b.emptyWindow {
		return false, nil
	}
	currentManager, err := xproto.GetSelectionOwner(b.conn, b.atoms.manager).Reply()
	if err != nil {
		return false, err
	}
	if currentManager.Owner != manager {
		return false, errors.New("clipboard manager changed during exit handoff")
	}
	if !time.Now().Before(expires) {
		return false, errors.New("exit handoff expired before submission")
	}
	b.mu.Lock()
	h.timestamp = timestamp
	b.mu.Unlock()
	text := b.atoms.byName["UTF8_STRING"]
	if err := xproto.ChangePropertyChecked(b.conn, xproto.PropModeReplace,
		b.emptyWindow, b.atoms.saveProp, xproto.AtomAtom, 32, 1,
		atomsToBytes([]xproto.Atom{text})).Check(); err != nil {
		return false, err
	}
	if err := xproto.ConvertSelectionChecked(b.conn, b.emptyWindow, b.atoms.manager,
		b.atoms.save, b.atoms.saveProp, timestamp).Check(); err != nil {
		return false, err
	}
	return true, nil
}

func (b *xClipboardBridge) handleHandoffClock(event xproto.PropertyNotifyEvent) bool {
	if event.Window != b.emptyWindow || event.Atom != b.atoms.clockProp || event.State != xproto.PropertyNewValue {
		return false
	}
	b.mu.Lock()
	defer b.mu.Unlock()
	if h := b.handoff; h != nil {
		select {
		case h.clock <- event.Time:
		default:
		}
	}
	return true
}

func (b *xClipboardBridge) handleHandoffNotify(event xproto.SelectionNotifyEvent) bool {
	if event.Requestor != b.emptyWindow || event.Selection != b.atoms.manager || event.Target != b.atoms.save {
		return false
	}
	b.mu.Lock()
	defer b.mu.Unlock()
	if h := b.handoff; h != nil && event.Time == h.timestamp &&
		(event.Property == b.atoms.saveProp || event.Property == xproto.AtomNone) {
		select {
		case h.ack <- event.Property == b.atoms.saveProp:
		default:
		}
	}
	return true
}

// Called with b.mu held. Only the empty owner supports MULTIPLE; no live
// clipboard payload or unbounded list can be read through this exit helper.
func (b *xClipboardBridge) serveEmptyMultiple(requestor xproto.Window, property xproto.Atom) bool {
	reply, err := xproto.GetProperty(b.conn, false, requestor, property,
		b.atoms.atomPair, 0, 2*xClipboardMultiplePairs).Reply()
	if err != nil || reply.Type != b.atoms.atomPair || reply.Format != 32 ||
		reply.BytesAfter != 0 || len(reply.Value) == 0 || len(reply.Value)%8 != 0 {
		return false
	}
	pairs := bytesToAtoms(reply.Value)
	used := map[xproto.Atom]bool{property: true, xproto.AtomNone: true}
	for i := 0; i < len(pairs); i += 2 {
		target, destination := pairs[i], pairs[i+1]
		if used[destination] || canonicalClipboardType(b.atoms.byAtom[target]) != "text/plain" {
			pairs[i+1] = xproto.AtomNone
			continue
		}
		used[destination] = true
		if err := xproto.ChangePropertyChecked(b.conn, xproto.PropModeReplace,
			requestor, destination, target, 8, 0, nil).Check(); err != nil {
			pairs[i+1] = xproto.AtomNone
		}
	}
	return xproto.ChangePropertyChecked(b.conn, xproto.PropModeReplace, requestor,
		property, b.atoms.atomPair, 32, uint32(len(pairs)), atomsToBytes(pairs)).Check() == nil
}
