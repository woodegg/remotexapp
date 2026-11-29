import test from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import vm from 'node:vm';
import {RemoteXAppAudio} from './remotexapp-audio.js';
import {AudioIntentJournal} from './audio-intent-journal.js';
const turn=()=>new Promise(resolve=>setImmediate(resolve));

function fixture() {
  const f={intervals:new Map(),closedPorts:0,stops:0,contextClosed:0};let next=0;
  f.messages=[];f.workerNames=[];f.binding={service:'service',scope:'scope',login:'login'};f.workerId=webcrypto.randomUUID();
  function newPort(){
    const port={start(){},close(){f.closedPorts++;},postMessage(m){
      f.messages.push(m);if(m.request)queueMicrotask(()=>port.onmessage?.({data:{reply:m.request,value:m.op==='init'?{protocol:'pcm-s16le-48k-v1',workerProtocol:f.contractVersion??12,workerId:f.workerId,binding:f.binding}:{speaker:true}}}));
    }};
    return port;
  }
  f.env={location:{href:'https://audio.test/',origin:'https://audio.test'},crypto:webcrypto,isSecureContext:true,SharedWorker:class{constructor(_url,{name}){this.port=newPort();f.workerNames.push(name);}},MessageChannel:class{constructor(){this.port1=newPort();this.port2={close(){}};}},AudioContext:class{},AudioWorkletNode:class{},
    addEventListener(){},removeEventListener(){},setTimeout,clearTimeout,
    setInterval(fn){const id=++next;f.intervals.set(id,fn);return id;},clearInterval(id){f.intervals.delete(id);}};
  f.values=new Map();f.permission=Object.assign(new EventTarget(),{state:'granted'});
  f.env.localStorage={getItem:k=>f.values.get(k)??null,setItem:(k,v)=>f.values.set(k,v)};
  f.env.navigator={locks:{request:(_key,options,fn)=>Promise.resolve().then(fn || options)},permissions:{query:async()=>f.permission},mediaDevices:new EventTarget()};
  f.frames=[];f.workerFrames=[];f.env.document=Object.assign(new EventTarget(),{body:{append(frame){frame.isConnected=true;}},createElement(){
    const frame={isConnected:false,contexts:[],setAttribute(name){if(name==='data-remotexapp-audio-graph')f.frames.push(this);if(name==='data-remotexapp-audio-worker')f.workerFrames.push(this);},remove(){this.isConnected=false;for(const context of this.contexts)context.state='closed';}};
    frame.contentWindow={document:{},get SharedWorker(){return f.env.SharedWorker;},get AudioContext(){return class extends f.env.AudioContext{constructor(...args){super(...args);frame.contexts.push(this);}};},get AudioWorkletNode(){return f.env.AudioWorkletNode;}};
    return frame;
  }});
  f.audio=new RemoteXAppAudio({environment:f.env});
  f.attachCapture=()=>{
    f.track={onended:null,onmute:null,readyState:'live',enabled:true,stop(){f.stops++;this.readyState='ended';}};
    f.audio.stream={getTracks:()=>[f.track],getAudioTracks:()=>[f.track]};f.audio.context={state:'running',close(){f.contextClosed++;this.state='closed';return Promise.resolve();}};
  };
  f.tick=()=>{for(const fn of f.intervals.values())fn();};
  return f;
}

test('initial and replacement graphs request callback headroom without acquiring capture',async()=>{
  const f=fixture(),options=[];let captureRequests=0;
  f.env.navigator.mediaDevices.getUserMedia=async()=>{captureRequests++;throw Error('unexpected capture');};
  f.env.AudioContext=class{
    constructor(value){options.push(value);this.sampleRate=48000;this.state='running';this.audioWorklet={addModule:async()=>{}};this.destination={};}
    createGain(){return {gain:{value:1},connect(){},disconnect(){}};}
    async close(){this.state='closed';}
  };
  try{
    await f.audio.ready;
    const first=await f.audio._context();assert.equal(await f.audio._context(),first);
    first.state='closed';const replacement=await f.audio._context();assert.notEqual(replacement,first);
    assert.deepEqual(options,[{sampleRate:48000,latencyHint:.04},{sampleRate:48000,latencyHint:.04}]);
    assert.equal(f.frames[0].isConnected,false,'old graph execution realm retires');
    assert.equal(f.frames[1].isConnected,true,'replacement retains SDK execution-realm ownership');
    assert.equal(captureRequests,0,'scheduling policy cannot acquire a microphone');
  }finally{await f.audio.dispose();}
});

