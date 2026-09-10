/** Seconds, rather than frame counts: motion has equal weight at every refresh rate. */
export const COVER_SECONDS=1.65;
export const PAGE_SECONDS=1.35;
export const PAGE_GAP=.32;
export const PAGE_COUNT=2;
export const PAGE_START=2.05;
export const POPUP_START=PAGE_START+(PAGE_COUNT-1)*(PAGE_SECONDS+PAGE_GAP)+PAGE_SECONDS;
export const OPEN_SECONDS=POPUP_START+2;
const smooth=(x:number)=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export const coverProgress=(seconds:number)=>smooth(seconds/COVER_SECONDS);
export const pageProgress=(seconds:number,index:number)=>smooth((seconds-PAGE_START-index*(PAGE_SECONDS+PAGE_GAP))/PAGE_SECONDS);
export const popupProgress=(seconds:number,index=0)=>smooth((seconds-POPUP_START-index*.2)/1.6);
