import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {fitnessRecipes,food,foodReferences,nutrition} from './recipes.ts';

const bounds={
  cut:{kcal:[300,650],protein:[25,65]},
  gain:{kcal:[650,1200],protein:[40,90]},
  balance:{kcal:[450,850],protein:[30,75]},
};

test('all 180 visible goal meals pass the locked nutrition audit',()=>{
  assert.equal(fitnessRecipes.length,180);
  for(const recipe of fitnessRecipes){
    const totals=recipe.ingredients.reduce((sum,item)=>({
      protein:sum.protein+item.protein*item.grams/100,
      carbs:sum.carbs+item.carbs*item.grams/100,
      fat:sum.fat+item.fat*item.grams/100,
    }),{protein:0,carbs:0,fat:0});
    const expected={
      protein:Math.round(totals.protein/recipe.servings),
      carbs:Math.round(totals.carbs/recipe.servings),
      fat:Math.round(totals.fat/recipe.servings),
      kcal:Math.round((totals.protein*4+totals.carbs*4+totals.fat*9)/recipe.servings/10)*10,
    };
    assert.deepEqual(nutrition(recipe),expected,recipe.name);
    const rule=bounds[recipe.goal];
    assert.ok(expected.kcal>=rule.kcal[0]&&expected.kcal<=rule.kcal[1],`${recipe.name}: ${expected.kcal} kcal`);
    assert.ok(expected.protein>=rule.protein[0]&&expected.protein<=rule.protein[1],`${recipe.name}: ${expected.protein} g protein`);
    for(const item of recipe.ingredients){
      assert.ok(Number.isFinite(item.grams)&&item.grams>0&&item.protein>=0&&item.carbs>=0&&item.fat>=0);
      assert.ok(item.referenceKey in food,`${recipe.name}/${item.name} is missing a reference key`);
      assert.ok(foodReferences[item.referenceKey],`${recipe.name}/${item.name} is missing source provenance`);
      assert.deepEqual([item.protein,item.carbs,item.fat],food[item.referenceKey]);
      assert.ok(item.protein+item.carbs+item.fat<=105,`${item.referenceKey} exceeds 105 g macros per 100 g`);
    }
    assert.ok(Number.isInteger(recipe.imageTile)&&recipe.imageTile>=0&&recipe.imageTile<9,`${recipe.name} has an invalid image tile`);
    assert.ok(existsSync(resolve('public',recipe.image.replace(/^\//,''))),`${recipe.name} image is missing`);
  }
});
