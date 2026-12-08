#!/usr/bin/env python3
"""Reproduce #64 on private Xvfb displays without changing product source.

This is a negative-control experiment, not a passing product regression gate.
An expected diagnostic failure must never be reported as a repaired product.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--checkout', type=Path, default=Path(__file__).resolve().parents[2])
    parser.add_argument('--count', type=int, default=10)
    parser.add_argument('--disposable', action='store_true', required=True)
    args = parser.parse_args()
    if not 1 <= args.count <= 100:
        parser.error('--count must be between 1 and 100')
    root = args.checkout.resolve()
    output = args.output.resolve()
    if output.is_relative_to(root) or output.exists():
        parser.error('--output must be a new directory outside the checkout')
    for binary in ['go', 'gofmt', 'Xvfb', 'xclip', 'dbus-run-session', 'xfce4-clipman', 'gcc']:
        if shutil.which(binary) is None:
            parser.error('required executable unavailable: ' + binary)
    output.mkdir(parents=True, mode=0o700)

    product = root / 'cmd/novnc-input/clipboard_x11.go'
    fixture = root / 'cmd/novnc-input/clipboard_x11_integration_test.go'
    original = product.read_text()
    test = fixture.read_text()
    # Delay only the private bridge event loop after delivering empty TARGETS.
    # Real Clipman must still fetch the text representation; closing the bridge
    # during this interval destroys its empty owner before that conversion.
    instrumented = original.replace('"sync"', '"sync"\n"sync/atomic"', 1)
    marker = 'type xClipboardBridge struct'
    assert original.count(marker) == 1
    instrumented = instrumented.replace(marker, '''var diagnosticDelayEmptyTargets atomic.Bool
var diagnosticEmptyTargets = make(chan struct{}, 1)

''' + marker, 1)
    notify = '_ = xproto.SendEventChecked(b.conn, false, event.Requestor, 0, string(notify.Bytes())).Check()'
    assert original.count(notify) == 1
    instrumented = instrumented.replace(notify, notify + '''
    if event.Owner == b.emptyWindow && event.Target == b.atoms.targets &&
        property != xproto.AtomNone && diagnosticDelayEmptyTargets.Swap(false) {
        select { case diagnosticEmptyTargets <- struct{}{}: default: }
        time.Sleep(50 * time.Millisecond)
    }
''', 1)

    name = 'TestXClipboardBridgeExpiryAndClipmanStaleReplay'
    start = test.index('func ' + name + '(')
    end = test.index('\nfunc ', start + 5)
    setup = test[start:end]
    setup = setup[:setup.index('\tbridge.Clear()')]
    diagnostic = setup.replace(name, 'TestDiagnosticClipmanCloseBeforeEmptyContent', 1) + '''
    select { case <-diagnosticEmptyTargets: default: }
    diagnosticDelayEmptyTargets.Store(true)
    t.Cleanup(func() { diagnosticDelayEmptyTargets.Store(false) })
    bridge.Clear()
    select {
    case <-diagnosticEmptyTargets:
        t.Log("diagnostic fault point reached: empty TARGETS served before text conversion")
    case <-time.After(5 * time.Second):
        t.Fatal("diagnostic fault point missing")
    }
    if err := bridge.Close(); err != nil { t.Fatal(err) }
    time.Sleep(500 * time.Millisecond)
    if value, _ := readXClipboard(display, "UTF8_STRING"); len(value) != 0 {
        // Do not log clipboard bodies, even though this fixture is synthetic.
        t.Fatalf("diagnostic stale replay after empty-owner exit: bytes=%d", len(value))
    }
}
'''
    patched_product = output / product.name
    patched_fixture = output / fixture.name
    patched_product.write_text(instrumented)
    patched_fixture.write_text(test + '\n' + diagnostic)
    subprocess.run(['gofmt', '-w', str(patched_product), str(patched_fixture)], check=True)
    overlay = output / 'overlay.json'
    overlay.write_text(json.dumps({'Replace': {
        str(product): str(patched_product), str(fixture): str(patched_fixture),
    }}, indent=2) + '\n')

    raw = output / 'go-test.jsonl'
    env = {**os.environ, 'CGO_ENABLED': '1'}
    with raw.open('w') as log:
        process = subprocess.run([
            'go', 'test', '-race', '-overlay=' + str(overlay), './cmd/novnc-input',
            '-run', '^TestDiagnosticClipmanCloseBeforeEmptyContent$',
            '-count=' + str(args.count), '-parallel=1', '-json', '-timeout=10m',
        ], cwd=root, env=env, stdout=log, stderr=subprocess.STDOUT, timeout=660)
    events = []
    for line in raw.read_text().splitlines():
        try:
            events.append(json.loads(line))
        except ValueError:
            pass
    text = ''.join(event.get('Output', '') for event in events)
    failed = sum(event.get('Action') == 'fail' and event.get('Test') ==
                 'TestDiagnosticClipmanCloseBeforeEmptyContent' for event in events)
    stale = text.count('diagnostic stale replay after empty-owner exit:')
    reached = text.count('diagnostic fault point reached:')
    reproduced = (process.returncode == 1 and stale == failed == reached == args.count
                  and 'WARNING: DATA RACE' not in text)
    result = {
        'schema': 1, 'scope': 'private-Xvfb-real-Clipman-negative-control',
        'status': 'reproduced-unfixed' if reproduced else 'inconclusive-needs-analysis',
        'productFixed': False, 'repetitions': args.count,
        'faultPointHits': reached, 'staleReplayFailures': stale,
        'goExitCode': process.returncode,
        'sourceSHA256': {str(path.relative_to(root)):
                         hashlib.sha256(path.read_bytes()).hexdigest()
                         for path in [product, fixture]},
        'rawSHA256': hashlib.sha256(raw.read_bytes()).hexdigest(),
    }
    (output / 'results.json').write_text(json.dumps(result, indent=2) + '\n')
    print(json.dumps(result, indent=2))
    return 0 if reproduced else 2


if __name__ == '__main__':
    raise SystemExit(main())
