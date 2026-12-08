import test from 'node:test';
import assert from 'node:assert/strict';
import {NativeReconnect, reconnectPolicy, retryable} from './native-reconnect.js';

const record = () => ({id:'app',state:'ready',displayProvider:'kasm',sessionState:'running',
  sessionGeneration:3,displayComponentDigest:'a'.repeat(64),applicationStatus:{state:'ready'}});
const tick = () => new Promise(resolve => setTimeout(resolve, 8));
function fixture(overrides = {}) {
  const events = [], connections = [];
  const r = new NativeReconnect({policy:{maxAttempts:2,delays:[1]},read:async()=>record(),
    connect:async value=>connections.push(value),event:(name,value)=>events.push({name,...value}),...overrides});
  return {r,events,connections};
}
async function until(predicate) {
  for(let i=0;i<100;i++) {if(predicate()) return;await tick();}
  assert.fail('Reconnect outcome timed out');
}
test('reconnect attaches only the same running generation and resets after success', async t => {
  const f=fixture();t.after(()=>f.r.cancel());
  f.r.begin(record(),new Error('network'));
  await until(()=>f.events.some(e=>e.name==='reconnected'));
  assert.equal(f.connections.length,1);
  assert.deepEqual(f.events.map(e=>e.name),['reconnecting','reconnected']);
  f.r.begin(record(),new Error('network'));
  await until(()=>f.connections.length===2);
  assert.deepEqual(f.events.filter(e=>e.name==='reconnecting').map(e=>e.attempt),[1,1]);
});
test('transient failures consume a finite budget and emit exhaustion once', async t => {
  let calls=0;
  const f=fixture({connect:async()=>{calls++;throw new Error('offline');}});t.after(()=>f.r.cancel());
  f.r.begin(record(),new Error('offline'));
  await until(()=>f.events.some(e=>e.name==='reconnectexhausted'));
  await tick();assert.equal(calls,2);
  assert.equal(f.events.filter(e=>e.name==='reconnectexhausted').length,1);
});
test('stop, failed session, component/generation replacement and shutdown veto never reattach', async t => {
  for(const changes of [{state:'stopped'},{sessionState:'stopped'},{sessionState:'failed'},
    {sessionGeneration:4},{displayComponentDigest:'b'.repeat(64)},{id:'other'},
    {displayProvider:'tigervnc'},{shutdown:{state:'blocked'}},{applicationStatus:{state:'exited'}}]) {
    const f=fixture({read:async()=>({...record(),...changes})});t.after(()=>f.r.cancel());
    f.r.begin(record(),new Error('closed'));
    await until(()=>f.events.some(e=>e.name==='reconnectstopped'));
    assert.equal(f.connections.length,0,JSON.stringify(changes));
  }
});
test('authentication refusal does not retry or conceal a rejected grant', async t => {
  const f=fixture({read:async()=>{throw Object.assign(new Error('denied'),{status:403});}});t.after(()=>f.r.cancel());
  f.r.begin(record(),new Error('closed'));
  await until(()=>f.events.some(e=>e.name==='reconnectstopped'));
  assert.equal(f.events.filter(e=>e.name==='reconnecting').length,1);
  assert.equal(f.connections.length,0);
  assert.equal(f.r.begin(record(),{code:'grant-expired'}),false);
});
for (const state of ['completed','failed','timed-out','blocked','requested']) {
  test(`older ${state} shutdown history permits only the original running generation`, async t => {
    const actual = {...record(),shutdown:{generation:2,state}}, before = structuredClone(actual);
    const f=fixture({read:async()=>actual});t.after(()=>f.r.cancel());
    f.r.begin(record(),new Error('socket closed'));
    await until(()=>f.events.some(e=>e.name==='reconnected'));
    assert.deepEqual(f.connections,[before]);assert.deepEqual(actual,before);
    // Old history is no authority to follow a replacement generation.
    actual.sessionGeneration++;
    f.r.begin(record(),new Error('socket closed'));
    await until(()=>f.events.some(e=>e.name==='reconnectstopped'));
    assert.equal(f.connections.length,1);assert.equal(f.events.at(-1).code,'stale-generation');
  });
}
for (const generation of [3,4,undefined,null,'2',-1,1.5,Infinity,Number.MAX_SAFE_INTEGER+1]) {
  test(`unproven historical shutdown generation ${String(generation)} vetoes reconnect`, async t => {
    const f=fixture({read:async()=>({...record(),shutdown:{generation,state:'failed'}})});t.after(()=>f.r.cancel());
    f.r.begin(record(),new Error('socket closed'));
    await until(()=>f.events.some(e=>e.name==='reconnectstopped'));
    assert.equal(f.connections.length,0);assert.equal(f.events.at(-1).code,'stale-generation');
  });
}
test('older history does not bypass authorization or cancellation during a status read',async t=>{
  const pending=Promise.withResolvers();
  const f=fixture({read:()=>pending.promise});t.after(()=>f.r.cancel());
  f.r.begin(record(),new Error('closed'));await until(()=>f.r.timer===null);
  f.r.cancel();pending.resolve({...record(),shutdown:{generation:2,state:'completed'}});await tick();
  assert.equal(f.connections.length,0);
  const denied=fixture({read:async()=>{throw Object.assign(Error('denied'),{status:401});}});t.after(()=>denied.r.cancel());
  denied.r.begin({...record(),shutdown:{generation:2,state:'completed'}},Error('closed'));
  await until(()=>denied.events.some(e=>e.name==='reconnectstopped'));assert.equal(denied.connections.length,0);
});
test('cancel during an outstanding status read fences its late response', async t => {
  let resolve;
  const f=fixture({read:()=>new Promise(r=>{resolve=r;})});t.after(()=>f.r.cancel());
  f.r.begin(record(),new Error('network'));await until(()=>resolve);
  f.r.cancel();resolve(record());await tick();
  assert.equal(f.connections.length,0);
  assert.equal(f.events.length,1);
});
test('cancel from the reconnecting event prevents even the first request', async () => {
  let reads=0,r;
  r=new NativeReconnect({policy:true,read:async()=>{reads++;return record();},connect:async()=>assert.fail(),event:()=>r.cancel()});
  r.begin(record(),new Error('network'));await tick();assert.equal(reads,0);assert.equal(r.timer,null);
});
test('policy validation and permanent errors are explicit', () => {
  assert.equal(reconnectPolicy(false),null);
  assert.equal(reconnectPolicy(true).maxAttempts,4);
  for(const value of [null,0,'yes',[],{maxAttempts:Infinity},{maxAttempts:21},{delays:[]},{delays:[0]},{delays:[60001]}])
    assert.throws(()=>reconnectPolicy(value));
  assert.equal(retryable({cause:{status:401}}),false);
  assert.equal(retryable({name:'AbortError'}),false);
  assert.equal(retryable({code:'stale-generation'}),false);
  const f=fixture({policy:false});assert.equal(f.r.begin(record(),new Error()),false);
});

