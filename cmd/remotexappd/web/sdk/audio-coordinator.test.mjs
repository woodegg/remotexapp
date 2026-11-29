import test from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {AudioCoordinator} from './audio-coordinator.js';
const turn=()=>new Promise(resolve=>setImmediate(resolve));
function fixture(){
 const f={sockets:[],http:[],scope:'a'.repeat(64),service:'b'.repeat(64),login:'1'.repeat(64),conflict:false,denied:false};
 class Socket {
  constructor(){this.readyState=1;this.bufferedAmount=0;this.sent=[];f.sockets.push(this);queueMicrotask(()=>this.onmessage?.({data:JSON.stringify({type:'connected',connection:'connection-'+f.sockets.length})}));}
  send(data){this.sent.push(data);if(typeof data!=='string')return;const c=JSON.parse(data);const respond=()=>this.onmessage?.({data:JSON.stringify(c.op==='unsubscribe'?{type:'ack',request:c.request,slot:c.slot}:{type:'state',request:c.request,slot:c.slot,speaker:c.speaker,mic:c.mic&&!f.conflict,reason:c.mic&&f.conflict?'mic-conflict':'',domain:'d'.repeat(32)})});if(f.holdMic&&c.mic)f.held={command:c,respond};else queueMicrotask(respond);}
  close(){this.readyState=3;queueMicrotask(()=>this.onclose?.());}
 }
 const env={crypto:webcrypto,location:{origin:'https://audio.test'},WebSocket:Socket,setInterval:()=>1,setTimeout,clearTimeout,fetch:async(url,options)=>{
  const body=JSON.parse(options.body),action=url.split('/').at(-1);f.http.push({action,body});
  if(action==='grant'&&f.busy)return {ok:false,status:409,json:async()=>({error:'audio connection already owned'})};
  if(f.offline)throw TypeError('offline');
  if(f.holdContext && action==='context') await f.holdContext;
  if(action==='route'&&body.runtime===f.retiredRuntime)return {ok:false,status:410,json:async()=>({error:'audio runtime generation retired'})};
  if(f.denied)return {ok:false,status:403,json:async()=>({error:'auth rejected'})};
  if(action==='route'&&body.runtime===f.unavailableRuntime)return {ok:false,status:409,json:async()=>({error:'session audio unavailable'})};
  const data=action==='context'?{namespace:Object.hasOwn(f,'namespace')?f.namespace:body.namespace,service:f.service,scope:f.scope,login:f.login,...(f.principal !== undefined ? {principal:f.principal} : {}),protocol:'pcm-s16le-48k-v1'}:action==='route'?{token:'c'.repeat(64),domain:'d'.repeat(32)}:action==='grant'?{token:'c'.repeat(64)}:{ok:true};
  return {ok:true,json:async()=>data};
 }};
 f.coordinator=new AudioCoordinator(env);
 f.peer=()=>{
  const messages=[],pending=new Map();let next=0;
  const port={start(){},close(){},postMessage(m){messages.push(m);if(m.reply){const p=pending.get(m.reply);pending.delete(m.reply);m.error?p.reject(Error(m.error)):p.resolve(m.value);}else if(m.type==='capture-delivery'&&m.delivery&&port.allowDelivery!==false){queueMicrotask(()=>port.onmessage({data:{op:'capture-delivery-ready',token:m.token,delivery:m.delivery}}));}else if(m.type==='capture'&&port.allowCapture!==false){queueMicrotask(()=>{port.onmessage({data:{op:'capture-ready',token:m.token}});if(port.endAfterCapture)port.onmessage({data:{op:'capture-failed',token:m.token,reason:'microphone-device-ended'}});});}}};
  f.coordinator.add(port);
  const request=(op,extra={})=>new Promise((resolve,reject)=>{const request=String(++next);pending.set(request,{resolve,reject});port.onmessage({data:{op,request,...extra}});});
  const send=(op,extra={})=>{
   if(op==='playback-credit'){
    const peer=f.coordinator.ports.get(port),slot=extra.slot??1,state=peer?.playbackSlots.get(slot);
    extra={epoch:peer?.playbackEpoch,slot,routeEpoch:state?.epoch,creditId:state?.inflight.values().next().value,...extra};
   }
   port.onmessage({data:{op,...extra}});
  };
  return {port,messages,request,send,state:()=>messages.findLast(m=>m.type==='state')};
 };
 f.cleanup=()=>f.coordinator._retire('test-finished');
 return f;
}
async function ready(peer){await peer.request('init',{base:'https://audio.test',workerProtocol:12});}
async function acquire(peer,ref,runtime='app'){await peer.request('acquire',{ref,runtime,generation:1});}
function speakerPacket(value,slot=1){
 const packet=new ArrayBuffer(3848);new Uint8Array(packet).set([1,1,slot,0]);new Int16Array(packet,8).fill(value);return packet;
}

test('only validated compact silence carries the optional render hint and retains a legacy PCM envelope',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);await acquire(a,'a');a.send('playback-ready',{ready:true});await a.request('speaker',{ref:'a',enabled:true});
  const quiet=new ArrayBuffer(8);new Uint8Array(quiet).set([1,1,1,1]);
  f.coordinator._speaker(quiet);
  const sent=a.messages.findLast(m=>m.type==='playback');
  assert.equal(sent.silent,true);assert.equal(sent.pcm.byteLength,3840);assert.ok(new Int16Array(sent.pcm).every(v=>v===0));
  f.coordinator._speaker(speakerPacket(0));
  assert.equal(Object.hasOwn(a.messages.findLast(m=>m.type==='playback'),'silent'),false,'full zero PCM is not classified by inspecting its contents');
  const count=a.messages.filter(m=>m.type==='playback').length;
  const malformed=speakerPacket(1000);new Uint8Array(malformed)[3]=1;f.coordinator._speaker(malformed);
  assert.equal(a.messages.filter(m=>m.type==='playback').length,count,'a compact flag with a full body remains invalid');
  const direct=[],media={start(){},close(){},postMessage:m=>direct.push(m)};
  a.send('playback-media',{binding:'quiet-render',port:media});f.coordinator._speaker(quiet);
  const frame=direct.findLast(m=>m.op==='frame');
  assert.equal(frame.silent,true,'direct Worker/Worklet media preserves the optional hint');assert.equal(frame.pcm.byteLength,3840);
 }finally{f.cleanup();}
});

test('one speaker cannot borrow another route credits and overflow its actual Worklet',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);for(let i=1;i<=3;i++){await acquire(a,String(i),'app-'+i);await a.request('speaker',{ref:String(i),enabled:true});}
  const classes=new Map(),acks=[];
  class AudioWorkletProcessor{constructor(){this.port={postMessage(){}};}}
  vm.runInNewContext(readFileSync(new URL('./audio-worklet.js',import.meta.url),'utf8'),{AudioWorkletProcessor,registerProcessor:(n,C)=>classes.set(n,C),Float32Array,Int16Array,ArrayBuffer,Math,Map});
  const p=new(classes.get('remotexapp-playback-v1'))();
  const receiver={start(){},close(){},postMessage(m){acks.push(m);}};
  p.port.onmessage({data:{op:'media-bind',binding:'actual-worklet',port:receiver}});
  const sender={start(){},close(){},postMessage(m){receiver.onmessage({data:m});}};
  a.send('playback-media',{binding:'actual-worklet',port:sender});a.send('playback-ready',{ready:true});await f.coordinator.serial;
  for(let i=1;i<=12;i++)f.coordinator._speaker(speakerPacket(i*1000));
  assert.equal(p.dropped,0,'unused credits on silent routes do not enlarge this eight-frame queue');
  assert.equal(p.streams.get(1).queue.length,8);assert.equal(f.coordinator.playbackPending.length,4);
  let rendered=0;
  for(let quantum=0;quantum<90;quantum++){
   const out=[new Float32Array(128),new Float32Array(128)];p.process([],[out]);
   for(const value of out[0])assert.equal(value,(1+Math.floor(rendered++/960))*1000/32768);
   for(const ack of acks.splice(0))sender.onmessage({data:ack});
  }
  assert.equal(rendered,12*960);assert.equal(p.dropped,0);assert.equal(f.coordinator.dropped,0);assert.equal(f.coordinator.playbackPending.length,0);
 }finally{f.cleanup();}
});

test('duplicate, future and wrong-route credits cannot admit extra speaker frames',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);await acquire(a,'a');a.send('playback-ready',{ready:true});await a.request('speaker',{ref:'a',enabled:true});
  for(let i=0;i<9;i++)f.coordinator._speaker(speakerPacket(1));
  const sent=a.messages.find(m=>m.type==='playback'),ack={epoch:sent.epoch,slot:sent.slot,routeEpoch:sent.routeEpoch,creditId:sent.creditId};
  a.send('playback-credit',ack);assert.equal(a.messages.filter(m=>m.type==='playback').length,9);
  a.send('playback-credit',ack);a.send('playback-credit',{...ack,creditId:999});a.send('playback-credit',{...ack,slot:8});
  f.coordinator._speaker(speakerPacket(2));
  assert.equal(a.messages.filter(m=>m.type==='playback').length,9);assert.equal(f.coordinator.playbackPending.length,1);
  assert.equal(f.coordinator.player.playbackSlots.get(1).inflight.size,8);
 }finally{f.cleanup();}
});

