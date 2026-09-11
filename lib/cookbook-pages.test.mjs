import {test} from 'node:test';
import assert from 'node:assert/strict';
import {leafHeight,leafContent} from './cookbook-pages.ts';

test('the most recently turned left page must sit above the previous left page',()=>{
  assert.ok(leafHeight(1,1,2,.42)>leafHeight(0,1,2,.42),'old left page remains above latest page');
});
test('each settled spread pairs the newly exposed recipe with its own photo',()=>{
  for(let i=0;i<3;i++){
    assert.equal(leafContent(i).back,leafContent(i+1).front);
    assert.ok(leafHeight(i,0,3,.5)>leafHeight(i+1,0,3,.5));
    if(i>0)assert.ok(leafHeight(i,1,3,.5)>leafHeight(i-1,1,3,.5));
  }
});
