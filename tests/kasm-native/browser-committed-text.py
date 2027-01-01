"""Exercise a served native Viewer in a fresh loopback Manager and X11 runtime.

Pass the as-built Core root, a new evidence path, a verified native component,
and the roots of a disposable installed App catalog. Run as a non-root user
with working systemd user services, Chrome, Mousepad, IBus, and X11 tools.
Only this script's Manager, document, browser profile and App are operated.
"""

import argparse
import contextlib
import hashlib
import json
from pathlib import Path
import os
import re
import socket
import subprocess
import sys
import time
import urllib.request

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--core', required=True, type=Path)
parser.add_argument('--output', required=True, type=Path)
parser.add_argument('--component', required=True, type=Path)
parser.add_argument('--app-root', required=True, type=Path)
parser.add_argument('--enabled-root', required=True, type=Path)
parser.add_argument('--chrome', default='/usr/bin/google-chrome')
args = parser.parse_args()
assert os.getuid() != 0
repo = args.core.resolve()
root = args.output.resolve()
native = args.component.resolve()
root.mkdir(mode=0o700)
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'native-audio'))
from headed_cdp import HeadedBrowser, OwnedX11

with socket.socket() as listener:
    listener.bind(('127.0.0.1',0))
    port = listener.getsockname()[1]
origin = 'http://127.0.0.1:'+str(port)
env={**os.environ,'XDG_RUNTIME_DIR':'/run/user/'+str(os.getuid()),
     'DBUS_SESSION_BUS_ADDRESS':'unix:path=/run/user/'+str(os.getuid())+'/bus'}
state=root/'manager'
documents=root/'documents'
documents.mkdir()
file=documents/'rx154.txt'
file.touch()
def api(path, body=None):
    req=urllib.request.Request(origin+path,data=None if body is None else json.dumps(body).encode(),headers={'Content-Type':'application/json'})
    with urllib.request.urlopen(req,timeout=30) as response:
        return json.load(response)
def wait(check, timeout=10):
    end=time.monotonic()+timeout
    while time.monotonic()<end:
        with contextlib.suppress(OSError, subprocess.CalledProcessError):
            if result:=check():
                return result
        time.sleep(.1)
    raise TimeoutError('fixture wait elapsed')
def logged(args,filename,**kwargs):
    return subprocess.Popen(args,env=env,stdout=filename,stderr=filename,**kwargs)
report={'status':'running','checks':[]}
def check(name, **values):
    report['checks'].append({'name':name,**values})
    print(json.dumps(report['checks'][-1]),flush=True)

log=(root/'manager.log').open('wb')
manager=logged([str(repo/'bin/remotexappd'),'-listen','127.0.0.1:'+str(port),'-auth-mode','none',
   '-state-dir',str(state),'-document-roots',str(documents),
   '-class-config',str(repo/'configs/remotexapp-classes'),'-app-package-root',str(args.app_root.resolve()),
   '-apps-enabled',str(args.enabled_root.resolve()),'-core-driver-dir',str(repo/'drivers/common'),
   '-gateway-bin',str(repo/'bin/novnc-input'),'-status-bin',str(repo/'bin/remotexapp-status'),
   '-ibus-engine',str(repo/'components/remote-unicode-engine/engine.py'),
   '-display-provider','kasm','-kasm-bundle',str(native),'-native-clipboard',
   '-operator-socket',str(root/'operator.sock')],log,cwd=repo)
