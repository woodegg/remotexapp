import test from 'node:test';
import assert from 'node:assert/strict';
import {shutdownVeto} from './native-shutdown.js';

test('only valid strictly older non-cancelled history is ignored without mutation',()=>{
  for(const state of ['completed','failed','timed-out','blocked','requested',undefined]) {
    for(const generation of [0,9,10,11,undefined,null,'9',-1,1.5,Infinity,Number.MAX_SAFE_INTEGER+1]) {
      const instance={sessionGeneration:10,shutdown:{state,generation}},before=structuredClone(instance);
      assert.equal(shutdownVeto(instance),!(generation===0||generation===9),String(generation));
      assert.deepEqual(instance,before);
    }
  }
});
test('invalid current generation cannot prove that history is older',()=>{
  for(const sessionGeneration of [undefined,null,'10',-1,1.5,Infinity,Number.MAX_SAFE_INTEGER+1])
    assert.equal(shutdownVeto({sessionGeneration,shutdown:{generation:0,state:'completed'}}),true);
});
test('absent or explicitly cancelled shutdown preserves existing admission',()=>{
  for(const instance of [undefined,null,{}, {sessionGeneration:0},
    {sessionGeneration:10,shutdown:{state:'cancelled',generation:10}},
    {shutdown:{state:'cancelled'}}]) assert.equal(shutdownVeto(instance),false);
  assert.equal(shutdownVeto({sessionGeneration:0,shutdown:{generation:0,state:'completed'}}),true);
});
