// PCM v1: bounded queues, no microphone sidetone, no recording or persistence.
class RemoteXAppPlayback extends AudioWorkletProcessor {
  constructor() {
    super(); this.disposed = false; this.acknowledged = false; this.streams = new Map(); this.blocks = 0; this.underruns = 0; this.dropped = 0; this.peak = 0;
    this.port.onmessage = ({data}) => {
      if (this.disposed || !data || typeof data.op!=='string') return;
      if (data.op === 'dispose') { this.disposed = true; this.streams.clear(); this.peak = 0; this._closeMedia(); return; }
      if (data.op === 'media-unbind') {if(this.media?.binding===data.binding){this._closeMedia();this.streams.clear();}return;}
      if (data.op === 'media-bind') {
        if(typeof data.binding!=='string' || !data.binding || data.binding.length>64 || ['postMessage','close','start'].some(key=>typeof data.port?.[key]!=='function')){if(typeof data.port?.close==='function')data.port.close();return;}
        this._closeMedia();this.streams.clear();this.mediaEpoch=null;
        const media=this.media={binding:data.binding,port:data.port};
        media.port.onmessage=({data})=>{
          if(this.disposed || this.media!==media || !data || typeof data.op!=='string')return;
          if(data.op==='reset') {
            if(typeof data.epoch!=='string' || !data.epoch)return;
            this.mediaEpoch=data.epoch;this.streams.clear();return;
          }
          if(data.epoch===this.mediaEpoch)this._message(data);
        };
        media.port.onmessageerror=()=>{
          if(this.media!==media || this.disposed)return;
          this._closeMedia();this.streams.clear();this.port.postMessage({type:'media-error',binding:media.binding});
        };
        media.port.start();return;
      }
      this._message(data);
    };
  }
  _closeMedia() {
    const media=this.media;this.media=null;
    if(media){media.port.onmessage=media.port.onmessageerror=null;media.port.close();}
  }
  _credit(slot,routeEpoch,creditId) {
    const credit={type:'credit',epoch:this.mediaEpoch,slot,routeEpoch,creditId};
    if(this.media)this.media.port.postMessage({...credit,binding:this.media.binding});
    else this.port.postMessage(credit);
  }
  _message(data) {
    if (data.op === 'reset') { for (const [slot,stream] of this.streams) for (const frame of stream.queue) this._credit(slot,stream.routeEpoch,frame.creditId); this.streams.clear();this.mediaEpoch=data.epoch; return; }
    if(data.epoch!==undefined && data.epoch!==this.mediaEpoch)return;
    if (data.op === 'remove') {
      const s=this.streams.get(data.slot);
      if(s && (data.routeEpoch===undefined || data.routeEpoch===s.routeEpoch)){
        for(const frame of s.queue)this._credit(data.slot,s.routeEpoch,frame.creditId);
        this.streams.delete(data.slot);
      }
      return;
    }
    if (data.op !== 'frame' || !(data.pcm instanceof ArrayBuffer) || data.pcm.byteLength !== 3840 || !Number.isInteger(data.slot) || data.slot < 1 || data.slot > 8) return;
    let stream = this.streams.get(data.slot);
    if(stream && stream.routeEpoch!==data.routeEpoch){
      for(const frame of stream.queue)this._credit(data.slot,stream.routeEpoch,frame.creditId);
      this.streams.delete(data.slot);stream=null;
    }
    if (!stream) { stream = {queue:[],routeEpoch:data.routeEpoch,offset:0,started:false,rebuffering:false}; this.streams.set(data.slot,stream); }
    if (stream.queue.length >= 8) {
      // Finish the current packet before skipping an older complete packet.
      // Dropping a partly rendered head splices PCM at an arbitrary quantum.
      const [discarded]=stream.queue.splice(stream.offset>0?1:0,1); this.dropped++; this._credit(data.slot,stream.routeEpoch,discarded.creditId);
    }
    // Optional metadata comes only from a validated compact-silence packet.
    // Keep the full PCM envelope for old peers, but retain no sample view for
    // declared silence. Its duration and credit remain identical to sound.
    const silent=data.silent===true;
    stream.queue.push({samples:silent?null:new Int16Array(data.pcm),silent,creditId:data.creditId});
  }
  process(_inputs, outputs) {
    if (this.disposed) {
      for (const channel of outputs[0] || []) channel.fill(0);
      if (!this.acknowledged) { this.acknowledged = true; this.port.postMessage({type:'disposed'}); this.port.onmessage = null; }
      return false;
    }
    const out = outputs[0]; if (!out?.length) return true;
    for (const channel of out) channel.fill(0);
    for (const [slot,stream] of this.streams) {
      // Packets carry 20 ms while render quanta carry 128 samples. Starting on the
      // first packet turns ordinary arrival jitter into gaps/phase splices.
      // Native callbacks can batch many quanta before media-port tasks run.
      // Prime the existing eight-frame credit window (160 ms, 140 ms lookahead)
      // independently per stream, including after starvation. The coordinator
      // holds later frames within its existing bounded, age-fenced unsent FIFO.
      if (!stream.started) {
        if (stream.queue.length<8) { if(stream.rebuffering)this.underruns++; continue; }
        stream.started=true;stream.rebuffering=false;
      }
      let missed = false;
      for (let i=0;i<out[0].length;) {
        const frame = stream.queue[0]; if (!frame) { missed = true; break; }
        const count=Math.min(out[0].length-i,960-stream.offset);
        if(!frame.silent){
          const samples=frame.samples,left=out[0],right=out[1];
          for(let n=0,offset=stream.offset*2;n<count;n++,offset+=2){
            left[i+n]+=samples[offset]/32768;
            if(right)right[i+n]+=samples[offset+1]/32768;
          }
        }
        i+=count;stream.offset+=count;
        if (stream.offset === 960) { stream.queue.shift(); stream.offset = 0; this._credit(slot,stream.routeEpoch,frame.creditId); }
      }
      if (missed) { this.underruns++;stream.started=false;stream.rebuffering=true; }
    }
    for (const channel of out) for (let i=0;i<channel.length;i++) { channel[i] = Math.max(-1,Math.min(1,channel[i])); this.peak = Math.max(this.peak,Math.abs(channel[i])); }
    if (++this.blocks >= 375) { this.blocks = 0; this.port.postMessage({type:'stats',underrunBlocks:this.underruns,droppedFrames:this.dropped,peak:this.peak,queuedFrames:[...this.streams.values()].reduce((n,s)=>n+s.queue.length,0)}); this.peak = 0; }
    return true;
  }
}
class RemoteXAppCapture extends AudioWorkletProcessor {
  constructor() {
    super(); this.disposed = false; this.acknowledged = false; this.frame = new Int16Array(960); this.offset = 0; this.credits = 8; this.frames = 0; this.dropped = 0; this.energy = 0;
    this.delivery = null;this.starvedFrames=0;
    this.port.onmessage = ({data}) => {
      if (this.disposed || !data || typeof data.op!=='string') return;
      if (data.op === 'dispose') { this.disposed = true; this._closeMedia();this.delivery = this.frame = null; this.offset = this.energy = this.credits = 0; return; }
      if (data.op === 'media-unbind') {if(this.media?.binding===data.binding){this._closeMedia();this._reset();}return;}
      if (data.op === 'media-bind') {
        if(['binding','token'].some(key=>typeof data[key]!=='string' || !data[key] || data[key].length>64) ||
          ['postMessage','close','start'].some(key=>typeof data.port?.[key]!=='function')){if(typeof data.port?.close==='function')data.port.close();return;}
        this._closeMedia();this._reset();
        const media=this.media={binding:data.binding,token:data.token,port:data.port};
        media.port.onmessage=({data})=>{
          if(this.disposed || this.media!==media || data?.type!=='credit' || data.binding!==media.binding || data.token!==media.token || data.delivery!==this.delivery)return;
          this.credits=Math.min(8,this.credits+1);
        };
        media.port.onmessageerror=()=>{
          if(this.media!==media || this.disposed)return;
          this._closeMedia();this._reset();this.port.postMessage({type:'media-error',binding:media.binding,token:media.token});
        };
        media.port.start();return;
      }
      if (data.op === 'credit' && !this.media) this.credits = Math.min(8,this.credits+1);
      if (data.op === 'rebind') this._reset();
      if (data.op === 'delivery') {
        if(data.delivery!==null && (typeof data.delivery!=='string' || !data.delivery || data.delivery.length>64))return;
        if(this.media && data.delivery!==null && (data.binding!==this.media.binding || data.token!==this.media.token))return;
        this.delivery = data.delivery;
        this.offset = this.energy = this.frames = this.starvedFrames = 0;this.credits=8;
        this.frame.fill(0);
        this._send({type:'delivery-ready',delivery:this.delivery});
      }
    };
  }
  _reset() {this.delivery=null;this.offset=this.energy=this.frames=this.starvedFrames=0;this.credits=8;this.frame.fill(0);}
  _closeMedia() {
    const media=this.media;this.media=null;
    if(media){media.port.onmessage=media.port.onmessageerror=null;media.port.close();}
  }
  _send(message,transfer) {
    if(this.media)this.media.port.postMessage({...message,binding:this.media.binding,token:this.media.token},transfer || []);
    else this.port.postMessage(message,transfer || []);
  }
  process(inputs, outputs) {
    // The graph runs against a silent output. Captured microphone samples are
    // never copied into the local playback path.
    for (const channel of outputs[0] || []) channel.fill(0);
    if (this.disposed) {
      if (!this.acknowledged) { this.acknowledged = true; this.port.postMessage({type:'disposed'}); this.port.onmessage = null; }
      return false;
    }
    const channels = inputs[0]; if (!this.delivery || !channels?.length) return true;
    for (let i=0;i<channels[0].length;i++) {
      // This loop runs once per sample, not once per render quantum. Indexed
      // access avoids requesting a channel iterator 48,000 times per second.
      let value = 0;
      for (let channel=0;channel<channels.length;channel++) value += channels[channel][i] || 0;
      value = Math.max(-1,Math.min(1,value/channels.length)); this.energy += value*value;
      this.frame[this.offset++] = Math.round(value*(value < 0 ? 32768 : 32767));
      if (this.offset === 960) {
        if (this.credits > 0) { const pcm = this.frame.buffer; this.credits--;this.starvedFrames=0; this._send({type:'pcm',delivery:this.delivery,pcm},[pcm]); }
        else {this.dropped++;this.starvedFrames++;}
        this.frame = new Int16Array(960); this.offset = 0;
        if (++this.frames % 50 === 0) { this.port.postMessage({type:'stats',level:Math.sqrt(this.energy/48000),droppedFrames:this.dropped,starvedFrames:this.starvedFrames,binding:this.media?.binding,token:this.media?.token,delivery:this.delivery}); this.energy = 0; }
      }
    }
    return true;
  }
}
registerProcessor('remotexapp-playback-v1',RemoteXAppPlayback);
registerProcessor('remotexapp-capture-v1',RemoteXAppCapture);
