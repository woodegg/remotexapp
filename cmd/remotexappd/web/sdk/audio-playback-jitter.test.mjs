import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('./audio-worklet.js',import.meta.url),'utf8');
const measured=JSON.parse(readFileSync(new URL('../../../../tests/native-audio/fixtures/playback-arrivals.json',import.meta.url),'utf8'));
function playback(){
  const classes=new Map();
  class AudioWorkletProcessor {constructor(){this.messages=[];this.port={postMessage:m=>this.messages.push(m)};}}
  vm.runInNewContext(source,{AudioWorkletProcessor,registerProcessor:(name,Class)=>classes.set(name,Class),Float32Array,Int16Array,ArrayBuffer,Math,Map});
  return new(classes.get('remotexapp-playback-v1'))();
}
function frame(processor,slot,value){processor.port.onmessage({data:{op:'frame',slot,pcm:new Int16Array(1920).fill(value).buffer}});}
function render(processor){const output=[new Float32Array(128),new Float32Array(128)];processor.process([],[output]);return output[0];}

test('playback preserves complete ordered PCM through measured arrival jitter at different render phases',()=>{
  for(const trace of measured.traces) for(const phase of [0,32,64,96]){
    const p=playback(),out=[];let next=0;
    const arrivals=trace.relativeArrivalMilliseconds;
    for(let sample=phase;sample/48<arrivals.at(-1)+400;sample+=128){
      while(next<arrivals.length&&arrivals[next]<=sample/48){frame(p,1,8192+next%100);next++;}
      out.push(...render(p));
    }
    const first=out.findIndex(v=>v!==0),last=out.findLastIndex(v=>v!==0),audible=out.slice(first,last+1);
    assert.ok(first>=0,trace.name);
    assert.equal(audible.filter(v=>v===0).length,0,`${trace.name}, render phase ${phase}: complete incoming frames must not become internal silence`);
    assert.equal(audible.length,arrivals.length*960);
    for(let i=0;i<audible.length;i++)assert.equal(audible[i],(8192+Math.floor(i/960)%100)/32768);
    assert.equal(p.dropped,0);
  }
});

test('playback prebuffers three frames without granting premature consumption credits',()=>{
  const p=playback();frame(p,1,8192);frame(p,1,8192);
  for(let i=0;i<10;i++)assert.ok(render(p).every(v=>v===0));
  assert.equal(p.messages.filter(m=>m.type==='credit').length,0);
  frame(p,1,8192);assert.ok(render(p).every(v=>v===.25));
});

test('a starved speaker re-primes independently while another speaker continues',()=>{
  const p=playback();
  for(let i=0;i<3;i++)frame(p,1,8192);
  for(let i=0;i<8;i++)frame(p,2,4096);
  for(let i=0;i<24;i++)render(p);
  frame(p,1,8192);
  assert.ok(render(p).every(v=>v===.125),'one recovered packet must not repeatedly start and starve');
  frame(p,1,8192);frame(p,1,8192);
  assert.ok(render(p).every(v=>v===.375),'only the recovered speaker waits for its short prebuffer');
  assert.ok([...p.streams.values()].every(s=>s.queue.length<=8));
});
