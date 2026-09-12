import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const entry=readFileSync(new URL('../app/cookbook-entry.tsx',import.meta.url),'utf8');
const layout=readFileSync(new URL('../app/layout.tsx',import.meta.url),'utf8');
const css=readFileSync(new URL('../app/globals.css',import.meta.url),'utf8');

test('the entrance has a complete visual poster before WebGL is ready',()=>{
  assert.match(entry,/className="cookbook-poster"/);
  assert.match(entry,/className="poster-book"/);
  assert.equal((entry.match(/poster-dish poster-dish-/g)??[]).length,6);
  assert.doesNotMatch(entry,/status!=='ready'&&<div className="cookbook-poster"/);
});

test('the visual poster uses the meal atlas and yields only after the 3D scene is ready',()=>{
  assert.match(css,/\.poster-dish\{[^}]*cinematic-dishes\.webp/);
  assert.match(css,/\.cookbook-scene\[data-ready="true"\] \.cookbook-poster\{/);
  assert.match(css,/\.cookbook-canvas\{[^}]*z-index:1/);
});

test('critical entrance artwork is preloaded',()=>{
  assert.match(layout,/rel="preload"[^>]+cinematic-dishes\.webp/);
  assert.match(layout,/rel="preload"[^>]+book-cloth\.webp/);
});
