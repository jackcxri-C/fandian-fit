export type MealPeriod = 'breakfast' | 'lunch' | 'afternoon' | 'dinner' | 'night';
const labels: Record<MealPeriod,string> = {breakfast:'早饭，想吃点什么？',lunch:'午饭，想吃点什么？',afternoon:'给晚饭找点灵感',dinner:'晚饭，想吃点什么？',night:'慢慢挑，留一道明天吃'};
const preferences: Record<MealPeriod,string[]> = {
  breakfast:['tomato-eggs','fried-rice','mapo-tofu'],
  lunch:['chicken-curry','kung-pao','fried-rice'],
  afternoon:['bolognese','chicken-curry','mapo-tofu'],
  dinner:['mapo-tofu','kung-pao','bolognese'],
  night:['tomato-eggs','chicken-curry','fried-rice'],
};
/** Fixed UTC+8 makes meal boundaries independent of the device timezone. */
export function mealClock(date: Date) {
  const beijing=new Date(date.getTime()+8*60*60*1000);
  const hour=beijing.getUTCHours(), minute=beijing.getUTCMinutes();
  const day=beijing.toISOString().slice(0,10);
  const period:MealPeriod=hour<5?'night':hour<10?'breakfast':hour<14?'lunch':hour<17?'afternoon':hour<21?'dinner':'night';
  const slot=Math.floor((hour*60+minute)/30);
  return {day,period,slot,key:`${day}-${slot}`,title:labels[period],time:`${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')}`,nextChange:new Date((Math.floor(date.getTime()/1800000)+1)*1800000)};
}
export function mealOrder<T extends {id:string}>(items:readonly T[],date:Date):T[] {
  const {period,slot,day}=mealClock(date);
  const preferred=preferences[period].map(id=>items.find(item=>item.id===id)).filter((item):item is T=>!!item);
  const offset=(Math.floor(Date.parse(`${day}T00:00:00Z`)/86400000)+slot)%Math.max(1,preferred.length);
  return [...preferred.slice(offset),...preferred.slice(0,offset),...items.filter(item=>!preferences[period].includes(item.id))];
}
export function canAutoAdvance(state:{enabled:boolean;interacting:boolean;reading:boolean;hidden:boolean;reducedMotion:boolean;onScreen:boolean}) {
  return state.enabled&&!state.interacting&&!state.reading&&!state.hidden&&!state.reducedMotion&&state.onScreen;
}
