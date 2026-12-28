import { RemoteXAppManager } from './remotexapp-manager.js';
import { NativeClipboard } from './native-clipboard.js';
import { NativeReconnect, retryable } from './native-reconnect.js';
import {readClipboard, writeClipboard, writeAndVerifyClipboard, sendClipboard, validateClipboard, clipboardTransferTimeout} from './native-clipboard-data.js';

export class RemoteXAppNativeError extends Error {
  constructor(code, message, options) {
    super(message, options);
    this.name = 'RemoteXAppNativeError';
    this.code = code;
  }
}

function abortable(promise, signal) {
  if (signal.aborted) return Promise.reject(signal.reason);
  return new Promise((resolve, reject) => {
    const abort = () => reject(signal.reason);
    signal.addEventListener('abort', abort, { once:true });
    Promise.resolve(promise).then(resolve,reject).finally(() => signal.removeEventListener('abort',abort));
  });
}

function latencySample(raw) {
  const states = ['waiting','pending','ready','timeout','stale','inactive','unavailable'];
  if (!raw || !states.includes(raw.state)) return {state:'unavailable'};
  const age = Number.isFinite(raw.ageMs) && raw.ageMs >= 0;
  if (raw.state === 'ready') return age && Number.isFinite(raw.rttMs) && raw.rttMs >= 0
    ? {state:'ready', rttMs:raw.rttMs, ageMs:raw.ageMs} : {state:'unavailable'};
  return {state:raw.state, ...(raw.state === 'stale' && age ? {ageMs:raw.ageMs} : {})};
}

function udpLossSample(raw) {
  const unavailable = {state:'unavailable'};
  if (!raw || !['waiting','ready','stale','inactive','unavailable'].includes(raw.state)) return unavailable;
  if (raw.state !== 'ready') return {state:raw.state};
  const keys = ['receivedBlocks','lostBlocks','expectedBlocks'];
  if (raw.scope !== 'display-blocks' || raw.windowMs !== 10000 || raw.settleMs !== 2000 ||
      keys.some(k => !Number.isSafeInteger(raw[k]) || raw[k] < 0) || raw.expectedBlocks < 1 ||
      raw.expectedBlocks !== raw.receivedBlocks + raw.lostBlocks ||
      !Number.isFinite(raw.ageMs) || raw.ageMs < 0 || raw.ageMs >= 10000) return unavailable;
  return {state:'ready',scope:'display-blocks',windowMs:10000,settleMs:2000,
    ...Object.fromEntries(keys.map(k => [k,raw[k]])),ratio:raw.lostBlocks/raw.expectedBlocks,ageMs:raw.ageMs};
}

