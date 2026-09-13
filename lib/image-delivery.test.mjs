import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {fitnessRecipes} from './recipes.ts';
import {thumbnailFor} from './recipe-images.ts';

test('every fitness recipe resolves to its own lightweight thumbnail',()=>{
  const sources=fitnessRecipes.map(recipe=>thumbnailFor(recipe.image,recipe.imageTile));
  assert.equal(new Set(sources).size,180);
  for(const source of sources){
    assert.match(source,/^\/images\/fitness-tiles\/sheet-\d+-tile-\d+\.webp$/);
    const file=fileURLToPath(new URL(`../public${source}`,import.meta.url));
    assert.ok(existsSync(file),`${source} is missing`);
    assert.ok(statSync(file).size<=60_000,`${source} is too large`);
  }
});

test('non-atlas images keep their original source',()=>{
  assert.equal(thumbnailFor('/images/tomato-eggs.webp'),'/images/tomato-eggs.webp');
  assert.equal(thumbnailFor('/images/fitness-sheet-1.webp'),'/images/fitness-sheet-1.webp');
});

test('the deployed site lets browsers reuse static assets',()=>{
  const headers=readFileSync(new URL('../public/_headers',import.meta.url),'utf8');
  assert.match(headers,/\/images\/fitness-tiles\/\*/);
  assert.match(headers,/max-age=2592000/);
  assert.match(headers,/\/_next\/static\/\*/);
  assert.match(headers,/immutable/);
});
