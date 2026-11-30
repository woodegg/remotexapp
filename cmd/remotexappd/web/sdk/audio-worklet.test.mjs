import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('./audio-worklet.js',import.meta.url),'utf8');
function worklet(name){const classes=new Map();class AudioWorkletProcessor{constructor(){this.messages=[];this.port={postMessage:m=>this.messages.push(m)};}}const context={AudioWorkletProcessor,registerProcessor:(name,Class)=>classes.set(name,Class),Float32Array,Int16Array,ArrayBuffer,Math,Map};vm.runInNewContext(source,context);return new(classes.get(name))();}
function run(processor,input,channels=2){const output=Array.from({length:channels},()=>new Float32Array(128));processor.process(input,[output]);return output;}
function frames(port,data){for(let i=0;i<8;i++)port.onmessage({data});}

test('declared silence keeps its timed credits without reading or retaining PCM samples',()=>{
 const p=worklet('remotexapp-playback-v1');
 for(let id=1;id<=8;id++)p.port.onmessage({data:{op:'frame',slot:1,routeEpoch:'quiet',creditId:id,silent:true,pcm:new ArrayBuffer(3840)}});
 let reads=0;
 for(const frame of p.streams.get(1).queue){
  if(frame.samples)frame.samples=new Proxy(frame.samples,{get(target,key){if(/^\d+$/.test(String(key)))reads++;return Reflect.get(target,key,target);}});
 }
 for(let block=0;block<59;block++)assert.ok(run(p,[]).every(c=>c.every(v=>v===0)));
 assert.equal(p.messages.filter(m=>m.type==='credit').length,7,'silence consumes its real duration before returning credit');
 assert.equal(reads,0,'validated compact silence needs no per-sample mixing');
 assert.ok(p.streams.get(1).queue.every(frame=>frame.samples===null),'queued silence retains metadata rather than a PCM view');
 run(p,[]);
 assert.equal(p.messages.filter(m=>m.type==='credit').length,8);
 assert.equal(p.underruns,0,'eight complete packets end on a quantum boundary');
 run(p,[]);assert.equal(p.underruns,1);
});

test('compact silence followed by sound preserves the packet boundary and legacy PCM behavior',()=>{
 for(const hint of [true,undefined]){
  const p=worklet('remotexapp-playback-v1');
  p.port.onmessage({data:{op:'frame',slot:1,creditId:1,silent:hint,pcm:new ArrayBuffer(3840)}});
  for(let id=2;id<=8;id++)p.port.onmessage({data:{op:'frame',slot:1,creditId:id,pcm:new Int16Array(1920).fill(8192).buffer}});
  let index=0;
  for(let block=0;block<61;block++)for(const v of run(p,[])[0]){
   assert.equal(v,index<960?0:index<7680 ? .25 : 0);index++;
  }
  assert.equal(p.messages.filter(m=>m.type==='credit').length,8);
 }
});

test('packet-span rendering crosses silence and sound in a large mono quantum',()=>{
 const p=worklet('remotexapp-playback-v1');
 for(let id=1;id<=8;id++)p.port.onmessage({data:{op:'frame',slot:1,creditId:id,silent:id%2===1,pcm:new Int16Array(1920).fill(id%2===1?0:8192).buffer}});
 const output=[new Float32Array(2048)];assert.equal(p.process([],[output]),true);
 for(let i=0;i<2048;i++)assert.equal(output[0][i],i>=960&&i<1920 ? .25 : 0);
 assert.equal(p.messages.filter(m=>m.type==='credit').length,2);
 assert.equal(p.streams.get(1).offset,128);
 const tail=[new Float32Array(1792)];p.process([],[tail]);
 for(let i=0;i<1792;i++)assert.equal(tail[0][i],i<832?0:.25);
 assert.equal(p.messages.filter(m=>m.type==='credit').length,4);assert.equal(p.underruns,0);
});

