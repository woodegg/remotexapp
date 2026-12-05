// Opt-in destructive-to-synthetic-content test: dedicated browser + disposable Writer.
// Uses real X11 ownership, INCR and application copy/paste; never exports payloads.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {current,config,instance,ctrl,delay,remote,wait,ready,focus} from './browser-fixture.mjs';
assert.equal(instance.classId,'alpine-writer');
const c=await current(),owned=[],cases=[];
const wssRoundtrip=process.argv.includes('--wss-roundtrip');
const wssOnly=wssRoundtrip || process.argv.includes('--wss-full');
let display, stage='Viewer readiness';
const resultDirectory=config.evidenceDirectory;mkdirSync(resultDirectory,{recursive:true});
const clipboardOrigin=config.publicOrigin || config.ingressURL;
assert(!config.publicOrigin || (config.projectOwnedDisposable && new URL(config.publicOrigin).protocol==='https:'));
const gesture=async expression=>{const r=await c.call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true,userGesture:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
const xargs=[...(config.remoteExec?['chpst','-u',config.user+':'+config.user]:['runuser','-u',config.user,'--']),'env','DISPLAY='+instance.display,'XAUTHORITY='+config.xauthority];
const xread=type=>Buffer.from(remote([...xargs,'python3','-c','import subprocess,base64,sys;print(base64.b64encode(subprocess.check_output(["xclip","-selection","clipboard","-o","-t",sys.argv[1]])).decode())',type]).trim(),'base64');
const remoteLength=()=>Number(remote([...xargs,'python3','-c','import subprocess;print(len(subprocess.check_output(["xclip","-selection","clipboard","-o","-t","UTF8_STRING"])))']).trim());
const local=()=>c.evaluate('navigator.clipboard.readText()');
const localLength=()=>c.evaluate('navigator.clipboard.readText().then(text=>text.length)');
const helper='/tmp/remotexapp-rich-selection-'+crypto.randomUUID()+'.py';
// The helper and its synthetic spec are consumed by the selected fixture UID.
// Writing them as root under a private umask can make the owner fail to start.
remote([...xargs,'python3','-c','from pathlib import Path;import sys;Path(sys.argv[1]).write_text(sys.stdin.read())',helper],readFileSync(new URL('./rich-selection.py',import.meta.url),'utf8'));
async function owner(formats,options={}){
 const stem='/tmp/rich-'+crypto.randomUUID(),spec=stem+'.json',result=stem+'.result';
 remote([...xargs,'python3','-c','from pathlib import Path;import sys;Path(sys.argv[1]).write_text(sys.stdin.read())',spec],JSON.stringify({purpose:'synthetic-remotexapp-rich-clipboard',formats:Object.fromEntries(Object.entries(formats).map(([k,v])=>[k,Buffer.from(v).toString('base64')])),seconds:40,...options}));
 const code=`import subprocess\nf=open(${JSON.stringify(stem+'.log')},'w')\np=subprocess.Popen(['python3',${JSON.stringify(helper)},'--spec',${JSON.stringify(spec)},'--result',${JSON.stringify(result)}],stdout=f,stderr=f,start_new_session=True)\nprint(p.pid)`;
 const pid=Number(remote([...xargs,'python3','-c',code]).trim());owned.push({pid,stem});
 await wait(()=>{try{return JSON.parse(remote(['cat',result])).ready;}catch{return false;}},5000);
}
function pass(name){cases.push({name,status:'passed'});console.log('PASS '+name);}
try{
 await ready(c);
 if(wssOnly){await gesture(`(()=>{const e=document.querySelector('#prefer-udp');if(e.checked)e.click()})()`);await wait(async()=>(await c.evaluate('remoteXAppViewerStats()')).transport==='wss');}
 await c.call('Browser.grantPermissions',{origin:clipboardOrigin,permissions:['clipboardReadWrite','clipboardSanitizedWrite']});
 const {formats,maxBytes}=await c.evaluate('remoteXAppViewerClipboard.state()');
 assert.deepEqual(formats,['text/plain','text/html','image/png']);
 assert.ok([2,10].map(mib=>mib*1024*1024).includes(maxBytes));
 await gesture("remoteXAppViewerClipboard.configure({toRemote:'manual',toLocal:'manual'})");await c.evaluate('remoteXAppViewerClipboard.focus()');
 stage='open fresh Writer document';
 await focus(c);
 const previousWindow=remote([...xargs,'xdotool','getactivewindow']).trim();
 await ctrl(c,'n','KeyN',78);
 await wait(()=>remote([...xargs,'xdotool','getactivewindow']).trim()!==previousWindow,20000);
 // Put the caret on the document after the new top-level window is visible.
 const documentPoint=await c.evaluate(`(()=>{const r=document.querySelector('#display canvas').getBoundingClientRect();return {x:r.x+r.width*.25,y:r.y+r.height*.37};})()`);
 for(const type of ['mousePressed','mouseReleased'])await c.call('Input.dispatchMouseEvent',{type,...documentPoint,button:'left',clickCount:1});
 await c.evaluate(`window.richClipboardOfferCount=0;window.richClipboardOfferObserver=new MutationObserver(()=>richClipboardOfferCount++);richClipboardOfferObserver.observe(document.querySelector('#clipboard-status'),{childList:true,characterData:true,subtree:true})`);
 stage='submit and read back HTML selection';
 await gesture(`navigator.clipboard.write([new ClipboardItem({'text/plain':new Blob(['Native 中文 rich test'],{type:'text/plain'}),'text/html':new Blob(['<b>Native 中文 rich test</b>'],{type:'text/html'})})])`);
 assert.equal((await gesture('remoteXAppViewerClipboard.upload()')).status,'submitted');
 await wait(()=>{try{return xread('UTF8_STRING').toString()==='Native 中文 rich test';}catch{return false;}},20000);const initialHTML=xread('text/html').toString();assert.match(initialHTML,/<b>/);
 stage='Writer document HTML paste and copy';
 await ctrl(c,'a','KeyA',65);await ctrl(c,'v','KeyV',86);await delay(1500);
 for(const type of ['mousePressed','mouseReleased'])await c.call('Input.dispatchMouseEvent',{type,...documentPoint,button:'left',clickCount:1});
 const htmlTick=await c.evaluate('richClipboardOfferCount');await ctrl(c,'a','KeyA',65);await ctrl(c,'c','KeyC',67);await wait(async()=>await c.evaluate('richClipboardOfferCount')>htmlTick,15000);assert.notEqual(xread('text/html').toString(),initialHTML);
 assert.equal((await gesture('remoteXAppViewerClipboard.download()')).status,'copied-to-local');
 const html=await c.evaluate("navigator.clipboard.read().then(async items=>({types:items[0].types,text:await (await items[0].getType('text/plain')).text(),html:await (await items[0].getType('text/html')).text()}))");
 assert.match(html.text,/Native 中文 rich test/);assert.match(html.html,/font-weight:\s*(bold|700)|<b[ >]/i);pass('real Writer HTML paste and copy preserve text and bold in both directions');
 stage='Writer PNG paste and copy';
 await gesture(`(async()=>{const canvas=document.createElement('canvas');canvas.width=64;canvas.height=48;const ctx=canvas.getContext('2d');ctx.fillStyle='#ff0000';ctx.fillRect(0,0,64,48);ctx.fillStyle='#0000ff';ctx.fillRect(20,12,20,20);const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);})()`);
 assert.equal((await gesture('remoteXAppViewerClipboard.upload()')).status,'submitted');await wait(()=>{try{return xread('image/png').readUInt32BE(16)===64;}catch{return false;}},20000);const png=xread('image/png');assert.equal(png.readUInt32BE(16),64);assert.equal(png.readUInt32BE(20),48);
 await ctrl(c,'End','End',35);await ctrl(c,'v','KeyV',86);await delay(1000);
 // Writer can leave the text caret active after pasting an anchored image.
 // Select our known red/blue synthetic image with a real pointer before Copy.
 const imagePoint=await c.evaluate(`(()=>{
   const canvas=document.querySelector('#display canvas'),rect=canvas.getBoundingClientRect();
   const pixels=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
   for(let y=0;y<canvas.height;y++){
     let begin=-1;
     for(let x=0;x<canvas.width;x++){
       const p=(y*canvas.width+x)*4,red=pixels[p]>230&&pixels[p+1]<40&&pixels[p+2]<40;
       if(red&&begin<0)begin=x;
       if((!red||x===canvas.width-1)&&begin>=0){
         if(x-begin>=40)return {x:rect.x+(begin+32)*rect.width/canvas.width,y:rect.y+(y+24)*rect.height/canvas.height};
         begin=-1;
       }
     }
   }
   throw Error('Synthetic image rectangle is not rendered');
 })()`);
 for(const type of ['mousePressed','mouseReleased'])await c.call('Input.dispatchMouseEvent',{type,...imagePoint,button:'left',clickCount:1});
 await delay(200);const pngTick=await c.evaluate('richClipboardOfferCount');await ctrl(c,'c','KeyC',67);await wait(async()=>await c.evaluate('richClipboardOfferCount')>pngTick,15000);
 assert.equal((await gesture('remoteXAppViewerClipboard.download()')).status,'copied-to-local');
 const image=await c.evaluate(`(async()=>{const blob=await (await navigator.clipboard.read())[0].getType('image/png');const image=await createImageBitmap(blob);const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);return {width:image.width,height:image.height,pixel:[...ctx.getImageData(0,0,1,1).data]};})()`);
 assert.equal(image.width,64);assert.equal(image.height,48);assert.deepEqual(image.pixel,[255,0,0,255]);pass('real Writer PNG paste and copy preserve dimensions and pixels in both directions');
 stage='display transport';
 if(config.publicOrigin&&!wssOnly){
  let active=false;const until=Date.now()+30000;
  while(Date.now()<until){await ctrl(c,'a','KeyA',65);await delay(200);for(const type of ['keyDown','keyUp'])await c.call('Input.dispatchKeyEvent',{type,key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});await delay(300);const s=await c.evaluate('remoteXAppViewerStats()');if(s.transport==='webrtc-udp'&&s.udpReceivedBytes>0&&s.renderedFrames>0){active=true;break;}}
  assert(active,'No observed UDP display frames during rich clipboard use');
 }
 display=await c.evaluate(`(()=>{const s=remoteXAppViewerStats();return {state:s.state,transport:s.transport,udpBytes:s.udpReceivedBytes,frames:s.renderedFrames}})()`);
 writeFileSync(join(resultDirectory,wssOnly?'rich-writer-wss.png':'rich-writer.png'),Buffer.from((await c.call('Page.captureScreenshot',{format:'png'})).data,'base64'));
 if(!wssRoundtrip){
 stage='representation and X11 selection controls';
 await gesture("navigator.clipboard.writeText('snapshot baseline')");await gesture("remoteXAppViewerClipboard.configure({toRemote:'off',toLocal:'auto'})");await c.evaluate('remoteXAppViewerClipboard.focus()');await wait(async()=>(await c.evaluate('remoteXAppViewerClipboard.state().phase'))==='watching');
 await owner({'text/plain':'three formats','text/html':'<b>three formats</b>','image/png':png});await wait(async()=>await local()==='three formats');
 const receivedTypes=await c.evaluate(`navigator.clipboard.read().then(x=>[...x[0].types].filter(type=>type!=='web application/x-remotexapp-clipboard-receipt').sort())`);
 assert.deepEqual(receivedTypes,['image/png','text/html','text/plain']);
 assert(!xread('TARGETS').toString().includes('remotexapp-clipboard-receipt'));
 pass('one remote item retains all three representations; private receipt is browser-only');
 await gesture("navigator.clipboard.writeText('snapshot baseline')");await gesture("remoteXAppViewerClipboard.configure({toRemote:'off',toLocal:'auto'})");await c.evaluate('remoteXAppViewerClipboard.focus()');await delay(300);
 // Observe every browser write. Remote fixture RPC time can exceed the injected
 // delay over a WAN, so a fixed sleep after owner() is not a valid partial-state
 // assertion. No write may publish only the early text representation.
 await c.evaluate(`window.richObservedWrites=[];window.richOriginalWrite=navigator.clipboard.write;navigator.clipboard.write=function(items){richObservedWrites.push(items.map(item=>[...item.types].filter(type=>type!=='web application/x-remotexapp-clipboard-receipt').sort()));return richOriginalWrite.call(this,items)}`);
 await owner({'text/plain':'snapshot complete','text/html':'<b>snapshot complete</b>'},{delay:{'text/html':1}});await wait(async()=>await local()==='snapshot complete');assert.deepEqual(await c.evaluate('richObservedWrites'),[[['text/html','text/plain']]]);
 await c.evaluate('navigator.clipboard.write=richOriginalWrite;delete window.richOriginalWrite');pass('delayed representation commits atomically');
 // Browser normalization must not bounce the normalized HTML back into X11.
 await gesture("remoteXAppViewerClipboard.configure({toRemote:'auto',toLocal:'auto'})");await c.evaluate('remoteXAppViewerClipboard.focus()');await delay(300);
 await owner({'text/plain':'normalized','text/html':'<b>normalized</b>'});await wait(async()=>await local()==='normalized');await delay(700);assert.equal(xread('text/html').toString(),'<b>normalized</b>');pass('browser HTML normalization does not echo to X11');
 await gesture("remoteXAppViewerClipboard.configure({toRemote:'off',toLocal:'auto'})");
 stage='remote byte limit';
 const exact='x'.repeat(maxBytes);await owner({'text/plain':exact},{chunkBytes:16384});await wait(async()=>await localLength()===maxBytes,10000);pass('remote exact negotiated limit INCR succeeds');
 await owner({'text/plain':'oversize must not leak','text/html':exact},{chunkBytes:16384});await delay(1500);assert.equal(await localLength(),maxBytes);pass('aggregate oversize preserves browser destination');
 stage='late and malformed X11 selections';
 await owner({'text/plain':'timeout must not leak','text/html':'<b>late</b>'},{delay:{'text/html':6}});await delay(6500);assert.equal(await localLength(),maxBytes);pass('timeout and late response preserve browser destination');
 await owner({'text/plain':'failed must not leak','text/html':'<b>failed</b>'},{failTarget:'text/html'});await delay(700);assert.equal(await localLength(),maxBytes);pass('failed later representation cannot publish partial text');
 await owner({'STRING':Buffer.from([65,0,66])});await delay(700);assert.equal(await localLength(),maxBytes);pass('embedded NUL in legacy STRING cannot truncate and publish text');
 await owner({'text/plain':'file selection','text/uri-list':'file:///synthetic-only.txt'});await delay(700);assert.equal(await localLength(),maxBytes);pass('file-manager URI selection is excluded');
 if (maxBytes===10*1024*1024) {
   const url='file:///synthetic-only.png';
   await owner({'text/plain':url,'text/html':'<b>file alternate</b>','text/uri-list':url,'x-special/gnome-copied-files':'copy\n'+url,'image/png':png});
   await wait(async()=>await c.evaluate(`navigator.clipboard.read().then(items=>items[0].types.filter(type=>type!=='web application/x-remotexapp-clipboard-receipt').join(','))`)==='image/png');
   const dimensions=await c.evaluate("navigator.clipboard.read().then(async items=>{const image=await createImageBitmap(await items[0].getType('image/png'));try{return [image.width,image.height]}finally{image.close()}})");
   assert.deepEqual(dimensions,[64,48]);pass('file-marked X11 selection transfers inline PNG only');
 }

 await owner({'text/plain':'stale owner','text/html':'<b>stale</b>'},{delay:{'text/html':1}});await delay(150);await owner({'text/plain':'new owner','text/html':'<b>new owner</b>'});await wait(async()=>await local()==='new owner');await delay(1300);assert.equal(await local(),'new owner');pass('replacement owner cannot mix or replay stale representations');
 stage='browser byte limit and clear';
 await gesture("remoteXAppViewerClipboard.configure({toRemote:'manual',toLocal:'off'})");await gesture(`navigator.clipboard.writeText('x'.repeat(${maxBytes}))`);assert.equal((await gesture('remoteXAppViewerClipboard.upload()')).status,'submitted');await wait(()=>remoteLength()===maxBytes,20000);pass('browser exact negotiated limit succeeds');
 await gesture(`navigator.clipboard.writeText('x'.repeat(${maxBytes+1}))`);assert.equal(await gesture("remoteXAppViewerClipboard.upload().then(()=>'',e=>e.code)"),'clipboard-size');assert.equal(remoteLength(),maxBytes);pass('browser one-byte oversize preserves remote destination');
 await gesture("navigator.clipboard.writeText('')");assert.equal((await gesture('remoteXAppViewerClipboard.upload()')).status,'empty-noop');assert.equal(remoteLength(),maxBytes);pass('empty upload is a no-op');
 assert.equal((await gesture('remoteXAppViewerClipboard.clear()')).status,'submitted');await wait(()=>remoteLength()===0,20000);pass('explicit clear replaces owned remote selection');
 }
}catch(e){cases.push({name:stage,status:'failed',error:e.code||e.name});console.error(stage+' · '+e.name+': '+String(e.message).split('\n')[0]);process.exitCode=1;}finally{
 await c.evaluate('if(window.richOriginalWrite){navigator.clipboard.write=richOriginalWrite;delete window.richOriginalWrite}window.richClipboardOfferObserver?.disconnect();remoteXAppViewerClipboard.reset()').catch(()=>{});c.close();
 for(const {pid,stem} of owned)remote(['python3','-c',`from pathlib import Path\nimport os,signal\np=Path('/proc/${pid}/cmdline')\nif p.exists() and ${JSON.stringify(helper)}.encode() in p.read_bytes():os.kill(${pid},signal.SIGTERM)\nfor suffix in ['.json','.result','.result.pending','.log']:\n p=Path(${JSON.stringify(stem)}+suffix)\n if p.exists():p.unlink()`]);
 remote(['python3','-c','from pathlib import Path;import sys;Path(sys.argv[1]).unlink(missing_ok=True)',helper]);
 writeFileSync(join(resultDirectory,wssOnly?'rich-wss-results.json':'rich-clipboard-results.json'),JSON.stringify({schema:1,scope:'dedicated-browser-disposable-writer',status:process.exitCode?'failed':'passed',cases,display,physicalUAT:'not-run'},null,2)+'\n');
}
