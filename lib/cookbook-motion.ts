/** Seconds, rather than frame counts: motion has equal weight at every refresh rate. */
export const COVER_SECONDS=1.65;
export const PAGE_SECONDS=1.8;
export const PAGE_GAP=1.1;
export const PAGE_COUNT=3;
export const PAGE_START=2.4;
export const OPEN_SECONDS=PAGE_START+(PAGE_COUNT-1)*(PAGE_SECONDS+PAGE_GAP)+PAGE_SECONDS;
const smooth=(x:number)=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export const coverProgress=(seconds:number)=>smooth(seconds/COVER_SECONDS);
export const pageProgress=(seconds:number,index:number)=>smooth((seconds-PAGE_START-index*(PAGE_SECONDS+PAGE_GAP))/PAGE_SECONDS);