test('legacy playback relay preserves frame-credit identity and reset/removal fences',async()=>{
 const f=fixture(),relayed=[];try{
  await f.audio.ready;f.audio.context={state:'running'};f.audio.playback={port:{postMessage:m=>relayed.push(m)}};
  const identity={epoch:'connection-owner',slot:2,routeEpoch:'current-route',creditId:17};
  const pcm=new ArrayBuffer(3840);f.audio._message({type:'playback',...identity,pcm});
  assert.deepEqual(relayed.at(-1),{op:'frame',...identity,pcm});
  f.audio._message({type:'playback',...identity,pcm,silent:true});
  assert.deepEqual(relayed.at(-1),{op:'frame',...identity,pcm,silent:true});
  f.audio._message({type:'playback',...identity,pcm,silent:1});
  assert.deepEqual(relayed.at(-1),{op:'frame',...identity,pcm});
  f.audio._message({type:'remove-playback',...identity});assert.deepEqual(relayed.at(-1),{op:'remove',epoch:identity.epoch,slot:2,routeEpoch:identity.routeEpoch});
  f.audio._message({type:'reset-playback',epoch:'next'});assert.deepEqual(relayed.at(-1),{op:'reset',epoch:'next'});
  f.audio.context.state='suspended';f.audio._message({type:'playback',...identity,pcm});
  assert.deepEqual(f.messages.findLast(m=>m.op==='playback-credit'),{op:'playback-credit',...identity});
 }finally{f.audio.context=f.audio.playback=null;await f.audio.dispose();}
});

test('a previous audio Worker cannot satisfy the current SDK media contract',async()=>{
 const f=fixture();f.contractVersion=11;
 try{await assert.rejects(f.audio.ready,/Incompatible audio Worker assets/);assert.ok(f.workerNames[0].startsWith('remotexapp-audio-v12:'));assert.equal(f.stops,0);}
 finally{await f.audio.dispose();}
});

test('public speaker and microphone failures detach graph-owned errors while retaining scalar diagnostics',async()=>{
 for(const kind of ['speaker','microphone']){
  const f=fixture();const interest=await f.audio.acquire({id:'graph-failure',sessionGeneration:1});
  const raw=vm.runInNewContext('Object.assign(new TypeError("audio-context-module-failed"),{code:"audio-context-module-failed",status:503,unsafeOwner:{context:{}},cause:{realm:{}}})');
  const stack=raw.stack;
  if(kind==='speaker')f.audio._preparePlayback=()=>Promise.reject(raw);
  else f.audio._context=()=>Promise.reject(raw);
  try{
   const failure=await (kind==='speaker'?interest.setSpeaker(true):interest.setMicrophone(true)).then(()=>assert.fail('failed graph accepted'),error=>error);
   assert.notEqual(failure,raw,'retained public intent errors must not own the retired graph through raw frames or causes');
   assert.equal(Object.getPrototypeOf(failure),TypeError.prototype);
   for(const field of ['name','message','code','status'])assert.equal(failure[field],raw[field]);
   assert.equal(failure.stack,stack);assert.equal(failure.cause,undefined);assert.equal(failure.unsafeOwner,undefined);
   assert.equal(f.stops,0);
  }finally{await f.audio.dispose();}
 }
});

test('a retained failed public release does not expose the ownership-bearing journal error',async()=>{
 const f=fixture();const interest=await f.audio.acquire({id:'release-failure',sessionGeneration:1});
 const raw=vm.runInNewContext('Object.assign(new RangeError("intent state unavailable"),{code:"intent-state-unavailable",unsafeOwner:{port:{}}})');
 const stack=raw.stack;f.audio.journal.leave=()=>Promise.reject(raw);
 try{
  const failure=await interest.release().then(()=>assert.fail('failed journal release accepted'),error=>error);
  assert.equal(interest.released,true);assert.equal(f.audio.interests.size,0);
  assert.notEqual(failure,raw);assert.equal(Object.getPrototypeOf(failure),RangeError.prototype);
  assert.equal(failure.code,raw.code);assert.equal(failure.message,raw.message);assert.equal(failure.stack,stack);assert.equal(failure.unsafeOwner,undefined);
 }finally{await f.audio.dispose();}
});

test('cached initialization failures preserve scalar diagnostics without retaining the original owner-bearing error',async()=>{
 for(const name of ['Error','TypeError','RangeError','ReferenceError','SyntaxError','EvalError','URIError','__proto__']){
  const f=fixture();
  const raw=vm.runInNewContext('Object.assign(new TypeError("Worker confirmation rejected"),{code:"audio-worker-contract",status:409,unsafeOwner:{port:{}}})');
  raw.name=name;const stack=raw.stack;
  f.audio.worker.confirm=()=>{throw raw;};
  try{
   const failure=await f.audio.ready.then(()=>assert.fail('invalid confirmation accepted'),error=>error);
   assert.notEqual(failure,raw,'the public cached ready Promise must not retain an error created in its ownership scope');
   assert.equal(failure.name,name);assert.equal(failure.message,raw.message);
   assert.equal(failure.code,raw.code);assert.equal(failure.status,raw.status);assert.equal(failure.stack,stack);
   assert.equal(failure.unsafeOwner,undefined);
   const ErrorType={Error,TypeError,RangeError,ReferenceError,SyntaxError,EvalError,URIError};
   assert.equal(Object.getPrototypeOf(failure),Object.hasOwn(ErrorType,name)?ErrorType[name].prototype:Error.prototype);
   await turn();assert.equal(f.audio.workerExhausted,true);assert.equal(f.audio.stats.connection,'blocked');
   assert.equal(f.workerNames.length,1);assert.equal(f.stops,0);
  }finally{await f.audio.dispose();}
 }
});

