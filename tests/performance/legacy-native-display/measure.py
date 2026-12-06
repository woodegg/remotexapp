#!/usr/bin/env python3
"""Matched released-product display comparison; disposable non-root QA only.

Requires the repository tests/native-audio CDP helpers and websockets Python
package. Private output includes paths and process identities: do not commit it.
"""
import argparse
import contextlib
import hashlib
import json
import os
from pathlib import Path
import socket
import statistics
import subprocess
import sys
import time
import traceback
import urllib.request

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'native-audio'))
from headed_cdp import OwnedX11, HeadedBrowser

def digest(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()

def command(*argv, **kwargs):
    return subprocess.check_output([str(a) for a in argv], text=True, **kwargs).strip()

def wait(fn, seconds=40):
    end = time.monotonic() + seconds
    while time.monotonic() < end:
        result = fn()
        if result:
            return result
        time.sleep(.08)
    raise TimeoutError('owned measurement condition')

def api(path, body=None, origin='http://127.0.0.1:22782'):
    r = urllib.request.Request(origin + path, data=None if body is None else json.dumps(body).encode(),
        headers={'Content-Type': 'application/json'})
    with urllib.request.urlopen(r, timeout=35) as f:
        return json.load(f)

def live_units():
    return {row['unit'] for row in json.loads(command('systemctl', '--user', 'list-units',
        '--type=service', '--state=running', '--output=json', '--no-pager'))}

def group_paths(units):
    paths = []
    for unit in sorted(units):
        value = command('systemctl', '--user', 'show', unit, '-p', 'ControlGroup', '--value')
        if not value.startswith('/'):
            raise RuntimeError('Missing measured cgroup: ' + unit)
        paths.append(Path('/sys/fs/cgroup' + value))
    # Unit cgroups must be disjoint; summing a parent with a child doubles CPU.
    assert not any(a != b and a in b.parents for a in paths for b in paths)
    return paths

def proc_tree(root):
    parents = {}
    for p in Path('/proc').glob('[0-9]*/stat'):
        try:
            fields = p.read_text().rsplit(')', 1)[1].split()
            parents[int(p.parent.name)] = int(fields[1])
        except (OSError, ValueError):
            pass
    found = {root}
    while True:
        new = {p for p, parent in parents.items() if parent in found}
        if new <= found:
            return found
        found |= new

def memory(pids):
    result = dict(Pss=0, Pss_Anon=0, Rss=0, processes=0)
    for pid in pids:
        try:
            values = {}
            for line in Path(f'/proc/{pid}/smaps_rollup').read_text().splitlines():
                key, _, value = line.partition(':')
                if key in result:
                    values[key] = int(value.split()[0])
            for key in ['Pss', 'Pss_Anon', 'Rss']:
                result[key] += values.get(key, 0)
            result['processes'] += 1
        except (OSError, ValueError):
            pass
    return result

def resource(groups, browser_pid):
    pids, cpu = set(), 0
    for group in groups:
        fields = dict(line.split() for line in (group / 'cpu.stat').read_text().splitlines())
        cpu += int(fields['usage_usec'])
        for path in [group / 'cgroup.procs', *group.glob('**/cgroup.procs')]:
            pids.update(map(int, path.read_text().split()))
    browser_pids = proc_tree(browser_pid)
    browser_ticks = 0
    for pid in browser_pids:
        try:
            fields = Path(f'/proc/{pid}/stat').read_text().rsplit(')', 1)[1].split()
            browser_ticks += int(fields[11]) + int(fields[12])
        except OSError:
            pass
    return {'monotonic':time.monotonic(), 'productCPUUsec':cpu,
        'productKiB':memory(pids), 'browserKiB':memory(browser_pids),
        'browserCPUTicks':browser_ticks, 'load':Path('/proc/loadavg').read_text().strip()}

MARKER = r'''()=>{
 const c=[...document.querySelectorAll('canvas')].find(c=>c.width===1280&&c.height===720);
 if(!c)return null;
 const x=c.getContext('2d'), p=x.getImageData(0,0,288,16).data;
 let frame=0,probe=0;
 for(let b=0;b<24;b++){const k=(8*288+b*12+6)*4;
   if(p[k]+p[k+1]+p[k+2]>384){if(b<16)frame|=1<<b;else probe|=1<<(b-16)}}
 return {frame,probe,width:c.width,height:c.height,focus:document.hasFocus(),visible:document.visibilityState};
}'''

def phase(page, runtime, groups, browser, seconds, moving):
    with (runtime / 'pattern-control.fifo').open('w') as f:
        f.write('M' if moving else 'S')
    time.sleep(1)
    samples, markers = [], []
    before_ws = api('/_measure')
    before_paint = json.loads((runtime / 'pattern-stats.json').read_text())
    assert 1 <= len(before_ws) <= 2 and not any(x['closed'] for x in before_ws), before_ws
    assert sum(x['path'].endswith(('/websockify','/rfb','/rfb-compat')) for x in before_ws) == 1, before_ws
    start = time.monotonic()
    while time.monotonic() - start < seconds:
        samples.append(resource(groups, browser.process.pid))
        markers.append(page.evaluate(MARKER))
        assert markers[-1] and markers[-1]['visible'] == 'visible' and markers[-1]['focus']
        time.sleep(.2)
    samples.append(resource(groups, browser.process.pid))
    after_ws = api('/_measure')
    after_paint = json.loads((runtime / 'pattern-stats.json').read_text())
    assert [x['id'] for x in before_ws] == [x['id'] for x in after_ws] and not any(x['closed'] for x in after_ws), after_ws
    elapsed = samples[-1]['monotonic'] - samples[0]['monotonic']
    return {'elapsedSeconds':elapsed, 'moving':moving, 'samples':samples, 'markers':markers,
        'serverPaints':after_paint['paints']-before_paint['paints'],
        'observedDistinctMarkers':len(set(m['frame'] for m in markers)),
        'rxBytes':sum(x['rx'] for x in after_ws)-sum(x['rx'] for x in before_ws),
        'txBytes':sum(x['tx'] for x in after_ws)-sum(x['tx'] for x in before_ws),
        'webSocketConnections':len(after_ws),
        'productCPUOneCorePercent':(samples[-1]['productCPUUsec']-samples[0]['productCPUUsec'])/elapsed/10000,
        'browserCPUOneCorePercent':(samples[-1]['browserCPUTicks']-samples[0]['browserCPUTicks'])/os.sysconf('SC_CLK_TCK')/elapsed*100,
        'productPssKiBMedian':statistics.median(x['productKiB']['Pss'] for x in samples),
        'browserPssKiBMedian':statistics.median(x['browserKiB']['Pss'] for x in samples)}

def run(args):
    assert os.getuid() != 0, 'Run as the disposable QA user, never root'
    out = args.output.resolve()
    out.mkdir(mode=0o700)
    result = {'experiment':'P37', 'status':'running', 'startedAt':time.time(), 'runs':[],
        'harnessSHA256':digest(__file__), 'patternSourceSHA256':digest(HERE/'pattern.c'),
        'counterSourceSHA256':digest(HERE/'counter.go'), 'command':sys.argv,
        'platform':{'kernel':command('uname','-r'), 'distro':Path('/etc/os-release').read_text(),
                    'cpu':command('lscpu'), 'cgroupCPU':Path('/sys/fs/cgroup/cpu.max').read_text(),
                    'memoryMax':Path('/sys/fs/cgroup/memory.max').read_text()}}
    def save():
        pending = out/'results.pending'
        pending.write_text(json.dumps(result,indent=2)+'\n')
        pending.replace(out/'results.json')
    save()
    app = out/'pattern-app'
    app.mkdir()
    subprocess.run(['gcc','-std=c11','-O2','-Wall','-Wextra','-Werror',str(HERE/'pattern.c'),
        '-lX11','-o',str(app/'pattern')],check=True)
    result['patternBinarySHA256'] = digest(app/'pattern')
    manifest = json.loads((HERE.parent.parent.parent/'apps/mousepad/manifest.json').read_text())
    manifest.update(id='display-pattern',name='Synthetic display measurement',driverVersion='1.0.0',parameters={})
    manifest['dependencies']['executables'] = ['seq','sleep','xdotool']
    manifest['server'].update(depth=24,allowClientResize=False,geometry='1280x720',frameRate=10)
    manifest['session'].update(readinessPid='pattern.pid',driver='session.sh',shutdownDriver='shutdown.sh')
    manifest['session']['status']['details']['application']['values'] = ['pattern']
    manifest['input']['allowedWmClasses'] = ['RemoteXAppPerf']
    (app/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
    (app/'LICENSE').write_bytes((HERE.parent.parent.parent/'LICENSE').read_bytes())
    (app/'server.sh').write_text('#!/bin/sh\nset -eu\nexec "$REMOTEXAPP_CORE_DRIVER_DIR/x11-server.sh"\n')
    (app/'session.sh').write_text('''#!/bin/sh
set -eu
. "$REMOTEXAPP_CORE_DRIVER_DIR/session-status.sh"
cd "$REMOTEXAPP_RUNTIME"
mkfifo pattern-control.fifo
"$(dirname "$0")/pattern" >pattern.log 2>&1 &
app_pid=$!
printf '%s\\n' "$app_pid" >pattern.pid
trap 'kill "$app_pid" 2>/dev/null || true' EXIT INT TERM
for i in $(seq 1 100); do
  [ -f pattern-stats.json ] && break
  kill -0 "$app_pid"
  sleep .1
done
[ -f pattern-stats.json ]
session_status_report --state ready --summary 'Synthetic pattern ready' --detail-string application=pattern
wait "$app_pid"
''')
    (app/'shutdown.sh').write_text('''#!/bin/sh
set -eu
pid=$(cat "$REMOTEXAPP_RUNTIME/pattern.pid")
case "$pid" in ''|*[!0-9]*) exit 1;; esac
kill "$pid" 2>/dev/null || true
''')
    for f in app.glob('*.sh'): f.chmod(0o755)
    archive=out/'display-pattern-1.0.0.tar.gz'
    with archive.open('wb') as f:
        subprocess.run(['tar','--sort=name','--mtime=@0','--owner=0','--group=0','--numeric-owner',
            '-czf','-', '-C',str(app),'.'],stdout=f,check=True)
    result['appArchiveSHA256']=digest(archive)
    subprocess.run(['go','build','-trimpath','-o',str(out/'counter'),str(HERE/'counter.go')],check=True)
    cores={'legacy':args.baseline.resolve(), 'native':args.candidate.resolve()}
    sequence=['legacy','native','native','legacy','legacy','native'][:args.runs]
    active_unit, item, proxy, proxy_log = None, None, None, None
    try:
        for index, label in enumerate(sequence):
            root=out/f'{index+1}-{label}'
            root.mkdir()
            for n in ['apps','enabled','classes','state','browser']:(root/n).mkdir(mode=0o700)
            core=cores[label]
            for port in [22781,22782]:
                with socket.socket() as sock:
                    # Match Go's listener reuse semantics. A previous owned
                    # connection in TIME_WAIT is not an active conflicting server.
                    sock.setsockopt(socket.SOL_SOCKET,socket.SO_REUSEADDR,1)
                    sock.bind(('127.0.0.1',port))
            subprocess.run([str(core/'bin/remotexappd'),'-install-app-archive',str(archive),
                '-install-app-sha256',digest(archive),'-app-package-root',str(root/'apps'),
                '-apps-enabled',str(root/'enabled')],check=True,capture_output=True)
            before=live_units()
            active_unit=f'remotexapp-p37-{os.getpid()}-{index}.service'
            argv=[str(core/'bin/remotexappd'),'-listen','127.0.0.1:22781','-auth-mode','none',
                '-expose-internals=true','-state-dir',str(root/'state'),'-class-config',str(root/'classes'),
                '-app-package-root',str(root/'apps'),'-apps-enabled',str(root/'enabled'),
                '-gateway-bin',str(core/'bin/novnc-input'),'-status-bin',str(core/'bin/remotexapp-status'),
                '-core-driver-dir',str(core/'drivers/common'),'-ibus-engine',str(core/'components/remote-unicode-engine/engine.py')]
            if label=='native':argv+=['-kasm-bundle',str(args.native.resolve()),'-webrtc-mode','off']
            command('systemd-run','--user','--unit='+active_unit,'--property=UMask=0077',
                '--property=RuntimeMaxSec=600','--',*argv)
            proxy_log=(root/'counter.log').open('w')
            proxy=subprocess.Popen([str(out/'counter')],stdout=proxy_log,stderr=proxy_log)
            def ready():
                try:return api('/api/version')
                except OSError:return False
            version=wait(ready)
            item=api('/api/instances',{'templateId':'display-pattern'})
            def ready_app():
                r=api('/api/instances/'+item['id'])
                if r['state']=='failed':raise RuntimeError(r.get('error','App failed'))
                return r if r.get('applicationStatus',{}).get('state')=='ready' else False
            item=wait(ready_app,60)
            runtime=Path(item['runtimePath'])
            (root/'instance.private.json').write_text(json.dumps(item,indent=2))
            units=live_units()-before
            assert active_unit in units and all(x.startswith('remotexapp') for x in units), units
            groups=group_paths(units)
            row={'label':label,'version':version,'units':sorted(units),'cgroups':[str(g) for g in groups],
                'managerBinarySHA256':digest(core/'bin/remotexappd')}
            result['runs'].append(row);save()
            with OwnedX11(root/'display') as display:
                with HeadedBrowser(args.chrome,root/'browser',display.env) as browser:
                    row['browserVersion']=browser.version
                    row['chromeBinarySHA256']=digest(args.chrome)
                    sb=browser.new_page();sb.goto('chrome://sandbox')
                    sb.wait("()=>document.body.innerText.includes('Seccomp-BPF sandbox')")
                    sandbox=sb.evaluate("()=>Object.fromEntries([...document.querySelectorAll('tr')].map(r=>[...r.querySelectorAll('td')].map(c=>c.innerText.trim())).filter(r=>r.length===2))")
                    for key,value in {'Layer 1 Sandbox':'Namespace','PID namespaces':'Yes','Network namespaces':'Yes','Seccomp-BPF sandbox':'Yes'}.items():assert sandbox.get(key)==value
                    row['sandbox']=sandbox;sb.close()
                    page=browser.new_page();page.goto('http://127.0.0.1:22782'+item['viewerUrl']);page.front()
                    page.wait(MARKER,70)
                    page.click('canvas');page.wait('()=>document.hasFocus()')
                    time.sleep(5)
                    row['idle']=phase(page,runtime,groups,browser,args.idle,False);save()
                    row['motion']=phase(page,runtime,groups,browser,args.motion,True);save()
                    with (runtime/'pattern-control.fifo').open('w')as f:f.write('S')
                    page.wait('()=>('+MARKER+')()?.frame===0',10)
                    time.sleep(2)
                    latencies=[]
                    for _ in range(10):
                        old=page.evaluate(MARKER)['probe']
                        # Watch in the renderer, avoiding the resource sampler's
                        # 80ms Python polling quantization. Includes command
                        # dispatch/scheduling and rAF observation overhead.
                        page.evaluate('old=>{window.p37Paint=new Promise((resolve,reject)=>{'
                            'const start=performance.now();function poll(){const m=('+MARKER+')();'
                            'if(m?.probe===(old+1)%256)return resolve(performance.now()-start);'
                            'if(performance.now()-start>5000)return reject(Error("paint timeout"));'
                            'requestAnimationFrame(poll)}requestAnimationFrame(poll)});return true}',old)
                        for kind in ['keyDown','keyUp']:
                            page.session.send('Input.dispatchKeyEvent',{'type':kind,'key':'x','code':'KeyX','windowsVirtualKeyCode':88,'nativeVirtualKeyCode':88})
                        latencies.append(page.evaluate('()=>p37Paint'))
                    row['cdpKeyToObservedPaintMilliseconds']=latencies
                    row['quality']=page.evaluate(r'''()=>{
                      const c=[...document.querySelectorAll('canvas')].find(c=>c.width===1280&&c.height===720);
                      const p=c.getContext('2d').getImageData(0,0,1280,720).data;
                      let abs=0,sq=0,n=0,max=0;
                      for(let y=24;y<720;y+=17)for(let x=8;x<1280;x+=19){
                        const k=(y*1280+x)*4,ref=[Math.floor(x*255/1279),Math.floor(y*255/719),((Math.floor(x/32)+Math.floor(y/32))%2)?192:32];
                        for(let i=0;i<3;i++){const e=Math.abs(p[k+i]-ref[i]);abs+=e;sq+=e*e;max=Math.max(max,e);n++}}
                      return {channelsSampled:n,meanAbsoluteError:abs/n,meanSquaredError:sq/n,maxAbsoluteError:max,psnrDb:sq?10*Math.log10(255*255/(sq/n)):null,lossless:sq===0};
                    }''')
                    row['pageErrors']=list(page.errors)
                    assert not row['pageErrors'],row['pageErrors']
                    if label=='native':
                        row['transportStats']=page.evaluate('()=>globalThis.remoteXAppViewerStats?.()')
                    page.close()
            state=api('/api/instances/'+item['id'])
            stop={'force':True}
            if label=='native':stop['sessionGeneration']=state['sessionGeneration']
            api('/api/instances/'+item['id']+'/stop',stop)
            wait(lambda:api('/api/instances/'+item['id'])['state']=='stopped')
            item=None
            command('systemctl','--user','stop',active_unit);active_unit=None
            proxy.terminate();proxy.wait(timeout=10);proxy=None;proxy_log.close();proxy_log=None
            row['status']='measured';row['ownedProfileRemoved']=not(root/'browser/profile').exists()
            save()
        result['status']='measured-awaiting-review'
    except BaseException as error:
        result.update(status='failed-preserved',error=repr(error),traceback=traceback.format_exc())
    finally:
        errors=[]
        if item:
            try:
                state=api('/api/instances/'+item['id'])
                stop={'force':True}
                if label=='native':stop['sessionGeneration']=state['sessionGeneration']
                api('/api/instances/'+item['id']+'/stop',stop)
                wait(lambda:api('/api/instances/'+item['id'])['state']=='stopped')
            except Exception as error:errors.append(repr(error))
        if active_unit:
            try:command('systemctl','--user','stop',active_unit)
            except Exception as error:errors.append(repr(error))
        if proxy:
            proxy.terminate();proxy.wait(timeout=10)
        if proxy_log:proxy_log.close()
        result.update(finishedAt=time.time(),cleanupErrors=errors)
        save()
    return 0 if result['status']=='measured-awaiting-review'and not result['cleanupErrors']else 1

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    for key in ['baseline','candidate','native','output']:
        parser.add_argument('--'+key,type=Path,required=True)
    parser.add_argument('--chrome',default='/opt/google/chrome/chrome')
    parser.add_argument('--runs',type=int,choices=[1,2,6],default=6)
    parser.add_argument('--idle',type=float,default=10)
    parser.add_argument('--motion',type=float,default=20)
    raise SystemExit(run(parser.parse_args()))
