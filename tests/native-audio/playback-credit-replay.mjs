// Deterministic native-render scheduling model, not a browser timing claim.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {fixture,ready,acquire} from './coordinator-fixture.mjs';

export async function replayCreditBatches(source,trace) {
  const f=fixture();
  try {
    let wall=0;
    f.coordinator.env.performance={now:()=>wall};
    const peer=f.peer();
    await ready(peer);
    for(let slot=1;slot<=3;slot++){
      await acquire(peer,String(slot),'app-'+slot);
      await peer.request('speaker',{ref:String(slot),enabled:true});
    }
    const classes=new Map(),acks=[];
    class AudioWorkletProcessor {constructor(){this.port={postMessage(){}};}}
    vm.runInNewContext(source,{AudioWorkletProcessor,registerProcessor:(name,Class)=>classes.set(name,Class),Float32Array,Int16Array,ArrayBuffer,Math,Map});
    const p=new(classes.get('remotexapp-playback-v1'))();
    const receiver={start(){},close(){},postMessage(message){acks.push(message);}};
    p.port.onmessage({data:{op:'media-bind',binding:'batch-credit-replay',port:receiver}});
    const sender={start(){},close(){},postMessage(message){receiver.onmessage({data:message});}};
    peer.send('playback-media',{binding:'batch-credit-replay',port:sender});
    peer.send('playback-ready',{ready:true});
    await f.coordinator.serial;
    let nextPacket=0,maxQueue=0,maxPending=0,maxInflight=0,firstOutputAt=null,lastRender=null;
    const heard=[];
    for(const[sample,kind,slot,at,silent]of trace.events){
      wall=at;
      if(kind===1){
        // Recorded media-task boundaries are controlled upstream availability.
        // Do not interleave ACK/new media tasks inside synchronous render batches.
        for(const ack of acks.splice(0))sender.onmessage({data:ack});
        const value=slot===1?8192+nextPacket++:0;
        const packet=new ArrayBuffer(silent?8:3848);
        new Uint8Array(packet).set([1,1,slot,silent]);
        if(!silent)new Int16Array(packet,8).fill(value);
        f.coordinator._speaker(packet);
      }else{
        assert.equal(kind,2);
        if(lastRender!==null)assert.equal(sample,lastRender+trace.renderSamples);
        lastRender=sample;
        const output=[new Float32Array(128),new Float32Array(128)];
        p.process([],[output]);assert.deepEqual(output[0],output[1]);
        if(firstOutputAt===null&&output[0].some(v=>v!==0))firstOutputAt=at;
        if(at>=trace.warmupMilliseconds)heard.push(...output[0]);
      }
      maxQueue=Math.max(maxQueue,...[...p.streams.values()].map(s=>s.queue.length));
      maxPending=Math.max(maxPending,f.coordinator.playbackPending.length);
      maxInflight=Math.max(maxInflight,...[...f.coordinator.player.playbackSlots.values()].map(s=>s.inflight.size));
    }
    const firstPacket=Math.round(heard[0]*32768)-8192,firstChange=heard.findIndex(v=>v!==heard[0]);
    const begin=firstPacket*trace.packetSamples+trace.packetSamples-firstChange;
    const firstMismatch=heard.findIndex((v,i)=>v!==(8192+Math.floor((begin+i)/trace.packetSamples))/32768);
    return {steadySamples:heard.length,zeroSamples:heard.filter(v=>v===0).length,orderedSamples:firstMismatch<0,firstMismatch,workletDrops:p.dropped,coordinatorDrops:f.coordinator.dropped,maxQueue,maxPending,maxInflight,firstOutputAtMilliseconds:firstOutputAt};
  } finally {f.cleanup();}
}
