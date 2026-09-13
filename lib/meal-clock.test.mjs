import test from 'node:test';
import assert from 'node:assert/strict';
import {mealClock,beijingDateTime,mealOrder,canAutoAdvance,matchesFilter,recommend,filters} from './meal-clock.ts';
import {recipes,fitnessRecipes} from './recipes.ts';
const ids=['tomato-eggs','kung-pao','chicken-curry','mapo-tofu','fried-rice','bolognese'].map(id=>({id}));
const soupFormats=new Set(['soup','hotpot']);
const namedVegetable=/(?:蔬菜|沙拉|生菜|菠菜|西兰花|青菜|冬瓜|南瓜|黄瓜|番茄|菌菇|蘑菇|香菇|芦笋|花菜|彩椒|胡萝卜)/;
const visiblySoup=recipe=>soupFormats.has(recipe.format)||recipe.category==='清爽汤菜'||/(?:汤|锅)$/.test(recipe.name);
test('autoplay stops for every user-safety condition',()=>{
  const active={enabled:true,interacting:false,reading:false,hidden:false,reducedMotion:false,onScreen:true};
  assert.equal(canAutoAdvance(active),true);
  for(const change of [{enabled:false},{interacting:true},{reading:true},{hidden:true},{reducedMotion:true},{onScreen:false}])assert.equal(canAutoAdvance({...active,...change}),false);
});
test('meal windows use Beijing time at every boundary',()=>{
  for(const [time,period] of [['04:59','night'],['05:00','breakfast'],['09:59','breakfast'],['10:00','lunch'],['14:00','afternoon'],['17:00','dinner'],['21:00','night']])
    assert.equal(mealClock(new Date(`2026-09-09T${time}:00+08:00`)).period,period);
});
test('date rolls at Beijing midnight and not local midnight',()=>{
  assert.equal(mealClock(new Date('2026-09-09T15:59:59Z')).day,'2026-09-09');
  assert.equal(mealClock(new Date('2026-09-09T16:00:00Z')).day,'2026-09-10');
});
test('semantic datetime is explicitly rendered in Beijing UTC+8',()=>{
  assert.equal(beijingDateTime(new Date('2026-09-09T16:05:00Z')),'2026-09-10T00:05:00+08:00');
});
test('same half hour is stable, next half hour changes order',()=>{
  const a=new Date('2026-09-09T12:01:00+08:00'),b=new Date('2026-09-09T12:29:59+08:00'),c=new Date('2026-09-09T12:30:00+08:00');
  assert.deepEqual(mealOrder(ids,a),mealOrder(ids,b));assert.notDeepEqual(mealOrder(ids,a),mealOrder(ids,c));
  assert.equal(mealClock(a).nextChange.toISOString(),'2026-09-09T04:30:00.000Z');
});
test('all dishes remain available exactly once; source remains unchanged',()=>{
  const before=JSON.stringify(ids);
  for(let hour=0;hour<24;hour++) {
    const result=mealOrder(ids,new Date(`2026-09-09T${String(hour).padStart(2,'0')}:00:00+08:00`));
    assert.deepEqual(result.map(x=>x.id).sort(),ids.map(x=>x.id).sort());
  }
  assert.equal(JSON.stringify(ids),before);assert.deepEqual(mealOrder([],new Date()),[]);
});
test('蔬菜与汤 only contains an obvious soup or vegetable-led dish',()=>{
  const selected=recipes.filter(recipe=>matchesFilter(recipe,'vegetables'));
  assert.ok(selected.length>=12);
  for(const recipe of selected){
    const relevant=soupFormats.has(recipe.format)||['蔬菜','清爽汤菜'].includes(recipe.category)||namedVegetable.test(recipe.name);
    assert.equal(relevant,true,`${recipe.name} is not visibly related to vegetables or soup`);
  }
});
test('蔬菜与汤 recommendations always visibly include soup',()=>{
  for(const goal of ['cut','gain','balance']){
    const pool=fitnessRecipes.filter(recipe=>recipe.goal===goal);
    for(let hour=5;hour<24;hour+=3){
      for(let round=0;round<4;round++){
        const selected=recommend(pool,new Date(`2026-09-09T${String(hour).padStart(2,'0')}:00:00+08:00`),{filter:'vegetables',round,limit:6});
        assert.equal(selected.length,6);
        assert.ok(selected.filter(visiblySoup).length>=2,`${goal} ${hour}:00 round ${round} returned too little soup: ${selected.map(recipe=>recipe.name).join('、')}`);
      }
    }
  }
});
test('the quick filter is honest and still offers a full recommendation set for every goal',()=>{
  assert.equal(filters.find(filter=>filter.id==='quick')?.label,'25 分钟内');
  for(const goal of ['cut','gain','balance']){
    const selected=fitnessRecipes.filter(recipe=>recipe.goal===goal&&matchesFilter(recipe,'quick'));
    assert.ok(selected.length>=6,`${goal} has only ${selected.length} quick recipes`);
    assert.ok(selected.every(recipe=>recipe.minutes<=25));
  }
});
