"""Real idle-stop/start and WSS reconnect regression on an owned disposable QA.

Usage: python3 browser-shutdown-history.py /private/fixture.json
Provisioning, TLS and a socket-only fault adapter belong to the lab controller.
No descriptor injection or SDK overlay is used. See SHUTDOWN-HISTORY.md.
"""
import contextlib
import json
import os
from pathlib import Path
import ssl
import sys
import time
import traceback
import urllib.parse
import urllib.request

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'native-audio'))
from headed_cdp import HeadedBrowser, OwnedX11

config = json.loads(Path(sys.argv[1]).read_text())
assert config['purpose'] == 'remotexapp-shutdown-history-disposable'
assert config['projectOwnedDisposable'] is True
origin = config['origin'].rstrip('/')
assert urllib.parse.urlparse(origin).hostname in ['127.0.0.1', '::1', 'localhost']
assert urllib.parse.urlparse(origin).scheme == 'https'
assert os.getuid() != 0, 'The browser must run sandboxed as a non-root user'
out = Path(config['output'])
out.mkdir(mode=0o700, parents=True, exist_ok=False)
ctx = ssl._create_unverified_context()  # owned loopback fixture only
managed = config['managedId']
assert managed.startswith('qa-shutdown-')
owned_id = None
page = browser = None
report = {'status': 'running', 'startedAt': time.time(), 'phases': []}
network = []


def save():
    pending = out / 'results.pending'
    pending.write_text(json.dumps(report, indent=2) + '\n')
    pending.replace(out / 'results.json')


def api(path, body=None, method=None):
    request = urllib.request.Request(origin + path, method=method,
        data=json.dumps(body).encode() if body is not None else None,
        headers={'Content-Type': 'application/json'} if body is not None else {})
    with urllib.request.urlopen(request, context=ctx, timeout=20) as response:
        return json.load(response)


def wait(fn, seconds=45):
    deadline = time.monotonic() + seconds
    while True:
        value = fn()
        if value:
            return value
        assert time.monotonic() < deadline, 'bounded observation timed out'
        time.sleep(.12)


def current():
    return api('/api/instances/' + owned_id)


def state():
    return page.evaluate('()=>({view:qView.getState(),stats:qView.viewer?.getStats()})')


def mount():
    result = page.evaluate('''async id=>{
      window.qModule=await import('/sdk/index.js');
      window.qHost=new qModule.RemoteXAppHost({baseURL:'/',scope:'qa-shutdown-history'});
      window.qDisplay=document.createElement('div');
      qDisplay.style='position:fixed;inset:10px;background:#111';document.body.append(qDisplay);
      window.qView=qHost.mount(qDisplay,{instanceId:id});await qView.settled;
      return {sdk:qModule.SDK_VERSION,view:qView.getState()}
    }''', owned_id)
    assert result['sdk'] == config['sdkVersion'], result
    page.wait('()=>qView.getState().displayReady && qView.viewer.getStats().renderedFrames>0', 60)


def cut(label):
    before = current()
    epoch = state()['stats']['connectionEpoch']
    request = urllib.request.Request(origin + '/fixture?action=cut-viewer&runtime=' + owned_id,
                                     data=b'', method='POST')
    started = time.monotonic()
    with urllib.request.urlopen(request, context=ctx, timeout=5) as response:
        assert response.status == 204
    samples, detached, recovered = [], False, None
    deadline = started + 7
    while time.monotonic() < deadline:
        descriptor, view = current(), state()
        for key in ['sessionGeneration', 'shutdown', 'displayComponentDigest']:
            assert descriptor.get(key) == before.get(key), key
        assert descriptor['versions']['current'] == before['versions']['current']
        assert descriptor['sessionState'] == 'running'
        assert descriptor['applicationStatus']['state'] == 'ready'
        stats = view.get('stats') or {}
        if descriptor['attachedClients'] == 0 or stats.get('state') != 'ready':
            detached = True
        if (stats.get('state') == 'ready' and stats.get('connectionEpoch', 0) > epoch
                and stats.get('renderedFrames', 0) > 0 and view['view']['displayReady']
                and descriptor['attachedClients'] > 0 and recovered is None):
            recovered = round((time.monotonic() - started) * 1000)
        samples.append({'atMs': round((time.monotonic() - started) * 1000),
                        'view': view, 'attachedClients': descriptor['attachedClients']})
        time.sleep(.15)
    assert detached, 'No actual detach observed'
    assert recovered is not None, samples[-1]
    phase = {'label': label, 'detachObserved': detached, 'recoveredMs': recovered,
             'generation': before['sessionGeneration'], 'shutdown': before.get('shutdown'),
             'samples': samples}
    report['phases'].append(phase)
    save()
    print(json.dumps({'label': label, 'recoveredMs': recovered}), flush=True)