test('failure diagnostics sample getters once before crossing the cached error boundary',async()=>{
 const f=fixture();let reads=0;const unsafe={port:f.audio.port};
 const raw=Object.assign(Error('Worker confirmation rejected'),{code:'audio-worker-contract'});
 Object.defineProperty(raw,'stack',{get(){reads++;return reads===1?'Scalar call-site text':unsafe;}});
 f.audio.worker.confirm=()=>{throw raw;};
 try{
  const failure=await f.audio.ready.catch(error=>error);
  assert.equal(reads,1);assert.equal(failure.stack,'Scalar call-site text');
  assert.notEqual(failure,raw);assert.equal(failure.code,'audio-worker-contract');
 }finally{await f.audio.dispose();}
});

// Model V8 raw call-site receiver retention with an explicit owner marker on
// errors created during the native callback. Deferred factories must not keep
// that receiver; the real browser controls verify the actual native port count.
function withReceiverMarkedErrors(owner,callback) {
 const OriginalError=globalThis.Error;
 globalThis.Error=function(message){return Object.assign(new OriginalError(message),{nativeReceiverOwner:owner});};
 try{return callback();}finally{globalThis.Error=OriginalError;}
}

test('retained RPC rejection diagnostics do not retain the native reply callback receiver',async()=>{
 const f=fixture();try{
  await f.audio.ready;
  const pending=f.audio._request('acquire',{ref:'denied',runtime:'app',generation:1});
  const request=f.messages.at(-1).request;
  withReceiverMarkedErrors(f.audio.port,()=>f.audio._message({reply:request,error:'Controlled RPC rejection'}));
  const failure=await pending.catch(error=>error);
  assert.equal(failure.message,'Controlled RPC rejection');assert.equal(failure.code,undefined);
  assert.equal(failure.nativeReceiverOwner,undefined);
  assert.equal(f.audio.requests.size,0);
 }finally{await f.audio.dispose();}
});

test('retained timeout diagnostics preserve init codes without retaining their timer receiver',async()=>{
 for(const op of ['init','acquire']){
  const f=fixture();try{
   await f.audio.ready;let timeout;
   f.env.setTimeout=callback=>{timeout=callback;return 1;};f.env.clearTimeout=()=>{};
   const pending=f.audio._request(op,{ref:'timeout',runtime:'app',generation:1});
   withReceiverMarkedErrors(f.audio.port,()=>timeout());
   const failure=await pending.catch(error=>error);
   assert.equal(failure.message,'Audio operation timed out');
   assert.equal(failure.code,op==='init'?'audio-worker-init-timeout':undefined);
   assert.equal(failure.nativeReceiverOwner,undefined);assert.equal(f.audio.requests.size,0);
  }finally{await f.audio.dispose();}
 }
});

test('a silently terminated worker stops capture and a click rebinds the same interest',async()=>{
  const original=Date.now;let now=1000;Date.now=()=>now;const f=fixture();
  try{await f.audio.ready;const interest=await f.audio.acquire({id:'app',sessionGeneration:1});f.attachCapture();for(let i=0;i<11;i++){now+=1000;f.tick();}
    assert.equal(f.stops,1);assert.equal(f.closedPorts,1);assert.equal(f.audio.closed,false);assert.equal(interest.released,false);
    assert.equal(f.audio.stats.connection,'failed');assert.equal(f.audio.stats.reason,'audio-worker-unresponsive');assert.equal(f.intervals.size,1);
    assert.equal(f.messages.filter(m=>m.op==='microphone').length,0);
    f.audio._preparePlayback=async()=>{};
    assert.equal((await interest.setSpeaker(true)).speaker,true);
    assert.deepEqual(f.messages.filter(m=>m.op==='acquire').map(m=>m.ref),[interest.ref,interest.ref]);
    await interest.release();
    await assert.rejects(interest.setSpeaker(true),/released/);
  }finally{Date.now=original;f.audio.dispose();}
});

test('worker errors stop capture immediately and disposal remains idempotent',async()=>{
  const f=fixture();try{await f.audio.ready;f.attachCapture();const fail=f.audio.worker.onerror;fail();fail();f.audio.dispose();
    assert.equal(f.stops,1);assert.equal(f.closedPorts,1);assert.equal(f.audio.stats.reason,'audio-worker-ended');
  }finally{f.audio.dispose();}
});

