// A bounded packet-boundary control; not acoustic or long-duration acceptance.
import {readFile,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const baseline='9baf5fb00dd9a0227ca89e891cedff577e06ed24';
const path='cmd/remotexappd/web/sdk/audio-worklet.js';
const beforeSource=execFileSync('git',['show',baseline+':'+path],{encoding:'utf8'});
const candidate=await readFile(path,'utf8');
const hash=value=>createHash('sha256').update(value).digest('hex');
function measure(source){
 const classes=new Map(),messages=[];
 class AudioWorkletProcessor{constructor(){this.port={postMessage:m=>messages.push(m)};}}
 vm.runInNewContext(source,{AudioWorkletProcessor,registerProcessor:(name,c)=>classes.set(name,c),Float32Array,Int16Array,ArrayBuffer,Math,Map});
 const p=new(classes.get('remotexapp-playback-v1'))();
 const send=n=>p.port.onmessage({data:{op:'frame',slot:1,pcm:new Int16Array(1920).fill(n*1000).buffer}});
 const render=()=>{const out=[new Float32Array(128),new Float32Array(128)];p.process([],[out]);return out;};
 for(let n=1;n<=8;n++)send(n);
 assert.ok(render()[0].every(v=>v===1000/32768));
 send(9);const maximumQueuedFrames=p.streams.get(1).queue.length,output=[];
 for(let i=0;i<59;i++)output.push(...render()[0]);
 const expected=output.map((_,i)=>(i<832?1000:3000+Math.floor((i-832)/960)*1000)/32768);
 let retainedHeadSamples=0;while(output[retainedHeadSamples]===1000/32768)retainedHeadSamples++;
 return {offeredFrames:9,renderedBeforeOverflowSamples:128,maximumQueuedFrames,droppedFrames:p.dropped,retainedCurrentPacketTailSamples:retainedHeadSamples,expectedTailSamples:832,wholePacketGoldenMatches:output.every((v,i)=>v===expected[i]),returnedCredits:messages.filter(m=>m.type==='credit').length,pendingFramesAfterGolden:p.streams.get(1).queue.length};
}
const before=measure(beforeSource),after=measure(candidate);
assert.equal(before.wholePacketGoldenMatches,false);assert.equal(before.retainedCurrentPacketTailSamples,0);
assert.equal(after.wholePacketGoldenMatches,true);assert.equal(after.retainedCurrentPacketTailSamples,832);
assert.equal(after.maximumQueuedFrames,8);assert.equal(after.droppedFrames,1);assert.equal(after.returnedCredits,9);assert.equal(after.pendingFramesAfterGolden,0);
const result={experiment:'P23',outcome:'pending',status:'Complete-packet eviction preserves the unfinished current packet and exact golden output under bounded overflow; repaired native and long-run qualification remain pending.',primaryVariable:'On overflow, discard an older complete queued packet instead of the partly rendered head.',baselineCommit:baseline,baselineSourceSHA256:hash(beforeSource),candidateSourceSHA256:hash(candidate),harnessSHA256:hash(await readFile(new URL(import.meta.url))),before,after,tradeoff:'Discard one whole960-sample queued packet, which can discard more PCM than the old partial-head policy. Retain the eight-frame cap, one returned credit per retired packet and current off/reset/epoch fences.',limits:['Deliberate overload still loses PCM; this is not a lossless or codec concealment claim.','Synthetic deterministic rendering is not native output, device, WAN or stability qualification.','SharedWorker credit pressure and separate native output impairments remain separate observations.']};
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(result,null,2)+'\n');else console.log(JSON.stringify(result,null,2));