try:
    version = api('/api/version')
    assert version['version'] == config['coreVersion'], version
    assert version['commit'] == config['commit'][:12], version
    report['version'] = version
    registration = api('/api/managed-instances', {'id': managed,
        'templateId': config['templateId'], 'desiredState': 'running'})
    owned_id = registration['runtimeInstanceId']
    report['runtimeId'] = owned_id
    with OwnedX11(out / 'x11') as x11:
        (out / 'browser').mkdir()
        with HeadedBrowser(config['chrome'], out / 'browser', x11.env,
                args=['--ignore-certificate-errors-spki-list=' + config['spki']]) as browser:
            report['browser'] = {'version': browser.version, 'sandboxDisabled': False}
            page = browser.new_page()
            page.session.send('Network.enable')
            page.session.send('Network.setCacheDisabled', {'cacheDisabled': True})
            page.session.on('Network.requestWillBeSent', lambda e: network.append({
                'method': e['request']['method'],
                'path': urllib.parse.urlparse(e['request']['url']).path})
                if e['request']['method'] in ['POST', 'PATCH', 'DELETE'] else None)
            page.goto(origin + '/sdk/host.html')
            page.front()
            mount()
            first = current()
            assert not first.get('shutdown'), 'The test must start with a fresh registration'
            cut('fresh-generation-control')
            page.evaluate('async()=>{await qView.release();await qHost.dispose();qDisplay.remove()}')
            stopped = wait(lambda: (x if x['sessionState'] == 'stopped' and
                x.get('shutdown', {}).get('state') == 'completed' else None) if (x := current()) else None)
            assert stopped['shutdown']['generation'] == first['sessionGeneration']
            report['idleStopped'] = stopped
            # Actual on-attach activation creates the next generation; no state file edits.
            page.evaluate('''async id=>{
              window.warmHost=new qModule.RemoteXAppHost({baseURL:'/',scope:'qa-shutdown-warmup'});
              window.warmSession=await warmHost.open({instanceId:id});
              window.warmDisplay=document.createElement('div');document.body.append(warmDisplay);
              window.warmViewer=await warmSession.attach(warmDisplay)
            }''', owned_id)
            running = current()
            assert running['sessionGeneration'] > first['sessionGeneration']
            assert running['shutdown'] == stopped['shutdown']
            mount()
            page.evaluate('async()=>{await warmSession.release();await warmHost.dispose();warmDisplay.remove()}')
            report['runningWithHistory'] = current()
            for attempt in range(3):
                cut('retained-history-' + str(attempt + 1))
            assert not [x for x in network if x['path'] == '/api/instances' or
                any(x['path'].endswith('/' + suffix) for suffix in
                    ['restart', 'stop', 'upgrade-and-restart', 'recovery-retry'])], network
            assert not page.errors, list(page.errors)
            report['browserExceptions'] = list(page.errors)
            page.evaluate('async()=>{await qView.release();await qHost.dispose()}')
            page.close()
            page = None
    report['status'] = 'passed'
except BaseException as error:
    report.update(status='failed-preserved', error=repr(error), traceback=traceback.format_exc())
    raise
finally:
    if page:
        with contextlib.suppress(Exception):
            page.evaluate('async()=>{await qView?.release();await qHost?.dispose();await window.warmSession?.release();await window.warmHost?.dispose()}')
    if owned_id:
        with contextlib.suppress(Exception):
            report['stopReceipt'] = api('/api/managed-instances/' + managed,
                                       {'desiredState': 'stopped', 'force': False}, 'PATCH')
    report.update(finishedAt=time.time(), profileRemoved=browser is not None and not browser.profile.exists())
    save()
