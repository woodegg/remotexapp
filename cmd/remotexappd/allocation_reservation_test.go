package main

import (
	"net"
	"strconv"
	"testing"
)

func TestRuntimeAllocationRespectsOwnFixedResource(t *testing.T) {
	for _, fixed := range []bool{false, true} {
		t.Run(strconv.FormatBool(fixed), func(t *testing.T) {
			m := &manager{instances: map[string]*instance{}}
			class := classConfig{Server: serverClassConfig{DisplayMode: "dynamic"}}
			display, rfb, firstGateway, _, err := m.allocateRuntime(class)
			if err != nil {
				t.Fatal(err)
			}
			class.Ports = map[string]portClassConfig{"custom": {Kind: "loopback-tcp", Port: firstGateway}}
			if fixed {
				class.Server = serverClassConfig{DisplayMode: "fixed", Display: display, RFBPort: rfb, GatewayPort: firstGateway}
			}
			_, _, gateway, _, resources, err := m.allocateRuntimeRequest(class, nil)
			if fixed {
				if err == nil {
					t.Fatal("fixed gateway and App resource were assigned the same port")
				}
			} else if err != nil || gateway == firstGateway || resources["custom"].Port != firstGateway {
				t.Fatalf("dynamic gateway %d conflicts with fixed resource %d; resources=%v error=%v", gateway, firstGateway, resources, err)
			}
		})
	}
}

func TestRuntimeAllocationRespectsOwnControlAndResources(t *testing.T) {
	m := &manager{instances: map[string]*instance{}}
	control := controlClassConfig{Protocol: "cdp"}
	port, err := m.allocateControlPort(control)
	if err != nil {
		t.Fatal(err)
	}
	class := classConfig{Server: serverClassConfig{DisplayMode: "dynamic"}, Control: control,
		Ports: map[string]portClassConfig{"custom": {Kind: "loopback-tcp", Port: port}}}
	_, _, _, actualControl, resources, err := m.allocateRuntimeRequest(class, nil)
	if err != nil || actualControl == port || resources["custom"].Port != port {
		t.Fatalf("legacy control %d conflicts with resource %d; resources=%v error=%v", actualControl, port, resources, err)
	}
}

func TestRuntimeAllocationRespectsUnboundAppReservations(t *testing.T) {
	m := &manager{instances: map[string]*instance{}}
	class := classConfig{Server: serverClassConfig{DisplayMode: "dynamic"}}
	_, _, firstGateway, _, err := m.allocateRuntime(class)
	if err != nil {
		t.Fatal(err)
	}
	m.instances["existing"] = &instance{ID: "existing", State: "server-ready", Display: ":99",
		Resources: map[string]allocatedResource{"custom": {Kind: "loopback-tcp", Address: "127.0.0.1", Port: firstGateway}}}
	_, _, gateway, _, err := m.allocateRuntime(class)
	if err != nil || gateway == firstGateway {
		t.Fatalf("unbound App resource reservation ignored: gateway=%d error=%v", gateway, err)
	}
}

func TestAppResourceAllocationRespectsUnboundCoreReservations(t *testing.T) {
	m := &manager{instances: map[string]*instance{}}
	class := classConfig{Server: serverClassConfig{DisplayMode: "dynamic"}}
	_, _, firstGateway, _, err := m.allocateRuntime(class)
	if err != nil {
		t.Fatal(err)
	}
	m.instances["existing"] = &instance{ID: "existing", State: "server-ready", Display: ":99",
		GatewayAddr: net.JoinHostPort("127.0.0.1", strconv.Itoa(firstGateway))}
	resources, err := m.allocateNamedResources(map[string]portClassConfig{"custom": {Kind: "loopback-tcp", Port: firstGateway}})
	if err == nil || resources != nil {
		t.Fatalf("unbound Core gateway reservation ignored: resources=%v error=%v", resources, err)
	}
}