iid=None
selection=None
try:
    report['version']=wait(lambda:api('/api/version'),20)
    assert report['version']['version']==(repo/'VERSION').read_text().strip()
    assert not api('/api/instances')
    instance=api('/api/instances',{'templateId':'mousepad','parameters':{'filePath':str(file)}})
    iid=instance['id']
    route='/api/instances/'+iid
    (root/'owned-instance.json').write_text(json.dumps({'id':iid,'pid':manager.pid}))
    report['instanceCreated']=True
    (root/'chrome').mkdir()
    with OwnedX11(root/'xvfb') as display, HeadedBrowser(args.chrome,root/'chrome',display.env) as browser:
        page=browser.new_page()
        page.goto(origin+'/sdk/host.html')
        page.front()
        opened=page.evaluate("""async id=>{
          const sdk=await import('/sdk/index.js');
          window.h=new sdk.RemoteXAppHost({baseURL:'/',scope:'qa-154'});
          const canvas=document.createElement('div');
          canvas.style='position:fixed;inset:0;z-index:1000;background:#000';
          document.body.append(canvas);
          window.mount=h.mount(canvas,{instanceId:id});
          await mount.settled;
          return {sdk:sdk.SDK_VERSION,view:mount.getState()};
        }""",iid)
        report['initialBrowserView']=opened
        assert opened['sdk']=='0.38.2'
        page.wait('()=>mount.getState().displayReady && mount.viewer.getStats().renderedFrames>0',35)
        page.evaluate('()=>{window.v=mount.viewer;window.inputErrors=[];v.addEventListener("inputerror",e=>inputErrors.push(e.detail.code));v.focus()}')
        attach=api(route)
        digest=hashlib.sha256((native/'manifest.json').read_bytes()).hexdigest()
        assert attach['displayComponentDigest']==digest and attach['nativeTransport']['committedText']
        g=attach['sessionGeneration']
        meta=api(route+'/connections?sessionGeneration='+str(g))
        target={**env,'DISPLAY':meta['environment']['display'],'XAUTHORITY':meta['environment']['xauthorityPath']}
        def x(*argv, input=None):
            return subprocess.run(argv,env=target,capture_output=True,text=True,input=input,timeout=8,check=True).stdout
        def keymap():
            return {int(m[1]):m[2].strip() for line in x('xmodmap','-pke').splitlines()
                    if (m:=re.match(r'keycode\s+(\d+)\s*=(.*)',line))}
        before=keymap()
        empty=[code for code,value in before.items() if not value]
        assert len(empty)>=2
        x('xmodmap','-',input=''.join(f'keycode {code} = U{0xe000+i:04X}\n' for i,code in enumerate(empty[:-2])))
        pressure=keymap()
        assert sum(not v for v in pressure.values())==2
        clip='RX154 clipboard ownership sentinel'
        selection=subprocess.Popen(['xclip','-selection','clipboard','-i','-quiet','-loops','0'],
            env=target,stdin=subprocess.PIPE,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        selection.stdin.write(clip.encode())
        selection.stdin.close()
        wait(lambda:x('xclip','-selection','clipboard','-o')==clip)
        def saved():
            page.wait("""()=>{
                try { v.sendKey('s',{modifiers:['Control']}); return true; }
                catch (error) { if (error.code === 'input-busy') return false; throw error; }
            }""",3)
            time.sleep(.4)
            return file.read_text()
        def composition(value):
            page.session.send('Input.imeSetComposition',{'text':value,'selectionStart':len(value),'selectionEnd':len(value)})
        def key_event(kind, key, code, keycode, modifiers=0):
            page.session.send('Input.dispatchKeyEvent',{'type':kind,'key':key,'code':code,
                'windowsVirtualKeyCode':keycode,'modifiers':modifiers})
        def process_key(kind, modifiers=0):
            key_event(kind,'Process','Period',229,modifiers)
        def submissions():
            return page.evaluate('''()=>({errors:inputErrors.length,
                requests:performance.getEntriesByType('resource').filter(
                  entry=>new URL(entry.name).pathname.endsWith('/native/text')).length})''')
        def result_after(previous):
            return wait(lambda:(current if (current:=submissions())!=previous else None))
        # Save via a separate X11 client while the browser still owns composition.
        # The browser keyboard's shortcut fencing intentionally disallows
        # programmatic raw keys during IBus composition.
        for provisional in ['中','临','最终']:
            composition(provisional)
            x('xdotool','key','ctrl+s')
            time.sleep(.3)
            assert file.read_text()==''
        page.session.send('Input.insertText',{'text':'最终中文'})
        time.sleep(.4)
        assert saved()=='最终中文',(file.read_text(),page.evaluate('()=>inputErrors'))
        check('manual composition remains local and Chinese commits once')
        prefix='最终中文'
        for text, release_first, composed, shift in (
            ('。',True,False,False), ('，',False,False,False),
            ('确认。',False,True,False), ('！',False,True,True),
        ):
            previous=submissions()
            modifiers=8 if shift else 0
            if shift:
                key_event('rawKeyDown','Shift','ShiftLeft',16,modifiers)
                time.sleep(.15)  # Exercise release of a Shift already sent over RFB.
            process_key('rawKeyDown',modifiers)
            if composed:
                composition('本地候选')
            if release_first:
                process_key('keyUp',modifiers)
            page.session.send('Input.insertText',{'text':text})
            if not release_first:
                process_key('keyUp',modifiers)
            if shift:
                key_event('keyUp','Shift','ShiftLeft',16)
            prefix+=text
            assert result_after(previous)==dict(previous,requests=previous['requests']+1),page.evaluate('()=>inputErrors')
            assert saved()==prefix,(release_first,composed,shift,page.evaluate('()=>inputErrors'))
        check('punctuation and composition commit once on both sides of local IME keyup')
        # X11 libpinyin can emit an ordinary ASCII keydown, then replace it
        # with an insertText event for full-width punctuation before keyup.
        for key, code, keycode, text, shift in (
            ('.','Period',190,'。',False), (',','Comma',188,'，',False),
            ('?','Slash',191,'？',True), ('!','Digit1',49,'！',True),
        ):
            previous=submissions()
            modifiers=8 if shift else 0
            if shift:
                key_event('rawKeyDown','Shift','ShiftLeft',16,modifiers)
            key_event('rawKeyDown',key,code,keycode,modifiers)
            page.session.send('Input.insertText',{'text':text})
            key_event('keyUp',key,code,keycode,modifiers)
            if shift:
                key_event('keyUp','Shift','ShiftLeft',16)
            prefix+=text
            assert result_after(previous)==dict(previous,requests=previous['requests']+1),page.evaluate('()=>inputErrors')
            assert saved()==prefix,(code,file.read_text())
        check('IME replacements send full-width punctuation without the offered ASCII key')
        previous=submissions()
        page.session.send('Input.dispatchKeyEvent',{'type':'keyDown','key':'.','code':'Period',
            'windowsVirtualKeyCode':190,'text':'.'})
        key_event('keyUp','.','Period',190)
        time.sleep(.2)
        prefix+='.'
        assert saved()==prefix and submissions()==previous
        check('plain ASCII punctuation still uses RFB once')
        # Chrome may see only Slash release events from the OS IME. Replay
        # the public UAT order with Shift already submitted to the server.
        page.evaluate("""()=>{
            window.shiftDefaults=[];
            window.addEventListener('keydown', event=>{
                const field=event.composedPath()[0];
                if ((event.code==='ShiftLeft'||event.code==='ShiftRight') &&
                   field?.getAttribute('aria-label')==='Remote application keyboard input') {
                    setTimeout(()=>shiftDefaults.push(event.defaultPrevented),0);
                }
            },true);
        }""")
        def shift_default(side, prevented):
            page.evaluate('()=>shiftDefaults.splice(0)')
            key_event('rawKeyDown','Shift','Shift'+side,16,8)
            page.wait('()=>shiftDefaults.length===1',3)
            assert page.evaluate('()=>shiftDefaults[0]') is prevented

        for side in ('Left','Right'):
            previous=submissions()
            shift_default(side, False)
            time.sleep(.15)
            key_event('keyUp','?','Slash',191,8)
            for count in (1,2):
                before_commit=submissions()
                page.session.send('Input.insertText',{'text':'？'})
                expected=dict(previous,requests=previous['requests']+count)
                assert result_after(before_commit)==expected,page.evaluate('()=>inputErrors')
                key_event('keyUp','?','Slash',191,8)
            key_event('keyUp','Shift','Shift'+side,16)
            prefix+='？？'
            assert saved()==prefix
        check('confirmed punctuation with orphan Slash releases arrives twice under held Shift')
        page.evaluate("()=>v.configureKeyboard({profile:'unknown',mode:'remote'})")
        shift_default('Left', True)
        key_event('keyUp','Shift','ShiftLeft',16)
        page.evaluate("()=>v.configureKeyboard({profile:'unknown',mode:'local'})")
        assert saved()==prefix
        check('remote keyboard mode retains default suppression for Shift')
        previous=submissions()
        key_event('rawKeyDown','Control','ControlLeft',17,2)
        time.sleep(.15)
        page.session.send('Input.insertText',{'text':'阻止'})
        key_event('keyUp','Control','ControlLeft',17)
        assert result_after(previous)==dict(previous,errors=previous['errors']+1)
        assert saved()==prefix
        assert page.evaluate('()=>inputErrors.splice(0)')==['input-busy']
        check('a held forwarded modifier still blocks unrelated browser text')
        # The old RFB text path lost the first character when the XTEST and
        # VNC keyboard sources switched. XTEST Shift leaves the editor intact.
        previous=submissions()
        x('xdotool','key','Shift_L')
        page.session.send('Input.insertText',{'text':'庒？'})
        prefix+='庒？'
        assert result_after(previous)==dict(previous,requests=previous['requests']+1)
        assert saved()==prefix and keymap()==pressure
        check('first commit after X11 keyboard-source change reaches the editor without remapping')
        sample=''.join(chr(0x4e10+i) for i in range(739))+'😀é\n第二行'
        receipt=page.evaluate('sample=>v.sendText(sample)',sample)
        assert receipt['status']=='submitted'and receipt['count']==len(sample)
        assert saved()==prefix+sample
        assert keymap()==pressure
        assert x('xclip','-selection','clipboard','-o')==clip
        check('programmatic commit matches entire Unicode sample under pressure',codePoints=len(sample),emptyKeys=2,keymapUnchanged=True,remoteClipboardPreserved=True)
        page.session.send('Input.imeSetComposition',{'text':'未提交','selectionStart':3,'selectionEnd':3})
        page.session.send('Input.imeSetComposition',{'text':'','selectionStart':0,'selectionEnd':0})
        time.sleep(.2)
        assert saved()==prefix+sample
        check('cancelled composition does not insert or delete text')
        page.evaluate("()=>v.sendKey('End')")
        page.session.send('Input.dispatchKeyEvent',{'type':'keyDown','key':'a','code':'KeyA','windowsVirtualKeyCode':65,'text':'a'})
        page.session.send('Input.dispatchKeyEvent',{'type':'keyUp','key':'a','code':'KeyA','windowsVirtualKeyCode':65})
        time.sleep(.25)
        page.evaluate("()=>v.sendKey('Enter')")
        page.evaluate("()=>v.sendKey('Tab')")
        assert saved().endswith('a\n\t'),repr(file.read_text()[-32:])
        check('physical ASCII and explicit Enter/Tab and Ctrl+S remain usable')
        check('remote X11 clipboard owner still holds sentinel',preserved=x('xclip','-selection','clipboard','-o')==clip)
        page.evaluate('()=>{const t=document.createElement("input");t.id="outside";document.body.append(t);}')
        composition('丢弃')
        page.evaluate('()=>document.querySelector("#outside").focus()')
        page.evaluate("""()=>{
          v.focus();
          const field=document.activeElement;
          field.dispatchEvent(new CompositionEvent('compositionend',{data:'过期组合'}));
          field.dispatchEvent(new InputEvent('input',{data:'过期组合',inputType:'insertText'}));
        }""")
        time.sleep(.25)
        assert saved().endswith('a\n\t')
        check('blur retires unfinished composition')
        composition('顺序')
        page.session.send('Input.insertText',{'text':'顺序'})
        for kind in ('rawKeyDown','keyUp'):
            page.session.send('Input.dispatchKeyEvent',{'type':kind,'key':'Enter','code':'Enter','windowsVirtualKeyCode':13})
        saved()
        wait(lambda:file.read_text().endswith('顺序\n'))
        check('immediate physical Enter follows the completed IME text')
        assert not page.evaluate('()=>inputErrors')
        composition('断线前候选')
        await_reconnect = '''async ()=>{
          const previous=v.getStats().connectionEpoch;
          await v.reconnect();
          v.focus();
          return v.getStats().connectionEpoch>previous;
        }'''
        assert page.evaluate(await_reconnect)
        assert api(route)['sessionGeneration']==g
        assert saved().endswith('顺序\n')
        assert page.evaluate("()=>v.sendText('恢复中文')")['status']=='submitted'
        assert saved().endswith('顺序\n恢复中文')
        check('reconnect retires unfinished text and accepts new commits in the same generation')
        manifest=json.loads((state/'runtime-manifests'/(iid+'.json')).read_text())
        unit=manifest['runtime']['vncUnit']
        events=subprocess.check_output(['journalctl','--user','--user-unit',unit,'--no-pager'],env=env,text=True,timeout=5)
        assert 'Failure adding keyboard mapping' not in events
        check('no mapping failures in owned XkasmVNC journal',journalReadable=bool(events.strip()))

        page.evaluate('async()=>{await mount.release();await h.dispose()}')
        page.close()
        wait(lambda:api(route)['attachedClients']==0)
        check('Viewer release retires attached connection')
        report['status']='passed'
except BaseException as error:
    report.update(status='failed',error=str(error))
    raise
finally:
    if selection is not None and selection.poll() is None:
        selection.terminate()
        selection.wait(timeout=5)
    if iid:
        try:
            item=api('/api/instances/'+iid)
            if item['state']!='stopped':
                api('/api/instances/'+iid+'/stop',{'sessionGeneration':item['sessionGeneration'],'force':False})
            item=api('/api/instances/'+iid)
            report['cleaned']=item['state']=='stopped' and item['attachedClients']==0
        except Exception as error:
            report['cleanupError']=str(error)
    if manager.poll() is None:
        manager.terminate()
        manager.wait(timeout=12)
    log.close()
    (root/'results.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
    print(json.dumps(report,ensure_ascii=False))