test('reusing a slot after off cannot accept its old route credits on the same connection',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);await acquire(a,'a','app-a');await acquire(a,'b','app-b');a.send('playback-ready',{ready:true});
  for(const ref of ['a','b'])await a.request('speaker',{ref,enabled:true});
  for(let i=0;i<8;i++)f.coordinator._speaker(speakerPacket(1));const old=a.messages.findLast(m=>m.type==='playback');
  await a.request('speaker',{ref:'a',enabled:false});await a.request('speaker',{ref:'a',enabled:true});
  for(let i=0;i<9;i++)f.coordinator._speaker(speakerPacket(2));const current=a.messages.findLast(m=>m.type==='playback');
  assert.equal(current.epoch,old.epoch);assert.notEqual(current.routeEpoch,old.routeEpoch);assert.equal(f.sockets.length,1);
  a.send('playback-credit',{epoch:old.epoch,slot:old.slot,routeEpoch:old.routeEpoch,creditId:old.creditId});
  assert.equal(a.messages.filter(m=>m.type==='playback').length,16);assert.equal(f.coordinator.playbackPending.length,1);
  a.send('playback-credit',{epoch:current.epoch,slot:current.slot,routeEpoch:current.routeEpoch,creditId:current.creditId});
  assert.equal(a.messages.filter(m=>m.type==='playback').length,17);assert.equal(f.coordinator.playbackPending.length,0);
 }finally{f.cleanup();}
});

test('a route awaiting its own credit does not block another speaker',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);await acquire(a,'a','app-a');await acquire(a,'b','app-b');a.send('playback-ready',{ready:true});
  for(const ref of ['a','b'])await a.request('speaker',{ref,enabled:true});
  for(let i=0;i<9;i++)f.coordinator._speaker(speakerPacket(i,1));
  f.coordinator._speaker(speakerPacket(20,2));
  assert.equal(f.coordinator.playbackPending.length,1);const last=a.messages.findLast(m=>m.type==='playback');
  assert.equal(last.slot,2);assert.equal(new Int16Array(last.pcm)[0],20);
 }finally{f.cleanup();}
});

test('a deliverable speaker frame cannot evict another route full unsent FIFO',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);a.send('playback-ready',{ready:true});
  for(let slot=1;slot<=3;slot++){await acquire(a,String(slot),'app-'+slot);await a.request('speaker',{ref:String(slot),enabled:true});}
  for(let n=1;n<=16;n++)f.coordinator._speaker(speakerPacket(n,1));
  assert.equal(f.coordinator.playbackPending.length,8);
  for(let slot=2;slot<=3;slot++)for(let n=1;n<=8;n++)f.coordinator._speaker(speakerPacket(n,slot));
  assert.equal(f.coordinator.dropped,0,'frames immediately deliverable on other routes need no unsent queue space');
  assert.deepEqual(f.coordinator.playbackPending.map(frame=>new Int16Array(frame.pcm)[0]),[9,10,11,12,13,14,15,16]);
  for(let n=0;n<8;n++)a.send('playback-credit',{slot:1});
  assert.deepEqual(a.messages.filter(m=>m.type==='playback'&&m.slot===1).map(m=>new Int16Array(m.pcm)[0]),Array.from({length:16},(_,i)=>i+1));
  assert.equal(f.coordinator.playbackPending.length,0);
 }finally{f.cleanup();}
});

function silentSpeakerPacket(slot=1){
 const packet=new ArrayBuffer(8);new Uint8Array(packet).set([1,1,slot,1]);return packet;
}

for(const pendingSilence of [false,true])test(`full playback FIFO protects sound from ${pendingSilence?'queued':'incoming'} explicit silence`,async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);a.send('playback-ready',{ready:true});
  for(let slot=1;slot<=2;slot++){await acquire(a,String(slot),'app-'+slot);await a.request('speaker',{ref:String(slot),enabled:true});}
  for(let n=1;n<=8;n++)f.coordinator._speaker(speakerPacket(n,1));
  for(let n=0;n<8;n++)f.coordinator._speaker(silentSpeakerPacket(2));
  f.coordinator._speaker(speakerPacket(9,1));
  if(pendingSilence){
   for(let n=0;n<7;n++)f.coordinator._speaker(silentSpeakerPacket(2));
   f.coordinator._speaker(speakerPacket(10,1));
  }else{
   for(let n=10;n<=16;n++)f.coordinator._speaker(speakerPacket(n,1));
   f.coordinator._speaker(silentSpeakerPacket(2));
  }
  assert.equal(f.coordinator.playbackPending.length,8);
  assert.equal(f.coordinator.dropped,1,'one whole silent frame is still accounted as overload');
  const expected=Array.from({length:pendingSilence?2:8},(_,i)=>i+9);
  assert.deepEqual(f.coordinator.playbackPending.filter(frame=>frame.route.slot===1).map(frame=>new Int16Array(frame.pcm)[0]),expected);
  for(let n=0;n<8;n++)a.send('playback-credit',{slot:1});
  assert.deepEqual(a.messages.filter(m=>m.type==='playback'&&m.slot===1).map(m=>new Int16Array(m.pcm)[0]),Array.from({length:pendingSilence?10:16},(_,i)=>i+1));
  assert.ok(f.coordinator.player.playbackSlots.get(2).starvedAt!=null,'discarded silence cannot hide an unacknowledged route');
 }finally{f.cleanup();}
});

test('eight independent speaker windows retain at most64 in-flight and eight unsent frames',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);a.send('playback-ready',{ready:true});
  for(let slot=1;slot<=8;slot++){await acquire(a,String(slot),'app-'+slot);await a.request('speaker',{ref:String(slot),enabled:true});}
  for(let slot=1;slot<=8;slot++)for(let n=0;n<9;n++)f.coordinator._speaker(speakerPacket(n,slot));
  assert.equal(a.messages.filter(m=>m.type==='playback').length,64);assert.equal(f.coordinator.player.credits,0);
  assert.equal(f.coordinator.playbackPending.length,8);assert.equal(f.coordinator.dropped,0);
  assert.deepEqual([...f.coordinator.player.playbackSlots.values()].map(s=>s.inflight.size),Array(8).fill(8));
  f.cleanup();assert.equal(f.coordinator.playbackPending.length,0);assert.equal(f.coordinator.player.playbackSlots.size,0);
 }finally{f.cleanup();}
});

test('a previous Worker contract cannot join the per-route credit generation',async()=>{
 const f=fixture();try{
  const a=f.peer();await assert.rejects(a.request('init',{base:'https://audio.test',workerProtocol:11}),/Unsupported audio Worker contract/);
  assert.equal(f.sockets.length,0);assert.equal(f.coordinator.capture,null);
 }finally{f.cleanup();}
});

for(const continued of [true,false])test(`another route credits cannot mask a ${continued?'busy failed':'quiet'} playback stream`,async t=>{
 t.mock.timers.enable({apis:['Date'],now:10000});
 const f=fixture();try{
  const a=f.peer();await ready(a);await acquire(a,'a','app-a');await acquire(a,'b','app-b');
  const media={sent:[],start(){},close(){},postMessage(m){this.sent.push(m);}};
  a.send('playback-media',{binding:'bound',port:media});a.send('playback-ready',{ready:true});
  for(const ref of ['a','b'])await a.request('speaker',{ref,enabled:true});
  for(let n=0;n<9;n++)f.coordinator._speaker(speakerPacket(n,1));
  for(let n=0;n<3;n++){
   t.mock.timers.tick(1000);if(continued)f.coordinator._speaker(speakerPacket(n,1));
   f.coordinator._speaker(speakerPacket(n,2));const sent=media.sent.findLast(m=>m.op==='frame' && m.slot===2);
   media.onmessage({data:{type:'credit',binding:'bound',epoch:sent.epoch,slot:sent.slot,routeEpoch:sent.routeEpoch,creditId:sent.creditId}});
  }
  f.coordinator._tick();await f.coordinator.serial;
  assert.equal(a.messages.some(m=>m.type==='playback-media-failed'),continued);
 }finally{f.cleanup();}
});

test('a delayed consumed-credit ACK retains the next speaker frame in FIFO order',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);await acquire(a,'a');a.send('playback-ready',{ready:true});await a.request('speaker',{ref:'a',enabled:true});
  for(let i=1;i<=10;i++)f.coordinator._speaker(speakerPacket(i));
  assert.equal(f.coordinator.dropped,0,'a short ACK delay is not sustained overload');
  assert.equal(a.messages.filter(m=>m.type==='playback').length,8);
  a.send('playback-credit');a.send('playback-credit');
  assert.deepEqual(a.messages.filter(m=>m.type==='playback').map(m=>new Int16Array(m.pcm)[0]),[1,2,3,4,5,6,7,8,9,10]);
 }finally{f.cleanup();}
});