test('playback credits identify each consumed or removed frame and fence a reused slot',()=>{
 const p=worklet('remotexapp-playback-v1');p.port.onmessage({data:{op:'reset',epoch:'current'}});
 const packet=(routeEpoch,creditId,value)=>({op:'frame',epoch:'current',slot:1,routeEpoch,creditId,pcm:new Int16Array(1920).fill(value).buffer});
 for(let id=1;id<=8;id++)p.port.onmessage({data:packet('old-route',id,1000)});
 for(let n=0;n<8;n++)run(p,[]);
 p.port.onmessage({data:{op:'remove',epoch:'current',slot:1,routeEpoch:'old-route'}});
 assert.deepEqual(p.messages.filter(m=>m.type==='credit').map(m=>[m.epoch,m.slot,m.routeEpoch,m.creditId]),[
  ...Array.from({length:8},(_,i)=>['current',1,'old-route',i+1])]);
 for(let id=1;id<=8;id++)p.port.onmessage({data:packet('new-route',id,2000)});
 p.port.onmessage({data:{op:'remove',epoch:'current',slot:1,routeEpoch:'old-route'}});
 assert.equal(p.streams.get(1).queue.length,8);assert.equal(run(p,[])[0][0],2000/32768);
 p.port.onmessage({data:{op:'reset',epoch:'next'}});
 p.port.onmessage({data:packet('old-route',4,1000)});assert.equal(p.streams.size,0,'legacy relay frames also respect the current global reset');
});

test('playback overflow preserves the partially rendered frame and drops one complete older packet',()=>{
 const p=worklet('remotexapp-playback-v1');
 const packet=n=>new Int16Array(1920).fill(n*1000);
 for(let n=1;n<=8;n++)p.port.onmessage({data:{op:'frame',slot:1,pcm:packet(n).buffer}});
 assert.ok(run(p,[])[0].every(value=>value===1000/32768));
 p.port.onmessage({data:{op:'frame',slot:1,pcm:packet(9).buffer}});
 assert.equal(p.dropped,1);assert.equal(p.streams.get(1).queue.length,8);
 // 832 remaining samples of the first packet, then complete packets 3–9.
 // Losing the unfinished first packet splices at an arbitrary render quantum.
 let index=0;
 for(let quantum=0;quantum<59;quantum++){
  const out=run(p,[]);
  for(let i=0;i<128;i++,index++){
   const expected=(index<832?1000:3000+Math.floor((index-832)/960)*1000)/32768;
   assert.equal(out[0][i],expected,`sample ${index}`);assert.equal(out[1][i],expected);
  }
 }
 assert.equal(p.streams.get(1).queue.length,0);
 assert.equal(p.messages.filter(m=>m.type==='credit').length,9);
});

test('playback overflow before rendering still discards the oldest complete head',()=>{
 const p=worklet('remotexapp-playback-v1');
 for(let n=1;n<=9;n++)p.port.onmessage({data:{op:'frame',slot:1,pcm:new Int16Array(1920).fill(n*1000).buffer}});
 assert.equal(p.dropped,1);assert.equal(p.streams.get(1).queue.length,8);
 assert.ok(run(p,[])[0].every(value=>value===2000/32768));
 assert.equal(p.messages.filter(m=>m.type==='credit').length,1);
});
test('playback preserves stereo samples, clips mixed streams and bounds queues',()=>{
 const p=worklet('remotexapp-playback-v1');const frame=new Int16Array(1920);for(let i=0;i<960;i++){frame[2*i]=16384;frame[2*i+1]=-8192;}
 frames(p.port,{op:'frame',slot:1,pcm:frame.buffer});const out=run(p,[]);assert.equal(out[0][0],.5);assert.equal(out[1][0],-.25);
 for(let i=0;i<100;i++)p.port.onmessage({data:{op:'frame',slot:1,pcm:frame.buffer}});assert.equal(p.streams.get(1).queue.length,8);assert.equal(p.dropped,100);
 for(let slot=2;slot<=8;slot++)frames(p.port,{op:'frame',slot,pcm:frame.buffer});const mixed=run(p,[]);assert.equal(mixed[0][0],1);assert.equal(mixed[1][0],-1);
 p.port.onmessage({data:{op:'reset'}});assert.equal(p.streams.size,0);assert.ok(run(p,[]).every(c=>c.every(v=>v===0)));
});
test('removing one speaker does not mute the other; short or unknown payloads cannot enter',()=>{
 const p=worklet('remotexapp-playback-v1');const frame=new Int16Array(1920).fill(8192);for(const slot of [1,2])frames(p.port,{op:'frame',slot,pcm:frame.buffer});
 p.port.onmessage({data:{op:'frame',slot:3,pcm:new ArrayBuffer(2)}});p.port.onmessage({data:{op:'frame',slot:9,pcm:frame.buffer}});p.port.onmessage({data:{op:'remove',slot:1}});
 assert.equal(p.streams.size,1);assert.equal(run(p,[])[0][0],.25);
});
test('mic emits complete 20 ms frames, bounds credits and never monitors locally',()=>{
 const p=worklet('remotexapp-capture-v1');const input=[new Float32Array(128).fill(.25)];
 for(let i=0;i<20;i++)run(p,[input],1);
 assert.equal(p.messages.length,0);
 p.port.onmessage({data:{op:'delivery',delivery:'lease-a'}});
 for(let i=0;i<7;i++)assert.ok(run(p,[input],1)[0].every(v=>v===0));assert.equal(p.messages.filter(m=>m.type==='pcm').length,0);
 run(p,[input],1);let packets=p.messages.filter(m=>m.type==='pcm');assert.equal(packets.length,1);assert.equal(packets[0].pcm.byteLength,1920);assert.equal(packets[0].delivery,'lease-a');assert.equal(new Int16Array(packets[0].pcm)[0],8192);
 for(let i=0;i<1000;i++)run(p,[input],1);packets=p.messages.filter(m=>m.type==='pcm');assert.equal(packets.length,8);assert.ok(p.dropped>0);
 p.port.onmessage({data:{op:'credit'}});for(let i=0;i<8;i++)run(p,[input],1);assert.equal(p.messages.filter(m=>m.type==='pcm').length,9);
});

