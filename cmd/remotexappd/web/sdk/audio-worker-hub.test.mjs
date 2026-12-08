import test from 'node:test';
import assert from 'node:assert/strict';
import {MessageChannel} from 'node:worker_threads';
import {randomUUID} from 'node:crypto';
import {connectAudioWorker} from './audio-worker-hub.js';

function fixture(t) {
  const workers = [], remote = [];
  const env = {MessageChannel, SharedWorker:class {
    constructor(url, options) {
      this.url=url;this.name=options.name;workers.push(this);
      this.port={start(){},close(){},postMessage({op,port},transfer) {
        assert.equal(op,'attach');assert.equal(transfer[0],port);
        remote.push(port);port.onmessage=({data})=>port.postMessage(data);port.start();
      }};
    }
  }};
  t.after(()=>{for(const port of remote)port.close();});
  const frames=[];
  env.document={body:{append(frame){frame.isConnected=true;}},createElement(){
    const frame={isConnected:false,setAttribute(){},remove(){this.isConnected=false;}};
    frame.contentWindow={document:{},SharedWorker:class extends env.SharedWorker{constructor(...args){super(...args);this.ownerFrame=frame;}}};
    frames.push(frame);return frame;
  }};
  return {env,workers,frames};
}
const receive = port => new Promise(resolve => {port.onmessage=({data})=>resolve(data);port.start();});

test('Worker 11 bootstraps cannot inherit exhausted Worker 10 registry reservations',t=>{
 const {env,workers}=fixture(t),url='https://audio.test/sdk/audio-worker.js';
 const legacy=new Map([['old:0',{url}],['old:1',{url}]]);
 env[Symbol.for('remotexapp.audio-worker-hubs.v9')]=legacy;
 const client=connectAudioWorker(env,url,'v11:0');
 try{client.confirm(randomUUID());assert.equal(workers.length,1);assert.equal(legacy.size,2);}
 finally{client.port.close();client.release();}
});

test('fifty same-document owners share one native worker and have independent disposable ports',async t=>{
  const {env,workers}=fixture(t);let keeper=connectAudioWorker(env,'https://audio.test/sdk/audio-worker.js','v8:0');
  try {
    for(let i=0;i<50;i++){
      const client=connectAudioWorker(env,'https://audio.test/sdk/audio-worker.js','v8:0');
      assert.notEqual(client.port,keeper.port);
      const response=receive(client.port);client.port.postMessage(i);assert.equal(await response,i);
      client.port.close();client.release();client.release();
    }
    assert.equal(workers.length,1);
    const response=receive(keeper.port);keeper.port.postMessage('still alive');assert.equal(await response,'still alive');
  } finally {keeper.port.close();keeper.release();}
});

test('a native worker error invalidates its hub before peers rebind and fences only that hub',async t=>{
  const {env,workers}=fixture(t);
  const a=connectAudioWorker(env,'https://audio.test/sdk/audio-worker.js','v8:0');
  const b=connectAudioWorker(env,'https://audio.test/sdk/audio-worker.js','v8:0');
  const other=connectAudioWorker(env,'https://other.test/sdk/audio-worker.js','v8:0');
  let next,failed=0;
  a.onerror=()=>{failed++;a.port.close();a.release();next=connectAudioWorker(env,'https://audio.test/sdk/audio-worker.js','v8:0');};
  b.onerror=()=>{failed++;b.port.close();b.release();};
  other.onerror=()=>assert.fail('another Manager is independent');
  try {
    workers[0].onerror();assert.equal(failed,2);assert.equal(workers.length,3);
    const response=receive(next.port);next.port.postMessage('fresh');assert.equal(await response,'fresh');
  } finally {for(const client of [a,b,other,next]){client.port.close();client.release();}}
});

test('worker generations and documents do not share native handles',t=>{
  const f=fixture(t),g=fixture(t),clients=[];
  try {
    clients.push(connectAudioWorker(f.env,'https://audio.test/sdk/audio-worker.js','v8:0'));
    clients.push(connectAudioWorker(f.env,'https://audio.test/sdk/audio-worker.js','v8:1'));
    clients.push(connectAudioWorker(g.env,'https://audio.test/sdk/audio-worker.js','v8:0'));
    assert.equal(f.workers.length,2);assert.equal(g.workers.length,1);
  } finally {for(const c of clients){c.port.close();c.release();}}
});