test('sustained delayed credits retain only eight latest complete unsent frames',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);await acquire(a,'a');a.send('playback-ready',{ready:true});await a.request('speaker',{ref:'a',enabled:true});
  for(let i=1;i<=100;i++)f.coordinator._speaker(speakerPacket(i));
  assert.equal(f.coordinator.playbackPending.length,8);assert.equal(f.coordinator.dropped,84);
  assert.equal(f.coordinator.playbackPending.reduce((n,v)=>n+v.pcm.byteLength,0),8*3840);
  for(let i=0;i<8;i++)a.send('playback-credit');
  assert.deepEqual(a.messages.filter(m=>m.type==='playback').map(m=>new Int16Array(m.pcm)[0]),[1,2,3,4,5,6,7,8,93,94,95,96,97,98,99,100]);
  assert.equal(f.coordinator.playbackPending.length,0);
 }finally{f.cleanup();}
});

test('an ACK after the pending age bound cannot replay old sound',async t=>{
 t.mock.timers.enable({apis:['Date'],now:10000});
 const f=fixture();try{
  const a=f.peer();await ready(a);await acquire(a,'a');a.send('playback-ready',{ready:true});await a.request('speaker',{ref:'a',enabled:true});
  for(let i=1;i<=9;i++)f.coordinator._speaker(speakerPacket(i));
  t.mock.timers.tick(201);a.send('playback-credit');
  assert.equal(a.messages.filter(m=>m.type==='playback').length,8);assert.equal(f.coordinator.playbackPending.length,0);assert.equal(f.coordinator.dropped,1);
  f.coordinator._speaker(speakerPacket(10));assert.equal(new Int16Array(a.messages.findLast(m=>m.type==='playback').pcm)[0],10);
 }finally{f.cleanup();}
});

test('pending speaker age uses monotonic time even when the wall clock moves backward',async t=>{
 t.mock.timers.enable({apis:['Date'],now:10000});
 const f=fixture();try{
  let now=0;f.coordinator.env.performance={now:()=>now};
  const a=f.peer();await ready(a);await acquire(a,'a');a.send('playback-ready',{ready:true});await a.request('speaker',{ref:'a',enabled:true});
  for(let i=1;i<=9;i++)f.coordinator._speaker(speakerPacket(i));
  now=201;t.mock.timers.setTime(100);a.send('playback-credit');
  assert.equal(a.messages.filter(m=>m.type==='playback').length,8);assert.equal(f.coordinator.playbackPending.length,0);assert.equal(f.coordinator.dropped,1);
 }finally{f.cleanup();}
});

test('unsent speaker audio is fenced by off, retirement, domain, reconnect and playback owner',async()=>{
 for(const boundary of ['off','retire','domain','reconnect','owner','port']){
  const f=fixture();try{
   const a=f.peer(),b=f.peer();await ready(a);await ready(b);await acquire(a,'a');a.send('playback-ready',{ready:true});b.send('playback-ready',{ready:true});await a.request('speaker',{ref:'a',enabled:true});
   const media={sent:[],start(){},close(){},postMessage(m){this.sent.push(m);}};a.send('playback-media',{binding:'before',port:media});
   for(let i=1;i<=9;i++)f.coordinator._speaker(speakerPacket(i));
   assert.equal(f.coordinator.playbackPending.length,1);const epoch=f.coordinator.player.playbackEpoch,oldCredit=media.onmessage;
   const route=[...f.coordinator.routes.values()][0];
   if(boundary==='off')await a.request('speaker',{ref:'a',enabled:false});
   if(boundary==='retire')f.coordinator._retireRoute(route);
   if(boundary==='domain')f.coordinator._serverMessage({type:'state',slot:route.slot,speaker:true,domain:'e'.repeat(32)});
   if(boundary==='reconnect')f.coordinator._interrupt('network-disconnected',true);
   if(boundary==='owner')a.send('playback-ready',{ready:false});
   if(boundary==='port')a.send('playback-media',{binding:'after',port:{start(){},close(){},postMessage(){}}});
   await f.coordinator.serial;oldCredit({data:{type:'credit',binding:'before',epoch}});
   assert.equal(f.coordinator.playbackPending.length,0,boundary);
   assert.equal(media.sent.filter(m=>m.op==='frame').length,8,boundary);
   assert.equal(b.messages.filter(m=>m.type==='playback').length,0,'old sound never follows a new owner');
   if(boundary==='reconnect')assert.ok(media.sent.some(m=>m.op==='reset' && m.epoch!==epoch),'direct Worklet is reset through its actual media port');
  }finally{f.cleanup();}
 }
});

test('removing one route discards its unsent sound while another route drains current PCM',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);await acquire(a,'a','app-a');await acquire(a,'b','app-b');a.send('playback-ready',{ready:true});await a.request('speaker',{ref:'a',enabled:true});await a.request('speaker',{ref:'b',enabled:true});
  for(let i=0;i<16;i++)f.coordinator._speaker(speakerPacket(1));
  f.coordinator._speaker(speakerPacket(9,1));f.coordinator._speaker(speakerPacket(10,2));
  f.coordinator._serverMessage({type:'state',slot:1,speaker:false});a.send('playback-credit');
  assert.equal(f.coordinator.playbackPending.length,0);
  const last=a.messages.findLast(m=>m.type==='playback');assert.equal(last.slot,2);assert.equal(new Int16Array(last.pcm)[0],10);
 }finally{f.cleanup();}
});

test('transient disconnect retains a valid source while all requested routes await domain recovery',async()=>{
 const f=fixture();try{
  const peer=f.peer();await ready(peer);await acquire(peer,'ref');
  await peer.request('speaker',{ref:'ref',enabled:true});await peer.request('microphone',{ref:'ref',enabled:true});
  const source=f.coordinator.capture;
  f.unavailableRuntime='app';const route=[...f.coordinator.routes.values()][0];route.applied='';
  await f.coordinator._syncRoute(route);
  assert.equal(route.mic,false);assert.equal(route.micRequested,true);assert.equal(f.coordinator.capture,source);
  f.coordinator._interrupt('network-disconnected',true);
  assert.equal(f.coordinator.capture,source,'temporary delivery eligibility is not the lifetime of requested, valid capture');
  assert.equal(source.delivering,false);
  assert.ok(!peer.messages.some(m=>m.type==='stop-capture'));
  f.coordinator._interrupt('audio-login-required',false);
  assert.equal(f.coordinator.capture,null,'authorization rejection still stops even a requested valid source');
  assert.equal(peer.messages.findLast(m=>m.type==='stop-capture').reason,'audio-login-required');
 }finally{f.cleanup();}
});

test('every audio API supplies the canonical Manager namespace without host configuration',async()=>{
 for(const base of ['https://audio.test','https://audio.test/left','https://audio.test/right']){
  const f=fixture();try{
   const peer=f.peer();await peer.request('init',{base,workerProtocol:12});
   await acquire(peer,'ref');
   await peer.request('speaker',{ref:'ref',enabled:true});
   assert.equal(f.coordinator.context.namespace,base);
   for(const action of ['context','grant','route','renew','logout']){
    await f.coordinator._api(action,{namespace:'https://audio.test/spoofed',runtime:'app',generation:1});
    assert.equal(f.http.at(-1).body.namespace,base);
   }
  }finally{f.cleanup();}
 }
});

test('missing or mismatched Manager namespace cannot establish media authority',async()=>{
 for(const namespace of [undefined,'','https://audio.test/other']){
  const f=fixture();try{
   f.namespace=namespace;const peer=f.peer();await ready(peer);
   await acquire(peer,'ref');
   await assert.rejects(peer.request('speaker',{ref:'ref',enabled:true}),/Unsupported audio contract/);
   assert.equal(f.coordinator.context,undefined);assert.equal(f.sockets.length,0);
   assert.ok(f.http.every(call=>call.action==='context'));
   assert.equal(f.coordinator.capture,null);
  }finally{f.cleanup();}
 }
});

test('capture owner off retires its server subscription while another target recovers',async()=>{
 const f=fixture();try{
  const a=f.peer(),b=f.peer();await ready(a);await ready(b);
  await acquire(a,'a','app-a');await acquire(b,'b','app-b');
  await a.request('microphone',{ref:'a',enabled:true});
  await b.request('speaker',{ref:'b',enabled:true});await b.request('microphone',{ref:'b',enabled:true});
  const connection=f.coordinator.connection;
  a.send('forget-intent',{ref:'a',kind:'microphone'});
  await a.request('microphone',{ref:'a',enabled:false});
  f.coordinator._tick();await f.coordinator.serial;
  const routes=a.state().routes;
  assert.equal(routes.find(r=>r.runtime==='app-a').requested.microphone,false);
  assert.equal(routes.find(r=>r.runtime==='app-a').actualMic,false);
  assert.equal(routes.find(r=>r.runtime==='app-b').actualMic,true);
  assert.equal(f.coordinator.connection,connection);
  const commands=f.sockets[0].sent.filter(x=>typeof x==='string').map(x=>JSON.parse(x));
  assert.equal(commands.filter(x=>x.slot===1).at(-1).op,'unsubscribe');
  assert.equal(commands.filter(x=>x.slot===2).at(-1).mic,true);
  assert.equal(f.coordinator.capture.peer.port,b.port);
 }finally{f.cleanup();}
});

