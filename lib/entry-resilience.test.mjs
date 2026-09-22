import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';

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
  assert.match(css,/\.poster-dish\{[^}]*entrance-dishes\.webp/);
  assert.match(css,/\.poster-book-cover\{[^}]*entrance-cloth\.webp/);
  assert.match(css,/\.cookbook-scene\[data-ready="true"\] \.cookbook-poster/);
  assert.match(css,/\.cookbook-canvas\{[^}]*z-index:1/);
});

test('only lightweight entrance artwork is preloaded',()=>{
  assert.match(layout,/rel="preload"[^>]+entrance-dishes\.webp/);
  assert.match(layout,/rel="preload"[^>]+entrance-cloth\.webp/);
  assert.doesNotMatch(layout,/rel="preload"[^>]+(?:cinematic-dishes|book-cloth)\.webp/);
});

test('the browser tab icon is declared and deployable',()=>{
  assert.match(layout,/favicon\.svg/);
  assert.ok(existsSync(new URL('../public/favicon.svg',import.meta.url)));
});

test('touch devices use a guarded 3D film while pointer devices eagerly prepare WebGL',()=>{
  assert.doesNotMatch(entry,/requestIdleCallback/);
  assert.doesNotMatch(entry,/addEventListener\('load'/);
  assert.match(entry,/const touchDevice=window\.matchMedia\('\(hover: none\)'\)\.matches/);
  assert.match(entry,/queueMicrotask\(\(\)=>\{/);
  assert.match(entry,/openIntent\.current=true;setOpened\(true\);/);
  assert.match(entry,/if\(touchDevice\)\{setFilmState\('loading'\);playFilm\(\);\}/);
  assert.match(entry,/else startScene\(\)/);
  assert.match(entry,/<video[^>]+className="cookbook-film"[^>]+autoPlay[^>]+muted[^>]+playsInline/);
  assert.doesNotMatch(entry,/\{touch&&<video/);
  assert.match(css,/@media\(hover:none\)\{\.cookbook-film\{display:block\}\}/);
  assert.match(entry,/requestVideoFrameCallback/);
  assert.match(entry,/touch&&filmPainted/);
  assert.match(entry,/\/images\/cookbook-mobile-baseline\.mp4/);
  assert.ok(existsSync(new URL('../public/images/cookbook-mobile-baseline.mp4',import.meta.url)));
  assert.ok(readFileSync(new URL('../public/images/cookbook-mobile-baseline.mp4',import.meta.url)).byteLength<1_600_000);
  assert.match(entry,/if\(value\)startScene\(\)/);
});
