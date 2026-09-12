/** Fixed screen-space circuit: the turning leaf never chooses or hides a dish. */
export const BOOK_SAFE_X=.70,BOOK_SAFE_Y=.75;
export function dishSize(aspect:number){const hh=Math.min(.105,.125*aspect/(1.55/1.4));return {hw:hh*(1.55/1.4)/aspect,hh};}
export function dishOrbit(phase:number){
  const rx=.85,ry=.874,r=.055,h=2*(rx-r),v=2*(ry-r),arc=Math.PI*r/2;
  const lengths=[h,arc,v,arc,h,arc,v,arc];
  let distance=((phase%(Math.PI*2)+Math.PI*2)%(Math.PI*2))/(Math.PI*2)*lengths.reduce((a,b)=>a+b,0);
  for(let i=0;i<lengths.length;i++){
    if(distance>lengths[i]){distance-=lengths[i];continue;}
    const t=distance/lengths[i];
    if(i===0)return {x:-rx+r+t*h,y:ry};
    if(i===2)return {x:rx,y:ry-r-t*v};
    if(i===4)return {x:rx-r-t*h,y:-ry};
    if(i===6)return {x:-rx,y:-ry+r+t*v};
    const corner=(i-1)/2,angle=Math.PI/2-(corner+t)*Math.PI/2;
    return {x:(corner<2?rx-r:-rx+r)+r*Math.cos(angle),y:(corner===0||corner===3?ry-r:-ry+r)+r*Math.sin(angle)};
  }
  return {x:-rx+r,y:ry};
}
/** A rigidly bound left paper assembly stays attached to the inner cover at all times. */
export function coverHingeZ(opening:number,depth:number){return (depth*1.5+.18)*(1-opening)+(-depth/2-.07)*opening;}
