import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {fitnessRecipes} from './recipes.ts';
import {thumbnailFor,previewFor} from './recipe-images.ts';

const page=readFileSync(new URL('../app/page.tsx',import.meta.url),'utf8');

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

test('every fitness recipe has an immediate compact JPEG preview',()=>{
  const sources=fitnessRecipes.map(recipe=>previewFor(recipe.image,recipe.imageTile));
  assert.equal(new Set(sources).size,180);
  for(const source of sources){
    assert.match(source,/^\/images\/fitness-previews\/sheet-\d+-tile-\d+\.jpg$/);
    const file=fileURLToPath(new URL(`../public${source}`,import.meta.url));
    assert.ok(existsSync(file),`${source} is missing`);
    assert.ok(statSync(file).size<=8_000,`${source} is too large`);
  }
});

test('meal photos render the JPEG preview before the full WebP',()=>{
  assert.match(page,/previewFor/);
  assert.match(page,/photo-preview/);
  assert.match(page,/photo-final/);
});

test('the deployed site lets browsers reuse static assets',()=>{
  const headers=readFileSync(new URL('../public/_headers',import.meta.url),'utf8');
  assert.match(headers,/\/images\/fitness-tiles\/\*/);
  assert.match(headers,/\/images\/fitness-previews\/\*/);
  assert.match(headers,/max-age=2592000/);
  assert.match(headers,/\/_next\/static\/\*/);
  assert.match(headers,/immutable/);
});