test('device loss followed by off removes an invalidated route without closing another speaker',async()=>{
 const f=fixture();try{
  const a=f.peer(),b=f.peer();await ready(a);await ready(b);
  await acquire(a,'a','app-a');await acquire(b,'b','app-b');
  await a.request('microphone',{ref:'a',enabled:true});await b.request('speaker',{ref:'b',enabled:true});
  a.send('capture-failed',{token:f.coordinator.capture.token,reason:'microphone-device-ended'});
  await a.request('microphone',{ref:'a',enabled:false});
  await f.coordinator.serial;
  const commands=f.sockets[0].sent.filter(x=>typeof x==='string').map(x=>JSON.parse(x));
  assert.equal(commands.filter(x=>x.slot===1).at(-1).op,'unsubscribe');
  assert.equal(f.sockets.length,1);assert.equal(f.sockets[0].readyState,1);
  assert.equal(f.coordinator.capture,null);
  assert.equal(a.state().routes.find(r=>r.runtime==='app-b').speaker,true);
 }finally{f.cleanup();}
});

test('failed unsubscribe retains its cleanup obligation after the capture cache is invalidated',async()=>{
 const f=fixture();try{
  const a=f.peer(),b=f.peer();await ready(a);await ready(b);
  await acquire(a,'a','app-a');await acquire(b,'b','app-b');
  await a.request('microphone',{ref:'a',enabled:true});await b.request('speaker',{ref:'b',enabled:true});
  const control=f.coordinator._control.bind(f.coordinator);let failures=0;
  f.coordinator._control=command=>command.op==='unsubscribe'?(failures++,Promise.reject(Error('held unsubscribe failure'))):control(command);
  a.send('forget-intent',{ref:'a',kind:'microphone'});
  await a.request('microphone',{ref:'a',enabled:false});
  assert.ok(failures>0);
  const route=[...f.coordinator.routes.values()].find(r=>r.runtime==='app-a');
  assert.equal(route.applied,'');assert.equal(route.subscribed,true);
  f.coordinator._control=control;f.coordinator._tick();await f.coordinator.serial;
  assert.equal(route.subscribed,false);
  const commands=f.sockets[0].sent.filter(x=>typeof x==='string').map(x=>JSON.parse(x));
  assert.equal(commands.filter(x=>x.slot===1).at(-1).op,'unsubscribe');
  assert.equal(f.sockets.length,1);assert.equal(f.coordinator.capture,null);
 }finally{f.cleanup();}
});

test('an unavailable domain retires its invalidated server subscription before peer capture recovery',async()=>{
 const f=fixture();try{
  const a=f.peer(),b=f.peer();await ready(a);await ready(b);
  await acquire(a,'a','app-a');await acquire(b,'b','app-b');
  await a.request('speaker',{ref:'a',enabled:true});await a.request('microphone',{ref:'a',enabled:true});
  await b.request('speaker',{ref:'b',enabled:true});await b.request('microphone',{ref:'b',enabled:true});
  f.unavailableRuntime='app-a';
  a.send('capture-failed',{token:f.coordinator.capture.token,reason:'microphone-device-ended'});
  await f.coordinator.serial;f.coordinator._tick();await f.coordinator.serial;
  const route=[...f.coordinator.routes.values()].find(r=>r.runtime==='app-a');
  const commands=f.sockets[0].sent.filter(x=>typeof x==='string').map(x=>JSON.parse(x));
  assert.equal(commands.filter(x=>x.slot===1).at(-1).op,'unsubscribe');
  assert.equal(route.subscribed,false);
  assert.equal(a.state().routes.find(r=>r.runtime==='app-b').actualMic,true);
  assert.equal(f.sockets.length,1);
 }finally{f.cleanup();}
});

test('a server speaker route ACK is not effective playback until an eligible graph is ready',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);await acquire(a,'a');
  const route=await a.request('speaker',{ref:'a',enabled:true});
  assert.equal(route.speaker,true);assert.equal(route.actualSpeaker,false);assert.equal(a.state().playbackBlocked,true);
  a.send('playback-ready',{ready:true});await f.coordinator.serial;
  assert.equal(a.state().routes[0].actualSpeaker,true);
  await a.request('microphone',{ref:'a',enabled:true});const capture=f.coordinator.capture;
  a.send('playback-ready',{ready:false});await f.coordinator.serial;
  assert.equal(a.state().routes[0].actualSpeaker,false);assert.equal(a.state().routes[0].actualMic,true);
  assert.equal(f.coordinator.capture,capture);assert.equal(f.sockets.length,1);
 }finally{f.cleanup();}
});

test('automatic permission recovery clears current failure reasons only after fresh delivery, preserving other failed targets',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);a.send('playback-ready',{ready:true});await acquire(a,'a');
  await a.request('speaker',{ref:'a',enabled:true});a.port.allowCapture=false;
  const initial=a.request('microphone',{ref:'a',enabled:true});await turn();
  a.send('capture-failed',{token:f.coordinator.capture.token,reason:'microphone-permission-required'});
  await assert.rejects(initial,/microphone-permission-required/);await f.coordinator.serial;
  assert.equal(a.state().routes[0].actualMic,false);
  assert.equal(a.state().routes[0].reason,'microphone-permission-required');
  assert.equal(a.state().reason,'microphone-permission-required');
  await acquire(a,'other','other');f.unavailableRuntime='other';
  await a.request('speaker',{ref:'other',enabled:true});
  a.port.allowCapture=true;a.port.allowDelivery=false;
  a.send('capture-eligible');await f.coordinator.serial;
  const capture=f.coordinator.capture;assert(capture?.ready && capture.delivery);
  let target=a.state().routes.find(r=>r.runtime==='app');
  assert.equal(target.actualMic,false);assert.equal(target.microphonePending,true);
  assert.equal(target.reason,'microphone-permission-required');
  a.send('capture-delivery-ready',{token:capture.token,delivery:'obsolete'});
  assert.equal(a.state().routes.find(r=>r.runtime==='app').reason,'microphone-permission-required');
  a.send('capture-delivery-ready',{token:capture.token,delivery:capture.delivery});
  target=a.state().routes.find(r=>r.runtime==='app');
  assert.equal(target.actualMic,true);assert.equal(target.reason,'');
  assert.equal(a.state().routes.find(r=>r.runtime==='other').reason,'session-audio-unavailable');
  // The shared failure is not declared recovered while another target fails.
  assert.equal(a.state().reason,'microphone-permission-required');
  await turn();f.unavailableRuntime=null;f.coordinator.retryAfter=0;f.coordinator._tick();await f.coordinator.serial;
  assert(a.state().routes.every(r=>r.actualSpeaker && !r.reason));
  assert.equal(a.state().reason,'');
 }finally{f.cleanup();}
});

test('native cookie refresh retains valid audio intent under the same ingress principal',async()=>{
 const f=fixture();f.principal='2'.repeat(64);f.login='';try{
  const a=f.peer();await ready(a);a.send('playback-ready',{ready:true});await acquire(a,'a');
  await a.request('speaker',{ref:'a',enabled:true});await a.request('microphone',{ref:'a',enabled:true});
  const capture=f.coordinator.capture, oldDelivery=capture.delivery;
  f.scope='e'.repeat(64);f.coordinator.lastRenew=0;
  f.coordinator._tick();await f.coordinator.serial;
  assert.equal(f.sockets.length,2);assert.equal(f.sockets[0].readyState,3);
  assert.equal(f.coordinator.capture,capture);assert.notEqual(capture.delivery,oldDelivery);
  assert.equal(a.state().routes[0].actualSpeaker,true);assert.equal(a.state().routes[0].actualMic,true);
  assert.equal(a.messages.filter(m=>m.type==='capture').length,1);
  assert.ok(!a.messages.some(m=>m.type==='retired'));
  assert.deepEqual(a.state().routes[0].requested,{speaker:true,microphone:true});
 }finally{f.cleanup();}
});

test('principal or previously present login binding changes retire authority even across service restarts',async()=>{
 for(const change of ['principal','missing-principal','login','missing-login']){
  const f=fixture();f.principal='2'.repeat(64);try{
   const a=f.peer();await ready(a);await acquire(a,'a');await a.request('microphone',{ref:'a',enabled:true});
   f.service='e'.repeat(64);f.scope='f'.repeat(64);
   if(change==='principal') f.principal='3'.repeat(64);
   if(change==='missing-principal') f.principal=undefined;
   if(change==='login') f.login='4'.repeat(64);
   if(change==='missing-login') f.login='';
   await assert.rejects(f.coordinator._context(),/epoch changed/,change);
   assert.equal(f.coordinator.capture,null,change);assert.equal(f.coordinator.routes.size,0,change);
   assert.equal(f.sockets.length,1,change);assert.equal(f.sockets[0].readyState,3,change);
   assert.ok(a.messages.some(m=>m.type==='retired'),change);
  }finally{f.cleanup();}
 }
});