test('capture mixes indexed channels without creating a channel iterator per sample',()=>{
 for(const count of [1,2,4]){
  const p=worklet('remotexapp-capture-v1');let iterations=0;
  const channels=Array.from({length:count},(_,channel)=>Float32Array.from({length:128},(_,i)=>
   i%11===0?NaN:i%7===0?-2:(i%5-2)*.4+channel*.1));
  channels[Symbol.iterator]=function(){iterations++;return Array.prototype[Symbol.iterator].call(this);};
  p.port.onmessage({data:{op:'delivery',delivery:'current'}});
  for(let block=0;block<15;block++)assert.ok(run(p,[channels],1)[0].every(v=>v===0));
  const packets=p.messages.filter(m=>m.type==='pcm');assert.equal(packets.length,2);
  for(let frame=0;frame<2;frame++){
   const pcm=new Int16Array(packets[frame].pcm);
   for(let n=0;n<960;n++){
    const i=(frame*960+n)%128;let mixed=0;
    for(let channel=0;channel<count;channel++)mixed+=channels[channel][i]||0;
    mixed=Math.max(-1,Math.min(1,mixed/count));
    assert.equal(pcm[n],Math.round(mixed*(mixed<0?32768:32767)));
   }
  }
  assert.equal(iterations,0,'capture must not request per-sample channel iterators');
 }
});

test('resumed microphone delivery discards the partial old frame',()=>{
 const p=worklet('remotexapp-capture-v1');
 const old=[new Float32Array(128).fill(.5)],fresh=[new Float32Array(128).fill(.25)];
 p.port.onmessage({data:{op:'delivery',delivery:'old'}});
 for(let i=0;i<7;i++)run(p,[old],1);
 p.port.onmessage({data:{op:'delivery',delivery:null}});
 for(let i=0;i<20;i++)run(p,[old],1);
 p.port.onmessage({data:{op:'delivery',delivery:'fresh'}});
 for(let i=0;i<8;i++)run(p,[fresh],1);
 const packets=p.messages.filter(m=>m.type==='pcm');assert.equal(packets.length,1);assert.equal(packets[0].delivery,'fresh');
 assert.ok(new Int16Array(packets[0].pcm).every(sample=>sample===8192));
});

