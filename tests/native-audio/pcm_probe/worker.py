#!/usr/bin/env python3
"""Test-only persistent native Pulse probes, owned pipes only; no listener."""
import argparse
import base64
import contextlib
import json
import os
import queue
import re
from pathlib import Path
import selectors
import signal
import subprocess
import sys
import threading
import time

RATE = 48000
parser = argparse.ArgumentParser()
parser.add_argument('--devices', required=True)
parser.add_argument('--sink', required=True)
parser.add_argument('--runtime')
parser.add_argument('--state-dir')
args = parser.parse_args()
binding = None
if args.runtime is not None or args.state_dir is not None:
    assert args.runtime and args.state_dir and re.fullmatch(r'[a-zA-Z0-9_.-]{1,128}', args.runtime)
    state = Path(args.state_dir)
    assert state.is_absolute() and state.resolve() == state and state.stat().st_uid == os.getuid()
    manifest = json.loads((state/'runtime-manifests'/(args.runtime+'.json')).read_text())['runtime']
    runtime_path = Path(manifest['runtimePath'])
    assert runtime_path.is_relative_to(state/'instances') and runtime_path.resolve() == runtime_path
    domain = json.loads((runtime_path/'session-services.json').read_text())['audio']
    root = Path(domain['root'])
    assert root.is_absolute() and root.resolve() == root and root.is_relative_to(Path('/run/user', str(os.getuid())))
    assert root.stat().st_uid == os.getuid()
    for key in list(os.environ):
        if key.startswith('PULSE_'):del os.environ[key]
    os.environ.update(PULSE_SERVER='unix:'+str(root/'run/native'), PULSE_COOKIE=str(root/'cookie'),
                      PULSE_CLIENTCONFIG=str(root/'config/client.conf'))
    binding = {'runtime': args.runtime, 'domain': domain.get('id'), 'root': str(root), 'readAt': time.time(),
               'metadataReadInNativeWorker': True}
devices = json.loads(args.devices)
assert 1 <= len(devices) <= 2
assert all(isinstance(k, str) and v['channels'] in [1, 2] and isinstance(v['device'], str)
           for k, v in devices.items())
stop = threading.Event()
replies = queue.Queue(maxsize=8)
lock = threading.RLock()
players = {}
children = []
threads = set()
recorders = {}

def emit(value):
    try:
        replies.put(value, timeout=2)
    except queue.Full:
        stop.set()
        raise RuntimeError('Bounded probe reply queue full')

def writer():
    try:
        while True:
            value = replies.get()
            if value is None:
                return
            if 'pcm' in value:
                value['pcmBase64'] = base64.b64encode(value.pop('pcm')).decode('ascii')
            sys.stdout.write(json.dumps(value, separators=(',', ':')) + '\n')
            sys.stdout.flush()
    except (BrokenPipeError, OSError):
        stop.set()

wt = threading.Thread(target=writer, name='probe-replies', daemon=True)
wt.start()

def job(fn):
    def run():
        try:
            fn()
        finally:
            with lock:
                threads.discard(threading.current_thread())
    thread = threading.Thread(target=run, daemon=True)
    with lock:
        if stop.is_set() or len(threads) >= 8:
            raise RuntimeError('Bounded probe native/metadata jobs unavailable')
        threads.add(thread)
    thread.start()

def own_popen(argv, **kwargs):
    with lock:
        if stop.is_set():
            raise RuntimeError('Probe stopping')
        process = subprocess.Popen(argv, stderr=subprocess.DEVNULL, **kwargs)
        children.append(process)
        return process

def pulse_clients(kind):
    return json.loads(subprocess.check_output(['pactl', '--format=json', 'list', kind],
                                              stderr=subprocess.DEVNULL, timeout=5))

def inspect_recorder_bindings():
    try:
        outputs = pulse_clients('source-outputs')
        sources = {r['index']: r['name'] for r in pulse_clients('sources')}
    except (subprocess.SubprocessError, OSError, ValueError) as error:
        for r in recorders.values():
            r['error'] = 'Native recorder binding unavailable: '+type(error).__name__
        return {name: {'expectedDevice': r['device'], 'actualDevice': None, 'matches': False, 'inspectionError': type(error).__name__, 'at': time.time()} for name, r in recorders.items()}
    bindings = {}
    for name, r in recorders.items():
        stream = next((o for o in outputs if o['index'] == r['streamIndex'] and o.get('properties', {}).get('application.process.id') == str(r['nativePID'])), None)
        source = sources.get(stream['source']) if stream else None
        try:
            same = r['process'].poll() is None and process_identity(r['nativePID']) == r['nativeIdentity']
        except (OSError, ValueError):
            same = False
        match = same and source == r['device']
        bindings[name] = {'expectedDevice': r['device'], 'actualDevice': source, 'sourceIndex': stream['source'] if stream else None, 'streamIndex': r['streamIndex'], 'nativeIdentity': r['nativeIdentity'], 'matches': match, 'at': time.time()}
        if not match:
            r['error'] = 'Native recorder identity/device binding changed'
    return bindings