test('malformed principal correlation never replaces a valid context',async()=>{
 const f=fixture();f.principal='2'.repeat(64);try{
  const a=f.peer();await ready(a);await f.coordinator._context();const before=f.coordinator.context;
  for(const invalid of ['',null,{},'not-a-principal']){
   f.principal=invalid;await assert.rejects(f.coordinator._context(),/Unsupported audio contract/);
   assert.equal(f.coordinator.context,before);
  }
 }finally{f.cleanup();}
});

test('an old on or delayed owner cancellation cannot undo a newer shared off/on epoch',async()=>{
 const f=fixture();try{
  const a=f.peer(),b=f.peer();await ready(a);await ready(b);await acquire(a,'a');await acquire(b,'b');
  const stamp=(revision,enabled,epoch=revision)=>({available:true,enabled,participating:enabled,revision,epoch});
  await a.request('microphone',{ref:'a',enabled:true,intent:stamp(1,true)});
  await b.request('microphone',{ref:'b',enabled:false,intent:stamp(2,false)});
  await b.request('microphone',{ref:'b',enabled:true,intent:stamp(3,true)});
  const live=f.coordinator.capture;assert.equal(live.peer.port,b.port);
  await a.request('microphone',{ref:'a',enabled:true,intent:stamp(1,true)});
  await a.request('forget-intent',{ref:'a',kind:'microphone'});
  assert.equal(f.coordinator.capture,live);assert.equal(a.state().routes[0].actualMic,true);
  await assert.rejects(a.request('microphone',{ref:'a',enabled:false,intent:stamp(3,true)}),/Invalid audio intent stamp/);
  assert.equal(a.state().routes[0].requested.microphone,true);assert.equal(f.coordinator.capture,live);
 }finally{f.cleanup();}
});

test('offline initialization and first speaker intent recover without another enable call',async()=>{
 const f=fixture();try{
  f.offline=true;const a=f.peer();await ready(a);a.send('playback-ready',{ready:true});await acquire(a,'a');assert.equal(f.http.length,0);
  const state=await a.request('speaker',{ref:'a',enabled:true});assert.equal(state.requested.speaker,true);assert.equal(state.actualSpeaker,false);
  f.offline=false;f.coordinator.retryAfter=0;f.coordinator._tick();await f.coordinator.serial;
  assert.equal(a.state().routes[0].actualSpeaker,true);assert.equal(f.sockets.length,1);
 }finally{f.cleanup();}
});

test('writer eligibility precedes capture, and delivery ACK precedes effective microphone activity',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);await acquire(a,'a');a.port.allowDelivery=false;
  f.holdMic=true;const enabling=a.request('microphone',{ref:'a',enabled:true});await turn();
  assert(f.held);assert.equal(a.messages.filter(m=>m.type==='capture').length,0);
  assert.equal(a.state().routes[0].actualMic,false);
  f.holdMic=false;f.held.respond();await enabling;
  const capture=f.coordinator.capture;assert(capture?.ready);assert(capture.delivery);
  assert.equal(a.state().routes[0].actualMic,false);assert.equal(a.state().routes[0].microphonePending,true);
  const pcm=new Int16Array(960).fill(100).buffer;
  a.send('microphone-frame',{token:capture.token,delivery:capture.delivery,pcm});
  assert.equal(f.sockets[0].sent.filter(m=>m instanceof ArrayBuffer).length,0);
  a.send('capture-delivery-ready',{token:capture.token,delivery:'stale'});
  assert.equal(a.state().routes[0].actualMic,false);
  a.send('capture-delivery-ready',{token:capture.token,delivery:capture.delivery});
  assert.equal(a.state().routes[0].actualMic,true);
  a.send('microphone-frame',{token:capture.token,delivery:capture.delivery,pcm});
  assert.equal(f.sockets[0].sent.filter(m=>m instanceof ArrayBuffer).length,1);
 }finally{f.cleanup();}
});

test('unavailable or contended target writers do not open a browser microphone',async()=>{
 for(const fault of ['conflict','domain']){
  const f=fixture();try{
   const a=f.peer();await ready(a);await acquire(a,'a');
   if(fault==='conflict')f.conflict=true;else f.unavailableRuntime='app';
   const state=await a.request('microphone',{ref:'a',enabled:true});
   assert.equal(state.actualMic,false);assert.equal(state.requested.microphone,true);
   assert.equal(a.messages.filter(m=>m.type==='capture').length,0);
  }finally{f.cleanup();}
 }
});

test('same-session references deduplicate switches, first/last interests own one socket',async()=>{
 const f=fixture();try{
  const a=f.peer(),b=f.peer();await ready(a);await ready(b);await acquire(a,'a');await acquire(b,'b');
  assert.equal(f.sockets.length,0);a.send('playback-ready',{ready:true});await a.request('speaker',{ref:'a',enabled:true});assert.equal(f.sockets.length,1);
  await b.request('speaker',{ref:'b',enabled:true});assert.equal(f.sockets.length,1);assert.equal(f.sockets[0].sent.filter(s=>typeof s==='string').length,1);
  assert.equal(a.state().routes[0].refs,2);assert.equal(a.state().speakerOwner,true);assert.equal(b.state().speakerOwner,false);
  await a.request('release',{ref:'a'});assert.equal(f.sockets[0].readyState,1);assert.equal(b.state().routes[0].speaker,true);
  await b.request('release',{ref:'b'});assert.equal(f.sockets[0].readyState,3);assert.equal(f.coordinator.routes.size,0);
 }finally{f.cleanup();}
});

test('microphone routes recover a live capture and discard audio from the disconnected channel',async()=>{
 const f=fixture();try{
  const a=f.peer(),b=f.peer();await ready(a);await ready(b);await acquire(a,'a','app-a');await acquire(b,'b','app-b');
  await a.request('microphone',{ref:'a',enabled:true});await b.request('microphone',{ref:'b',enabled:true});
  assert.equal(a.messages.filter(m=>m.type==='capture').length,1);assert.equal(b.messages.filter(m=>m.type==='capture').length,0);
  const capture=f.coordinator.capture;const pcm=new Int16Array(960).fill(100).buffer;
  a.send('microphone-frame',{token:capture.token,delivery:capture.delivery,pcm});assert.equal(f.sockets[0].sent.filter(s=>s instanceof ArrayBuffer).length,1);
  b.send('microphone-frame',{token:capture.token,delivery:capture.delivery,pcm});assert.equal(f.sockets[0].sent.filter(s=>s instanceof ArrayBuffer).length,1);
  await a.request('microphone',{ref:'a',enabled:false});assert.ok(f.coordinator.capture);await b.request('microphone',{ref:'b',enabled:false});assert.equal(f.coordinator.capture,null);
  f.conflict=true;const result=await b.request('microphone',{ref:'b',enabled:true});assert.equal(result.reason,'mic-conflict');assert.equal(f.coordinator.capture,null);
  f.conflict=false;await a.request('microphone',{ref:'a',enabled:true});
  const live=f.coordinator.capture, oldDelivery=live.delivery, count=a.messages.filter(m=>m.type==='capture').length;
  const oldSocket=f.sockets.at(-1);oldSocket.close();await turn();
  assert.equal(f.coordinator.capture,live);assert.equal(live.delivery,null);
  assert.equal(a.state().routes[0].mic,true);assert.equal(a.state().routes[0].actualMic,false);
  f.coordinator.retryAfter=0;f.coordinator._tick();await f.coordinator.serial;
  assert.equal(a.messages.filter(m=>m.type==='capture').length,count);
  assert.equal(a.state().routes[0].actualMic,true);assert.notEqual(live.delivery,oldDelivery);
  const resumed=f.sockets.at(-1);
  a.send('microphone-frame',{token:live.token,delivery:oldDelivery,pcm});
  assert.equal(resumed.sent.filter(s=>s instanceof ArrayBuffer).length,0);
  a.send('microphone-frame',{token:live.token,delivery:live.delivery,pcm});
  assert.equal(resumed.sent.filter(s=>s instanceof ArrayBuffer).length,1);
  assert.equal(a.state().routes[1].actualMic,false);
 }finally{f.cleanup();}
});

test('late permission cancellation, missing owner and changed login epoch fence references',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);await acquire(a,'a');a.port.allowCapture=false;
  const pending=a.request('microphone',{ref:'a',enabled:true});await turn();assert.ok(f.coordinator.capture);
  const cancelled=assert.rejects(pending,/cancelled/);await a.request('microphone',{ref:'a',enabled:false});await cancelled;assert.equal(f.coordinator.capture,null);
  a.port.allowCapture=true;await a.request('microphone',{ref:'a',enabled:true});a.send('dispose');await f.coordinator.serial;assert.equal(f.coordinator.capture,null);
  const b=f.peer();await ready(b);await acquire(b,'b');f.scope='e'.repeat(64);
  await assert.rejects(b.request('speaker',{ref:'b',enabled:true}),/epoch changed/);assert.equal(f.coordinator.routes.size,0);assert.ok(b.messages.some(m=>m.type==='retired'));
 }finally{f.cleanup();}
});