test('two recovery names retain reusable bootstraps and reject unbounded replacement clients',t=>{
 const {env,workers}=fixture(t),url='https://audio.test/sdk/audio-worker.js',key=Symbol.for('remotexapp.audio-worker-hubs.v10');
 let old=connectAudioWorker(env,url,'v8:0'),current=connectAudioWorker(env,url,'v8:1');
 assert.equal(env[key].size,2);
 old.port.close();old.release();
 const next=connectAudioWorker(env,url,'v8:1');
 assert.equal(workers.length,2);assert.equal(env[key].size,2);assert.equal(typeof workers[0].onerror,'function');
 assert.throws(()=>connectAudioWorker(env,url,'v8:2'),/capacity/);
 const reused=connectAudioWorker(env,url,'v8:0');assert.equal(workers.length,2);reused.port.close();reused.release();
 current.port.close();current.release();next.port.close();next.release();
});

test('one hundred confirmed dead incarnations rebind the same name without exhausting its bounded probe budget',t=>{
 const {env,workers}=fixture(t),url='https://audio.test/sdk/audio-worker.js',name='v8:0';
 let client=connectAudioWorker(env,url,name);client.confirm(randomUUID());
 try {
  for(let i=0;i<100;i++){
   const old=client;
   client=connectAudioWorker(env,url,name,{probeOf:old});client.confirm(randomUUID());
   assert.throws(()=>old.confirm(randomUUID()),/superseded/);
   old.port.close();old.release();
   const hubs=env[Symbol.for('remotexapp.audio-worker-hubs.v10')];
   assert.equal(hubs.size,1);assert.equal([...hubs.values()][0].clients.size,1);
   assert.equal([...hubs.values()][0].lineage.probes,0);
  }
  assert.equal(workers.length,101);assert.equal(new Set(workers.map(w=>w.name)).size,1);
  assert(workers.slice(0,-1).every(w=>w.onerror===null));
 } finally {client.port.close();client.release();}
});

test('an alive or unidentified incarnation cannot reset a consumed probe budget',t=>{
 for(const known of [false,true]){
  const {env,workers}=fixture(t),url='https://audio.test/sdk/audio-worker.js',id=randomUUID();
  const first=connectAudioWorker(env,url,'v8:0');if(known)first.confirm(id);
  const probe=connectAudioWorker(env,url,'v8:0',{probeOf:first});probe.confirm(id);
  assert.throws(()=>connectAudioWorker(env,url,'v8:0',{probeOf:probe}),/probe-exhausted/);
  assert.throws(()=>probe.confirm(randomUUID()),/contract/);
  assert.equal(workers.length,2);
  for(const c of [first,probe]){c.port.close();c.release();}
 }
});

test('concurrent stale probes reuse the newer bootstrap and native errors do not erase the lineage budget',t=>{
 const {env,workers}=fixture(t),url='https://audio.test/sdk/audio-worker.js',id=randomUUID();
 const first=connectAudioWorker(env,url,'v8:0');first.confirm(id);
 const probe=connectAudioWorker(env,url,'v8:0',{probeOf:first});probe.confirm(id);
 const concurrent=connectAudioWorker(env,url,'v8:0',{probeOf:first});concurrent.confirm(id);
 assert.equal(workers.length,2);
 workers[1].onerror();
 const replacement=connectAudioWorker(env,url,'v8:0');replacement.confirm(id);
 assert.equal(env[Symbol.for('remotexapp.audio-worker-hubs.v10')].get(url+'\n'+'v8:0').lineage.probes,1);
 assert.throws(()=>connectAudioWorker(env,url,'v8:0',{probeOf:replacement}),/probe-exhausted/);
 replacement.port.close();replacement.release();
 for(const c of [first,probe,concurrent]){c.port.close();c.release();}
});


test('native bootstraps belong to an SDK-owned realm and logical disposal keeps only a reusable healthy bootstrap',t=>{
 const {env,workers,frames}=fixture(t),url='https://audio.test/sdk/audio-worker.js';
 const client=connectAudioWorker(env,url,'v10:0');client.confirm(randomUUID());
 assert.equal(frames.length,1);assert.equal(workers[0].ownerFrame,frames[0]);assert.equal(frames[0].isConnected,true);
 client.port.close();client.release();assert.equal(frames[0].isConnected,true);
 const next=connectAudioWorker(env,url,'v10:0');assert.equal(workers.length,1);next.port.close();next.release();
});

test('a confirmed alternate retires an unused unconfirmed native realm without erasing its budget metadata',t=>{
 const {env,workers,frames}=fixture(t),url='https://audio.test/sdk/audio-worker.js',key=Symbol.for('remotexapp.audio-worker-hubs.v10');
 const old=connectAudioWorker(env,url,'v10:0');old.port.close();old.release();
 const next=connectAudioWorker(env,url,'v10:1');next.confirm(randomUUID());
 assert.equal(frames[0].isConnected,false);assert.equal(workers[0].onerror,null);
 const record=env[key].get(url+'\n'+'v10:0');assert.equal(record.worker,null);assert.equal(record.realm,null);
 assert.equal(env[key].size,2);assert.equal(record.lineage.probes,0);
 assert.throws(()=>connectAudioWorker(env,url,'v10:2'),/capacity/);
 const retry=connectAudioWorker(env,url,'v10:0');assert.equal(record.lineage.probes,1);
 retry.port.close();retry.release();
 assert.equal(frames[2].isConnected,false);
 assert.throws(()=>connectAudioWorker(env,url,'v10:0'),/probe-exhausted/);
 next.port.close();next.release();assert.equal(frames.filter(f=>f.isConnected).length,1);
});

