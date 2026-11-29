// Structural work/retention comparison of actual DSP; not native CPU or UAT.
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../../../',import.meta.url)),path='cmd/remotexappd/web/sdk/audio-worklet.js';
const baselineCommit='72af491f9db28831ae4fa050b6892c0a158849b7';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const baseline=execFileSync('git',['show',`${baselineCommit}:${path}`],{cwd:root});
assert.equal(sha(baseline),'8026f1be6c4b9fec6164acf35dd3e7a392d9a53f8d17b21eb979a81ea86426a4');
const candidate=readFileSync(root+path);
function setup(bytes,quietSlots){
 const classes=new Map(),counts={queueHeadReads:0,quietSampleReads:0},hash=createHash('sha256');let hot=false;
 class AudioWorkletProcessor{constructor(){this.messages=[];this.port={postMessage:m=>this.messages.push(m)};}}
 vm.runInNewContext(bytes.toString(),{AudioWorkletProcessor,registerProcessor:(n,C)=>classes.set(n,C),Float32Array,Int16Array,ArrayBuffer,Math,Map});
 const p=new(classes.get('remotexapp-playback-v1'))();
 return {p,counts,hash,begin(){hot=true;},end(){hot=false;},instrument(){
  for(const [slot,stream] of p.streams){
   if(!stream.qaQueue){stream.queue=new Proxy(stream.queue,{get(target,key,receiver){if(hot&&key==='0')counts.queueHeadReads++;return Reflect.get(target,key,receiver);}});stream.qaQueue=true;}
   if(quietSlots.has(slot))for(const frame of stream.queue)if(frame.samples&&!frame.qaView){
    frame.samples=new Proxy(frame.samples,{get(target,key){if(hot&&/^\d+$/.test(String(key)))counts.quietSampleReads++;return Reflect.get(target,key,target);}});frame.qaView=true;
   }
  }
 }};
}
const cases={};
for(const name of ['declared-quiet','legacy-quiet','all-sound','starvation-and-reprime']){
 const quietSlots=new Set(name==='all-sound'?[]:[2,3]),states=[setup(baseline,quietSlots),setup(candidate,quietSlots)];let id=0;
 const retained=[];
 for(let block=0;block<600;block++){
  if(name!=='starvation-and-reprime'||block<100||block>200)for(let slot=1;slot<=3;slot++){
   while((states[0].p.streams.get(slot)?.queue.length||0)<4){
    const frameId=++id,pcm=new Int16Array(1920),quiet=quietSlots.has(slot);
    if(!quiet)for(let i=0;i<960;i++){pcm[2*i]=Math.round(14000*Math.sin(2*Math.PI*1711*i/48000));pcm[2*i+1]=-pcm[2*i];}
    const message={op:'frame',slot,routeEpoch:String(slot),creditId:frameId,pcm:pcm.buffer,...(quiet&&name!=='legacy-quiet'?{silent:true}:{})};
    for(const state of states)state.p.port.onmessage({data:message});
   }
  }
  for(const state of states)state.instrument();
  if(block===0)for(const state of states)retained.push([...state.p.streams].filter(([slot])=>quietSlots.has(slot)).reduce((sum,[,s])=>sum+s.queue.reduce((n,f)=>n+(f.samples?.byteLength||0),0),0));
  const outputs=[];
  for(const state of states){const out=[new Float32Array(128),new Float32Array(128)];state.begin();assert.equal(state.p.process([],[out]),true);state.end();for(const channel of out)state.hash.update(new Uint8Array(channel.buffer));outputs.push(out);assert.ok([...state.p.streams.values()].every(s=>s.queue.length<=8));}
  for(let channel=0;channel<2;channel++)assert.deepEqual(outputs[0][channel],outputs[1][channel]);
 }
 for(const state of states){state.p.port.onmessage({data:{op:'dispose'}});assert.equal(state.p.process([],[[new Float32Array(128)]]),false);}
 const hashes=states.map(s=>s.hash.digest('hex'));assert.equal(hashes[0],hashes[1]);assert.equal(JSON.stringify(states[0].p.messages),JSON.stringify(states[1].p.messages));
 if(name==='declared-quiet'){assert.ok(states[0].counts.quietSampleReads>0);assert.equal(states[1].counts.quietSampleReads,0);assert.equal(retained[1],0);assert.equal(retained[0],8*3840);}
 cases[name]={renderedFrames:600*128,outputSHA256:hashes[0],exactStereoOutputParity:true,creditsStatsAndTerminalParity:true,baseline:{...states[0].counts,quietRetainedPCMBytesAtPrime:retained[0]},candidate:{...states[1].counts,quietRetainedPCMBytesAtPrime:retained[1]},drops:states[1].p.dropped,underruns:states[1].p.underruns};
}
const result={experiment:'P30',outcome:'pending',status:'Actual-source structural replay preserves samples/credits and removes declared-silence PCM reads/retention; rebuilt native quality and long qualification pending.',baselineCommit,baselineSourceSHA256:sha(baseline),candidateSourceSHA256:sha(candidate),harnessSHA256:sha(readFileSync(fileURLToPath(import.meta.url))),primaryVariable:'Process complete packet spans and advance declared compact silence by duration, without reading or retaining its zero PCM view. Same full PCM envelope, frame duration, priming, order, capacities, credits and fences.',cases,limits:['Proxy counts measure structural reads; they are not native CPU time, a latency improvement or a scheduler guarantee.','Declared silence metadata comes from validated wire framing; old peers retain full PCM behavior.','This imports production Worklet source, not a browser/Pulse/native or end-to-end fault test.','No queue, Context latency, capture, server PCM-wire, Worker contract or authority change; all-sound overload remains lossy.','Default native duplex/fault/boundary/privacy/retirement/resources, natural8h, separate stress and final UAT remain.']};
const text=JSON.stringify(result,null,2)+'\n';if(process.argv[2])writeFileSync(process.argv[2],text);else process.stdout.write(text);