test('speaker delivery is bounded by credits and capture respects websocket pressure',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);await acquire(a,'a');a.send('playback-ready',{ready:true});await a.request('speaker',{ref:'a',enabled:true});
  const packet=new ArrayBuffer(3848);const view=new Uint8Array(packet);view.set([1,1,1,0]);
  for(let i=0;i<100;i++)f.coordinator._speaker(packet);assert.equal(a.messages.filter(m=>m.type==='playback').length,8);assert.equal(f.coordinator.dropped,84);
  a.send('playback-credit');f.coordinator._speaker(packet);assert.equal(a.messages.filter(m=>m.type==='playback').length,9);
  await a.request('microphone',{ref:'a',enabled:true});const token=f.coordinator.capture.token;f.sockets.at(-1).bufferedAmount=1<<20;
  const before=f.sockets.at(-1).sent.length;a.send('microphone-frame',{token,delivery:f.coordinator.capture.delivery,pcm:new ArrayBuffer(1920)});assert.equal(f.sockets.at(-1).sent.length,before);
  f.sockets.at(-1).bufferedAmount=0;a.send('microphone-frame',{token,delivery:f.coordinator.capture.delivery,pcm:new ArrayBuffer(1920)});assert.equal(f.sockets.at(-1).sent.at(-1).byteLength,8);
  a.send('playback-ready',{ready:false});await f.coordinator.serial;assert.equal(a.state().playbackBlocked,true);
 }finally{f.cleanup();}
});

test('route quota, auth failure, logout and session release remain explicit',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);for(let i=0;i<8;i++)await acquire(a,String(i),'app-'+i);
  await assert.rejects(acquire(a,'ninth','app-9'),/capacity/);await assert.rejects(a.request('release',{ref:'missing'}),/retired/);
  f.denied=true;await assert.rejects(a.request('speaker',{ref:'0',enabled:true}),/auth rejected/);assert.equal(f.sockets.length,0);
  f.denied=false;await a.request('logout');assert.equal(f.coordinator.routes.size,0);assert.equal(f.coordinator.context,null);
 }finally{f.cleanup();}
});


test('device loss while a mic route ACK is pending retires that writer and preserves speaker',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);a.send('playback-ready',{ready:true});await acquire(a,'a');await a.request('speaker',{ref:'a',enabled:true});
  await a.request('microphone',{ref:'a',enabled:true});await acquire(a,'b','app-b');
  f.holdMic=true;const enabling=a.request('microphone',{ref:'b',enabled:true});await turn();assert.ok(f.held);
  a.send('capture-failed',{token:f.coordinator.capture.token,reason:'microphone-device-ended'});
  f.holdMic=false;f.held.respond();await enabling;await f.coordinator.serial;
  assert.equal(f.coordinator.capture,null);assert.equal(a.state().routes[0].mic,false);assert.equal(a.state().routes[0].actualMic,false);
  assert.equal(a.state().routes[0].actualSpeaker,true);assert.equal(f.sockets[0].readyState,1);
  const sent=f.sockets[0].sent.filter(s=>typeof s==='string').map(JSON.parse);
  assert.equal(sent.filter(m=>m.slot===1).at(-1).mic,false);
  assert.equal(sent.filter(m=>m.slot===2).at(-1).op,'unsubscribe');
  assert.equal(a.messages.filter(m=>m.type==='capture').length,1);
 }finally{f.cleanup();}
});

test('a device ending immediately after permission cannot deliver to its preauthorized microphone route',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);await acquire(a,'a');a.port.endAfterCapture=true;
  await assert.rejects(a.request('microphone',{ref:'a',enabled:true}),/ended-before-routing/);
  await f.coordinator.serial;assert.equal(f.coordinator.capture,null);assert.equal(f.sockets.length,1);assert.equal(a.state().routes[0].mic,false);
  assert.equal(f.sockets[0].readyState,3);assert.equal(f.sockets[0].sent.filter(m=>m instanceof ArrayBuffer).length,0);
 }finally{f.cleanup();}
});


test('Manager restart recovers enabled audio through one fresh socket under the verified login',async()=>{
 const f=fixture();try{
  const a=f.peer(),b=f.peer();await ready(a);a.send('playback-ready',{ready:true});await ready(b);await acquire(a,'a');await acquire(b,'b');
  await a.request('speaker',{ref:'a',enabled:true});await a.request('microphone',{ref:'a',enabled:true});
  f.service='f'.repeat(64);f.scope='e'.repeat(64);f.coordinator.lastRenew=0;
  a.send('wake');b.send('wake');await f.coordinator.serial;
  assert.equal(f.sockets.length,2);assert.equal(f.sockets[0].readyState,3);
  assert.equal(a.state().routes[0].actualSpeaker,true);assert.equal(b.state().routes[0].refs,2);
  assert.equal(b.state().routes[0].actualMic,true);
  assert.equal(a.messages.filter(m=>m.type==='capture').length,1);
  assert.ok(!a.messages.some(m=>m.type==='retired'));
  await a.request('speaker',{ref:'a',enabled:false});assert.equal(f.sockets[1].readyState,1);
  await a.request('microphone',{ref:'a',enabled:false});assert.equal(f.sockets[1].readyState,3);
 }finally{f.cleanup();}
});

test('ingress-authorized audio without a login header recovers after loss and Manager restart',async()=>{
 const f=fixture();f.login='';
 try{
  const a=f.peer();await ready(a);a.send('playback-ready',{ready:true});await acquire(a,'a');
  await a.request('speaker',{ref:'a',enabled:true});await a.request('microphone',{ref:'a',enabled:true});
  const capture=f.coordinator.capture;
  for(let i=0;i<3;i++){
   f.sockets.at(-1).close();await turn();
   assert.equal(f.coordinator.capture,capture);
   f.service=String(i+3).repeat(64);f.scope=String(i+6).repeat(64);
   f.coordinator.retryAfter=0;a.send('wake');await f.coordinator.serial;
   assert.equal(a.state().routes[0].actualSpeaker,true);
   assert.equal(a.state().routes[0].actualMic,true);
  }
  assert.equal(f.sockets.length,4);
  assert.equal(a.messages.filter(m=>m.type==='capture').length,1);
  assert.deepEqual(a.state().routes[0].requested,{speaker:true,microphone:true});
 }finally{f.cleanup();}
});

test('a different login and a stale runtime generation cannot reuse old speaker intent',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);await acquire(a,'a');await a.request('speaker',{ref:'a',enabled:true});
  f.sockets[0].close();await turn();f.service='f'.repeat(64);f.login='2'.repeat(64);f.scope='e'.repeat(64);
  f.coordinator.retryAfter=0;a.send('wake');await f.coordinator.serial;
  assert.equal(f.sockets.length,1);assert.ok(a.messages.some(m=>m.type==='retired'));
  await assert.rejects(a.request('speaker',{ref:'a',enabled:true}),/retired/);
  await acquire(a,'stale','app');f.retiredRuntime='app';
  const route=await a.request('speaker',{ref:'stale',enabled:true});
  assert.equal(route.reason,'generation-retired');assert.equal(route.speaker,false);
  assert.equal(f.sockets[1].readyState,3);
 }finally{f.cleanup();}
});

test('a late context response cannot undo Speaker off during recovery',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);await acquire(a,'a');
  let resume;f.holdContext=new Promise(resolve=>{resume=resolve;});
  const enabling=a.request('speaker',{ref:'a',enabled:true});
  await turn();
  const disabling=a.request('speaker',{ref:'a',enabled:false});
  resume();
  await Promise.all([enabling,disabling]);
  assert.equal(f.sockets.length,0);assert.equal(a.state().routes[0].speaker,false);
 }finally{f.cleanup();}
});

test('a retired runtime rejects new refs and stale commands or ACKs cannot restore its route',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);await acquire(a,'old');f.retiredRuntime='app';
  const retired=await a.request('speaker',{ref:'old',enabled:true});
  assert.equal(retired.reason,'generation-retired');
  assert.ok(a.messages.some(m=>m.type==='runtime-retired'&&m.runtime==='app'&&m.generation===1));
  const before=f.http.length,route=f.coordinator.routes.get('app:1');
  await a.request('microphone',{ref:'old',enabled:true});await a.request('speaker',{ref:'old',enabled:true});
  f.coordinator._serverMessage({type:'state',slot:route.slot,speaker:true,mic:true});
  assert.equal(route.speaker,false);assert.equal(route.mic,false);assert.equal(route.actualSpeaker,false);assert.equal(route.actualMic,false);
  assert.equal(f.http.length,before);assert.equal(a.messages.filter(m=>m.type==='capture').length,0);
  await assert.rejects(acquire(a,'stale'),/generation retired/);
  assert.equal(route.refs.size,1);
 }finally{f.cleanup();}
});

