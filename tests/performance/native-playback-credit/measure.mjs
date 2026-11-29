// Deterministic credit-ACK scheduling control, not native/device qualification.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../../../',import.meta.url));
const sourcePath='cmd/remotexappd/web/sdk/audio-coordinator.js';
const baselineCommit='2890432fc89db0d0468b3e0a6e4a4a021eab4321';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const old=execFileSync('git',['show',`${baselineCommit}:${sourcePath}`],{cwd:root});
assert.equal(sha(old),'33bcb52c4bbb8faaf2a82c42d558acce3fc5df5694e309f3d64e92ca827d7eec');
const candidate=readFileSync(resolve(root,sourcePath));
const cases={};
for(const [name,bytes] of [['immediate-drop',old],['bounded-pending',candidate]]){
 const {AudioCoordinator}=await import('data:text/javascript;base64,'+bytes.toString('base64'));
 const delivered=[];let now=10000,maxPending=0;
 const actualNow=Date.now;Date.now=()=>now;
 try{
  const c=new AudioCoordinator({crypto:{randomUUID:()=>name},setInterval:()=>0});
  const port={postMessage(message){if(message.type==='playback')delivered.push({frame:new Int16Array(message.pcm)[0],at:now});}};
  const peer={port,refs:new Map(),credits:8,creditLimit:8,playbackEpoch:'current',ready:true};
  c.ports.set(port,peer);c.player=peer;c.connection='current';
  c.routes.set('route',{slot:1,speaker:true,actualSpeaker:true,domain:'current',speakerRevision:1});
  for(let i=0;i<12;i++){
   now=10000+i*20;
   // The receiver consumes normally; eight ACKs are delayed until 180ms.
   if(i===9)for(let n=0;n<8;n++){
    const state=peer.playbackSlots?.get(1);
    c.receive(peer,{op:'playback-credit',epoch:peer.playbackEpoch,slot:1,routeEpoch:state?.epoch,creditId:state?.inflight.values().next().value});
   }
   const packet=new ArrayBuffer(3848);new Uint8Array(packet).set([1,1,1,0]);new Int16Array(packet,8).fill(i);
   c._speaker(packet);maxPending=Math.max(maxPending,c.playbackPending?.length || 0);
  }
  cases[name]={inputFrames:12,deliveredFrames:delivered.length,droppedFrames:c.dropped,maxPendingFrames:maxPending,
   maximumDeferredMs:Math.max(...delivered.map(v=>v.at-(10000+v.frame*20))),order:delivered.map(v=>v.frame)};
 }finally{Date.now=actualNow;}
}
assert.equal(cases['immediate-drop'].droppedFrames,1);
assert.equal(cases['bounded-pending'].droppedFrames,0);
assert.deepEqual(cases['bounded-pending'].order,Array.from({length:12},(_,i)=>i));
const result={experiment:'P26',outcome:'pending',status:'A deterministic delayed-credit replay retains one otherwise dropped valid frame. Rebuilt default/native, resource and long-duration qualification remain pending.',
 primaryVariable:'Immediate drop at zero playback credits versus a bounded unsent FIFO, with the same eight in-flight credits, packet/ACK timeline and source.',
 baselineCommit,baselineSourceSHA256:sha(old),candidateSourceSHA256:sha(candidate),harnessSHA256:sha(readFileSync(fileURLToPath(import.meta.url))),cases,
 limits:['Twelve virtual20ms packets, ACKs delayed to180ms. No real Worklet, Pulse, scheduler or network.',
 'Up to eight unsent stereo PCM frames add at most30720 payload bytes; delivery rejects frames older than200ms. Sustained pressure still drops whole packets.',
 'Does not prove native speaker or microphone quality, physical latency, long-run stability or a lossless transport.']};
const text=JSON.stringify(result,null,2)+'\n';if(process.argv[2])writeFileSync(process.argv[2],text);else process.stdout.write(text);
