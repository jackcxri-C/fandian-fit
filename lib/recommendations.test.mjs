import test from 'node:test';
import assert from 'node:assert/strict';
import {recipes,classicRecipes} from './recipes.ts';
import {recommend,matchesFilter,filters,playbackReducer,playbackInteracting,canAutoAdvance} from './meal-clock.ts';
const noon=new Date('2026-09-09T12:00:00+08:00');
test('114 real recipes keep the original 24 catalog and six unique results',()=>{
  assert.equal(classicRecipes.length,24);assert.equal(recipes.length,114);const before=JSON.stringify(recipes);
  const menu=recommend(classicRecipes,noon);assert.equal(menu.length,6);assert.equal(new Set(menu.map(r=>r.id)).size,6);
  assert.equal(JSON.stringify(recipes),before);
});
test('new group replaces all six when enough unseen recipes exist',()=>{
  const history=[];
  for(let round=0;round<4;round++){
    const menu=recommend(classicRecipes,noon,{round,recent:history});
    assert.ok(menu.every(r=>!history.includes(r.id)));history.push(...menu.map(r=>r.id));
  }
  const fifth=recommend(classicRecipes,noon,{round:4,recent:history});assert.equal(fifth.length,6);
  assert.ok(fifth.every(r=>!history.slice(-6).includes(r.id)));
});
test('filters include only matching recipes, even when fewer than six exist',()=>{
  for(const {id} of filters){const menu=recommend(classicRecipes,noon,{filter:id});assert.ok(menu.length>0&&menu.length<=6);assert.ok(menu.every(r=>matchesFilter(r,id)));}
});
test('breakfast begins with breakfast food, not mapo tofu',()=>{
  const menu=recommend(classicRecipes,new Date('2026-09-09T08:00:00+08:00'));
  assert.ok(matchesFilter(menu[0],'breakfast'));
});
test('clock refresh keeps the current dish at the same index',()=>{
  const menu=recommend(classicRecipes,noon),anchor={id:menu[3].id,index:3};
  const next=recommend(classicRecipes,new Date('2026-09-09T12:30:00+08:00'),{recent:menu.map(r=>r.id),anchor});
  assert.equal(next[3].id,anchor.id);assert.equal(new Set(next.map(r=>r.id)).size,6);
  assert.ok(next.filter(r=>r.id!==anchor.id).every(r=>!menu.some(old=>old.id===r.id)));
});
test('explicit start works while its button keeps focus; later focus interaction pauses again',()=>{
  let state={enabled:true,hovered:false,focused:false,explicitResume:false};
  const running=()=>canAutoAdvance({enabled:state.enabled,interacting:playbackInteracting(state),reading:false,hidden:false,reducedMotion:false,onScreen:true});
  assert.equal(running(),true);
  state=playbackReducer(state,'manual');state=playbackReducer(state,'focus-enter');assert.equal(running(),false);
  state=playbackReducer(state,'start');assert.equal(running(),true);
  state=playbackReducer(state,'hover-enter');assert.equal(running(),false);
  state=playbackReducer(state,'hover-leave');assert.equal(running(),true);
  state=playbackReducer(state,'focus-enter');assert.equal(running(),false);
  state=playbackReducer(state,'focus-leave');assert.equal(running(),true);
  state=playbackReducer(state,'pause');assert.equal(running(),false);
});
test('empty input remains empty',()=>assert.deepEqual(recommend([],noon),[]));