test('page suspension receives a recovery grace period before the worker watchdog acts',async()=>{
  const original=Date.now;let now=1000;Date.now=()=>now;const f=fixture();
  try{await f.audio.ready;now+=60000;f.tick();assert.ok(f.audio.port);
    for(let i=0;i<9;i++){now+=1000;f.tick();}assert.ok(f.audio.port);
    f.audio._message({type:'ping'});now+=1000;f.tick();assert.equal(f.audio.closed,false);
  }finally{Date.now=original;f.audio.dispose();}
});


test('worker replacement rejects an old interest after same-account re-login',async()=>{
  const f=fixture();try{
    const interest=await f.audio.acquire({id:'app',sessionGeneration:1});
    f.audio.worker.onerror();f.binding={...f.binding,scope:'different',login:'new-login'};
    f.audio._preparePlayback=async()=>{};
    await assert.rejects(interest.setSpeaker(true),/released|retired/);
    assert.equal(f.messages.filter(m=>m.op==='speaker').length,0);
  }finally{f.audio.dispose();}
});

test('worker rebind preserves live interests across native cookie refresh under the same principal',async()=>{
  const f=fixture();try{
    f.binding={...f.binding,login:'',principal:'same-principal'};
    const interest=await f.audio.acquire({id:'app',sessionGeneration:1});
    f.audio.worker.onerror();f.binding={...f.binding,scope:'new-native-cookie-scope'};
    await f.audio._ensureWorker();
    assert.equal(interest.released,false);assert.equal(f.audio.interests.size,1);
    assert.equal(f.messages.filter(m=>m.op==='acquire').length,2);
  }finally{await f.audio.dispose();}
});

test('worker rebind never crosses an observed principal change or missing previous correlation',async()=>{
  for(const principal of ['different-principal',undefined]){
    const f=fixture();try{
      f.binding={...f.binding,login:'',principal:'original-principal'};
      const interest=await f.audio.acquire({id:'app',sessionGeneration:1});
      f.audio.worker.onerror();f.binding={...f.binding,service:'new-service',scope:'new-scope',principal};
      await f.audio._ensureWorker();
      assert.equal(interest.released,true);assert.equal(f.audio.interests.size,0);
      assert.equal(f.messages.filter(m=>m.op==='acquire').length,1);
    }finally{await f.audio.dispose();}
  }
});


for(const kind of ['speaker','microphone']) test(`committed ${kind} off survives Worker loss while its RPC is pending`,async()=>{
  const f=fixture();
  try {
    const interest=await f.audio.acquire({id:'app',sessionGeneration:1});
    f.audio._preparePlayback=async()=>{};f.audio._context=async()=>({});
    await interest.setSpeaker(true);await interest.setMicrophone(true);
    const original=f.audio._set.bind(f.audio);let fail;
    f.audio._set=(value,type,options)=>type===kind&&!options.enabled?new Promise((resolve,reject)=>{fail=reject;}):original(value,type,options);
    const pending=(kind==='speaker'?interest.setSpeaker(false):interest.setMicrophone(false)).then(value=>({value}),error=>({error}));
    while(!fail)await turn();
    assert.equal(f.audio.journal.read('app',1,kind).enabled,false);const oldPort=f.audio.port;
    f.audio._fail('audio-worker-unresponsive');fail(Object.assign(Error('audio-worker-unresponsive'),{code:'audio-worker-unresponsive'}));
    const result=await pending;assert.equal(result.error,undefined,'an already-committed cancellation is not a failed intent when its old Worker disappears');
    assert.notEqual(f.audio.port,oldPort);assert.equal(result.value.requested[kind],false);
    assert.equal(f.audio._wanted(interest,kind),false);assert.equal(interest.released,false);
    assert.equal(f.audio.journal.read('app',1,kind).enabled,false);
    await f.audio.rebind;assert(!f.messages.some(m=>m.op===kind&&m.automatic&&m.enabled));
  } finally {await f.audio.dispose();}
});

test('a live Worker rejection of off remains an error and does not roll back the request',async()=>{
  const f=fixture();
  try {
    const interest=await f.audio.acquire({id:'app',sessionGeneration:1});f.audio._context=async()=>({});await interest.setMicrophone(true);
    const port=f.audio.port;f.audio._set=async()=>{throw Object.assign(Error('controlled-live-rejection'),{code:'controlled-live-rejection'});};
    await assert.rejects(interest.setMicrophone(false),{code:'controlled-live-rejection'});
    assert.equal(f.audio.port,port);assert.equal(f.audio.journal.read('app',1,'microphone').enabled,false);
  } finally {await f.audio.dispose();}
});

test('committed off also survives Worker loss during readiness before its set RPC',async()=>{
  const f=fixture();
  try {
    const interest=await f.audio.acquire({id:'app',sessionGeneration:1});f.audio._context=async()=>({});await interest.setMicrophone(true);
    f.audio._ensureWorker=async()=>{f.audio._closeWorker('audio-worker-unresponsive');throw Object.assign(Error('audio-worker-unresponsive'),{code:'audio-worker-unresponsive'});};
    const result=await interest.setMicrophone(false);
    assert.equal(result.requested.microphone,false);assert.equal(f.audio.journal.read('app',1,'microphone').enabled,false);
  } finally {await f.audio.dispose();}
});

