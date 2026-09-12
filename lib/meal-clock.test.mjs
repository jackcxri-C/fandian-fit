import test from 'node:test';
import assert from 'node:assert/strict';
import {mealClock,beijingDateTime,mealOrder,canAutoAdvance} from './meal-clock.ts';
const ids=['tomato-eggs','kung-pao','chicken-curry','mapo-tofu','fried-rice','bolognese'].map(id=>({id}));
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