for (const name of ['playback','capture']) test(`${name} terminal retirement drops state, acknowledges once and stops processing`,()=>{
 const p=worklet(`remotexapp-${name}-v1`);
 if(name==='playback')p.port.onmessage({data:{op:'frame',slot:1,pcm:new Int16Array(1920).fill(8192).buffer}});
 else {p.port.onmessage({data:{op:'delivery',delivery:'old'}});run(p,[[new Float32Array(128).fill(.5)]],1);}
 p.port.onmessage({data:{op:'dispose'}});
 // No later credit/frame/delivery can resurrect a terminal processor.
 p.port.onmessage({data:{op:'delivery',delivery:'new'}});
 p.port.onmessage({data:{op:'frame',slot:1,pcm:new Int16Array(1920).fill(8192).buffer}});
 const output=[new Float32Array(128).fill(1)];
 assert.equal(p.process([[new Float32Array(128).fill(.5)]],[output]),false);
 assert.ok(output[0].every(v=>v===0));
 assert.deepEqual(p.messages.filter(m=>m.type==='disposed').map(m=>m.type),['disposed']);
 assert.equal(p.process([],[]),false);
 assert.equal(p.messages.filter(m=>m.type==='disposed').length,1);
 if(name==='playback')assert.equal(p.streams.size,0);
 else {assert.equal(p.frame,null);assert.equal(p.delivery,null);assert.equal(p.offset,0);}
});

test('playback data and credits use the media port while control and retirement stay local',()=>{
 const p=worklet('remotexapp-playback-v1'),media={messages:[],start(){},close(){this.closed=true;},postMessage(m){this.messages.push(m);}};
 p.port.onmessage({data:{op:'media-bind',binding:'bound',port:media}});
 media.onmessage({data:{op:'reset',epoch:'current'}});
 const frame=new Int16Array(1920).fill(8192);
 frames(media,{op:'frame',slot:1,epoch:'current',pcm:frame.buffer});
 for(let i=0;i<8;i++)assert.equal(run(p,[])[0][0],.25);
 assert.equal(media.messages.filter(m=>m.type==='credit').length,1);
 assert.equal(media.messages[0].binding,'bound');assert.equal(media.messages[0].epoch,'current');
 assert.equal(p.messages.filter(m=>m.type==='credit').length,0);
 p.port.onmessage({data:{op:'dispose'}});assert.equal(p.process([],[[new Float32Array(128)]]),false);
 assert.equal(media.closed,true);assert.ok(p.messages.some(m=>m.type==='disposed'));
});

test('playback media replacement fences stale frames and old reset credits',()=>{
 const p=worklet('remotexapp-playback-v1'),make=()=>({messages:[],start(){},close(){this.closed=true;},postMessage(m){this.messages.push(m);}}),old=make(),next=make();
 p.port.onmessage({data:{op:'media-bind',binding:'old',port:old}});const oldCallback=old.onmessage;
 old.onmessage({data:{op:'reset',epoch:'old-epoch'}});old.onmessage({data:{op:'frame',slot:1,epoch:'old-epoch',pcm:new Int16Array(1920).fill(16384).buffer}});
 p.port.onmessage({data:{op:'media-bind',binding:'next',port:next}});assert.equal(old.closed,true);
 next.onmessage({data:{op:'reset',epoch:'new-epoch'}});
 oldCallback({data:{op:'frame',slot:1,epoch:'old-epoch',pcm:new Int16Array(1920).fill(16384).buffer}});
 next.onmessage({data:{op:'frame',slot:1,epoch:'old-epoch',pcm:new Int16Array(1920).fill(16384).buffer}});
 assert.ok(run(p,[])[0].every(v=>v===0));assert.equal(next.messages.length,0);
 frames(next,{op:'frame',slot:1,epoch:'new-epoch',pcm:new Int16Array(1920).fill(8192).buffer});
 assert.equal(run(p,[])[0][0],.25);
});

test('malformed playback binding or media data cannot disrupt a current processor',()=>{
 const p=worklet('remotexapp-playback-v1'),media={messages:[],start(){},close(){this.closed=true;},postMessage(m){this.messages.push(m);}};
 for(const data of [null,{op:'media-bind',binding:'',port:media},{op:'media-bind',binding:'bad',port:{close:'not-callable'}}])assert.doesNotThrow(()=>p.port.onmessage({data}));
 p.port.onmessage({data:{op:'media-bind',binding:'valid',port:media}});
 media.onmessage({data:{op:'reset',epoch:'current'}});
 for(const data of [null,{}, {op:'reset',epoch:null},{op:'frame',epoch:'wrong'}])assert.doesNotThrow(()=>media.onmessage({data}));
 p.port.onmessage({data:{op:'media-unbind',binding:'old'}});assert.equal(p.media.port,media);
 frames(media,{op:'frame',slot:1,epoch:'current',pcm:new Int16Array(1920).fill(8192).buffer});assert.equal(run(p,[])[0][0],.25);
 p.port.onmessage({data:{op:'media-unbind',binding:'valid'}});assert.equal(media.closed,true);assert.equal(p.streams.size,0);
});

