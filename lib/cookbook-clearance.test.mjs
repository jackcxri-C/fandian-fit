import {test} from 'node:test';
import assert from 'node:assert/strict';
import {clearBookSilhouette,fitDishOnStage} from './cookbook-clearance.ts';
test('dish rectangles never overlap the padded open book across a full orbit',()=>{
  for(const width of [.22,.52,.84]){
    const book={left:-width,right:width,bottom:-.6,top:.6};
    for(let i=0;i<720;i++){
      const angle=i*Math.PI/360,halfWidth=.16,halfHeight=.14;
      const p=clearBookSilhouette(Math.cos(angle)*.88,Math.sin(angle)*.72,book,halfWidth,halfHeight);
      assert.ok(p.x+halfWidth<=book.left-.03||p.x-halfWidth>=book.right+.03||p.y+halfHeight<=book.bottom-.03||p.y-halfHeight>=book.top+.03);
    }
  }
});
test('centre fallback stays finite and already clear dishes do not move',()=>{
  const book={left:-.5,right:.5,bottom:-.5,top:.5};
  assert.deepEqual(clearBookSilhouette(.9,.9,book,.1,.1),{x:.9,y:.9});
  const p=clearBookSilhouette(0,0,book,.1,.1);assert.ok(Number.isFinite(p.x)&&p.x>.6);
});
test('stage placement preserves viewport and book clearance in portrait and landscape',()=>{
  for(const width of [.32,.7])for(let i=0;i<720;i++){
    const book={left:-width,right:width,bottom:-.55,top:.5},hw=.12,hh=.1;
    const p=fitDishOnStage(Math.cos(i)*1.3,Math.sin(i)*1.3,book,hw,hh);
    assert.ok(p);assert.ok(p.x-hw>=-.971&&p.x+hw<=.971&&p.y-hh>=-.921&&p.y+hh<=.951);
    assert.ok(p.x+hw<=book.left-.03||p.x-hw>=book.right+.03||p.y+hh<=book.bottom-.03||p.y-hh>=book.top+.03);
  }
});