test('automatic connection intent survives an outage longer than one retry cycle',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  let online=false,reads=0;
  const f=fixture({policy:true,read:async()=>{reads++;if(!online)throw TypeError('offline');return record();}});
  t.after(()=>f.r.cancel());
  const settle=async()=>{for(let i=0;i<12;i++)await Promise.resolve();};
  f.r.begin(record(),TypeError('offline'));
  for(const ms of [1000,2000,5000,10000]){t.mock.timers.tick(ms);await settle();}
  assert.equal(reads,4);assert.equal(f.connections.length,0);
  assert.equal(f.events.at(-1).delayMs,30000);
  assert.equal(f.events.some(e=>e.name==='reconnectexhausted'),false);
  online=true;t.mock.timers.tick(30000);await settle();t.mock.timers.tick(1000);await settle();
  assert.equal(f.connections.length,1);assert.equal(f.events.at(-1).name,'reconnected');
});

test('disconnect during the automatic retry cooldown cancels the retained intent',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  let reads=0;
  const f=fixture({policy:true,read:async()=>{reads++;throw TypeError('offline');}});
  f.r.begin(record(),TypeError('offline'));
  for(const ms of [1000,2000,5000,10000]){
    t.mock.timers.tick(ms);for(let i=0;i<12;i++)await Promise.resolve();
  }
  f.r.cancel();t.mock.timers.tick(60000);
  for(let i=0;i<12;i++)await Promise.resolve();
  assert.equal(reads,4);assert.equal(f.connections.length,0);
});
