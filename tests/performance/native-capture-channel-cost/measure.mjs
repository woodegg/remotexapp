// Count structural iterator requests; never infer native CPU/GC from this replay.
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../../../',import.meta.url)),path='cmd/remotexappd/web/sdk/audio-worklet.js';
const baselineCommit='6b8b47ebfba46de077de77d56273796250ad7723';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const baseline=execFileSync('git',['show',`${baselineCommit}:${path}`],{cwd:root});
assert.equal(sha(baseline),'7255276cd3d9788547ef20b61356a53018f8307d365a3e51e67a4645f86f2c86');
const candidate=readFileSync(root+path);
function setup(bytes){
 const classes=new Map(),counts={channelIteratorRequests:0};
 class AudioWorkletProcessor{constructor(){this.messages=[];this.port={postMessage:m=>this.messages.push(m)};}}
 vm.runInNewContext(bytes.toString(),{AudioWorkletProcessor,registerProcessor:(n,C)=>classes.set(n,C),Float32Array,Int16Array,ArrayBuffer,Math,Map});
 const p=new(classes.get('remotexapp-capture-v1'))();return {p,counts};
}
function canonical(messages){return messages.map(({pcm,...m})=>pcm?{...m,pcmBytes:pcm.byteLength,pcmSHA256:sha(new Uint8Array(pcm))}:m);}
const cases={};
for(const name of ['mono','four-channel-clipping','silence','credit-starvation','pause-and-rebind']){
 const states=[setup(baseline),setup(candidate)],channelCount=name==='four-channel-clipping'?4:1;
 for(const s of states)s.p.port.onmessage({data:{op:'delivery',delivery:'first'}});
 for(let block=0;block<750;block++){
  if(name==='pause-and-rebind'&&[100,160,400].includes(block))for(const s of states)s.p.port.onmessage({data:{op:'delivery',delivery:block===100?null:block===160?'second':'third'}});
  for(const s of states){
   const channels=Array.from({length:channelCount},(_,ch)=>Float32Array.from({length:128},(_,i)=>name==='silence'?0:i%31===0?NaN:Math.sin(2*Math.PI*(811+ch*13)*(block*128+i)/48000)*(ch?2:.5)));
   channels[Symbol.iterator]=function(){s.counts.channelIteratorRequests++;return Array.prototype[Symbol.iterator].call(this);};
   const output=[new Float32Array(128).fill(1)];assert.equal(s.p.process([channels],[output]),true);assert.ok(output[0].every(v=>v===0),'never emit sidetone');
   if(name!=='credit-starvation'||block<100||block>400){
    // Return only credits corresponding to real emitted PCM, including after starvation.
    const emitted=s.p.messages.filter(m=>m.type==='pcm').length;
    for(let n=s.credited||0;n<emitted;n++)s.p.port.onmessage({data:{op:'credit'}});
    s.credited=emitted;
   }
  }
  assert.deepEqual(canonical(states[0].p.messages),canonical(states[1].p.messages));
 }
 for(const s of states){s.p.port.onmessage({data:{op:'dispose'}});assert.equal(s.p.process([],[[new Float32Array(128)]]),false);assert.equal(s.p.frame,null);}
 const replies=states.map(s=>canonical(s.p.messages));assert.deepEqual(replies[0],replies[1]);
 assert.ok(states[0].counts.channelIteratorRequests>0);assert.equal(states[1].counts.channelIteratorRequests,0);
 cases[name]={inputFrames:96000,channelCount,pcmMessages:replies[1].filter(m=>m.type==='pcm').length,droppedFrames:states[1].p.dropped,baseline:states[0].counts,candidate:states[1].counts,exactPCMAndStatsCreditsTerminalParity:true,repliesSHA256:sha(JSON.stringify(replies[1])),localOutputAlwaysZero:true};
}
const result={experiment:'P31',outcome:'pending',status:'Actual-source indexed capture replay preserves PCM, stats, credit limits, delivery resets and disposal; native quality/CPU/GC and long qualification pending.',baselineCommit,baselineSourceSHA256:sha(baseline),candidateSourceSHA256:sha(candidate),harnessSHA256:sha(readFileSync(fileURLToPath(import.meta.url))),primaryVariable:'Use indexed channel access instead of creating a channel iterator for every captured sample. Preserve arithmetic order, clipping, rounding, frames, credits, delivery and terminal fences.',cases,limits:['Iterator request counts are structural; JIT allocation elision and native GC/CPU effects require default-browser measurement.','The old native capture thread has many minor GCs and input FIFO overruns, but this replay does not prove the loop caused every overrun.','No capture graph, Context latency, source, sample rate, queue, protocol, authorization or recovery-policy change.','Current-artifact fullfault/boundary/platform/privacy/native retirement/resource/natural8h/separate90min1000ops/finalUAT remain.']};
const text=JSON.stringify(result,null,2)+'\n';if(process.argv[2])writeFileSync(process.argv[2],text);else process.stdout.write(text);