func TestFixedAppResourcesPrecedeDynamicResources(t *testing.T) {
	m := &manager{instances: map[string]*instance{}}
	first, err := m.allocateNamedResources(map[string]portClassConfig{"probe": {Kind: "loopback-tcp"}})
	if err != nil {
		t.Fatal(err)
	}
	port := first["probe"].Port
	resources, err := m.allocateNamedResources(map[string]portClassConfig{
		"alpha": {Kind: "loopback-tcp"}, "zeta": {Kind: "loopback-tcp", Port: port},
	})
	if err != nil || resources["zeta"].Port != port || resources["alpha"].Port == port {
		t.Fatalf("dynamic resource consumed a satisfiable fixed requirement: resources=%v error=%v", resources, err)
	}
}

func TestFixedCoreOrControlPrecedesDynamicAppResource(t *testing.T) {
	for _, core := range []bool{false, true} {
		t.Run(strconv.FormatBool(core), func(t *testing.T) {
			m := &manager{instances: map[string]*instance{}}
			first, err := m.allocateNamedResources(map[string]portClassConfig{"probe": {Kind: "loopback-tcp"}})
			if err != nil {
				t.Fatal(err)
			}
			port := first["probe"].Port
			class := classConfig{Server: serverClassConfig{DisplayMode: "dynamic"}}
			if core {
				display, rfb, _, _, err := m.allocateRuntime(class)
				if err != nil {
					t.Fatal(err)
				}
				class.Server = serverClassConfig{DisplayMode: "fixed", Display: display, RFBPort: rfb, GatewayPort: port}
			} else {
				class.Control = controlClassConfig{Protocol: "cdp", Port: port}
			}
			class.Ports = map[string]portClassConfig{"custom": {Kind: "loopback-tcp"}}
			_, _, gateway, control, resources, err := m.allocateRuntimeRequest(class, nil)
			if err != nil || resources["custom"].Port == port || core && gateway != port || !core && control != port {
				t.Fatalf("fixed allocation lost: gateway=%d control=%d resources=%v error=%v", gateway, control, resources, err)
			}
		})
	}
}

func TestPinnedAllocationRejectsInternalPortOverlap(t *testing.T) {
	for _, overlap := range []string{"core", "control", "resource"} {
		t.Run(overlap, func(t *testing.T) {
			m := &manager{instances: map[string]*instance{}}
			class := classConfig{Server: serverClassConfig{DisplayMode: "dynamic"}}
			display, rfb, gateway, _, err := m.allocateRuntime(class)
			if err != nil {
				t.Fatal(err)
			}
			pinned := &instance{ID: "old-runtime", Display: ":" + strconv.Itoa(display),
				RFBAddr:     net.JoinHostPort("127.0.0.1", strconv.Itoa(rfb)),
				GatewayAddr: net.JoinHostPort("127.0.0.1", strconv.Itoa(gateway))}
			switch overlap {
			case "core":
				pinned.GatewayAddr = pinned.RFBAddr
			case "control":
				class.Control = controlClassConfig{Protocol: "cdp", Address: "127.0.0.1"}
				pinned.ControlAddress, pinned.ControlPort = class.Control.Address, gateway
			case "resource":
				class.Ports = map[string]portClassConfig{"custom": {Kind: "loopback-tcp"}}
				pinned.Resources = map[string]allocatedResource{"custom": {Kind: "loopback-tcp", Address: "127.0.0.1", Port: gateway}}
			}
			if _, _, _, _, _, err := m.allocateRuntimeRequest(class, pinned); err == nil {
				t.Fatal("overlapping pinned ports accepted")
			}
		})
	}
}

func TestFixedRuntimeRejectsSameRFBAndGatewayPort(t *testing.T) {
	m := &manager{instances: map[string]*instance{}}
	display, rfb, _, _, err := m.allocateRuntime(classConfig{Server: serverClassConfig{DisplayMode: "dynamic"}})
	if err != nil {
		t.Fatal(err)
	}
	class := classConfig{Server: serverClassConfig{DisplayMode: "fixed", Display: display, RFBPort: rfb, GatewayPort: rfb}}
	if _, _, _, _, _, err := m.allocateRuntimeRequest(class, nil); err == nil {
		t.Fatal("two fixed Core listeners were assigned the same port")
	}
}
