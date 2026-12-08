"""Bounded stdio client for this test-only native Pulse probe."""
import base64
import concurrent.futures
import contextlib
import json
from pathlib import Path
import subprocess
import sys
import threading

WORKER = Path(__file__).with_name('worker.py')

class Reply:
    def __init__(self):
        self.done = concurrent.futures.Future()
        self.started = concurrent.futures.Future()
    def result(self, timeout=15):
        return self.done.result(timeout=timeout)

class Probe:
    def __init__(self, devices, sink, log_path, prefix=None, env=None, *, runtime=None, state_dir=None):
        self.lock = threading.Lock()
        self.pending = {0: Reply()}
        self.sequence = 0
        self.log = Path(log_path).open('wb')
        self.closed = False
        options = [] if runtime is None else ['--runtime', runtime, '--state-dir', str(state_dir)]
        self.process = subprocess.Popen((prefix or [])+[sys.executable if not prefix else 'python3',
            '-u', '-c', WORKER.read_text(), '--devices', json.dumps(devices), '--sink', sink]+options,
            env=env, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=self.log, bufsize=65536)
        self.reader = threading.Thread(target=self._read, name='native-probe-responses', daemon=True)
        self.reader.start()
        try:
            self.ready = self.pending[0].result(timeout=25)
            self.identities = [self.ready['identity']]+[r['nativeIdentity'] for r in self.ready['recorders'].values()]
        except BaseException:
            self.close()
            raise

    def _read(self):
        error = RuntimeError('Native probe transport EOF')
        try:
            for line in iter(lambda: self.process.stdout.readline(2*1024*1024+1), b''):
                if len(line) > 2*1024*1024:
                    raise ValueError('Oversize native probe response')
                value = json.loads(line)
                with self.lock:
                    reply = self.pending.get(value['id'])
                if reply is None:
                    raise ValueError('Unknown native probe response')
                if value.get('event') == 'started':
                    reply.started.set_result(value)
                    continue
                if not value.get('ok'):
                    problem = RuntimeError(value.get('error', 'Native probe operation failed'))
                    if not reply.started.done():reply.started.set_exception(problem)
                    reply.done.set_exception(problem)
                else:
                    if 'pcmBase64' in value:
                        value['pcm'] = base64.b64decode(value.pop('pcmBase64'), validate=True)
                        assert len(value['pcm']) == value['frames']*value['channels']*2
                    reply.done.set_result(value)
                with self.lock:
                    if value['id'] != 0:self.pending.pop(value['id'], None)
        except BaseException as problem:
            error = problem
        finally:
            with self.lock:
                for reply in self.pending.values():
                    if not reply.done.done():reply.done.set_exception(error)
                    if not reply.started.done():reply.started.set_exception(error)

    def submit(self, op, **parameters):
        with self.lock:
            if self.closed:raise RuntimeError('Native probe already closed')
            self.sequence += 1
            ident = self.sequence
            reply = self.pending[ident] = Reply()
            data = (json.dumps({'id': ident, 'op': op, **parameters})+'\n').encode()
            self.process.stdin.write(data)
            self.process.stdin.flush()
            return reply

    def state(self):
        return self.submit('state').result()

    def capture(self, device, seconds=.5):
        return self.submit('capture', device=device, seconds=seconds)

    def prepare(self, hz, seconds, latency_ms=80):
        result = self.submit('prepare', hz=hz, seconds=seconds, playbackLatencyMs=latency_ms).result(timeout=25)
        self.identities.append(result['nativeIdentity'])
        return result

    def start(self, prepared):
        return self.submit('start', preparedId=prepared['preparedId'])

    def close(self):
        if self.closed:return
        self.closed = True
        with contextlib.suppress(BrokenPipeError, OSError):self.process.stdin.close()
        try:self.process.wait(timeout=10)
        except subprocess.TimeoutExpired:
            self.process.terminate()
            try:self.process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                self.process.kill();self.process.wait(timeout=5)
        self.reader.join(timeout=3)
        self.process.stdout.close()
        self.log.close()
        if self.reader.is_alive():raise RuntimeError('Native probe reader did not join')
        if self.process.returncode != 0:raise RuntimeError('Native probe exit '+str(self.process.returncode))

    def __enter__(self):return self
    def __exit__(self, *_):self.close()
