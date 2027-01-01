import test from 'node:test';
import assert from 'node:assert/strict';
import {NativeInput} from '../native-input.mjs';

function fixture() {
  const sent=[], commits=[], rfb={isConnected:true,viewOnly:false,_keyboard:{inputPolicy:{neutral:true},_rfbKeyQueue:[],_submittedKeys:new Map()},
    _sock:{trafficStats:{bufferedBytes:0}},sendKey:(...args)=>sent.push(args)};
  let busy=false;
  const input=new NativeInput({current:()=>rfb,lookup:point=>point < 256 ? point : 0x1000000+point,busy:()=>busy,commit:async text=>{commits.push(text);return {status:'submitted',count:[...text].length};}});
  return {input,rfb,sent,commits,setBusy:()=>{busy=true;}};
}
test('Unicode is committed as text without key or clipboard emulation',async()=>{
  const f=fixture();
  assert.deepEqual(await f.input.text('A中文😀\r\n\t'),{status:'submitted',count:6});
  assert.deepEqual(f.commits,['A中文😀\n\t']);
  assert.deepEqual(f.sent,[]);
});
test('invalid/oversized text is rejected before any native write',async()=>{
  const f=fixture();
  for (const text of ['',null,'a\u0000','\ud800','a'.repeat(4097)]) await assert.rejects(f.input.text(text),{code:'invalid-text'});
  assert.deepEqual(f.commits,[]);
  assert.equal((await f.input.text('a'.repeat(4096))).count,4096);
});
test('a shortcut releases its own modifiers in reverse order, including submission errors',()=>{
  const f=fixture();
  f.input.key('ArrowLeft',{modifiers:['Control','Shift']});
  assert.deepEqual(f.sent,[[0xffe3,'ControlLeft',true],[0xffe1,'ShiftLeft',true],[0xff51,'Unidentified'],[0xffe1,'ShiftLeft',false],[0xffe3,'ControlLeft',false]]);
  f.sent.length=0;
  f.rfb.sendKey=(...args)=>{if(args[1]==='Unidentified')throw Error('closed');f.sent.push(args);};
  assert.throws(()=>f.input.key('s',{modifiers:['Control']}),/closed/);
  assert.deepEqual(f.sent,[[0xffe3,'ControlLeft',true],[0xffe3,'ControlLeft',false]]);
});
test('invalid shortcut cannot leave modifiers down',()=>{
  const f=fixture();
  for (const [key,options] of [['bad',{}],['a',{modifiers:['Control','Control']}],['a',{modifiers:['Super']}],['\ud800',{}],['\n',{}]])
    assert.throws(()=>f.input.key(key,options),{code:'invalid-key'});
  assert.equal(f.sent.length,0);
  f.input.key('😀'); f.input.key('F12');
  assert.deepEqual(f.sent.map(v=>v[0]),[0x101f600,0xffc9]);
});
test('human composition, queued paste, held keys, backlog and readonly are fenced',async()=>{
  for (const change of [f=>f.setBusy(), f=>f.rfb._keyboard.inputPolicy.neutral=false,
    f=>f.rfb._keyboard._rfbKeyQueue.push({}),f=>f.rfb._keyboard._submittedKeys.set('KeyA',65),f=>f.rfb._keyboard._keyDownList={KeyA:65}]) {
    const f=fixture();change(f);await assert.rejects(f.input.text('safe'),{code:'input-busy'});assert.equal(f.sent.length,0);
  }
  const f=fixture(); f.rfb._sock.trafficStats.bufferedBytes=65537;
  assert.throws(()=>f.input.key('Enter'),{code:'input-backpressure'});
  f.rfb.viewOnly=true; await assert.rejects(f.input.text('safe'),{code:'input-unavailable'});
  f.rfb.viewOnly=false; f.rfb.isConnected=false; await assert.rejects(f.input.text('safe'),{code:'input-unavailable'});
});
test('browser commits admit local IME keys while programmatic input still requires neutral state',async()=>{
  const f=fixture();
  f.rfb._keyboard.inputPolicy={neutral:false,committedTextReady:true};
  assert.deepEqual(await f.input.browserText('。'),{status:'submitted',count:1});
  await assert.rejects(f.input.text('。'),{code:'input-busy'});
  assert.throws(()=>f.input.key('Enter'),{code:'input-busy'});
  assert.deepEqual(f.commits,['。']);
});
test('browser text accepts queued and delivered Shift without changing raw state',async()=>{
  const f=fixture(), keyboard=f.rfb._keyboard;
  keyboard.inputPolicy={neutral:false,committedTextReady:true};
  keyboard._rfbKeyQueue.push({code:'ShiftRight',down:false});
  keyboard._submittedKeys.set('ShiftRight',0xffe2);
  keyboard._keyDownList={ShiftRight:0xffe2};
  assert.deepEqual(await f.input.browserText('？'),{status:'submitted',count:1});
  assert.deepEqual(f.commits,['？']);
  assert.deepEqual(keyboard._rfbKeyQueue,[{code:'ShiftRight',down:false}]);
  assert.deepEqual([...keyboard._submittedKeys],[['ShiftRight',0xffe2]]);
  assert.deepEqual(keyboard._keyDownList,{ShiftRight:0xffe2});
  assert.deepEqual(f.sent,[]);
  await assert.rejects(f.input.text('？'),{code:'input-busy'});
  assert.throws(()=>f.input.key('Enter'),{code:'input-busy'});
});
test('browser commits retain remote input, clipboard, connection and read-only guards',async()=>{
  for (const change of [f=>f.rfb._keyboard.inputPolicy.committedTextReady=false,
    f=>f.setBusy(), f=>f.rfb._keyboard._rfbKeyQueue.push({pointer:()=>{}}),
    f=>f.rfb._keyboard._rfbKeyQueue.push({code:'KeyA'}),
    f=>f.rfb._keyboard._submittedKeys.set('ControlLeft',0xffe3),
    f=>f.rfb._keyboard._keyDownList={AltLeft:0xffe9}]) {
    const f=fixture();f.rfb._keyboard.inputPolicy.committedTextReady=true;change(f);
    await assert.rejects(f.input.browserText('。'),{code:'input-busy'});
    assert.deepEqual(f.commits,[]);
  }
  const f=fixture();f.rfb._keyboard.inputPolicy.committedTextReady=true;
  f.rfb._sock.trafficStats.bufferedBytes=65537;
  await assert.rejects(f.input.browserText('。'),{code:'input-backpressure'});
  f.rfb.viewOnly=true;
  await assert.rejects(f.input.browserText('。'),{code:'input-unavailable'});
  f.rfb.viewOnly=false;f.rfb.isConnected=false;
  await assert.rejects(f.input.browserText('。'),{code:'input-unavailable'});
});