for(const boundary of ['newer-local-on','newer-shared-on','release','dispose']) test(`lost off RPC cannot claim success across ${boundary}`,async()=>{
  const f=fixture();let other;
  try {
    const interest=await f.audio.acquire({id:'app',sessionGeneration:1});f.audio._preparePlayback=async()=>{};f.audio._context=async()=>({});
    await interest.setSpeaker(true);await interest.setMicrophone(true);
    const original=f.audio._set.bind(f.audio);let fail;
    f.audio._set=(value,kind,options)=>kind==='microphone'&&!options.enabled?new Promise((resolve,reject)=>{fail=reject;}):original(value,kind,options);
    const pending=interest.setMicrophone(false).then(value=>({value}),error=>({error}));while(!fail)await turn();
    if(boundary==='release')await interest.release();
    if(boundary==='dispose')await f.audio.dispose();
    if(boundary==='newer-shared-on'){other=new AudioIntentJournal(f.env,'https://audio.test');await other.publish('app',1,'microphone',true);}
    if(!f.audio.closed)f.audio._fail('audio-worker-unresponsive');
    if(boundary==='newer-local-on')await interest.setMicrophone(true);
    fail(Object.assign(Error('audio-worker-unresponsive'),{code:'audio-worker-unresponsive'}));
    const result=await pending;assert(result.error,'the retired off operation must not acknowledge a different current intent or owner');
    if(boundary==='newer-local-on')assert.equal(f.audio._wanted(interest,'microphone'),true);
    if(boundary==='newer-local-on'||boundary==='newer-shared-on')assert.equal(f.audio.journal.read('app',1,'microphone').enabled,true);
  } finally {if(other)await other.dispose();await f.audio.dispose();}
});

test('Worker loss cannot turn a failed off journal write into an accepted cancellation',async()=>{
  const f=fixture();
  try {
    const interest=await f.audio.acquire({id:'app',sessionGeneration:1});f.audio._context=async()=>({});await interest.setMicrophone(true);
    f.audio.journal.publish=async()=>{f.audio._closeWorker('audio-worker-unresponsive');throw Object.assign(Error('controlled-journal-failure'),{code:'controlled-journal-failure'});};
    await assert.rejects(interest.setMicrophone(false),{code:'controlled-journal-failure'});
  } finally {await f.audio.dispose();}
});

test('worker termination without a login header replays owned speaker/mic intent while retaining its source',async()=>{
  const f=fixture();
  try {
    f.binding={...f.binding,login:''};
    const interest=await f.audio.acquire({id:'app',sessionGeneration:1});
    f.audio._preparePlayback=async()=>{};f.audio._context=async()=>({});
    await interest.setSpeaker(true);await interest.setMicrophone(true);
    f.audio._message({type:'state',connection:'connected',connectionId:'previous',routes:[
      {runtime:'app',generation:1,speaker:true,actualSpeaker:true,mic:true,actualMic:true}
    ]});
    f.attachCapture();
    f.audio.worker.onerror();
    await f.audio.rebind;
    assert.equal(interest.released,false);
    assert.equal(f.workerNames.length,1); // Rebind a logical port, reuse the document hub.
    assert.deepEqual(f.messages.filter(m=>m.op==='speaker'&&m.automatic).map(m=>m.ref),[interest.ref]);
    assert.equal(f.messages.filter(m=>m.op==='microphone'&&m.automatic).length,1);assert.equal(f.stops,0);
    assert.equal(f.audio.stats.lastDisconnect.code,'audio-worker-ended');
  } finally { f.audio.dispose(); }
});

test('worker replacement follows the latest shared microphone request',async()=>{
  const f=fixture();
  try {
    f.binding={...f.binding,login:''};
    const interest=await f.audio.acquire({id:'app',sessionGeneration:1});
    f.audio._preparePlayback=async()=>{};
    await interest.setSpeaker(true);
    f.audio._context=async()=>({});
    await interest.setMicrophone(true);
    // Another actor commits off; the original owner must not replay that on.
    const other=new AudioIntentJournal(f.env,'https://audio.test');await other.publish('app',1,'microphone',false);await other.dispose();
    f.audio._message({type:'state',connection:'connected',routes:[
      {runtime:'app',generation:1,speaker:true,mic:false,actualSpeaker:true,actualMic:false,
        requested:{speaker:true,microphone:false}}
    ]});
    f.audio.worker.onerror();await f.audio.rebind;
    const restore=f.messages.findLast(m=>m.op==='speaker'&&m.automatic);
    assert.equal(restore.enabled,true);
    assert.equal(f.messages.filter(m=>m.op==='microphone'&&m.automatic).length,0);
    assert.equal(f.messages.filter(m=>m.op==='microphone').length,1);
  }finally{f.audio.dispose();}
});

