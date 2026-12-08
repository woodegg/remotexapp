// Actual ordered arrival timings, deterministic PCM and native render quanta.
// This model does not qualify browser/device, WAN or acoustic performance.
import {readFile,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const baseline='fd487196d38cd7924c5f7ed10e60a83e257640b5';
const path='cmd/remotexappd/web/sdk/audio-worklet.js';
const timingPath='tests/native-audio/fixtures/playback-arrivals.json';
const old=execFileSync('git',['show',baseline+':'+path],{encoding:'utf8'}),current=await readFile(path,'utf8');
const timingBytes=await readFile(timingPath),timing=JSON.parse(timingBytes);
const hash=value=>createHash('sha256').update(value).digest('hex');
function replay(source,trace,phase){
  const classes=new Map();
  class AudioWorkletProcessor{constructor(){this.port={postMessage(){}};}}
  vm.runInNewContext(source,{AudioWorkletProcessor,registerProcessor:(n,c)=>classes.set(n,c),Float32Array,Int16Array,ArrayBuffer,Math,Map});
  const p=new(classes.get('remotexapp-playback-v1'))(),out=[];let next=0,maximumQueuedFrames=0;
  const arrivals=trace.relativeArrivalMilliseconds;
  for(let sample=phase;sample/48<arrivals.at(-1)+400;sample+=128){
    while(next<arrivals.length&&arrivals[next]<=sample/48){
      p.port.onmessage({data:{op:'frame',slot:1,pcm:new Int16Array(1920).fill(8192+next%100).buffer}});next++;
      maximumQueuedFrames=Math.max(maximumQueuedFrames,p.streams.get(1).queue.length);
    }
    const output=[new Float32Array(128),new Float32Array(128)];p.process([],[output]);out.push(...output[0]);
  }
  const first=out.findIndex(v=>v!==0),last=out.findLastIndex(v=>v!==0),audible=out.slice(first,last+1);
  const received=audible.filter(v=>v!==0);
  assert.equal(received.length,arrivals.length*960);
  for(let i=0;i<received.length;i++)assert.equal(received[i],(8192+Math.floor(i/960)%100)/32768);
  let maximumGapSamples=0,gap=0;
  for(const value of audible){if(value===0){gap++;maximumGapSamples=Math.max(maximumGapSamples,gap);}else gap=0;}
  return {trace:trace.name,renderPhaseSamples:phase,offeredFrames:arrivals.length,deliveredSamples:received.length,internalSilenceSamples:audible.length-received.length,maximumGapMilliseconds:maximumGapSamples/48,firstAudibleAfterFirstPacketMilliseconds:(first+phase)/48-arrivals[0],maximumQueuedFrames,droppedFrames:p.dropped};
}
const cases=[];
for(const trace of timing.traces)for(const phase of [0,32,64,96]){
  const before=replay(old,trace,phase),after=replay(current,trace,phase);
  assert.ok(before.internalSilenceSamples>0);
  assert.equal(after.internalSilenceSamples,0);assert.equal(after.droppedFrames,0);assert.ok(after.maximumQueuedFrames<=8);
  cases.push({before,after});
}
const result={experiment:'P22',outcome:'pending',status:'Three-frame per-speaker priming eliminates processor-inserted silence in all eight measured-arrival/render-phase replays; actual repaired browser and long-duration qualification remain pending.',scope:'Deterministic replay of sanitized actual ordered arrival timing, preserving complete synthetic PCM. Not a browser/WAN/acoustic latency benchmark.',baselineCommit:baseline,baselineSourceSHA256:hash(old),candidateSourceSHA256:hash(current),harnessSHA256:hash(await readFile(new URL(import.meta.url))),arrivalFixtureSHA256:hash(timingBytes),cases,tradeoff:'Collect three20ms frames before starting/restarting each speaker, adding about40ms lookahead relative to immediate first-packet rendering. Queue cap remains eight frames per speaker; reset/remove/retirement discard queued media.',limits:['No repaired immutable artifact/browser acceptance inferred from this model.','No packet-loss percentage inferred from waveform coherent energy.','Separate downstream output impairments and natural/stress/resource gates remain.']};
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(result,null,2)+'\n');else console.log(JSON.stringify(result,null,2));
