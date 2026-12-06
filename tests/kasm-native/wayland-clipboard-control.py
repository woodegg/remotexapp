#!/usr/bin/env python3
"""Compare browser and native Wayland clipboard readback on disposable QA.

Uses an owned labwc compositor, sandboxed headed Chrome and optional immutable
Core/native pair. No user display, real clipboard, permissions or Apps are used.
The headless compositor is a display backend; Chrome itself is not headless.
Raw logs, profiles and identifiers belong outside Git. This is not a workaround
that RemoteXApp can inject into another machine's operating system.
"""
import argparse
import contextlib
import hashlib
import http.server
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import threading
import time
import traceback
import urllib.request

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'native-audio'))
from headed_cdp import HeadedBrowser

def wait(fn, seconds=30):
    end = time.monotonic() + seconds
    while time.monotonic() < end:
        if value := fn():
            return value
        time.sleep(.08)
    raise TimeoutError('owned clipboard-control condition')

def main(args):
    if os.getuid() == 0:
        raise RuntimeError('Run as the selected non-root disposable QA user')
    out = args.output.resolve()
    out.mkdir(mode=0o700)
    report = {'status':'running','startedAt':time.time(),'rows':[],
        'harnessSHA256':hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
        'limitations':['Owned wlroots/labwc compositor, not original GNOME/KDE or synchronizer attribution.',
            'CDP browser clicks are distinct from native Wayland seat input.',
            'Native virtual-pointer input qualifies compositor admission, not physical device delivery.']}
    def save():
        pending = out/'results.pending'
        pending.write_text(json.dumps(report,indent=2)+'\n')
        pending.replace(out/'results.json')
    def request(path, body=None):
        r = urllib.request.Request(origin+path, data=None if body is None else json.dumps(body).encode(),
            headers={'Content-Type':'application/json'})
        with urllib.request.urlopen(r,timeout=35)as f:
            return json.load(f)
    def gesture(page, source):
        result=page.session.send('Runtime.evaluate',{'expression':source,'awaitPromise':True,
            'returnByValue':True,'userGesture':True})
        if result.get('exceptionDetails'):
            raise RuntimeError(str(result['exceptionDetails']))
        return result['result'].get('value')
    runtime=out/'runtime';runtime.mkdir(mode=0o700)
    config=out/'config';config.mkdir(mode=0o700)
    (config/'rc.xml').write_text('<labwc_config/>\n')
    env=dict(os.environ,XDG_RUNTIME_DIR=str(runtime),XDG_SESSION_TYPE='wayland',WLR_BACKENDS='headless',
        WLR_LIBINPUT_NO_DEVICES='1',WLR_RENDERER='pixman',WLR_HEADLESS_OUTPUTS='1')
    env.pop('DISPLAY',None);env.pop('WAYLAND_DISPLAY',None)
    compositor=manager=server=instance=None
    logs=[];owners=[]
    try:
        save()
        log=(out/'labwc.log').open('w');logs.append(log)
        compositor=subprocess.Popen(['labwc','-C',str(config)],env=env,stdout=log,stderr=log)
        sock=wait(lambda:next((p for p in runtime.glob('wayland-*')if p.is_socket()),None))
        env['WAYLAND_DISPLAY']=sock.name
        report['compositor']={'version':subprocess.check_output(['labwc','-v'],text=True).strip(),
            'backend':'headless','renderer':'pixman','PID':compositor.pid}
        if args.core:
            core=args.core.resolve();native=args.native.resolve()
            for n in ['apps','enabled','classes','state']:(out/n).mkdir(mode=0o700)
            archive=core/'app-packages/mousepad-4.0.1.tar.gz'
            subprocess.run([str(core/'bin/remotexappd'),'-install-app-archive',str(archive),
                '-install-app-sha256',hashlib.sha256(archive.read_bytes()).hexdigest(),
                '-app-package-root',str(out/'apps'),'-apps-enabled',str(out/'enabled')],check=True,capture_output=True)
            log=(out/'manager.log').open('w');logs.append(log)
            argv=[str(core/'bin/remotexappd'),'-listen','127.0.0.1:22881','-auth-mode','none',
                '-expose-internals=true','-state-dir',str(out/'state'),'-class-config',str(out/'classes'),
                '-app-package-root',str(out/'apps'),'-apps-enabled',str(out/'enabled'),
                '-gateway-bin',str(core/'bin/novnc-input'),'-status-bin',str(core/'bin/remotexapp-status'),
                '-core-driver-dir',str(core/'drivers/common'),'-ibus-engine',str(core/'components/remote-unicode-engine/engine.py'),
                '-kasm-bundle',str(native),'-native-clipboard','-webrtc-mode','off']
            manager=subprocess.Popen(argv,stdout=log,stderr=log)
            origin='http://127.0.0.1:22881'
            def ready():
                if manager.poll() is not None:raise RuntimeError('Manager exited')
                try:return request('/api/version')
                except OSError:return False
            report['version']=wait(ready)
            report['managerSHA256']=hashlib.sha256((core/'bin/remotexappd').read_bytes()).hexdigest()
            report['nativeManifestSHA256']=hashlib.sha256((native/'manifest.json').read_bytes()).hexdigest()
            instance=request('/api/instances',{'templateId':'mousepad'})
            def ready_app():
                value=request('/api/instances/'+instance['id'])
                if value['state']=='failed':raise RuntimeError(value.get('error','App failed'))
                return value if value.get('applicationStatus',{}).get('state')=='ready'else False
            instance=wait(ready_app,60)
            remote_env=dict(os.environ,DISPLAY=instance['display'],XAUTHORITY=instance.get('xauthorityPath')or str(Path(instance['homePath'])/'.Xauthority'))
        else:
            class Handler(http.server.BaseHTTPRequestHandler):
                def do_GET(self):
                    body=b'<!doctype html><textarea id="control">Owned native clipboard control</textarea>'
                    self.send_response(200);self.send_header('Content-Type','text/html');self.send_header('Content-Length',str(len(body)));self.end_headers();self.wfile.write(body)
                def log_message(self,*_):pass
            server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
            threading.Thread(target=server.serve_forever,daemon=True).start()
            origin='http://127.0.0.1:'+str(server.server_port)
        (out/'browser').mkdir(mode=0o700)
        browser_env=dict(env)
        if args.protocol_trace:browser_env['WAYLAND_DEBUG']='client'
        with HeadedBrowser(args.chrome,out/'browser',browser_env,platform='wayland')as browser:
            report['browser']={'version':browser.version,'binarySHA256':hashlib.sha256(Path(args.chrome).read_bytes()).hexdigest()}
            sb=browser.new_page();sb.goto('chrome://sandbox')
            sb.wait("()=>document.body.innerText.includes('Seccomp-BPF sandbox')")
            sandbox=sb.evaluate("()=>Object.fromEntries([...document.querySelectorAll('tr')].map(r=>[...r.querySelectorAll('td')].map(c=>c.innerText.trim())).filter(r=>r.length===2))")
            for key,value in {'Layer 1 Sandbox':'Namespace','PID namespaces':'Yes','Network namespaces':'Yes','Seccomp-BPF sandbox':'Yes'}.items():assert sandbox.get(key)==value
            report['sandbox']=sandbox;sb.close()
            browser.session.send('Browser.grantPermissions',{'origin':origin,'permissions':['clipboardReadWrite','clipboardSanitizedWrite']})
            page=browser.new_page();page.goto(origin+(instance['viewerUrl']if instance else ''));page.front()
            if instance:
                page.wait('()=>globalThis.remoteXAppViewerStats?.().renderedFrames>0',60)
                page.click('summary');page.click('#clipboard-enable')
                gesture(page,"remoteXAppViewerClipboard.configure({toRemote:'manual',toLocal:'manual'})")
                page.evaluate("()=>{window.offers=0;window.obs=new MutationObserver(()=>offers++);obs.observe(document.querySelector('#clipboard-status'),{childList:true,characterData:true,subtree:true})}")
            else:
                page.click('#control')
            page.evaluate('''()=>{const t=document.createElement('textarea');t.id='native-admission';
                Object.assign(t.style,{position:'fixed',top:'100px',left:'30px',zIndex:'99999'});
                t.setAttribute('aria-label','Owned native input admission control');document.body.append(t)}''')
            page.click('#native-admission')
            page.wait('()=>document.hasFocus()')
            for mode in ['cdp-only','native-pointer']:
                if mode=='native-pointer':
                    # This controls the compositor seat, unlike CDP focus or
                    # renderer-only mouse events. Only our compositor is used.
                    for argv in [['wlrctl','toplevel','focus'],
                                 ['wlrctl','pointer','move','-10000','-10000'],
                                 ['wlrctl','pointer','move','120','240'],
                                 ['wlrctl','pointer','click']]:
                        subprocess.run(argv,env=env,check=True,capture_output=True,timeout=10)
                    page.click('#native-admission')
                for index in range(args.count):
                    value=f'Synthetic_{mode}_{index}_clipboard'
                    trace=out/'browser/chrome.log'
                    offset=trace.stat().st_size
                    if instance:
                        old=page.evaluate('()=>offers')
                        owner=subprocess.Popen(['xclip','-selection','clipboard','-target','UTF8_STRING','-in','-quiet'],
                            env=remote_env,stdin=subprocess.PIPE,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
                        owners.append(owner);owner.stdin.write(value.encode());owner.stdin.close()
                        page.wait('()=>offers>'+str(old))
                        receipt=gesture(page,'remoteXAppViewerClipboard.download()')
                    else:
                        receipt=page.evaluate('async value=>{await navigator.clipboard.writeText(value);return {status:"browser-write-resolved"}}',value)
                    browser_read=page.evaluate('async value=>(await navigator.clipboard.readText())===value',value)
                    native_read=subprocess.run(['wl-paste','--no-newline'],env=env,capture_output=True,timeout=5)
                    row={'kind':'SDK'if instance else 'no-SDK','mode':mode,'index':index,
                        'receiptStatus':receipt.get('status'),'browserReadMatches':browser_read,
                        'nativeReadMatches':native_read.stdout==value.encode(),'nativeEmpty':not native_read.stdout,
                        'nativeExit':native_read.returncode,
                        'nativeReadError':native_read.stderr.decode(errors='replace').strip(),
                        'focus':page.evaluate('()=>document.hasFocus()')}
                    if args.protocol_trace:
                        with trace.open('rb')as f:f.seek(offset);log=f.read().decode(errors='replace')
                        row['waylandSelectionSerials']=[int(x)for x in re.findall(
                            r'wl_data_device[#@]\d+\.set_selection\([^,]+,\s*(\d+)\)',log)]
                    report['rows'].append(row);save()
                    assert browser_read, row
                    if mode!='cdp-only':assert row['nativeReadMatches'],row
            # A native writer is authoritative after a verified browser write.
            for index in range(5):
                after=f'Synthetic_native_external_{index}'
                owner=subprocess.Popen(['wl-copy','--foreground','--type','text/plain;charset=utf-8'],env=env,
                    stdin=subprocess.PIPE,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
                owners.append(owner);owner.stdin.write(after.encode());owner.stdin.close()
                wait(lambda:subprocess.run(['wl-paste','--no-newline'],env=env,capture_output=True,timeout=5).stdout==after.encode())
                time.sleep(.2)
                assert page.evaluate('async value=>(await navigator.clipboard.readText())===value',after)
                report['rows'].append({'kind':'external-native-copy','index':index,'newNativeCopyPreserved':True});save()
            page.close()
        report['status']='completed-scoped-controls-awaiting-review'
    except BaseException as error:
        report.update(status='failed-preserved',error=repr(error),traceback=traceback.format_exc())
    finally:
        errors=[]
        for owner in owners:
            if owner.poll()is None:
                with contextlib.suppress(Exception):owner.terminate();owner.wait(timeout=5)
        if instance and manager and manager.poll()is None:
            try:
                state=request('/api/instances/'+instance['id'])
                request('/api/instances/'+instance['id']+'/stop',{'sessionGeneration':state['sessionGeneration'],'force':True})
                wait(lambda:request('/api/instances/'+instance['id'])['state']=='stopped')
            except Exception as error:errors.append(repr(error))
        for process in [manager,compositor]:
            if process and process.poll()is None:
                try:process.terminate();process.wait(timeout=20)
                except Exception as error:errors.append(repr(error))
        if server:server.shutdown();server.server_close()
        for log in logs:log.close()
        report.update(finishedAt=time.time(),cleanupErrors=errors,profileRemoved=not(out/'browser/profile').exists())
        save()
    print(json.dumps({'status':report['status'],'cases':len(report['rows']),'error':report.get('error')}))
    return 0 if report['status'].startswith('completed-')and not report['cleanupErrors']else 1

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output',type=Path,required=True)
    parser.add_argument('--core',type=Path)
    parser.add_argument('--native',type=Path)
    parser.add_argument('--chrome',default='/opt/google/chrome/chrome')
    parser.add_argument('--count',type=int,default=10)
    parser.add_argument('--protocol-trace',action='store_true',help='private synthetic-only Chrome Wayland trace')
    args=parser.parse_args()
    if bool(args.core)!=bool(args.native)or not 1<=args.count<=100:parser.error('Provide both Core/native, count 1–100')
    raise SystemExit(main(args))