def process_identity(pid):
    stat = Path('/proc', str(pid), 'stat').read_text().rsplit(')', 1)[1].split()
    return {'pid': pid, 'uid': Path('/proc', str(pid)).stat().st_uid, 'startTicks': int(stat[19])}

def process_connected(process, kind):
    deadline = time.monotonic() + 8
    while time.monotonic() < deadline and not stop.is_set():
        if process.poll() is not None:
            raise RuntimeError('Native Pulse client exited before readiness')
        match = next((r for r in pulse_clients(kind) if
                      r.get('properties', {}).get('application.process.id') == str(process.pid)), None)
        if match:
            return {'nativePID': process.pid, 'nativeIdentity': process_identity(process.pid), 'streamIndex': match['index'], 'confirmedAt': time.time()}
        time.sleep(.03)
    raise TimeoutError('Native Pulse connection was not confirmed')

def prepare(command):
    ident = command['id']
    try:
        hz, seconds = float(command['hz']), float(command['seconds'])
        playback_latency = command.get('playbackLatencyMs',80)
        assert type(playback_latency) is int and playback_latency in [20,80]
        assert 100 <= hz <= 4000 and .1 <= seconds <= 30
        with lock:
            assert not players, 'Only one bounded producer per probe'
            players[ident] = {'state': 'preparing'}
        # Generation runs outside this observer GIL; recorder pipes keep draining.
        code = ('import array,math,sys;h=float(sys.argv[1]);n=int(sys.argv[2]);'
                'p=array.array("h",(round(9000*math.sin(2*math.pi*h*i/48000)) for i in range(n)));'
                'p.byteswap() if sys.byteorder!="little" else None;sys.stdout.buffer.write(p.tobytes())')
        generator = own_popen([sys.executable, '-c', code, str(hz), str(round(seconds*RATE))], stdout=subprocess.PIPE)
        data = generator.communicate(timeout=15)[0]
        assert generator.returncode == 0 and len(data) == round(seconds*RATE)*2
        process = own_popen(['pacat', '--playback', '--device='+args.sink, '--raw',
                             '--format=s16le', '--rate=48000', '--channels=1', '--latency-msec='+str(playback_latency)],
                            stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, bufsize=0)
        connection = process_connected(process, 'sink-inputs')
        with lock:
            players[ident] = {'state': 'prepared', 'process': process, 'data': data,
                              'seconds': seconds, 'preparedAt': time.time()}
        emit({'id': ident, 'ok': True, 'preparedId': ident, 'hz': hz, 'seconds': seconds,
              'bytes': len(data), 'connectedBeforePCM': True, 'playbackLatencyMs': playback_latency, **connection})
    except BaseException as error:
        emit({'id': ident, 'ok': False, 'error': type(error).__name__+': '+str(error)})

def play(command):
    ident = command['id']
    prepared_id = command['preparedId']
    try:
        with lock:
            player = players[prepared_id]
            assert player['state'] == 'prepared'
            player['state'] = 'playing'
        process = player['process']
        assert process.poll() is None
        started = time.time()
        emit({'id': ident, 'event': 'started', 'at': started, 'nativePID': process.pid})
        process.communicate(player['data'], timeout=player['seconds']+10)
        assert process.returncode == 0, process.returncode
        emit({'id': ident, 'ok': True, 'producerStartedAt': started, 'producerEndedAt': time.time(),
              'producerBytes': len(player['data']), 'nativePID': process.pid})
    except BaseException as error:
        emit({'id': ident, 'ok': False, 'error': type(error).__name__+': '+str(error)})
    finally:
        with lock:
            players.pop(prepared_id, None)

def respond_error(ident, error):
    emit({'id': ident, 'ok': False, 'error': type(error).__name__+': '+str(error)})

def begin_capture(value):
    ident = value['id']
    try:
        r = recorders[value['device']]
        source_binding = inspect_recorder_bindings()[value['device']]
        assert source_binding['matches'], source_binding
        seconds = float(value['seconds'])
        assert .05 <= seconds <= 3 and r['error'] is None, r['error']
        needed = round(seconds*RATE)*r['channels']*2
        with lock:
            assert not stop.is_set() and len(r['captures']) < 2
            r['captures'].append({'id': ident, 'data': bytearray(), 'needed': needed,
                                  'requestedAt': time.time(), 'firstByteReadAt': None,
                                  'sourceBindingBefore': source_binding,
                                  'deadline': time.monotonic()+seconds+4})
    except BaseException as error:
        respond_error(ident, error)

