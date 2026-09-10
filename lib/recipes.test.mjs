import test from 'node:test';
import assert from 'node:assert/strict';
import { recipes, nutrition, dayKey, dailyRecipes } from './recipes.ts';

test('every recipe has a complete reading journey',()=>{
  assert.equal(new Set(recipes.map(r=>r.id)).size,recipes.length);
  for(const r of recipes){
    // Simple dishes such as steamed pumpkin genuinely need only two ingredients.
    assert.ok(r.ingredients.length>=2);assert.ok(r.steps.length>=4);assert.ok(r.imageCredit);assert.ok(r.allergens);assert.ok(r.servings>0);
    for(const i of r.ingredients)assert.ok(i.grams>0&&i.protein>=0&&i.carbs>=0&&i.fat>=0);
    const n=nutrition(r);assert.ok(n.kcal>0&&n.kcal<1200);assert.ok(n.protein>0);
    assert.ok(Math.abs(n.kcal-(n.protein*4+n.carbs*4+n.fat*9))<15);
  }
});
test('daily rotation is stable, complete and changes on another day',()=>{
  assert.deepEqual(dailyRecipes('2026-09-08'),dailyRecipes('2026-09-08'));
  assert.equal(dailyRecipes('2026-09-08').length,recipes.length);
  assert.notEqual(dailyRecipes('2026-09-08')[0].id,dailyRecipes('2026-09-09')[0].id);
});
test('Beijing date switches at UTC 16:00',()=>{
  assert.equal(dayKey(new Date('2026-09-08T15:59:00Z')),'2026-09-08');
  assert.equal(dayKey(new Date('2026-09-08T16:00:00Z')),'2026-09-09');
});
test('nutrition uses grams and recipe servings, not the image portion',()=>{
  const sample={...recipes[0],servings:2,ingredients:[{name:'sample',grams:200,protein:10,carbs:20,fat:5}]};
  assert.deepEqual(nutrition(sample),{protein:10,carbs:20,fat:5,kcal:170});
});