function graphFixture() {
  const f=fixture();f.nodes=[];f.resumes=0;f.events=[];
  const context=new EventTarget();
  Object.assign(context,{state:'running',resume:async()=>{f.resumes++;context.state='running';context.dispatchEvent(new Event('statechange'));},
    close:async()=>{f.events.push('close');f.contextClosed++;context.state='closed';}});
  f.audio.context=context;
  f.audio.output={gain:{value:1},disconnect(){f.events.push('output-disconnect');}};
  f.node=()=>{
    const node={disconnected:false,closed:false,messages:[],disconnect(){this.disconnected=true;},port:{
      close(){node.closed=true;},postMessage(message){node.messages.push(message);}
    }};
    node.ack=()=>node.port.onmessage?.({data:{type:'disposed'}});f.nodes.push(node);return node;
  };
  f.attach=()=>{
    f.track={stop(){f.stops++;f.events.push('track-stop');}};
    f.audio.stream={getTracks:()=>[f.track],getAudioTracks:()=>[f.track]};f.audio.capture=f.node();
    f.audio.captureSource={disconnect(){f.events.push('source-disconnect');}};
  };
  return f;
}

test('transport delivery fencing disables a live track without retiring its source',async()=>{
  const f=graphFixture();await f.audio.ready;const interest=await f.audio.acquire({id:'app',sessionGeneration:1});await interest.setMicrophone(true);f.attach();
  f.track.readyState='live';f.track.enabled=true;f.track.muted=false;
  f.audio.stream.getAudioTracks=()=>[f.track];f.audio.captureToken='current-token';
  const source=f.audio.stream,node=f.audio.capture;
  f.audio._message({type:'capture-delivery',token:'current-token',delivery:null});
  assert.equal(f.track.enabled,false);assert.equal(f.stops,0);assert.equal(f.audio.stream,source);
  assert.deepEqual(node.messages.at(-1),{op:'delivery',delivery:null,binding:undefined,token:'current-token'});
  f.audio._message({type:'capture-delivery',token:'old-token',delivery:'old-delivery'});
  assert.equal(f.track.enabled,false);
  f.audio._message({type:'capture-delivery',token:'current-token',delivery:'fresh-delivery'});
  assert.equal(f.track.enabled,true);assert.equal(f.stops,0);assert.equal(f.audio.capture,node);
  const disposed=f.audio.dispose();node.ack();await disposed;assert.equal(f.stops,1);
});

test('audio disposal synchronously fences capture then joins terminal ACKs and context close',async()=>{
  const f=graphFixture();await f.audio.ready;f.attach();f.audio.playback=f.node();
  const oldEpoch=f.audio.captureEpoch;
  const pending=f.audio.dispose();
  assert.equal(f.audio.dispose(),pending);assert.equal(f.stops,1);
  assert.ok(f.audio.captureEpoch>oldEpoch);assert.equal(f.audio.output,null);
  assert.equal(f.contextClosed,0);assert.equal(f.nodes.every(n=>!n.disconnected),true);
  assert.ok(f.nodes.every(n=>n.messages[0].op==='dispose'));
  f.nodes[0].ack();assert.equal(f.contextClosed,0);
  f.nodes[1].ack();await pending;
  assert.equal(f.contextClosed,1);assert.equal(f.audio.retirements.size,0);
  assert.ok(f.nodes.every(n=>n.closed&&n.disconnected&&n.port.onmessage===null));
  assert.equal(f.events[0],'track-stop');assert.deepEqual(f.audio.retirementErrors,[]);
  await assert.rejects(f.audio._context(),/disposed/);
});

test('suspended capture retirement waits for the next authorized resume without resuming playback',async()=>{
  const f=graphFixture();await f.audio.ready;f.attach();const context=f.audio.context;context.state='suspended';
  f.audio._stopCapture();assert.equal(f.stops,1);assert.equal(f.resumes,0);
  assert.equal(f.audio.retirements.size,1);assert.equal(f.nodes[0].disconnected,false);
  await context.resume();f.nodes[0].ack();await Promise.resolve();
  assert.equal(f.audio.retirements.size,0);assert.equal(context.state,'running');
  await f.audio.dispose();
});

test('final suspended disposal drains only a muted graph after synchronously stopping capture',async()=>{
  const f=graphFixture();await f.audio.ready;f.attach();f.audio.playback=f.node();
  f.audio.context.state='suspended';const output=f.audio.output;
  f.audio.context.resume=async()=>{
    assert.equal(f.stops,1);assert.equal(output.gain.value,0);f.resumes++;
  };
  const done=f.audio.dispose();assert.equal(f.resumes,1);
  f.nodes.forEach(n=>n.ack());await done;assert.equal(f.contextClosed,1);
});

