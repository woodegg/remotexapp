import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {replayCreditBatches} from '../../../../tests/native-audio/playback-credit-replay.mjs';

const source=readFileSync(new URL('./audio-worklet.js',import.meta.url),'utf8');
const trace=JSON.parse(readFileSync(new URL('../../../../tests/native-audio/fixtures/playback-render-batches.json',import.meta.url),'utf8'));

test('playback preserves PCM through recorded native render batches with real coordinator credits',async()=>{
  const result=await replayCreditBatches(source,trace);
  assert.ok(result.steadySamples>100000);
  assert.equal(result.zeroSamples,0,'complete PCM must not become internal silence during render batches');
  assert.equal(result.orderedSamples,true,'retained PCM remains complete and ordered');
  assert.equal(result.workletDrops,0);
  assert.equal(result.coordinatorDrops,0);
  assert.ok(result.maxQueue<=8&&result.maxInflight<=8&&result.maxPending<=8);
});