test('worker heartbeats continue while a permission prompt is pending',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);await acquire(a,'a');a.port.allowCapture=false;
  const pending=a.request('microphone',{ref:'a',enabled:true});const rejected=assert.rejects(pending,/cancelled/);await turn();
  const before=a.messages.filter(m=>m.type==='ping').length;
  f.coordinator._tick();f.coordinator._tick();assert.equal(a.messages.filter(m=>m.type==='ping').length,before+2);
  await a.request('microphone',{ref:'a',enabled:false});await rejected;
 }finally{f.cleanup();}
});

test('server retirement of the final App releases an empty shared channel',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);await acquire(a,'a','app-a');await acquire(a,'b','app-b');
  await a.request('speaker',{ref:'a',enabled:true});await a.request('microphone',{ref:'b',enabled:true});
  const socket=f.sockets[0],retire=slot=>socket.onmessage({data:JSON.stringify({type:'state',slot,speaker:false,mic:false,reason:'generation-retired'})});
  retire(1);f.coordinator._tick();await f.coordinator.serial;await turn();
  assert.equal(socket.readyState,1);assert.equal(a.state().routes[1].actualMic,true);
  retire(2);f.coordinator._tick();await f.coordinator.serial;await turn();
  assert.equal(socket.readyState,3);assert.equal(f.coordinator.connection,null);assert.equal(f.coordinator.capture,null);
  assert.equal(a.state().connection,'idle');assert.equal(a.state().routes.every(r=>!r.speaker&&!r.mic),true);
 }finally{f.cleanup();}
});

test('playback credits cover each enabled speaker without starving multiplexed bursts',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);await acquire(a,'a','app-a');await acquire(a,'b','app-b');a.send('playback-ready',{ready:true});
  await a.request('speaker',{ref:'a',enabled:true});await a.request('speaker',{ref:'b',enabled:true});
  for(let i=0;i<5;i++)for(const slot of [1,2]){const packet=new ArrayBuffer(3848);new Uint8Array(packet).set([1,1,slot,0]);f.coordinator._speaker(packet);}
  assert.equal(a.messages.filter(m=>m.type==='playback').length,10,'a 100 ms burst per speaker fits its own bounded queue');
  assert.equal(f.coordinator.dropped,0);
  const packet=new ArrayBuffer(3848);new Uint8Array(packet).set([1,1,2,0]);for(let i=0;i<100;i++)f.coordinator._speaker(packet);
  assert.equal(a.messages.filter(m=>m.type==='playback').length,13,'the busy speaker cannot use the other speaker remaining three credits');
  await a.request('speaker',{ref:'a',enabled:false});for(let i=0;i<100;i++)a.send('playback-credit',{slot:2});
  const peer=[...f.coordinator.ports.values()][0];assert.equal(peer.credits,8,'removed speaker cannot retain extra credits');
 }finally{f.cleanup();}
});


test('one unavailable domain does not disconnect another App or stop its microphone',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);a.send('playback-ready',{ready:true});await acquire(a,'a','app-a');await acquire(a,'b','app-b');
  for(const ref of ['a','b']){await a.request('speaker',{ref,enabled:true});await a.request('microphone',{ref,enabled:true});}
  const socket=f.sockets[0],capture=f.coordinator.capture;
  f.unavailableRuntime='app-a';socket.onmessage({data:JSON.stringify({type:'state',slot:1,speaker:false,mic:false,reason:'domain-retired'})});
  f.coordinator._tick();await f.coordinator.serial;await turn();
  assert.equal(socket.readyState,1);assert.equal(f.coordinator.capture,capture);assert.equal(a.state().routes[1].actualSpeaker,true);assert.equal(a.state().routes[1].actualMic,true);
  assert.equal(a.state().routes[0].mic,false);assert.equal(a.state().routes[0].actualSpeaker,false);
  f.unavailableRuntime=null;f.coordinator.retryAfter=0;f.coordinator._tick();await f.coordinator.serial;await turn();
  assert.equal(a.state().routes[0].actualSpeaker,true);assert.equal(a.state().routes[0].reason,'');assert.equal(a.state().routes[0].mic,false);assert.equal(f.coordinator.capture,capture);
  f.denied=true;f.coordinator.lastRenew=0;f.coordinator._tick();await f.coordinator.serial;await turn();
  assert.equal(socket.readyState,3);assert.equal(f.coordinator.capture,null,'scope authentication failure still fences all capture');
 }finally{f.cleanup();}
});


test('audio ownership contention defers speaker without making a duplicate connection',async()=>{
  const f=fixture();try {
    const a=f.peer();await ready(a);a.send('playback-ready',{ready:true});await acquire(a,'a');
    f.busy=true;
    const pending=await a.request('speaker',{ref:'a',enabled:true});
    assert.equal(pending.actualSpeaker,false);
    assert.equal(a.state().connection,'recovering');
    assert.equal(f.sockets.length,0);
    f.busy=false;f.coordinator.retryAfter=0;a.send('wake');await f.coordinator.serial;
    assert.equal(f.sockets.length,1);
    assert.equal(a.state().routes[0].actualSpeaker,true);
  }finally{f.cleanup();}
});

test('speaker restore requires the same login and respects a newer explicit cancellation',async()=>{
  const f=fixture();try {
    const a=f.peer();await ready(a);await acquire(a,'a');
    const old=await a.request('restore-speaker',{ref:'a',login:'2'.repeat(64)});
    assert.equal(old.speaker,false);
    await a.request('speaker',{ref:'a',enabled:false});
    const result=await a.request('restore-speaker',{ref:'a',login:f.login});
    assert.equal(result.speaker,false);
    assert.equal(f.sockets.length,0);
  }finally{f.cleanup();}
});

test('microphone owner loss during an outage still terminates its source',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);await acquire(a,'a');await a.request('microphone',{ref:'a',enabled:true});
  f.sockets[0].close();await turn();a.send('dispose');await f.coordinator.serial;
  assert.equal(f.coordinator.capture,null);
  assert.equal(a.messages.filter(m=>m.type==='capture').length,1);
  assert.ok(a.messages.some(m=>m.type==='stop-capture'));
 }finally{f.cleanup();}
});

test('two-minute outage retains a heartbeating live source and resumes only fresh delivery',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const original=Date.now;let now=100000;Date.now=()=>now;
 const f=fixture();try{
  const a=f.peer();await ready(a);await acquire(a,'a');await a.request('microphone',{ref:'a',enabled:true});
  const capture=f.coordinator.capture, previousDelivery=capture.delivery;
  f.offline=true;f.sockets[0].close();await turn();
  for(let second=0;second<120;second++){
   now+=1000;a.send('pong');t.mock.timers.tick(1000);f.coordinator._tick();await f.coordinator.serial;await turn();
   assert.equal(f.coordinator.capture,capture,'source retired during transport outage');
   assert.equal(capture.delivery,null);assert.equal(a.state().routes[0].actualMic,false);
  }
  assert.equal(a.messages.filter(m=>m.type==='capture').length,1);
  assert.equal(a.messages.filter(m=>m.type==='stop-capture').length,0);
  f.offline=false;f.coordinator.retryAfter=0;f.coordinator._tick();await f.coordinator.serial;
  assert.equal(f.coordinator.capture,capture);assert.equal(a.state().routes[0].actualMic,true);
  assert.notEqual(capture.delivery,previousDelivery);assert.equal(f.sockets.length,2);
  const pcm=new Int16Array(960).fill(123).buffer;
  a.send('microphone-frame',{token:capture.token,delivery:previousDelivery,pcm});
  assert.equal(f.sockets[1].sent.filter(m=>m instanceof ArrayBuffer).length,0);
  a.send('microphone-frame',{token:capture.token,delivery:capture.delivery,pcm});
  assert.equal(f.sockets[1].sent.filter(m=>m instanceof ArrayBuffer).length,1);
  await a.request('microphone',{ref:'a',enabled:false});assert.equal(f.coordinator.capture,null);
 }finally{f.cleanup();Date.now=original;t.mock.timers.reset();}
});

test('capture retained through connection ownership contention is never delivered before fresh authorization',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);await acquire(a,'a');await a.request('microphone',{ref:'a',enabled:true});
  const capture=f.coordinator.capture;f.sockets[0].close();await turn();f.busy=true;
  f.coordinator.retryAfter=0;f.coordinator._tick();await f.coordinator.serial;
  assert.equal(f.coordinator.capture,capture);assert.equal(capture.delivery,null);
  assert.equal(a.state().routes[0].actualMic,false);assert.equal(f.sockets.length,1);
  await turn(); // Allow the first tick's finally to release its one-operation guard.
  f.busy=false;f.coordinator.retryAfter=0;f.coordinator._tick();await f.coordinator.serial;
  assert.equal(a.state().routes[0].actualMic,true);assert.equal(f.sockets.length,2);
  assert.equal(a.messages.filter(m=>m.type==='capture').length,1);
 }finally{f.cleanup();}
});