test('a confirmed alternate cannot destroy another logical owner and late confirmation cannot select the retired lineage',async t=>{
 const {env,frames}=fixture(t),url='https://audio.test/sdk/audio-worker.js';
 const old=connectAudioWorker(env,url,'v10:0');old.confirm(randomUUID());
 const other=connectAudioWorker(env,url,'v10:1');other.confirm(randomUUID());
 assert.equal(frames[0].isConnected,true);
 const response=receive(old.port);old.port.postMessage('healthy peer');assert.equal(await response,'healthy peer');
 assert.throws(()=>old.confirm(randomUUID()),/superseded/);
 old.port.close();old.release();assert.equal(frames[0].isConnected,false);
 other.port.close();other.release();assert.equal(frames.filter(f=>f.isConnected).length,1);
});

test('one hundred confirmed replacements retire every superseded owner realm after its last logical peer',t=>{
 const {env,frames}=fixture(t),url='https://audio.test/sdk/audio-worker.js';
 let current=connectAudioWorker(env,url,'v10:0');current.confirm(randomUUID());
 for(let i=0;i<100;i++){
  const old=current;current=connectAudioWorker(env,url,'v10:0',{probeOf:old});current.confirm(randomUUID());
  assert.equal(frames.filter(f=>f.isConnected).length,2);
  old.port.close();old.release();assert.equal(frames.filter(f=>f.isConnected).length,1);
 }
 current.port.close();current.release();assert.equal(frames.filter(f=>f.isConnected).length,1);
});

test('failed native realms retire while a reusable retry retains the strict unknown probe bound',t=>{
 const {env,workers,frames}=fixture(t),url='https://audio.test/sdk/audio-worker.js';
 const first=connectAudioWorker(env,url,'v10:0');workers[0].onerror();
 assert.equal(frames[0].isConnected,true);first.port.close();first.release();assert.equal(frames[0].isConnected,false);
 const retry=connectAudioWorker(env,url,'v10:0');retry.port.close();retry.release();
 assert.equal(frames.filter(f=>f.isConnected).length,1,'an acknowledged error does not consume the unknown probe');
 const probe=connectAudioWorker(env,url,'v10:0',{probeOf:retry});probe.port.close();probe.release();
 assert.equal(frames.filter(f=>f.isConnected).length,0);
 assert.throws(()=>connectAudioWorker(env,url,'v10:0'),/probe-exhausted/);assert.equal(workers.length,3);
});

test('a failed native constructor removes its SDK realm and does not consume a metadata slot',t=>{
 const {env,frames}=fixture(t),url='https://audio.test/sdk/audio-worker.js';
 const create=env.document.createElement;
 env.document.createElement=()=>{const frame=create();frame.contentWindow.SharedWorker=class {constructor(){throw Error('controlled constructor denial');}};return frame;};
 assert.throws(()=>connectAudioWorker(env,url,'v10:0'),/controlled constructor denial/);
 assert.equal(frames.length,1);assert.equal(frames[0].isConnected,false);
 assert.equal(env[Symbol.for('remotexapp.audio-worker-hubs.v10')].size,0);
});


test('acknowledged failed handles can be replaced without resetting a spent unknown incarnation budget',t=>{
 const {env,workers,frames}=fixture(t),url='https://audio.test/sdk/audio-worker.js',name='v10:0',id=randomUUID();
 const first=connectAudioWorker(env,url,name);first.confirm(id);
 let current=connectAudioWorker(env,url,name,{probeOf:first});current.confirm(id);first.port.close();first.release();
 for(let n=0;n<12;n++){
  workers.at(-1).onerror();current.port.close();current.release();
  current=connectAudioWorker(env,url,name);current.confirm(id);
  const hub=env[Symbol.for('remotexapp.audio-worker-hubs.v10')].get(url+'\n'+name);
  assert.equal(hub.lineage.probes,1,'known replacement is not a new-incarnation acknowledgement');
  assert.equal(frames.filter(frame=>frame.isConnected).length,1);
  assert.throws(()=>connectAudioWorker(env,url,name,{probeOf:current}),/probe-exhausted/);
 }
 current.port.close();current.release();assert.equal(env[Symbol.for('remotexapp.audio-worker-hubs.v10')].size,1);
});
