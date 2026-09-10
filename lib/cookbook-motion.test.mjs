import {test} from 'node:test';
import assert from 'node:assert/strict';
import {COVER_SECONDS,PAGE_COUNT,PAGE_SECONDS,PAGE_START,POPUP_START,OPEN_SECONDS,coverProgress,pageProgress,popupProgress} from './cookbook-motion.ts';
test('heavy cover has a visible opening phase before any sheet turns',()=>{
  assert.ok(COVER_SECONDS>=1.5);assert.equal(coverProgress(0),0);assert.equal(coverProgress(COVER_SECONDS),1);
  for(let i=0;i<PAGE_COUNT;i++)assert.equal(pageProgress(COVER_SECONDS,i),0);
});
test('each page turns slowly before the paper garden unfolds',()=>{
  assert.ok(PAGE_SECONDS>=1.3);assert.ok(Math.abs(pageProgress(PAGE_START+PAGE_SECONDS/2,0)-.5)<1e-9);
  assert.equal(pageProgress(PAGE_START+PAGE_SECONDS/2,1),0);
  for(let i=0;i<PAGE_COUNT;i++)assert.equal(pageProgress(OPEN_SECONDS,i),1);
  assert.equal(popupProgress(POPUP_START),0);
  for(let i=0;i<3;i++)assert.equal(popupProgress(OPEN_SECONDS,i),1);
  assert.ok(OPEN_SECONDS>6);
});