test('explicit audio off succeeds locally while reconnection HTTP is unavailable',async()=>{
 const f=fixture();f.login='';
 try {
  const a=f.peer();await ready(a);await acquire(a,'a');
  await a.request('speaker',{ref:'a',enabled:true});await a.request('microphone',{ref:'a',enabled:true});
  f.offline=true;f.sockets.at(-1).close();await turn();
  assert.equal((await a.request('speaker',{ref:'a',enabled:false})).speaker,false);
  assert.equal((await a.request('microphone',{ref:'a',enabled:false})).requested.microphone,false);
  f.offline=false;f.coordinator.retryAfter=0;f.coordinator._tick();await f.coordinator.serial;
  assert.equal(f.sockets.length,1);assert.equal(f.coordinator.capture,null);
 } finally { f.cleanup(); }
});

test('a bound playback media port delivers and returns current credits without the UI relay',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);await acquire(a,'a');
  const media={sent:[],closed:false,start(){},close(){this.closed=true;},postMessage(m){this.sent.push(m);}};
  a.send('playback-media',{binding:'media-a',port:media});a.send('playback-ready',{ready:true});await a.request('speaker',{ref:'a',enabled:true});
  const route=[...f.coordinator.routes.values()][0],epoch=media.sent.findLast(m=>m.op==='reset')?.epoch;
  const frame=()=>{const b=new ArrayBuffer(3848),v=new DataView(b);v.setUint8(0,1);v.setUint8(1,1);v.setUint8(2,route.slot);return b;};
  for(let i=0;i<8;i++)f.coordinator._speaker(frame());
  assert.equal(a.messages.filter(m=>m.type==='playback').length,0);
  assert.equal(media.sent.filter(m=>m.op==='frame').length,8);
  const peer=f.coordinator.player;assert.equal(peer.credits,0);
  a.send('playback-credit');assert.equal(peer.credits,0);
  media.onmessage({data:{type:'credit',binding:'media-a',epoch:'stale'}});assert.equal(peer.credits,0);
  const delivered=media.sent.findLast(m=>m.op==='frame');
  media.onmessage({data:{type:'credit',binding:'media-a',epoch,slot:delivered.slot,routeEpoch:delivered.routeEpoch,creditId:delivered.creditId}});assert.equal(peer.credits,1);
  f.coordinator._speaker(frame());assert.equal(media.sent.filter(m=>m.op==='frame').length,9);
  await a.request('speaker',{ref:'a',enabled:false});assert.ok(media.sent.some(m=>m.op==='remove'&&m.slot===route.slot));
 }finally{f.cleanup();}
});

test('replaced playback ports and old reset credits cannot change the current budget',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);await acquire(a,'a');
  const make=()=>({sent:[],closed:false,start(){},close(){this.closed=true;},postMessage(m){this.sent.push(m);}});
  const old=make();a.send('playback-media',{binding:'old',port:old});a.send('playback-ready',{ready:true});await a.request('speaker',{ref:'a',enabled:true});
  const oldCallback=old.onmessage,oldEpoch=old.sent.findLast(m=>m.op==='reset').epoch,next=make();
  a.send('playback-media',{binding:'next',port:next});assert.equal(old.closed,true);
  for(let i=0;i<8;i++)f.coordinator._speaker(speakerPacket(1));
  const peer=f.coordinator.player;assert.equal(peer.credits,0);
  oldCallback({data:{type:'credit',binding:'old',epoch:oldEpoch}});assert.equal(peer.credits,0);
  next.onmessage({data:{type:'credit',binding:'next',epoch:oldEpoch}});assert.equal(peer.credits,0);
  const delivered=next.sent.findLast(m=>m.op==='frame'),epoch=next.sent.findLast(m=>m.op==='reset').epoch;
  next.onmessage({data:{type:'credit',binding:'next',epoch,slot:delivered.slot,routeEpoch:delivered.routeEpoch,creditId:delivered.creditId}});assert.equal(peer.credits,1);
  a.send('dispose');await f.coordinator.serial;assert.equal(next.closed,true);
 }finally{f.cleanup();}
});

test('capture media requires current owner/token/delivery ACK and does not refresh owner heartbeat',async()=>{
 const f=fixture();try{
  const a=f.peer(),b=f.peer();await ready(a);await ready(b);await acquire(a,'a');await a.request('microphone',{ref:'a',enabled:true});
  const capture=f.coordinator.capture,make=()=>({messages:[],start(){},close(){this.closed=true;},postMessage(m){this.messages.push(m);}});
  const wrongOwner=make();b.send('capture-media',{binding:'wrong-owner',token:capture.token,port:wrongOwner});assert.equal(wrongOwner.closed,true);
  const wrongToken=make();a.send('capture-media',{binding:'wrong-token',token:'old',port:wrongToken});assert.equal(wrongToken.closed,true);
  const media=make();a.send('capture-media',{binding:'capture-a',token:capture.token,port:media});await turn();
  assert.equal(capture.delivering,false);assert.equal(a.state().routes[0].actualMic,false);
  a.send('capture-delivery-ready',{token:capture.token,delivery:capture.delivery});assert.equal(capture.delivering,false);
  const seen=capture.peer.seen,delivery=capture.delivery;
  media.onmessage({data:{type:'delivery-ready',binding:'capture-a',token:capture.token,delivery:'old'}});assert.equal(capture.delivering,false);
  media.onmessage({data:{type:'delivery-ready',binding:'capture-a',token:capture.token,delivery}});assert.equal(capture.delivering,true);assert.equal(capture.peer.seen,seen);
  const before=f.sockets[0].sent.filter(m=>m instanceof ArrayBuffer).length;
  media.onmessage({data:{type:'pcm',binding:'capture-a',token:capture.token,delivery:'old',pcm:new Int16Array(960).fill(8192).buffer}});
  assert.equal(f.sockets[0].sent.filter(m=>m instanceof ArrayBuffer).length,before);
  media.onmessage({data:{type:'pcm',binding:'capture-a',token:capture.token,delivery,pcm:new Int16Array(960).fill(8192).buffer}});
  assert.equal(f.sockets[0].sent.filter(m=>m instanceof ArrayBuffer).length,before+1);assert.equal(capture.peer.seen,seen);
  const late=media.onmessage;await a.request('microphone',{ref:'a',enabled:false});assert.equal(media.closed,true);
  late({data:{type:'delivery-ready',binding:'capture-a',token:capture.token,delivery}});assert.equal(f.coordinator.capture,null);
 }finally{f.cleanup();}
});

test('one eight-frame microphone credit batch crosses a temporarily buffered socket without loss',async()=>{
 const f=fixture();try{
  const a=f.peer();await ready(a);await acquire(a,'a');await a.request('microphone',{ref:'a',enabled:true});
  const capture=f.coordinator.capture,socket=f.sockets.at(-1),send=socket.send.bind(socket),before=socket.sent.length;
  socket.send=data=>{send(data);if(data instanceof ArrayBuffer)socket.bufferedAmount+=data.byteLength;};
  const frame=n=>{const pcm=new ArrayBuffer(1920);new Uint8Array(pcm)[0]=n;return pcm;};
  for(let n=1;n<=8;n++)a.send('microphone-frame',{token:capture.token,delivery:capture.delivery,pcm:frame(n)});
  let packets=socket.sent.slice(before).filter(v=>v instanceof ArrayBuffer);
  assert.equal(packets.length,8,'a valid capture credit batch is not a slow network');
  assert.deepEqual(packets.map(v=>new Uint8Array(v)[8]),[1,2,3,4,5,6,7,8]);
  assert.equal(socket.bufferedAmount,8*1928,'the header belongs to the wire budget');
  a.send('microphone-frame',{token:capture.token,delivery:capture.delivery,pcm:frame(9)});
  assert.equal(socket.sent.length,before+8,'true overload stays bounded');
  assert.equal(f.coordinator.capture,capture,'backpressure preserves a healthy granted source');
  assert.equal(socket.readyState,1);
  socket.bufferedAmount=0;a.send('microphone-frame',{token:capture.token,delivery:capture.delivery,pcm:frame(10)});
  packets=socket.sent.slice(before).filter(v=>v instanceof ArrayBuffer);
  assert.equal(new Uint8Array(packets.at(-1))[8],10,'fresh PCM resumes after draining');
  socket.bufferedAmount=8*1928-8;
  a.send('microphone-frame',{token:capture.token,delivery:capture.delivery,pcm:new ArrayBuffer(1920)});
  assert.equal(socket.sent.at(-1).byteLength,8,'compact silence uses its actual wire size');
  const full=socket.sent.length;
  a.send('microphone-frame',{token:capture.token,delivery:capture.delivery,pcm:new ArrayBuffer(1920)});
  assert.equal(socket.sent.length,full,'the exact byte boundary is inclusive, with no extra header');
  await a.request('microphone',{ref:'a',enabled:false});
  const off=socket.sent.length;socket.bufferedAmount=0;
  a.send('microphone-frame',{token:capture.token,delivery:capture.delivery,pcm:frame(11)});
  assert.equal(socket.sent.length,off,'draining cannot replay capture after explicit off');
  assert.equal(f.coordinator.capture,null);
 }finally{f.cleanup();}
});
