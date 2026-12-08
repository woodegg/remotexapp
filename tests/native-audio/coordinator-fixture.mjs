// Shared deterministic coordinator fixture; no network or device access.
import {webcrypto} from 'node:crypto';
import {AudioCoordinator} from '../../cmd/remotexappd/web/sdk/audio-coordinator.js';
export const turn=()=>new Promise(resolve=>setImmediate(resolve));
export function fixture(){
 const f={sockets:[],http:[],scope:'a'.repeat(64),service:'b'.repeat(64),login:'1'.repeat(64),conflict:false,denied:false};
 class Socket {
  constructor(){this.readyState=1;this.bufferedAmount=0;this.sent=[];f.sockets.push(this);queueMicrotask(()=>this.onmessage?.({data:JSON.stringify({type:'connected',connection:'connection-'+f.sockets.length})}));}
  send(data){this.sent.push(data);if(typeof data!=='string')return;const c=JSON.parse(data);const respond=()=>this.onmessage?.({data:JSON.stringify(c.op==='unsubscribe'?{type:'ack',request:c.request,slot:c.slot}:{type:'state',request:c.request,slot:c.slot,speaker:c.speaker,mic:c.mic&&!f.conflict,reason:c.mic&&f.conflict?'mic-conflict':'',domain:'d'.repeat(32)})});if(f.holdMic&&c.mic)f.held={command:c,respond};else queueMicrotask(respond);}
  close(){this.readyState=3;queueMicrotask(()=>this.onclose?.());}
 }
 const env={crypto:webcrypto,location:{origin:'https://audio.test'},WebSocket:Socket,setInterval:()=>1,setTimeout,clearTimeout,fetch:async(url,options)=>{
  const body=JSON.parse(options.body),action=url.split('/').at(-1);f.http.push({action,body});
  if(action==='grant'&&f.busy)return {ok:false,status:409,json:async()=>({error:'audio connection already owned'})};
  if(f.offline)throw TypeError('offline');
  if(f.holdContext && action==='context') await f.holdContext;
  if(action==='route'&&body.runtime===f.retiredRuntime)return {ok:false,status:410,json:async()=>({error:'audio runtime generation retired'})};
  if(f.denied)return {ok:false,status:403,json:async()=>({error:'auth rejected'})};
  if(action==='route'&&body.runtime===f.unavailableRuntime)return {ok:false,status:409,json:async()=>({error:'session audio unavailable'})};
  const data=action==='context'?{namespace:Object.hasOwn(f,'namespace')?f.namespace:body.namespace,service:f.service,scope:f.scope,login:f.login,...(f.principal !== undefined ? {principal:f.principal} : {}),protocol:'pcm-s16le-48k-v1'}:action==='route'?{token:'c'.repeat(64),domain:'d'.repeat(32)}:action==='grant'?{token:'c'.repeat(64)}:{ok:true};
  return {ok:true,json:async()=>data};
 }};
 f.coordinator=new AudioCoordinator(env);
 f.peer=()=>{
  const messages=[],pending=new Map();let next=0;
  const port={start(){},close(){},postMessage(m){messages.push(m);if(m.reply){const p=pending.get(m.reply);pending.delete(m.reply);m.error?p.reject(Error(m.error)):p.resolve(m.value);}else if(m.type==='capture-delivery'&&m.delivery&&port.allowDelivery!==false){queueMicrotask(()=>port.onmessage({data:{op:'capture-delivery-ready',token:m.token,delivery:m.delivery}}));}else if(m.type==='capture'&&port.allowCapture!==false){queueMicrotask(()=>{port.onmessage({data:{op:'capture-ready',token:m.token}});if(port.endAfterCapture)port.onmessage({data:{op:'capture-failed',token:m.token,reason:'microphone-device-ended'}});});}}};
  f.coordinator.add(port);
  const request=(op,extra={})=>new Promise((resolve,reject)=>{const request=String(++next);pending.set(request,{resolve,reject});port.onmessage({data:{op,request,...extra}});});
  const send=(op,extra={})=>{
   if(op==='playback-credit'){
    const peer=f.coordinator.ports.get(port),slot=extra.slot??1,state=peer?.playbackSlots.get(slot);
    extra={epoch:peer?.playbackEpoch,slot,routeEpoch:state?.epoch,creditId:state?.inflight.values().next().value,...extra};
   }
   port.onmessage({data:{op,...extra}});
  };
  return {port,messages,request,send,state:()=>messages.findLast(m=>m.type==='state')};
 };
 f.cleanup=()=>f.coordinator._retire('test-finished');
 return f;
}
export async function ready(peer){await peer.request('init',{base:'https://audio.test',workerProtocol:12});}
export async function acquire(peer,ref,runtime='app'){await peer.request('acquire',{ref,runtime,generation:1});}
export function speakerPacket(value,slot=1){
 const packet=new ArrayBuffer(3848);new Uint8Array(packet).set([1,1,slot,0]);new Int16Array(packet,8).fill(value);return packet;
}
