import test from 'node:test';
import assert from 'node:assert/strict';
import menu from './fitness-menu.json' with {type:'json'};
import {fitnessRecipes,nutrition} from './recipes.ts';
import {fitnessGoals,goalRecipes,goalRange} from './fitness-goals.ts';

test('each fitness goal has 60 distinct, complete meals',()=>{
  for(const goal of fitnessGoals){
    const items=goalRecipes(fitnessRecipes,goal.id);
    assert.equal(items.length,60,`${goal.id} should have 60 recipes`);
    assert.equal(new Set(items.map(item=>item.id)).size,60);
    assert.ok(items.every(item=>item.ingredients.length>=6&&item.steps.length>=4&&item.riceIncluded));
    const range=goalRange(items);assert.ok(range&&range.minKcal>0&&range.minProtein>20);
  }
});

test('fitness recipes expose real macros and do not duplicate names',()=>{
  const items=fitnessRecipes;assert.equal(new Set(items.map(item=>item.name)).size,180);
  for(const item of items){const n=nutrition(item);assert.ok(n.kcal>250&&n.kcal<1300);assert.ok(n.protein>=25);}
});

test('every goal has broad dish-format variety rather than a rice-bowl catalog',()=>{
  for(const goal of fitnessGoals){
    const rows=menu.filter(row=>row[0]===goal.id),formats=rows.map(row=>row[7]);
    assert.ok(new Set(formats).size>=15,`${goal.id} should cover at least 15 formats`);
    assert.ok(formats.filter(format=>format==='bowl').length<=13,`${goal.id} has too many bowls`);
    assert.ok(formats.some(format=>['salad','coldNoodle','lettuceCup','yogurtBowl'].includes(format)));
    assert.ok(formats.some(format=>['soup','porridge','stew','hotpot'].includes(format)));
    assert.ok(formats.some(format=>['bake','roast','stuffed','frittata','steamEgg','pancake'].includes(format)));
  }
});
