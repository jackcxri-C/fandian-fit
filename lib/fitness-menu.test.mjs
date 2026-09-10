import test from 'node:test';
import assert from 'node:assert/strict';
import {recipes,nutrition} from './recipes.ts';
import {fitnessGoals,goalRecipes,goalRange} from './fitness-goals.ts';

test('each fitness goal has 30 distinct, complete meals',()=>{
  for(const goal of fitnessGoals){
    const items=goalRecipes(recipes,goal.id);
    assert.equal(items.length,30,`${goal.id} should have 30 recipes`);
    assert.equal(new Set(items.map(item=>item.id)).size,30);
    assert.ok(items.every(item=>item.ingredients.length>=6&&item.steps.length>=4&&item.riceIncluded));
    const range=goalRange(items);assert.ok(range&&range.minKcal>0&&range.minProtein>20);
  }
});

test('fitness recipes expose real macros and do not duplicate names',()=>{
  const items=recipes.filter(item=>item.goal);assert.equal(new Set(items.map(item=>item.name)).size,90);
  for(const item of items){const n=nutrition(item);assert.ok(n.kcal>250&&n.kcal<1300);assert.ok(n.protein>=25);}
});