/** Native display attachment. Runtime/audio ownership is explicit and separate. */
function validTurnServer(server) {
  return server && typeof server.urls === 'string' && /^turn:[^\s/?#@]{1,253}:\d{1,5}(?:\?transport=udp)?$/.test(server.urls) &&
    typeof server.username === 'string' && /^\d{1,12}:[a-f0-9]{24}$/.test(server.username) &&
    typeof server.credential === 'string' && /^[A-Za-z0-9+/]{27}=$/.test(server.credential);
}

export class RemoteXAppNativeClient extends EventTarget {
  constructor({ container, runtime, manager = runtime?.manager || new RemoteXAppManager(), timeout = 90000, heartbeatIntervalMs = 15000, keyboardPolicy, preferUDP = true, reconnect = false, readOnly = false } = {}) {
    super();
    if (!container?.replaceChildren) throw new TypeError('container is required');
    if (!Number.isFinite(timeout) || timeout < 1 || timeout > 120000) throw new RangeError('invalid connection timeout');
    if (!Number.isInteger(heartbeatIntervalMs) || heartbeatIntervalMs < 0 || heartbeatIntervalMs > 2147483647 ||
        (heartbeatIntervalMs !== 0 && heartbeatIntervalMs < 5000))
      throw new RangeError('heartbeatIntervalMs must be 0 or an integer from 5000 to 2147483647');
    Object.defineProperty(this,'heartbeatIntervalMs',{value:heartbeatIntervalMs,enumerable:true});
    if (typeof readOnly !== 'boolean') throw new TypeError('readOnly must be boolean');
    Object.defineProperty(this,'readOnly',{value:readOnly,enumerable:true});
    this._displaySettings = {scale:true,resize:null};
    this.container = container;
    this.manager = manager;
    this.timeout = timeout;
    this._keyboardPolicy = keyboardPolicy && structuredClone(keyboardPolicy);
    this._clipboardRevision = 0;
    this.clipboardEnabled = false;
    this.state = 'disconnected';
    this.capabilities = Object.freeze({ display:'kasm-wss-v1', pointer:true, keyboard:true,
      clipboard:false, keyboardPolicy:false, clipboardMaxBytes:0, statistics:false, latency:false, udpLoss:false, programmaticText:false, audio:false, udp:false });
    this.preferUDP = !!preferUDP;
    this._viewerId = globalThis.crypto?.randomUUID?.() || `viewer-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    this._epoch = 0;
    this._disposed = false;
    this._clipboardSync = new NativeClipboard(this, code => new RemoteXAppNativeError(code, code));
    this._reconnect = new NativeReconnect({policy:reconnect,
      read:(id, options) => this.manager.getInstance(id, options),
      connect:(instance, signal) => this._connect(instance, signal),
      event:(name, detail) => {
        if (name === 'reconnecting') this._state('reconnecting', detail);
        if (name === 'reconnectexhausted' || name === 'reconnectstopped') {
          if (name === 'reconnectstopped') this._clipboardBinding = null;
          this._clipboardSync.reset(name === 'reconnectexhausted');
          this._state('disconnected', detail);
        }
        this.dispatchEvent(new CustomEvent(name, {detail}));
      }});
    if (runtime) this.bindRuntime(runtime);
  }

  /** Bind shared lifecycle observation without taking ownership of its handle. */
  bindRuntime(runtime) {
    if (this._disposed) throw new RemoteXAppNativeError('disposed', 'Viewer has been disposed');
    if (!runtime || runtime.manager !== this.manager || runtime.state !== 'tracking' ||
        !Number.isSafeInteger(runtime.sessionGeneration) || runtime.sessionGeneration < 1 ||
        !runtime.instanceId || typeof runtime.addEventListener !== 'function') throw new TypeError('An active same-Manager runtime handle is required');
    if (this.instance && (runtime.instanceId !== this.instance.id || runtime.sessionGeneration !== this.instance.sessionGeneration))
      throw new RemoteXAppNativeError('stale-generation', 'Runtime handle does not match the Viewer');
    this._unbindRuntime?.();
    this.runtime = runtime;
    const invalidated = () => {
      this.disconnect();
      this._state('disconnected', {code:'runtime-invalidated'});
      this.dispatchEvent(new CustomEvent('runtimeinvalidated', {detail:{generation:runtime.sessionGeneration}}));
    };
    runtime.addEventListener('invalidated', invalidated);
    runtime.addEventListener('release', invalidated);
    this._unbindRuntime = () => {
      runtime.removeEventListener('invalidated', invalidated);
      runtime.removeEventListener('release', invalidated);
      this.runtime = null; this._unbindRuntime = null;
    };
  }

  _state(state, detail = {}) {
    this.state = state;
    this._stateCode = detail.code || null;
    this.dispatchEvent(new CustomEvent('statechange', { detail:{ state, ...detail } }));
  }

  _loadDisplay(url) { return import(url); }

  connect(instance = this.instance?.id || this.runtime?.instanceId) {
    this._reconnect.cancel();
    return this._connect(instance);
  }

  async _connect(instance, parentSignal, retainClipboard = !!parentSignal) {
    if (this._disposed) throw new RemoteXAppNativeError('disposed', 'Viewer has been disposed');
    if (!instance) throw new TypeError('instance is required');
    this._closeConnection(true, retainClipboard);
    const epoch = ++this._epoch;
    const controller = this._controller = new AbortController();
    const { signal } = controller;
    const cancelParent = () => controller.abort(parentSignal.reason);
    parentSignal?.addEventListener('abort', cancelParent, {once:true});
    if (parentSignal?.aborted) cancelParent();
    const current = () => {
      if (epoch !== this._epoch || signal.aborted) throw signal.reason || new DOMException('Connection replaced', 'AbortError');
    };
    const timer = setTimeout(() => controller.abort(new RemoteXAppNativeError('timeout', 'Native Viewer readiness timed out')), this.timeout);
    this._state('connecting');
    try {
      let selected = typeof instance === 'string' ? await this.manager.getInstance(instance, { signal }) : instance;
      current();
      if (this.runtime && (this.runtime.state !== 'tracking' || this.runtime.instanceId !== selected.id ||
          this.runtime.sessionGeneration !== selected.sessionGeneration)) throw new RemoteXAppNativeError('stale-generation', 'Runtime handle has ended or changed');
      if (selected.displayProvider !== 'kasm') throw new RemoteXAppNativeError('provider-mismatch', 'Native Viewer requires a Kasm runtime');
      if (!Number.isSafeInteger(selected.sessionGeneration) || selected.sessionGeneration < 0) throw new RemoteXAppNativeError('invalid-descriptor', 'Invalid session generation');
      if (!/^[a-f0-9]{64}$/.test(selected.displayComponentDigest || '')) throw new RemoteXAppNativeError('invalid-descriptor', 'Missing paired component identity');
      this.instance = selected;
      const base = `/remotexapps/${encodeURIComponent(selected.id)}/native`;
      const moduleURL = new URL(this.manager.url(`${base}/client.js`), globalThis.location.href);
      if (moduleURL.origin !== globalThis.location.origin) throw new RemoteXAppNativeError('origin', 'Native Viewer requires a same-origin Manager');
      const prepare = () => this.manager.request(`${base}/prepare`, { method:'POST', body:{ sessionGeneration:selected.sessionGeneration, componentDigest:selected.displayComponentDigest }, signal });
      let prepared;
      try { prepared = await prepare(); }
      catch (error) {
        current();
        // Two Viewers can select the same stopped on-attach session. Only an
        // ID-based initial connect may follow its one unchanged-pin activation.
        // Explicit descriptors, recovery/upgrade and repeated conflicts stay fenced.
        if (typeof instance !== 'string' || selected.sessionState !== 'stopped' || error.status !== 409) throw error;
        const fresh = await this.manager.getInstance(selected.id, {signal});
        current();
        if (fresh.id !== selected.id || fresh.displayProvider !== 'kasm' || fresh.sessionState !== 'running' ||
            fresh.sessionGeneration !== selected.sessionGeneration + 1 || fresh.displayComponentDigest !== selected.displayComponentDigest ||
            fresh.nativeClipboard !== selected.nativeClipboard || fresh.versions?.current?.core?.sha256 !== selected.versions?.current?.core?.sha256) throw error;
        selected = fresh;
        prepared = await prepare();
      }
      current();
      if (prepared.id !== selected.id || prepared.displayProvider !== 'kasm' || prepared.displayComponentDigest !== selected.displayComponentDigest || !Number.isSafeInteger(prepared.sessionGeneration) || prepared.sessionGeneration < 1) throw new RemoteXAppNativeError('invalid-descriptor', 'Invalid prepared session');
      if (this.runtime && this.runtime.sessionGeneration !== prepared.sessionGeneration) throw new RemoteXAppNativeError('stale-generation','Prepared generation differs from the runtime handle');
      this.instance = prepared;
      moduleURL.searchParams.set('componentDigest', prepared.displayComponentDigest);
      const { default:NativeDisplay } = await abortable(this._loadDisplay(moduleURL.href), signal);
      current();
      const socketURL = new URL(this.manager.url(`${base}/websockify`), globalThis.location.href);
      socketURL.protocol = socketURL.protocol === 'https:' ? 'wss:' : 'ws:';
      socketURL.searchParams.set('sessionGeneration', String(prepared.sessionGeneration));
      socketURL.searchParams.set('componentDigest', prepared.displayComponentDigest);
      const features = NativeDisplay.capabilities || {};
      if (this.readOnly && (prepared.nativeTransport?.readOnly !== true || features.readOnly !== true))
        throw new RemoteXAppNativeError('unsupported', 'Server-enforced read-only attachment is unavailable');
      let grant, expiresAt;
      if (prepared.nativeTransport?.grantRequired) {
        const request = {sessionGeneration:prepared.sessionGeneration, componentDigest:prepared.displayComponentDigest,
          viewerId:this._viewerId, connectionEpoch:epoch, ...(this.readOnly ? {readOnly:true} : {})};
        const issuedAfter = Date.now();
        grant = await this.manager.request(`${base}/grant`, {method:'POST', body:request, signal});
        current();
        if (!/^[a-f0-9]{64}$/.test(grant?.token || '') || grant.renewAfterMs !== 20000 || grant.expiresInMs !== 90000)
          throw new RemoteXAppNativeError('invalid-grant', 'Invalid native Viewer grant');
        expiresAt = issuedAfter + grant.expiresInMs;
        this._grant = {base, request:{...request, token:grant.token}};
      }
      const committedText = !!grant && features.committedText === true && prepared.nativeTransport?.committedText === true;
      const grantRequest = this._grant?.request;
      const commitText = committedText ? async (text, textSignal) => {
        current();
        const result = await this.manager.request(base+'/text', {
          method:'POST', body:{...grantRequest,text},
          signal:AbortSignal.any([signal,textSignal,AbortSignal.timeout(3000)]),
        });
        current();
        return result;
      } : undefined;
      const turn = prepared.nativeTransport?.mode === 'turn';
      const turnServer = turn && features.turn === true && validTurnServer(grant?.turn) ? grant.turn : null;
      const udp = features.udp === true && prepared.nativeTransport?.available === true && (!turn || !!turnServer);
      const richLimits = {'rich-v1':2 * 1024 * 1024, 'rich-v2':10 * 1024 * 1024};
      const richLimit = richLimits[prepared.nativeClipboard];
      const rich = !!richLimit && features.clipboardRich === true && features.clipboardMaxBytes === richLimit;
      const clipboard = !this.readOnly && (rich || prepared.nativeClipboard === 'text' && features.clipboardText === true && Number.isSafeInteger(features.clipboardMaxBytes) && features.clipboardMaxBytes > 0);
      this.capabilities = Object.freeze({...this.capabilities,
        pointer:!this.readOnly, keyboard:!this.readOnly, readOnly:this.readOnly,
        programmaticText:!this.readOnly && features.programmaticInput === true && typeof NativeDisplay.prototype.sendText === 'function' && (features.committedText !== true || committedText),
        programmaticKeys:!this.readOnly && features.programmaticInput === true && typeof NativeDisplay.prototype.sendKey === 'function',
        displayControls:features.displayControls === true,
        remoteResize:!this.readOnly && features.displayControls === true && prepared.effectivePolicy?.display?.allowClientResize === true,
        keyboardPolicy:features.keyboardPolicy === true,
        clipboard, clipboardRich:rich, clipboardAutomatic:clipboard && features.clipboardAutomatic === true,
        clipboardConditional:clipboard && features.clipboardConditional === true && typeof NativeDisplay.prototype.submitClipboard === 'function',
        udp, clipboardMaxBytes:clipboard ? Math.min(features.clipboardMaxBytes, rich ? richLimit : 65536) : 0, statistics:features.statistics === true,
        latency:features.latency === true && typeof NativeDisplay.prototype.measureLatency === 'function',
        udpLoss:udp && features.udpLoss === true});
      const display = this._display = new NativeDisplay(this.container, socketURL.href, {
        resize:!this.readOnly && prepared.effectivePolicy?.display?.allowClientResize === true, scale:this._displaySettings.scale, readOnly:this.readOnly, clipboard, keyboardPolicy:this._keyboardPolicy,
        commitText,
        prepareClipboardPaste:() => { current(); return this._clipboardSync.paste(); },
        udp:udp && this.preferUDP, turnServers:turnServer ? [turnServer] : null, protocols:grant ? [`remotexapp-grant.${grant.token}`] : [] });
      display.addEventListener('inputerror', event => {
        if (epoch === this._epoch) this.dispatchEvent(new CustomEvent('inputerror', {detail:event.detail}));
      });
      display.addEventListener('transportchange', () => {
        if (epoch === this._epoch) this.dispatchEvent(new CustomEvent('transportchange', {detail:this.getStats()}));
      });
      if (grant) display.addEventListener('connect', () => {
        const delays = [1000,2000,5000,10000];
        let failures = 0;
        const schedule = delay => { this._grantTimer = setTimeout(renew,delay); };
        const renew = async () => {
          if (epoch !== this._epoch || !this._grant) return;
          const started = Date.now(), timeout = Math.min(10000,expiresAt-started);
          try {
            if (timeout < 1) throw new DOMException('Native Viewer lease window ended','TimeoutError');
            const lease = await this.manager.request(`${base}/lease`, {method:'POST', body:this._grant.request,
              signal:AbortSignal.any([signal, AbortSignal.timeout(timeout)])});
            current();
            // Count from request start to stay on the conservative side of the
            // server's new lease, including when the browser resumed late.
            expiresAt = started+grant.expiresInMs; failures = 0;
            if (turnServer && validTurnServer(lease?.turn)) display.configureTurnServers?.([lease.turn]);
            schedule(Math.max(0,Math.min(grant.renewAfterMs,expiresAt-Date.now())));
          } catch (cause) {
            if (epoch !== this._epoch) return;
            const temporary = retryable(cause);
            // Gone confirms this credential cannot be renewed. Reauthorize a
            // fresh channel instead of retrying the retired lease.
            const gone = (cause?.status || cause?.cause?.status) === 410;
            const delay = gone ? undefined : delays[Math.min(failures++,delays.length-1)];
            const remaining = expiresAt-Date.now();
            // A transient control failure does not revoke the existing grant.
            // Keep its healthy channel, but never retry beyond actual expiry or
            // renew the local deadline without a successful server response.
            if (temporary && delay !== undefined && remaining > 0) {
              schedule(Math.min(delay,remaining));
              return;
            }
            const code = temporary ? 'lease-unavailable' : 'grant-expired';
            this._connectionLost(new RemoteXAppNativeError(code, 'Native Viewer lease renewal failed', {cause}));
          }
        };
        if (epoch === this._epoch) schedule(Math.max(0,Math.min(grant.renewAfterMs,expiresAt-Date.now())));
      }, {once:true});
      display.addEventListener('clipboard', event => {
        if (epoch !== this._epoch || !this.clipboardEnabled || !clipboard) return;
        let text;
        try { text = validateClipboard(rich ? {items:event.detail?.items} : event.detail?.text, this.capabilities); } catch (_) { return; }
        this._clipboardText = text;
        this._clipboardTextRevision = event.detail?.revision;
        this._clipboardChanged();
        this._clipboardSync.offer(text, event.detail?.revision);
      });
      display.addEventListener('clipboardrevision', () => {
        if (epoch === this._epoch && this.clipboardEnabled) { this._clipboardSync.emit(); this._clipboardSync.schedule(0); }
      });
      display.addEventListener('keyboardpolicychange', () => {
        if (epoch === this._epoch) this.dispatchEvent(new CustomEvent('keyboardpolicychange', {detail:this.keyboardPolicy}));
      });
      await new Promise((resolve, reject) => {
        let painted = false, connected = false, checking = false, poll;
        const cleanup = () => { clearTimeout(poll); signal.removeEventListener('abort', abort); display.removeEventListener('frame', frame); display.removeEventListener('connect', connect); display.removeEventListener('disconnect', disconnect); };
        const fail = error => { cleanup(); reject(error); };
        const abort = () => fail(signal.reason);
        const check = async () => {
          if (!painted || !connected || checking) return;
          checking = true;
          try {
            current();
            const actual = await this.manager.getInstance(prepared.id, { signal });
            current();
            if (actual.sessionGeneration !== prepared.sessionGeneration || actual.displayComponentDigest !== prepared.displayComponentDigest || actual.sessionState !== 'running') throw new RemoteXAppNativeError('stale-generation', 'Session changed during connection');
            const status = actual.applicationStatus;
            if (status?.generation === prepared.sessionGeneration && status.state === 'ready') {
              this.instance = actual;
              cleanup(); resolve(); return;
            }
            if (status?.state === 'error') throw new RemoteXAppNativeError('application-failed', 'Application is not ready');
            poll = setTimeout(check, 250);
          } catch (error) { fail(error); }
          finally { checking = false; }
        };
        const frame = () => { painted = true; check(); };
        const connect = () => { connected = true; check(); };
        const disconnect = () => fail(new RemoteXAppNativeError('display-disconnected', 'Display disconnected before readiness'));
        signal.addEventListener('abort', abort, { once:true });
        display.addEventListener('frame', frame);
        display.addEventListener('connect', connect);
        display.addEventListener('disconnect', disconnect);
        if (signal.aborted) abort();
      });
      current();
      display.addEventListener('disconnect', () => {
        if (epoch !== this._epoch) return;
        this._connectionLost(new RemoteXAppNativeError('display-disconnected', 'Display disconnected'));
      }, { once:true });
      if (this._displaySettings.resize !== null && this.capabilities.displayControls) display.configureDisplay(this._displaySettings);
      this._transport = socketURL.protocol === 'wss:' ? 'wss' : 'ws-loopback';
      this._connectedAt = performance.now();
      if (this._lastDisconnect && this._lastDisconnect.recoveredAt == null) {
        const recoveredAt = Date.now();
        this._lastDisconnect = {...this._lastDisconnect,recoveredAt,durationMs:Math.max(0,recoveredAt-this._lastDisconnect.at)};
      }
      const previousBinding = this._clipboardBinding;
      const binding = clipboard
        ? JSON.stringify([prepared.id, prepared.sessionGeneration, prepared.displayComponentDigest, grant?.clipboardLogin || ''])
        : null;
      if (previousBinding && previousBinding !== binding) this._clipboardSync.reset();
      this._clipboardBinding = binding;
      this.clipboardEnabled = clipboard && Object.values(this._clipboardSync.requested).some(mode => mode !== 'off');
      this._state('ready', { generation:prepared.sessionGeneration, transport:this._transport });
      if (epoch === this._epoch && this.clipboardEnabled && previousBinding && previousBinding === binding) {
        this._clipboardChanged();
        void this._clipboardSync.reconnect();
      }
      this._startHeartbeat(signal);
      this.dispatchEvent(new CustomEvent('ready', { detail:{ instance:this.instance } }));
      return this.instance;
    } catch (cause) {
      if (epoch === this._epoch) {
        const error = cause instanceof RemoteXAppNativeError ? cause : new RemoteXAppNativeError('connection-failed', 'Native Viewer connection failed', { cause });
        this._closeConnection(true, retainClipboard && retryable(error));
        this._state('failed', { code:error.code, ...(error.cause?.status ? {httpStatus:error.cause.status} : {}) });
        throw error;
      }
      throw cause;
    } finally { clearTimeout(timer); parentSignal?.removeEventListener('abort', cancelParent); }
  }

  _connectionLost(error) {
    const expected = this.instance, recoverable = retryable(error);
    this._lastDisconnect = {at:Date.now(),code:error.code,httpStatus:error.cause?.status || null};
    this._closeConnection(false, recoverable);
    const closedEpoch = this._epoch;
    this._state(recoverable ? 'disconnected' : 'failed', {code:error.code, ...(error.cause?.status ? {httpStatus:error.cause.status} : {})});
    // State listeners can synchronously disconnect, replace or dispose this
    // Viewer. A late callback must not undo that decision or renew old grants.
    if (recoverable && closedEpoch === this._epoch && !this._disposed && (!this.runtime || this.runtime.state === 'tracking'))
      this._reconnect.begin(expected, error);
  }

  /** Read-only, per-connection counters. No timer, traffic or content logging. */
  getStats() {
    const now = performance.now();
    const snapshot = {schemaVersion:1, state:this.state, code:this._stateCode || null,
      connectionEpoch:this._epoch, observedAt:now, available:false,
      transport:this._transport || null,
      ...(this._lastDisconnect ? {lastDisconnect:{...this._lastDisconnect}} : {}),
      connectedForMs:this._connectedAt == null ? null : Math.max(0, now - this._connectedAt)};
    if (this.state !== 'ready' || !this.capabilities.statistics) return snapshot;
    const raw = this._display?.getStats?.();
    const keys = ['receivedBytes','sentBytes','bufferedBytes','renderedFrames','width','height'];
    if (!raw || keys.some(key => !Number.isSafeInteger(raw[key]) || raw[key] < 0)) return snapshot;
    const udpKeys = ['udpReceivedBytes','udpPackets','udpRectangles'];
    const udp = this.capabilities.udp && udpKeys.every(key => Number.isSafeInteger(raw[key]) && raw[key] >= 0);
    const screenUDP = udp && raw.screenTransport === 'webrtc-udp' && raw.udpRectangles > 0;
    return {...snapshot, available:true, ...Object.fromEntries(keys.map(key => [key, raw[key]])),
      ...(this.capabilities.latency ? {latency:{wss:latencySample(raw.latency?.wss),
        udp:udp ? latencySample(raw.latency?.udp) : {state:'inactive'}}} : {}),
      ...(this.capabilities.udpLoss ? {udpLoss:udp ? udpLossSample(raw.udpLoss) : {state:'inactive'}} : {}),
      ...(udp ? {...Object.fromEntries(udpKeys.map(key => [key,raw[key]])),
        transport:screenUDP ? 'webrtc-udp' : this._transport,
        ...(screenUDP ? {webRTCPath:this.instance?.nativeTransport?.mode === 'turn' ? 'turn' : 'direct'} : {}),
        controlTransport:this._transport, udpState:raw.udpState, udpReason:raw.udpReason} : {})};
  }

  /** Native wire submission, never an App ACK or implicit clipboard operation. */
  _input(method, value, {signal, requestId = globalThis.crypto?.randomUUID?.(), ...options} = {}) {
    if (signal?.aborted) throw signal.reason;
    if (this.state !== 'ready' || !this.capabilities[method === 'sendText' ? 'programmaticText' : 'programmaticKeys'])
      throw new RemoteXAppNativeError('input-unavailable', 'Native programmatic input is unavailable');
    if (this.runtime && this.runtime.state !== 'tracking') throw new RemoteXAppNativeError('stale-generation', 'Runtime has ended');
    if (requestId !== undefined && (typeof requestId !== 'string' || !/^[a-zA-Z0-9_-]{1,64}$/.test(requestId))) throw new TypeError('Invalid requestId');
    const target={instanceId:this.instance.id,sessionGeneration:this.instance.sessionGeneration,connectionEpoch:this._epoch};
    try {
      const stamp = result => ({...result,...target,...(requestId ? {requestId} : {})});
      const result=this._display[method](value,{...options,signal});
      return method === 'sendText' ? Promise.resolve(result).then(stamp) : stamp(result);
    } catch(error) {
      throw new RemoteXAppNativeError(error.code || 'input-uncertain', 'Native input submission failed', {cause:error});
    }
  }
  async sendText(text, options) {
    try { return await this._input('sendText',text,options); }
    catch (error) {
      if (error instanceof RemoteXAppNativeError || error.name === 'AbortError' || error instanceof TypeError) throw error;
      throw new RemoteXAppNativeError(error.code || 'input-uncertain', 'Native text submission failed', {cause:error});
    }
  }
  sendKey(key, options) { return this._input('sendKey',key,options); }
  configureDisplay({scale = true, resize = false} = {}) {
    if (this.state !== 'ready' || !this.capabilities.displayControls) throw new RemoteXAppNativeError('unsupported','Display controls are unavailable');
    if (typeof scale !== 'boolean' || typeof resize !== 'boolean') throw new TypeError('Invalid display settings');
    if (resize && !this.capabilities.remoteResize) throw new RemoteXAppNativeError('unsupported','Remote resize is unavailable');
    const result=this._display.configureDisplay({scale,resize});
    this._displaySettings={scale,resize};
    return result;
  }
  flushResize() { return this.state === 'ready' && this.capabilities.remoteResize ? this._display.flushResize() : false; }

  _startHeartbeat(signal) {
    const interval = this.heartbeatIntervalMs;
    if (!interval || !this.capabilities.latency || signal.aborted) return;
    const document = this.container.ownerDocument;
    const page = document?.defaultView;
    let timer, due;
    const schedule = () => {
      due = performance.now() + interval;
      timer = setTimeout(probe, interval);
    };
    const probe = () => {
      if (signal.aborted) return;
      clearTimeout(timer);
      try { this.measureLatency(); } catch { /* The display owns connection-loss detection. */ }
      if (!signal.aborted) schedule();
    };
    const wake = () => {
      if (document?.visibilityState !== 'hidden' && performance.now() >= due) probe();
    };
    document?.addEventListener('visibilitychange', wake, {signal});
    page?.addEventListener('pageshow', wake, {signal});
    page?.addEventListener('online', wake, {signal});
    signal.addEventListener('abort', () => clearTimeout(timer), {once:true});
    schedule();
  }

  /** Explicit bounded RTT sampling; getStats() remains passive. */
  measureLatency() {
    if (this.state !== 'ready' || !this.capabilities.latency) return false;
    return this._display.measureLatency();
  }


  configureTransport(preferUDP) {
    if (this.state !== 'ready' || !this.capabilities.udp) throw new RemoteXAppNativeError('unsupported', 'UDP is unavailable');
    this.preferUDP = !!preferUDP;
    this._display.configureTransport(this.preferUDP);
  }

  get keyboardPolicy() { return this._display?.keyboardPolicy || null; }
  configureKeyboard(settings) {
    if (this.state !== 'ready' || !this.capabilities.keyboardPolicy) throw new RemoteXAppNativeError('unsupported', 'Keyboard policy is unavailable');
    const applied = this._display.configureKeyboard(settings);
    this._keyboardPolicy = structuredClone(settings);
    return {applied};
  }
  focus() { if (this.state === 'ready') { this._display?.focus?.(); this._clipboardSync.activate(); } }
  blur() { this._clipboardSync.deactivate(); this._display?.blur?.(); }

  getClipboardState() { return this._clipboardSync.snapshot(); }
  async configureClipboard(options) {
    if (!this.capabilities.clipboard) throw new RemoteXAppNativeError('unsupported', 'Native clipboard is unavailable');
    const pending = this._clipboardSync.configure(options);
    this.clipboardEnabled = Object.values(this._clipboardSync.requested).some(mode => mode !== 'off');
    ++this._clipboardRevision;
    this._clipboardText = undefined;
    this._clipboardChanged();
    return pending;
  }
  requestClipboardPermission() { return this._clipboardSync.requestPermission(); }
  resetClipboard() { this.enableClipboard(false); }

  _clipboardChanged() {
    this.dispatchEvent(new CustomEvent('clipboardchange', {detail:{enabled:this.clipboardEnabled,
      available:this._clipboardText !== undefined, bytes:this._clipboardText?.bytes || 0}}));
  }
  enableClipboard(enabled = true) {
    if (enabled && (this.state !== 'ready' || !this.capabilities.clipboard)) throw new RemoteXAppNativeError('unsupported', 'Native text clipboard is unavailable');
    this._clipboardSync.reset();
    this._clipboardSync.requested = {toRemote:enabled ? 'manual' : 'off', toLocal:enabled ? 'manual' : 'off'};
    ++this._clipboardRevision;
    this._clipboardBusy = false;
    this.clipboardEnabled = !!enabled;
    this._clipboardText = undefined;
    this._clipboardChanged();
  }
  _clipboardContext(epoch = this._epoch, grant = this._clipboardRevision) {
    if (epoch !== this._epoch || grant !== this._clipboardRevision || this.state !== 'ready' || !this.clipboardEnabled || !this.capabilities.clipboard)
      throw new RemoteXAppNativeError('clipboard-cancelled', 'Clipboard action no longer belongs to this Viewer');
    if (globalThis.document?.hidden || !globalThis.document?.hasFocus())
      throw new RemoteXAppNativeError('clipboard-focus', 'Focus this page before using clipboard');
    return this._display;
  }
  async _clipboardAction(direction) {
    const epoch = this._epoch, grant = this._clipboardRevision;
    this._clipboardContext(epoch, grant);
    if (!globalThis.navigator?.userActivation?.isActive) throw new RemoteXAppNativeError('clipboard-gesture', 'Use an explicit clipboard action');
    const mode = this._clipboardSync.requested[direction === 'download' ? 'toLocal' : 'toRemote'];
    if (mode === 'off') throw new RemoteXAppNativeError('clipboard-disabled', 'Clipboard direction is off');
    if (this._clipboardSync.busy) throw new RemoteXAppNativeError('clipboard-busy', 'Automatic clipboard action is pending');
    if (this._clipboardBusy) throw new RemoteXAppNativeError('clipboard-busy', 'Another clipboard action is pending');
    if (direction === 'download' && this._clipboardText === undefined) throw new RemoteXAppNativeError('clipboard-empty', 'Copy text inside the remote App first');
    this._clipboardSync.retire();
    this._clipboardBusy = true;
    let timer, expires, startedWrite = false, timedOut = false, completedPhase = 'baseline', completedBaseline, completedRemoteRevision;
    const bounded = (promise, ms = 5000) => Promise.race([promise, new Promise((_,reject) => {
      clearTimeout(timer); expires = Date.now() + ms;
      timer = setTimeout(() => { timedOut = true; reject(new RemoteXAppNativeError(startedWrite ? 'clipboard-uncertain' : 'clipboard-timeout', 'Clipboard action did not finish in time')); }, ms);
    })]);
    const current = () => {
      if (timedOut) throw new RemoteXAppNativeError('clipboard-cancelled', 'Clipboard action timed out');
      if (expires && Date.now() >= expires) throw new RemoteXAppNativeError(startedWrite ? 'clipboard-uncertain' : 'clipboard-timeout', 'Clipboard action timed out');
      return this._clipboardContext(epoch, grant);
    };
    const localCall = action => globalThis.navigator?.locks?.request
      ? navigator.locks.request('remotexapp-native-clipboard', {ifAvailable:true}, lock => {
        if (!lock) throw new RemoteXAppNativeError('clipboard-busy', 'Another Viewer clipboard call is pending');
        current();
        return action();
      }) : action();
    try {
      if (direction === 'download') {
        if (this.capabilities.clipboardConditional && this._clipboardTextRevision !== this._display.clipboardRevision)
          throw new RemoteXAppNativeError('clipboard-remote-changed', 'Wait for the current remote clipboard snapshot');
        completedRemoteRevision = this._clipboardTextRevision;
        const verified = this._clipboardSync.permissions.read === 'granted';
        completedBaseline = await bounded(localCall(() => {
          current(); startedWrite = true; completedPhase = 'clipboard-uncertain';
          return verified
            ? writeAndVerifyClipboard(this._clipboardText, this.capabilities, {check:current})
            : writeClipboard(this._clipboardText, this.capabilities);
        }));
        try { current(); }
        catch { throw new RemoteXAppNativeError('clipboard-uncertain', 'Local clipboard write may have completed after the Viewer changed'); }
        completedPhase = verified ? 'copied-to-local' : 'write-accepted';
        return {status:completedPhase};
      }
      const text = direction === 'clear' ? validateClipboard('', this.capabilities) : await bounded(localCall(() => readClipboard(this.capabilities)));
      const display = current();
      if (direction !== 'clear' && text.bytes === 0) return {status:'empty-noop'};
      if (this.capabilities.clipboardConditional && display.clipboardRevision) {
        startedWrite = true; completedPhase = 'clipboard-uncertain';
        const accepted = await bounded(display.submitClipboard(text.items, null), clipboardTransferTimeout(text.bytes) + 1000);
        current(); completedRemoteRevision = accepted.revision; completedPhase = 'baseline';
      } else sendClipboard(display, text, this.capabilities);
      if (direction !== 'clear') completedBaseline = text;
      return {status:'submitted'}; // Native admission is not application paste/readback.
    } catch (error) {
      if (error instanceof RemoteXAppNativeError) throw error;
      throw new RemoteXAppNativeError(typeof error?.code === 'string' ? error.code : error?.name === 'NotAllowedError' ? 'clipboard-denied' : 'clipboard-unavailable', 'Browser clipboard action failed', {cause:error});
    } finally {
      clearTimeout(timer);
      if (epoch === this._epoch && grant === this._clipboardRevision) { this._clipboardBusy = false; this._clipboardSync.manualCompleted(completedPhase, completedBaseline, completedRemoteRevision); }
    }
  }
  copyClipboardToRemote() { return this._clipboardAction('upload'); }
  copyClipboardToLocal() { return this._clipboardAction('download'); }
  clearRemoteClipboard() { return this._clipboardAction('clear'); }

  reconnect() {
    this._reconnect.cancel();
    return this._connect(this.instance?.id, undefined, true);
  }

  disconnect() {
    this._reconnect.cancel();
    this._closeConnection();
  }

  _closeConnection(notify = true, retainClipboard = false) {
    const keep = retainClipboard && !!this._clipboardBinding &&
      Object.values(this._clipboardSync.requested).some(mode => mode !== 'off');
    if (!keep) this._clipboardBinding = null;
    this._clipboardSync.reset(keep);
    ++this._epoch;
    clearTimeout(this._grantTimer);
    this._grantTimer = null;
    const grant = this._grant;
    this._grant = null;
    // Closing the owned WSS is authoritative; this best-effort authenticated
    // revocation also cleans pending grants without waiting for expiry.
    if (grant) this.manager.request(`${grant.base}/revoke`, {method:'POST', body:grant.request}).catch(() => {});
    this._transport = null;
    this._connectedAt = null;
    ++this._clipboardRevision;
    this.clipboardEnabled = false;
    this._clipboardText = undefined;
    this._clipboardBusy = false;
    this._clipboardChanged();
    this._controller?.abort(new DOMException('Viewer disconnected', 'AbortError'));
    this._controller = null;
    const display = this._display;
    this._display = null;
    display?.disconnect();
    this.container.replaceChildren();
    if (notify && !this._disposed) this._state('disconnected');
  }

  dispose() {
    if (this._disposed) return;
    this.disconnect();
    this._unbindRuntime?.();
    this._clipboardSync.dispose();
    this._disposed = true;
    this._state('disposed');
  }
}
