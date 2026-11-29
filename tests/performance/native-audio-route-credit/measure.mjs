// Actual coordinator + Worklet admission control. No real-time/browser claim.
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../../',import.meta.url));
const paths={coordinator:'cmd/remotexappd/web/sdk/audio-coordinator.js',worklet:'cmd/remotexappd/web/sdk/audio-worklet.js'};
const baselineCommit='0ff6bbc8dd43519216ce3ec5675095d6bd30212e',sha=v=>createHash('sha256').update(v).digest('hex');
const prior=Object.fromEntries(Object.entries(paths).map(([k,p])=>[k,execFileSync('git',['show',`${baselineCommit}:${p}`],{cwd:root})]));
assert.equal(sha(prior.coordinator),'489559e22845a29cf38b8ff810cd8473a48581d8e86b8d16abfad6c5cee0d907');
assert.equal(sha(prior.worklet),'fb9a70d9a6aeee8c83e41143c2239ce4ea78afb9aa57b5bbcea1e8535441ac0f');
const current=Object.fromEntries(Object.entries(paths).map(([k,p])=>[k,readFileSync(root+p)])),cases={};
for(const [name,source] of [['aggregate',prior],['per-route',current]]){
 const {AudioCoordinator}=await import('data:text/javascript;base64,'+source.coordinator.toString('base64'));
 const classes=new Map(),acks=[];let clock=0,identity=0,admitted=0;
 class AudioWorkletProcessor{constructor(){this.port={postMessage(){}};}}
 vm.runInNewContext(source.worklet.toString(),{AudioWorkletProcessor,registerProcessor:(key,C)=>classes.set(key,C),Float32Array,Int16Array,ArrayBuffer,Math,Map});
 const c=new AudioCoordinator({crypto:{randomUUID:()=>String(++identity)},setInterval:()=>0,performance:{now:()=>clock}});
 const port={start(){},postMessage(){}};c.add(port);const peer=c.ports.get(port);
 peer.ready=true;peer.credits=peer.creditLimit=24;c.player=peer;c.connection='current';
 for(let slot=1;slot<=3;slot++)c.routes.set(String(slot),{key:String(slot),slot,speaker:true,actualSpeaker:true,domain:'current',speakerRevision:1});
 const p=new(classes.get('remotexapp-playback-v1'))();
 const receiver={start(){},close(){},postMessage(m){acks.push(m);}};
 p.port.onmessage({data:{op:'media-bind',binding:'actual',port:receiver}});
 const sender={start(){},close(){},postMessage(m){if(m.op==='frame')admitted++;receiver.onmessage({data:m});}};
 c._bindPlaybackMedia(peer,{binding:'actual',port:sender});
 for(let n=1;n<=12;n++){
  const packet=new ArrayBuffer(3848);new Uint8Array(packet).set([1,1,1,0]);new Int16Array(packet,8).fill(n*1000);c._speaker(packet);
 }
 const initial={admittedFrames:admitted,queuedAtReceiver:p.streams.get(1).queue.length,pendingFrames:c.playbackPending.length,receiverDroppedFrames:p.dropped};
 const rendered=[];
 for(let quantum=0;quantum<200 && (c.playbackPending.length || [...p.streams.values()].some(s=>s.queue.length));quantum++){
  const out=[new Float32Array(128),new Float32Array(128)];p.process([],[out]);rendered.push(...out[0]);clock+=128/48;
  for(const ack of acks.splice(0))sender.onmessage({data:ack});
 }
 cases[name]={...initial,totalRenderedFrames:rendered.length/960,renderedFrameOrder:rendered.filter((_,i)=>i%960===0).map(v=>Math.round(v*32768/1000)),finalReceiverDrops:p.dropped,coordinatorDrops:c.dropped};
}
assert.equal(cases.aggregate.receiverDroppedFrames,4);assert.equal(cases.aggregate.totalRenderedFrames,8);
assert.equal(cases['per-route'].receiverDroppedFrames,0);assert.equal(cases['per-route'].totalRenderedFrames,12);
assert.deepEqual(cases['per-route'].renderedFrameOrder,Array.from({length:12},(_,i)=>i+1));
const result={experiment:'P27',outcome:'pending',status:'Production coordinator/Worklet control reproduces four lost frames under aggregate-only admission; per-route admission preserves all12 in order. Default native, fault, resource and long qualification remain pending.',
 primaryVariable:'Aggregate24 credits for three enabled routes versus8 per route with the same aggregate cap, Worklet8-frame capacity and12-frame single-route burst before rendering.',baselineCommit,
 baselineSourceSHA256:Object.fromEntries(Object.entries(prior).map(([k,v])=>[k,sha(v)])),candidateSourceSHA256:Object.fromEntries(Object.entries(current).map(([k,v])=>[k,sha(v)])),harnessSHA256:sha(readFileSync(fileURLToPath(import.meta.url))),cases,
 limits:['Deterministic admission and actual Worklet code; no browser, scheduler, Pulse or network.',
 'Does not attribute every observed native speaker or microphone impairment to this defect.',
 'At most8 outstanding IDs per route,64 aggregate; unsent capacity8/200ms unchanged. Per-route epochs and frame IDs additionally fence stale/duplicate ACKs.',
 'No wire-format or host intent API change; SDK/Worker media contract advances to12 and requires matching assets.']};
const text=JSON.stringify(result,null,2)+'\n';if(process.argv[2])writeFileSync(process.argv[2],text);else process.stdout.write(text);