test('missing terminal ACK is bounded, closes the context and reports incomplete retirement',async()=>{
  const f=graphFixture();await f.audio.ready;f.audio.playback=f.node();
  const timers=[];f.audio.env.setTimeout=fn=>{timers.push(fn);return timers.length;};f.audio.env.clearTimeout=()=>{};
  const done=f.audio.dispose();timers.forEach(fn=>fn());
  await assert.rejects(done,/retirement incomplete/);
  assert.equal(f.contextClosed,1);assert.equal(f.nodes[0].closed,true);
  assert.equal(f.audio.dispose(),done);
});

test('late microphone permission after disposal stops the track without creating a processor',async()=>{
  const f=graphFixture();await f.audio.ready;let granted;
  f.audio._context=async()=>f.audio.context;
  f.audio.env.navigator.mediaDevices.getUserMedia=()=>new Promise(r=>{granted=r;});
  const interest=await f.audio.acquire({id:'app',sessionGeneration:1});await interest.setMicrophone(true);
  const capture=f.audio._startCapture('old',{runtime:'app',generation:1,automatic:true});await turn();
  await f.audio.dispose();granted({getTracks:()=>[{stop(){f.stops++;}}]});await capture;
  assert.equal(f.stops,1);assert.equal(f.nodes.length,0);assert.equal(f.audio.stream,null);
});

test('direct audio logout fences all handles immediately and awaits native retirement',async()=>{
  const f=graphFixture();await f.audio.ready;
  const interest=await f.audio.acquire({id:'app',sessionGeneration:1});f.attach();
  const done=f.audio.logout();assert.equal(f.stops,1);assert.equal(interest.released,true);
  assert.equal(f.audio.logout(),done);
  await assert.rejects(interest.setMicrophone(true),/released/);
  await assert.rejects(f.audio.acquire({id:'app',sessionGeneration:1}),/logging out/);
  f.nodes[0].ack();await done;assert.equal(f.contextClosed,1);
});

test('capture retirement pauses its ACK deadline while suspended, final disposal bounds a blocked resume',async()=>{
  const f=graphFixture();await f.audio.ready;f.attach();const context=f.audio.context;
  const timers=new Map();let next=0;
  f.audio.env.setTimeout=fn=>{timers.set(++next,fn);return next;};
  f.audio.env.clearTimeout=id=>timers.delete(id);
  f.audio._stopCapture();assert.equal(timers.size,1);
  context.state='suspended';context.dispatchEvent(new Event('statechange'));
  assert.equal(timers.size,0);assert.equal(f.resumes,0);
  context.resume=()=>new Promise(()=>{});
  const done=f.audio.dispose();await turn();assert.equal(timers.size,2); // ACK deadline plus one native resume observation.
  for(const fn of timers.values())fn();
  await assert.rejects(done,/retirement incomplete/);
  assert.equal(f.contextClosed,1);assert.equal(f.audio.retirements.size,0);
});

test('disposal during Worklet loading retires the owned realm and fences late activation',async()=>{
  const f=fixture();await f.audio.ready;let loaded,constructed=0;
  f.audio.env.AudioContext=class {
    constructor(){this.sampleRate=48000;this.state='running';this.audioWorklet={addModule:()=>new Promise(resolve=>{loaded=resolve;})};}
    createGain(){return {gain:{value:1},connect(){},disconnect(){}};}
    async resume(){}
    async close(){f.contextClosed++;this.state='closed';}
  };
  f.audio.env.AudioWorkletNode=class {constructor(){constructed++;}};
  const interest=await f.audio.acquire({id:'app',sessionGeneration:1});
  const activation=interest.setSpeaker(true),rejected=assert.rejects(activation,/retired/);
  await f.audio.dispose();assert.equal(f.frames.filter(frame=>frame.isConnected).length,0);
  assert.equal(f.audio.contextOps.contexts.size,0);loaded();
  await rejected;
  assert.equal(constructed,0);assert.equal(f.contextClosed,1);assert.equal(interest.released,true);
});

test('disposal bounds an unresolved native close and late completion releases its Context record',async()=>{
 const f=graphFixture();await f.audio.ready;f.audio.playback=f.node();let closed,calls=0;
 const context=f.audio.context;
 context.close=()=>{calls++;return new Promise(resolve=>{closed=()=>{context.state='closed';resolve();};});};
 f.audio.env.setTimeout=(fn,ms)=>setTimeout(fn,ms===3000?25:ms);
 const done=f.audio.dispose();f.nodes[0].ack();await assert.rejects(done,/audio-context-close-timeout/);
 assert.equal(calls,1);assert.equal(f.audio.closed,true);assert.equal(f.audio.contextOps.contexts.size,1);
 assert.equal(f.audio.dispose(),done);closed();await turn();assert.equal(f.audio.contextOps.contexts.size,0);
});