test('capture media bypasses the document and bounds current-delivery credits without sidetone',()=>{
 const p=worklet('remotexapp-capture-v1'),media={messages:[],start(){},close(){this.closed=true;},postMessage(m){this.messages.push(m);}},input=[new Float32Array(128).fill(.25)];
 p.port.onmessage({data:{op:'media-bind',binding:'capture-a',token:'token-a',port:media}});
 p.port.onmessage({data:{op:'delivery',binding:'capture-a',token:'token-a',delivery:'delivery-a'}});
 assert.ok(media.messages.some(m=>m.type==='delivery-ready'&&m.delivery==='delivery-a'&&m.token==='token-a'));
 for(let i=0;i<100;i++)assert.ok(run(p,[input],1)[0].every(v=>v===0));
 assert.equal(media.messages.filter(m=>m.type==='pcm').length,8);
 assert.equal(p.messages.filter(m=>m.type==='pcm'||m.type==='delivery-ready').length,0);
 for(const data of [{type:'credit',binding:'old',token:'token-a',delivery:'delivery-a'},{type:'credit',binding:'capture-a',token:'old',delivery:'delivery-a'},{type:'credit',binding:'capture-a',token:'token-a',delivery:'old'}])media.onmessage({data});
 assert.equal(p.credits,0);
 media.onmessage({data:{type:'credit',binding:'capture-a',token:'token-a',delivery:'delivery-a'}});
 for(let i=0;i<8;i++)run(p,[input],1);assert.equal(media.messages.filter(m=>m.type==='pcm').length,9);
 assert.ok(media.messages.filter(m=>m.type==='pcm').every(m=>m.binding==='capture-a'&&m.token==='token-a'));
});

test('capture media rebind and retirement discard stale deliveries and close both old and terminal ports',()=>{
 const p=worklet('remotexapp-capture-v1'),make=()=>({messages:[],start(){},close(){this.closed=true;},postMessage(m){this.messages.push(m);}}),old=make(),fresh=make();
 p.port.onmessage({data:{op:'media-bind',binding:'old',token:'old-token',port:old}});
 const callback=old.onmessage;p.port.onmessage({data:{op:'delivery',binding:'old',token:'old-token',delivery:'old-delivery'}});
 for(let i=0;i<7;i++)run(p,[[new Float32Array(128).fill(.5)]],1);
 p.port.onmessage({data:{op:'media-bind',binding:'fresh',token:'fresh-token',port:fresh}});assert.equal(old.closed,true);
 p.port.onmessage({data:{op:'delivery',binding:'old',token:'old-token',delivery:'old-delivery'}});assert.equal(p.delivery,null);
 p.port.onmessage({data:{op:'delivery',binding:'fresh',token:'fresh-token',delivery:'fresh-delivery'}});
 callback({data:{type:'credit',binding:'old',token:'old-token',delivery:'old-delivery'}});
 for(let i=0;i<8;i++)run(p,[[new Float32Array(128).fill(.25)]],1);
 assert.ok(new Int16Array(fresh.messages.find(m=>m.type==='pcm').pcm).every(v=>v===8192));
 p.port.onmessage({data:{op:'dispose'}});assert.equal(fresh.closed,true);assert.equal(p.process([],[[new Float32Array(128)]]),false);
 assert.ok(p.messages.some(m=>m.type==='disposed'));assert.equal(p.delivery,null);
});

test('capture reports sustained credit starvation in existing stats without adding heartbeat messages',()=>{
 const p=worklet('remotexapp-capture-v1'),media={messages:[],start(){},close(){},postMessage(m){this.messages.push(m);}};
 p.port.onmessage({data:{op:'media-bind',binding:'bound',token:'token',port:media}});
 p.port.onmessage({data:{op:'delivery',binding:'bound',token:'token',delivery:'delivery'}});
 for(let i=0;i<1500;i++)run(p,[[new Float32Array(128).fill(.25)]],1);
 const stats=p.messages.filter(m=>m.type==='stats').at(-1);
 assert.ok(stats.starvedFrames>=150);assert.equal(stats.binding,'bound');assert.equal(stats.token,'token');
 assert.equal(media.messages.filter(m=>m.type==='pcm').length,8);
});
