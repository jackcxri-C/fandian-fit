import test from 'node:test';
import assert from 'node:assert/strict';
import { runViewTransition } from './view-transition.ts';

const nextFrame=async()=>{};
test('opens normally when native transitions are unavailable',()=>{
  let calls=0;const handle=runViewTransition(()=>calls++,{reducedMotion:false,nextFrame});
  assert.equal(calls,1);assert.equal(handle,null);
});
test('reduced motion does not start an animation',()=>{
  let calls=0;runViewTransition(()=>calls++,{reducedMotion:true,nextFrame,start:()=>{throw Error('must not animate');}});
  assert.equal(calls,1);
});
test('native transition applies the update once and waits for layout',async()=>{
  let calls=0,frames=0;
  const result=runViewTransition(()=>calls++,{reducedMotion:false,nextFrame:async()=>{frames++;},start:update=>{const finished=update();return {ready:Promise.resolve(),finished,skipTransition(){}};}});
  await result.finished;assert.equal(calls,1);assert.equal(frames,1);
});
test('a synchronous browser rejection still opens the recipe',()=>{
  let calls=0;runViewTransition(()=>calls++,{reducedMotion:false,nextFrame,start:()=>{throw Error('snapshot rejected');}});
  assert.equal(calls,1);
});
test('a browser throwing after invoking update cannot apply it twice',()=>{
  let calls=0;runViewTransition(()=>calls++,{reducedMotion:false,nextFrame,start:update=>{void update();throw Error('late rejection');}});
  assert.equal(calls,1);
});
