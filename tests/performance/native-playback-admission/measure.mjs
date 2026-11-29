// Paired actual coordinator source; deterministic admission, not native quality.
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../../../',import.meta.url));
const path='cmd/remotexappd/web/sdk/audio-coordinator.js';
const baselineCommit='3d26a20d72204f8e46a9a552a5a7903f17d8dee5';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const baseline=execFileSync('git',['show',`${baselineCommit}:${path}`],{cwd:root});
assert.equal(sha(baseline),'7a2144abc7f145f782fd38e079f7305bc445ba60fd3e8b0e7f2903f823151856');
const candidate=readFileSync(root+path),cases={};
for(const [name,bytes] of [['enqueue-before-admission',baseline],['admit-before-enqueue',candidate]]){
 const {AudioCoordinator}=await import('data:text/javascript;base64,'+bytes.toString('base64'));
 let identity=0;const delivered=[];
 const c=new AudioCoordinator({crypto:{randomUUID:()=>String(++identity)},setInterval:()=>0,performance:{now:()=>0}});
 const port={start(){},postMessage(m){if(m.type==='playback')delivered.push({slot:m.slot,value:new Int16Array(m.pcm)[0]});}};
 c.add(port);const peer=c.ports.get(port);peer.ready=true;peer.credits=peer.creditLimit=24;c.player=peer;c.connection='current';
 for(let slot=1;slot<=3;slot++)c.routes.set(String(slot),{slot,speaker:true,actualSpeaker:true,domain:'current',speakerRevision:1});
 const packet=(slot,n)=>{const data=new ArrayBuffer(3848);new Uint8Array(data).set([1,1,slot,0]);new Int16Array(data,8).fill(n);return data;};
 for(let n=1;n<=16;n++)c._speaker(packet(1,n));
 const pendingBefore=c.playbackPending.map(frame=>new Int16Array(frame.pcm)[0]);
 for(let slot=2;slot<=3;slot++)for(let n=1;n<=8;n++)c._speaker(packet(slot,n));
 const pendingAfter=c.playbackPending.map(frame=>new Int16Array(frame.pcm)[0]);
 for(let n=0;n<8;n++){
  const state=peer.playbackSlots.get(1);
  c.receive(peer,{op:'playback-credit',epoch:peer.playbackEpoch,slot:1,routeEpoch:state.epoch,creditId:state.inflight.values().next().value});
 }
 cases[name]={pendingBefore,pendingAfter,droppedFrames:c.dropped,firstRouteOrder:delivered.filter(m=>m.slot===1).map(m=>m.value),otherRouteDeliveredFrames:delivered.filter(m=>m.slot!==1).length,remainingPendingFrames:c.playbackPending.length};
}
assert.equal(cases['enqueue-before-admission'].droppedFrames,1);
assert.deepEqual(cases['enqueue-before-admission'].firstRouteOrder,[1,2,3,4,5,6,7,8,10,11,12,13,14,15,16]);
assert.equal(cases['admit-before-enqueue'].droppedFrames,0);
assert.deepEqual(cases['admit-before-enqueue'].firstRouteOrder,Array.from({length:16},(_,i)=>i+1));
assert.equal(cases['admit-before-enqueue'].otherRouteDeliveredFrames,16);
const result={experiment:'P28',outcome:'pending',status:'Actual coordinator control reproduces one avoidable cross-route eviction; direct admission preserves all16 first-route frames without enlarging any queue. Default native/fault/resource/long qualification pending.',
 primaryVariable:'Enqueue and evict before checking current route credits versus direct delivery before allocating unsent FIFO space. Same eight unsent, eight per-route outstanding and24 aggregate credits.',
 baselineCommit,baselineSourceSHA256:sha(baseline),candidateSourceSHA256:sha(candidate),harnessSHA256:sha(readFileSync(fileURLToPath(import.meta.url))),cases,
 limits:['Deterministic production-code replay; no browser, Pulse, scheduler or network.',
 'Does not attribute all observed native speaker/microphone impairments to this admission defect.',
 'No larger buffers, age cap, protocol, host API, permission or heartbeat change. Sustained overload can still drop complete frames.']};
const text=JSON.stringify(result,null,2)+'\n';if(process.argv[2])writeFileSync(process.argv[2],text);else process.stdout.write(text);
