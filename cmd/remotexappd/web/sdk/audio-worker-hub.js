// One native SharedWorker client per document and Manager/worker generation.
// Logical audio owners use disposable MessageChannels. Closing a SharedWorker
// port alone can retain its browser-native client for the worker's lifetime.
const registry = Symbol.for('remotexapp.audio-worker-hubs.v10');
const clientHubs = new WeakMap();
const failure = code => Object.assign(Error(code),{code});

// Chrome can retain a parent-created native client after port.close() and JS
// reference removal. Only the bootstrap lives here; logical ports, device
// permissions and audio graph ownership stay with their original document.
function createRealm(env) {
  const document=env.document, parent=document?.body || document?.documentElement;
  if(!document?.createElement || !parent?.append)throw failure('audio-worker-realm-unavailable');
  const frame=document.createElement('iframe');
  frame.hidden=true;frame.title='RemoteXApp audio connection';
  frame.setAttribute('aria-hidden','true');frame.setAttribute('data-remotexapp-audio-worker','');
  const realm={frame,document:null,retire() {
    if(!this.frame)return;
    this.frame.remove();
    if(this.frame.isConnected)throw failure('audio-worker-realm-retirement-incomplete');
    this.frame=this.document=null;
  }};
  try {
    parent.append(frame);
    realm.document=frame.contentWindow?.document;
    if(!frame.isConnected || !realm.document || !frame.contentWindow.SharedWorker)throw failure('audio-worker-realm-unavailable');
  } catch(error) {realm.retire();throw error;}
  return realm;
}

function retireUnused(hub, hubs, key) {
  if(hub.clients.size || !hub.worker)return;
  if(!hub.failed && !hub.superseded && hubs.get(key)===hub && (hub.workerId || hub.lineage.probes<1))return;
  hub.worker.onerror=null;
  hub.worker.port.close();
  hub.realm.retire();
  hub.worker=hub.realm=null;
}

// Keep the native error callback in its own scope: sharing its lexical context
// with a disposable client can itself retain the first logical MessagePort.
function createHub(env, url, name, hubs, key, lineage = {workerId:null,probes:0}) {
  const realm=createRealm(env);
  let worker;
  try {worker=new realm.frame.contentWindow.SharedWorker(url, {type:'module', name});worker.port.start();}
  catch(error) {worker?.port.close();realm.retire();throw error;}
  const hub = {worker,realm,url,clients:new Set(),lineage,failed:false,superseded:false};
  hubs.set(key, hub);
  worker.onerror = () => {
    hub.failed = true;
    worker.onerror = null;
    worker.port.close();
    // Snapshot first: each callback can synchronously release or rebind.
    const clients = [...hub.clients];
    for (const client of clients) client.onerror?.();
    retireUnused(hub,hubs,key);
  };
  return hub;
}

export function connectAudioWorker(env, url, name, {probeOf} = {}) {
  const hubs = env[registry] ||= new Map();
  const key = url + '\n' + name;
  // A fresh native bootstrap is needed after a silent Worker exit. Bound probes
  // within a still-live/unknown incarnation; only a different confirmed ID can
  // reset that budget. A logical rebind normally reuses the current bootstrap.
  let hub = hubs.get(key);
  const expected = probeOf && clientHubs.get(probeOf);
  if (probeOf && !expected) throw TypeError('Invalid audio bootstrap probe');
  if (hub && (!hub.worker || hub.failed || hub.superseded || (probeOf && expected===hub))) {
    // A native error acknowledges this bootstrap's failure. Replace its owned
    // client in the same reserved name without spending an unknown/hung probe.
    // It does not confirm a new incarnation or reset an already spent budget.
    if (!hub.failed) {
      if (hub.lineage.probes>=1) throw failure('audio-worker-probe-exhausted');
      hub.lineage.probes++;
    }
    const old=hub;
    old.superseded=true;
    // Do this before constructing a same-name probe if no logical peer remains.
    // Reconnecting to a closing native owner is not a fresh-incarnation proof.
    retireUnused(old,hubs,key);
    hub=createHub(env,url,name,hubs,key,old.lineage);
    old.worker?.port.close();
  }
  if (!hub) {
    if ([...hubs.values()].filter(h=>h.url===url).length>=2) throw failure('audio-worker-capacity');
    hub=createHub(env,url,name,hubs,key);
  }
  const channel = new env.MessageChannel();
  const client = {port:channel.port1, onerror:null, confirm(workerId) {
    if(typeof workerId!=='string' || !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(workerId)) throw failure('audio-worker-contract');
    if(!hub.clients.has(client) || hub.superseded || hub.failed || !hub.worker || hubs.get(key)!==hub)throw failure('audio-worker-superseded');
    if(hub.workerId && hub.workerId!==workerId)throw failure('audio-worker-contract');
    const previous=hub.lineage.workerId;
    if(previous && previous!==workerId)hub.lineage.probes=0;
    hub.lineage.workerId=workerId;
    hub.workerId=workerId;
    // Preserve other live logical peers until their owners release. An unused
    // obsolete entry becomes metadata only, retaining its incarnation budget.
    for(const [otherKey,other] of hubs)if(other!==hub && other.url===url) {
      other.superseded=true;retireUnused(other,hubs,otherKey);
    }
  }, release() {
    hub.clients.delete(client);
    client.onerror = null;
    retireUnused(hub,hubs,key);
  }};
  clientHubs.set(client,hub);
  hub.clients.add(client);
  try {
    hub.worker.port.postMessage({op:'attach', port:channel.port2}, [channel.port2]);
  } catch (error) {
    client.release();
    channel.port1.close(); channel.port2.close();
    throw error;
  }
  return client;
}