def finish_capture(name, r, c, pcm, ended):
    try:
        source_binding = inspect_recorder_bindings()[name]
        if not source_binding['matches']:
            raise RuntimeError('Recorder moved during capture: '+str(source_binding))
        emit({'id': c['id'], 'ok': True, 'device': name, 'channels': r['channels'],
              'captureRequestedAt': c['requestedAt'], 'firstByteReadAt': c['firstByteReadAt'],
              'lastByteReadAt': ended, 'frames': c['needed']//(2*r['channels']),
              'clock': 'receiver-wall', 'sourceBindingBefore': c['sourceBindingBefore'],
              'sourceBindingAfter': source_binding, 'pcm': pcm})
    except BaseException as error:
        respond_error(c['id'], error)

def report_state(ident):
    try:
        source_bindings = inspect_recorder_bindings()
        emit({'id': ident, 'ok': True, 'at': time.time(),
              'recorders': {k: {f: r[f] for f in ['nativePID', 'streamIndex', 'bytesRead', 'lastReadAt', 'error']}
                            for k, r in recorders.items()},
              'sourceBindings': source_bindings, 'producers': len(players)})
    except BaseException as error:
        respond_error(ident, error)

def command(value):
    ident = value['id']
    try:
        kind = value['op']
        if kind == 'capture':
            job(lambda: begin_capture(value))
        elif kind == 'prepare':
            job(lambda: prepare(value))
        elif kind == 'start':
            job(lambda: play(value))
        elif kind == 'state':
            job(lambda: report_state(ident))
        elif kind == 'close':
            emit({'id': ident, 'ok': True})
            stop.set()
        else:
            raise ValueError('Unknown fixed probe operation')
    except BaseException as error:
        respond_error(ident, error)

signal.signal(signal.SIGTERM, lambda *_: stop.set())
signal.signal(signal.SIGINT, lambda *_: stop.set())
try:
    with selectors.DefaultSelector() as selector:
        selector.register(sys.stdin.buffer, selectors.EVENT_READ, 'command')
        os.set_blocking(sys.stdin.fileno(), False)
        command_buffer = bytearray()
        for name, config in devices.items():
            process = own_popen(['parec', '--device='+config['device'], '--raw', '--format=s16le',
                                 '--rate=48000', '--channels='+str(config['channels']), '--latency-msec=20'],
                                stdout=subprocess.PIPE, bufsize=0)
            connection = process_connected(process, 'source-outputs')
            recorders[name] = {**config, **connection, 'process': process, 'captures': [],
                               'bytesRead': 0, 'lastReadAt': None, 'error': None}
            selector.register(process.stdout, selectors.EVENT_READ, name)
        emit({'id': 0, 'ok': True, 'readyAt': time.time(), 'pid': os.getpid(), 'uid': os.getuid(), 'identity': process_identity(os.getpid()),
              'binding': binding, 'recorders': {k: {f: r[f] for f in ['nativePID', 'nativeIdentity', 'streamIndex', 'confirmedAt']}
                            for k, r in recorders.items()}})
        while not stop.is_set():
            for key, _ in selector.select(.1):
                if key.data == 'command':
                    chunk = os.read(sys.stdin.fileno(), 65536)
                    if not chunk:
                        stop.set()
                        break
                    command_buffer.extend(chunk)
                    if len(command_buffer) > 65536:
                        raise ValueError('Oversize probe command')
                    while b'\n' in command_buffer:
                        line, _, command_buffer = command_buffer.partition(b'\n')
                        command(json.loads(line))
                else:
                    r = recorders[key.data]
                    chunk = os.read(key.fd, 8192)
                    now = time.time()
                    if not chunk:
                        selector.unregister(key.fileobj)
                        r['error'] = 'Native recorder EOF'
                        for c in r['captures']:
                            respond_error(c['id'], RuntimeError(r['error']))
                        r['captures'].clear()
                        continue
                    r['bytesRead'] += len(chunk)
                    r['lastReadAt'] = now
                    for c in list(r['captures']):
                        if c['firstByteReadAt'] is None:
                            c['firstByteReadAt'] = now
                        c['data'].extend(chunk[:c['needed']-len(c['data'])])
                        if len(c['data']) == c['needed']:
                            r['captures'].remove(c)
                            pcm = bytes(c['data'])
                            job(lambda name=key.data, r=r, c=c, pcm=pcm, ended=now: finish_capture(name,r,c,pcm,ended))
            for r in recorders.values():
                for c in list(r['captures']):
                    if time.monotonic() > c['deadline']:
                        r['captures'].remove(c)
                        respond_error(c['id'], TimeoutError('Pre-armed native capture timed out'))
        # EOF is ownership release; no source/recorder survives the controller.
finally:
    stop.set()
    with lock:
        for process in children:
            if process.poll() is None:
                with contextlib.suppress(ProcessLookupError):
                    process.terminate()
    for process in children:
        try:
            process.wait(timeout=3)
        except subprocess.TimeoutExpired:
            process.kill()
            process.wait(timeout=3)
        for stream in [process.stdin, process.stdout]:
            if stream:
                with contextlib.suppress(OSError):
                    stream.close()
    for t in list(threads):
        t.join(timeout=3)
    with contextlib.suppress(queue.Full):
        replies.put(None, timeout=2)
    wt.join(timeout=3)
