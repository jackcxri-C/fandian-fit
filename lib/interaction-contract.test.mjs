import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const page=readFileSync(new URL('../app/page.tsx',import.meta.url),'utf8');
const css=readFileSync(new URL('../app/globals.css',import.meta.url),'utf8');
test('recipe selection is not scheduled through native view transitions',()=>{
  assert.doesNotMatch(page,/startViewTransition|runViewTransition|requestAnimationFrame|flushSync/);
  const selection=page.match(/function transition\(next:Recipe\|null\) \{([\s\S]*?)\n  \}/)?.[1];
  assert.ok(selection);assert.match(selection,/setSelected\(next\)/);assert.doesNotMatch(selection,/await|setTimeout|\.then\(/);
});
test('recipe content is not delayed by staggered animations and exit hides immediately',()=>{
  assert.match(css,/\.recipe-body>section,\.recipe-meta,\.recipe-title,\.recipe-description\{animation:none\}/);
  assert.match(css,/\.recipe-dialog\[data-closed\]\{animation:none;display:none\}/);
});
test('recipe shortcuts and explicit main-food scope remain visible',()=>{
  assert.match(page,/开始做/);assert.match(page,/看食材/);assert.match(page,/仅这道菜 · 不含米饭/);assert.match(page,/含主食的一餐/);
});
test('the mobile recipe dialog clears the desktop centering transform',()=>{
  assert.match(page,/max-\[650px\]:translate-x-0/);
  assert.match(page,/max-\[650px\]:translate-y-0 \$\{cooking/);
});
test('the single-page brand does not trigger server-component prefetch',()=>{
  assert.doesNotMatch(page,/from ['"]next\/link['"]/);
  assert.match(page,/<a className="brand" href="\/"/);
});
