// Actual coordinator replay; no browser/device timing or release qualification.
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../../../',import.meta.url));
const path='cmd/remotexappd/web/sdk/audio-coordinator.js';
const baselineCommit='f73477b21f36e9eefab09bd68bd0a892284c62a1';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const baseline=execFileSync('git',['show',`${baselineCommit}:${path}`],{cwd:root});
assert.equal(sha(baseline),'4f04e888dc9abda6d2113099899ef3c8eb3e96b6912bee05b37e64c83e44416f');
const candidate=readFileSync(root+path),cases={};
for(const [name,bytes] of [['oldest-only',baseline],['explicit-silence-first',candidate]]){
 const {AudioCoordinator}=await import('data:text/javascript;base64,'+bytes.toString('base64'));
 cases[name]={};
 for(const queuedSilence of [false,true]){
  let identity=0;const delivered=[];
  const c=new AudioCoordinator({crypto:{randomUUID:()=>String(++identity)},setInterval:()=>0,performance:{now:()=>0}});
  const port={start(){},postMessage(m){if(m.type==='playback')delivered.push({slot:m.slot,value:new Int16Array(m.pcm)[0]});}};
  c.add(port);const peer=c.ports.get(port);peer.ready=true;peer.credits=peer.creditLimit=16;c.player=peer;c.connection='current';
  for(let slot=1;slot<=2;slot++)c.routes.set(String(slot),{slot,speaker:true,actualSpeaker:true,domain:'current',speakerRevision:1});
  const packet=(slot,n,silent=false)=>{const data=new ArrayBuffer(silent?8:3848);new Uint8Array(data).set([1,1,slot,silent?1:0]);if(!silent)new Int16Array(data,8).fill(n);return data;};
  for(let n=1;n<=8;n++)c._speaker(packet(1,n));
  for(let n=0;n<8;n++)c._speaker(packet(2,0,true));
  c._speaker(packet(1,9));
  if(queuedSilence){for(let n=0;n<7;n++)c._speaker(packet(2,0,true));c._speaker(packet(1,10));}
  else{for(let n=10;n<=16;n++)c._speaker(packet(1,n));c._speaker(packet(2,0,true));}
  const pending=c.playbackPending.length;
  assert.equal(pending,8);assert.equal(c.dropped,1);
  for(let n=0;n<8;n++){
   const state=peer.playbackSlots.get(1);
   c.receive(peer,{op:'playback-credit',epoch:peer.playbackEpoch,slot:1,routeEpoch:state.epoch,creditId:state.inflight.values().next().value});
  }
  const order=delivered.filter(m=>m.slot===1).map(m=>m.value);
  const expected=Array.from({length:queuedSilence?10:16},(_,i)=>i+1);
  assert.deepEqual(order,name==='oldest-only'?expected.filter(n=>n!==9):expected);
  cases[name][queuedSilence?'queued-silence':'incoming-silence']={audibleRouteOrder:order,unsentAtPressure:pending,totalDroppedWholeFrames:c.dropped,audibleFramesLost:expected.length-order.length,quietRouteOutstanding:peer.playbackSlots.get(2).inflight.size};
 }
}
const result={experiment:'P29',outcome:'pending',status:'Hash-verified actual coordinator replay preserves active sound when explicit silent frames can be discarded instead. Native default/fault/resource/long qualification pending.',
 primaryVariable:'At the same eight-frame unsent capacity, discard oldest declared compact silence (or incoming silence if all pending frames are sound), otherwise retain oldest whole-frame overload policy.',
 baselineCommit,baselineSourceSHA256:sha(baseline),candidateSourceSHA256:sha(candidate),harnessSHA256:sha(readFileSync(fileURLToPath(import.meta.url))),cases,
 limits:['Production source replay; no browser, Pulse, scheduler or network.',
 'Diagnostic native observations motivate this independent case but do not qualify this new source.',
 'No larger buffer, age, priming, protocol, permission, capture or Context-latency change. All-sound overload can still drop PCM.']};
const text=JSON.stringify(result,null,2)+'\n';if(process.argv[2])writeFileSync(process.argv[2],text);else process.stdout.write(text);
