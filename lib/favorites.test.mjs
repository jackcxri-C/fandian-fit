import test from 'node:test';
import assert from 'node:assert/strict';
import {readFavoriteIds,toggleFavoriteId} from './favorites.ts';

const valid=new Set(['a','b','c']);

test('saved favorites ignore corrupt, duplicate, and unknown ids',()=>{
  assert.deepEqual(readFavoriteIds(null,valid),[]);
  assert.deepEqual(readFavoriteIds('{bad json',valid),[]);
  assert.deepEqual(readFavoriteIds(JSON.stringify(['a','a','missing',2,'b']),valid),['a','b']);
});

test('favorite toggle adds and removes without changing the source set',()=>{
  const original=new Set(['a']);
  assert.deepEqual([...toggleFavoriteId(original,'b')],['a','b']);
  assert.deepEqual([...toggleFavoriteId(original,'a')],[]);
  assert.deepEqual([...original],['a']);
});