test('retained released audio handles detach logical ports without closing a live peer',async()=>{
  const f=fixture();
  try {
    const retired=await f.audio.acquire({id:'app',sessionGeneration:1});
    const peer=await f.audio.acquire({id:'other',sessionGeneration:1});
    f.audio._preparePlayback=async()=>{};
    await retired.setSpeaker(true);
    const port=f.audio.port;
    await retired.release();
    assert.equal(Object.getOwnPropertySymbols(retired).some(key=>retired[key]===port),false);
    assert.deepEqual(retired.applied,{});
    assert.equal(f.audio.port,port);
    assert.equal(f.closedPorts,0);
    assert.equal((await peer.setSpeaker(true)).speaker,true);
  }finally{await f.audio.dispose();}
});

for(const boundary of ['dispose','logout','runtime'])test(`retained audio handle detaches its port at ${boundary}`,async()=>{
  const f=fixture();
  try {
    const interest=await f.audio.acquire({id:'app',sessionGeneration:1});
    f.audio._preparePlayback=async()=>{};
    await interest.setSpeaker(true);
    const port=f.audio.port;
    if(boundary==='runtime')f.audio._retireRuntime('app',1);
    else await f.audio[boundary]();
    assert.equal(interest.released,true);
    assert.equal(Object.getOwnPropertySymbols(interest).some(key=>interest[key]===port),false);
    assert.deepEqual(interest.applied,{});
    await assert.rejects(interest.setSpeaker(true),/released/);
  }finally{await f.audio.dispose();}
});

test('late explicit audio result cannot reattach a released handle to its port',async()=>{
  const f=fixture();
  try {
    const interest=await f.audio.acquire({id:'app',sessionGeneration:1});
    f.audio._preparePlayback=async()=>{};
    let settle;
    f.audio._set=()=>new Promise(resolve=>{settle=resolve;});
    const pending=interest.setSpeaker(true);
    const rejected=assert.rejects(pending,/retired/);
    while(!settle)await turn();
    await interest.release();
    settle({speaker:true});await rejected;
    assert.deepEqual(interest.applied,{});
  }finally{await f.audio.dispose();}
});

test('late automatic replay cannot reattach a disposed handle or continue to microphone',async()=>{
  const f=fixture();
  try {
    const interest=await f.audio.acquire({id:'app',sessionGeneration:1});
    f.audio._preparePlayback=async()=>{};f.audio._context=async()=>({});
    await interest.setSpeaker(true);await interest.setMicrophone(true);
    interest.applied={};let settle,calls=0;
    f.audio._set=()=>{calls++;return new Promise(resolve=>{settle=resolve;});};
    const pending=f.audio._replayInterest(interest);
    while(!settle)await turn();
    await f.audio.dispose();settle({speaker:true});await pending;
    assert.equal(calls,1);
    assert.deepEqual(interest.applied,{});
  }finally{await f.audio.dispose();}
});

test('document freeze stops its actual capture before handing off while retaining requested intent',async()=>{
  const f=fixture();
  try {
    const interest=await f.audio.acquire({id:'app',sessionGeneration:1});
    f.audio._context=async()=>({});await interest.setMicrophone(true);
    f.attachCapture();f.audio.captureToken='frozen-owner';
    f.audio._suspend();
    assert.equal(f.stops,1);
    assert.equal(f.audio.stream,null);
    assert.equal(f.track.readyState,'ended');
    assert.equal(interest.released,false);
    assert.equal(f.audio._wanted(interest,'microphone'),true);
    assert.equal(f.messages.findLast(m=>m.op==='capture-failed').reason,'microphone-owner-suspended');
    assert.equal(f.messages.at(-1).op,'suspend');
  }finally{await f.audio.dispose();}
});


test('foreign-realm playback diagnostics are copied before controller retention and public observation',async()=>{
  const f=graphFixture();await f.audio.ready;
  f.audio.graphRealm={node:()=>Object.assign(f.node(),{connect(){}}),retire(){this.retired=true;}};
  f.audio._context=async()=>f.audio.context;
  const interest=await f.audio.acquire({id:'app',sessionGeneration:1});
  let observed;f.audio.addEventListener('statechange',e=>{observed=e.detail;});
  try {
    await interest.setSpeaker(true);
    const foreign=vm.runInNewContext("({type:'stats',underrunBlocks:2,droppedFrames:3,peak:0.4,queuedFrames:1})");
    assert.notEqual(Object.getPrototypeOf(foreign),Object.prototype);
    f.audio.playback.port.onmessage({data:foreign});
    assert.notEqual(f.audio.playbackStats,foreign,'a retained diagnostic must not retain the child realm through its object shape');
    assert.equal(Object.getPrototypeOf(f.audio.playbackStats),Object.prototype);
    assert.equal(observed.playback,f.audio.playbackStats);
    assert.deepEqual(observed.playback,{...foreign});
    const receipt=observed.playback,disposed=f.audio.dispose();f.nodes.forEach(node=>node.ack());await disposed;
    assert.equal(Object.getPrototypeOf(receipt),Object.prototype,'a retained public receipt must also be parent-owned');
  } finally {const disposed=f.audio.dispose();f.nodes.forEach(node=>node.ack());await disposed;}
});
