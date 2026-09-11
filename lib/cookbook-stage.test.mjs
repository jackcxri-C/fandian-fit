import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {dishOrbit,dishSize,BOOK_SAFE_X,BOOK_SAFE_Y,coverHingeZ} from './cookbook-stage.ts';

test('all six dishes remain on a continuous visible circuit clear of the whole book envelope',()=>{
  for(const aspect of [.45,.65,1,1.8,2.8]){
    const {hw,hh}=dishSize(aspect);let previous=dishOrbit(0);
    for(let i=0;i<=12000;i++){
      const p=dishOrbit(i*Math.PI*2/12000);
      assert.ok(Math.hypot(p.x-previous.x,p.y-previous.y)<.002,'dish teleports at circuit boundary');
      assert.ok(Math.abs(p.x)+hw<.98&&Math.abs(p.y)+hh<.98,'dish leaves viewport');
      assert.ok(Math.abs(p.x)-hw>BOOK_SAFE_X||Math.abs(p.y)-hh>BOOK_SAFE_Y,'dish crosses reserved book area');
      previous=p;
    }
  }
});
test('opening and closing the bound left paper has no visibility threshold',()=>{
  const source=fs.readFileSync(new URL('../app/cookbook-scene.ts',import.meta.url),'utf8');
  assert.doesNotMatch(source,/leftBlock\.visible|restingLeft\.visible|gutter\.visible/);
  assert.match(source,/leftAssembly\.add\(leftBlock,leftLines\)/);
  assert.match(source,/leftAssembly\.add\(restingLeft\)/);
  assert.doesNotMatch(source,/plate\.visible\s*=|fitDishOnStage/);
  assert.match(source,/ShadowMaterial\(\{[^}]*depthWrite:false/,'transparent ground must not cut off the moving dishes');
  for(let i=1;i<=1000;i++)assert.ok(Math.abs(coverHingeZ(i/1000,.5)-coverHingeZ((i-1)/1000,.5))<.002);
});
