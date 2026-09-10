export type ScreenRect={left:number;right:number;bottom:number;top:number};
/** Keep the complete plate on stage as well as clear of the animated book. */
export function fitDishOnStage(x:number,y:number,book:ScreenRect,hw:number,hh:number){
  const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
  const xmin=-.97+hw,xmax=.97-hw,ymin=-.92+hh,ymax=.95-hh;
  const cx=clamp(x,xmin,xmax),cy=clamp(y,ymin,ymax),gap=.04;
  const candidates=[{x:cx,y:cy},{x:book.left-hw-gap,y:cy},{x:book.right+hw+gap,y:cy},{x:cx,y:book.top+hh+gap},{x:cx,y:book.bottom-hh-gap}];
  const legal=candidates.filter(p=>p.x>=xmin&&p.x<=xmax&&p.y>=ymin&&p.y<=ymax&&(p.x+hw<=book.left-.035||p.x-hw>=book.right+.035||p.y+hh<=book.bottom-.035||p.y-hh>=book.top+.035));
  return legal.sort((a,b)=>(a.x-x)**2+(a.y-y)**2-((b.x-x)**2+(b.y-y)**2))[0]??null;
}
/** Move a dish centre outside the book's projected, padded silhouette.
 * Coordinates are normalized screen coordinates; the returned point retains its ray.
 */
export function clearBookSilhouette(x:number,y:number,book:ScreenRect,halfWidth:number,halfHeight:number,gap=.035){
  const left=book.left-halfWidth-gap,right=book.right+halfWidth+gap;
  const bottom=book.bottom-halfHeight-gap,top=book.top+halfHeight+gap;
  if(x<=left||x>=right||y<=bottom||y>=top)return {x,y};
  const cx=(left+right)/2,cy=(bottom+top)/2;
  const dx=x-cx,dy=y-cy;
  if(Math.abs(dx)+Math.abs(dy)<1e-8)return {x:right,y};
  const tx=Math.abs(dx)<1e-8?Infinity:(dx>0?right-cx:left-cx)/dx;
  const ty=Math.abs(dy)<1e-8?Infinity:(dy>0?top-cy:bottom-cy)/dy;
  const distance=Math.min(tx,ty)+.001;
  return {x:cx+dx*distance,y:cy+dy*distance};
}
