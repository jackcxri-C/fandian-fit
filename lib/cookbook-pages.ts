/** Right stack descends; completed left stack ascends. Later turns must cover earlier turns. */
export function leafHeight(index:number,turn:number,count:number,depth:number){
  return depth/2+.035+((count-index)*(1-turn)+(index+1)*turn)*.012;
}
/** Each leaf carries the current photo on its front and the next recipe on its back. */
export function leafContent(index:number){return {front:index,back:index+1};}
