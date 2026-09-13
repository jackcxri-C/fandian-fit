import {nutrition,type Recipe} from './recipes.ts';
export type MealPeriod='breakfast'|'lunch'|'afternoon'|'dinner'|'night';
export type MealFilter='all'|'breakfast'|'quick'|'complete'|'protein'|'vegetables';
export const filters:{id:MealFilter;label:string}[]=[{id:'all',label:'此刻推荐'},{id:'breakfast',label:'早餐'},{id:'quick',label:'25 分钟内'},{id:'complete',label:'含主食'},{id:'protein',label:'蛋白质 ≥25g'},{id:'vegetables',label:'蔬菜与汤'}];
const labels:Record<MealPeriod,string>={breakfast:'早饭，想吃点什么？',lunch:'午饭，想吃点什么？',afternoon:'给晚饭找点灵感',dinner:'晚饭，想吃点什么？',night:'慢慢挑，留一道明天吃'};
const soupFormats=new Set(['soup','hotpot']);
const namedVegetable=/(?:蔬菜|沙拉|生菜|菠菜|西兰花|青菜|冬瓜|南瓜|黄瓜|番茄|菌菇|蘑菇|香菇|芦笋|花菜|彩椒|胡萝卜)/;
const beijingFormatter=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function beijingParts(date:Date){
  const values=Object.fromEntries(beijingFormatter.formatToParts(date).filter(part=>part.type!=='literal').map(part=>[part.type,part.value]));
  return {day:`${values.year}-${values.month}-${values.day}`,hour:Number(values.hour),minute:Number(values.minute)};
}
export function mealClock(date:Date) {
  const {day,hour,minute}=beijingParts(date),slot=Math.floor((hour*60+minute)/30);
  const period:MealPeriod=hour<5?'night':hour<10?'breakfast':hour<14?'lunch':hour<17?'afternoon':hour<21?'dinner':'night';
  return {day,period,slot,key:day+'-'+slot,title:labels[period],time:String(hour).padStart(2,'0')+':'+String(minute).padStart(2,'0'),nextChange:new Date((Math.floor(date.getTime()/1800000)+1)*1800000)};
}
export function beijingDateTime(date:Date){const {day,hour,minute}=beijingParts(date);return `${day}T${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')}:00+08:00`;}
function hash(value:string){let h=2166136261;for(const c of value)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
export function mealOrder<T extends{id:string}>(items:readonly T[],date:Date):T[]{
  const {key}=mealClock(date);
  return [...items].sort((a,b)=>hash(key+':'+a.id)-hash(key+':'+b.id)||a.id.localeCompare(b.id));
}
function isSoup(recipe:Recipe){return soupFormats.has(recipe.format??'')||recipe.category==='清爽汤菜'||/(?:汤|锅)/.test(recipe.name);}
function isVegetableOrSoup(recipe:Recipe){return isSoup(recipe)||recipe.category==='蔬菜'||(!!recipe.goal&&namedVegetable.test(recipe.name));}
export function matchesFilter(recipe:Recipe,filter:MealFilter){
  const ingredientText=recipe.ingredients.map(item=>item.name).join('');
  if(filter==='breakfast')return recipe.category==='早餐'||recipe.id==='tomato-noodles'||(!!recipe.goal&&/(燕麦|吐司|鸡蛋|玉米)/.test(ingredientText));
  if(filter==='quick')return recipe.minutes<=25;
  if(filter==='complete')return recipe.riceIncluded;
  if(filter==='protein')return nutrition(recipe).protein>=25;
  if(filter==='vegetables')return isVegetableOrSoup(recipe);
  return true;
}
/** History belongs only to this open page, not a user profile. */
export function recommend(items:readonly Recipe[],date:Date,options:{filter?:MealFilter;round?:number;recent?:readonly string[];anchor?:{id:string;index:number};limit?:number}={}){
  const {filter='all',round=0,recent=[],anchor,limit=6}=options;
  const {period,key}=mealClock(date);
  const pool=items.filter(r=>matchesFilter(r,filter));
  const selected:Recipe[]=[];
  const pinned=anchor?pool.find(r=>r.id===anchor.id):undefined;
  const candidates=pool.filter(r=>r!==pinned);
  const count=Math.min(limit-(pinned?1:0),candidates.length);
  while(selected.length<count){
    const score=(r:Recipe)=>{
      const recentIndex=recent.lastIndexOf(r.id);
      const repeatPenalty=recentIndex<0?0:1000+(recentIndex+1)*20;
      const sameFormat=selected.filter(s=>s.format&&s.format===r.format).length;
      const categoryPenalty=r.format?sameFormat*280:selected.filter(s=>s.category===r.category).length*180;
      const breakfast=matchesFilter(r,'breakfast');
      const fit=filter!=='all'?0:period==='breakfast'?(breakfast?0:350):period==='night'?(r.minutes<=15?0:100):(breakfast?220:0);
      return repeatPenalty+categoryPenalty+fit+(hash(key+':'+round+':'+r.id)%100);
    };
    const soupCount=selected.filter(isSoup).length+(pinned&&isSoup(pinned)?1:0);
    const eligible=filter==='vegetables'&&soupCount<2&&candidates.some(isSoup)?candidates.filter(isSoup):candidates;
    eligible.sort((a,b)=>score(a)-score(b)||a.id.localeCompare(b.id));
    const next=eligible[0];if(!next)break;candidates.splice(candidates.indexOf(next),1);selected.push(next);
  }
  if(pinned)selected.splice(Math.min(anchor!.index,selected.length),0,pinned);
  return selected;
}
export type Playback={enabled:boolean;hovered:boolean;focused:boolean;explicitResume:boolean};
export type PlaybackEvent='start'|'pause'|'hover-enter'|'hover-leave'|'focus-enter'|'focus-leave'|'manual';
export function playbackReducer(state:Playback,event:PlaybackEvent):Playback{
  switch(event){
    case 'start':return {...state,enabled:true,explicitResume:true};
    case 'pause':return {...state,enabled:false,explicitResume:false};
    case 'manual':return {...state,enabled:false,explicitResume:false};
    case 'hover-enter':return {...state,hovered:true};
    case 'hover-leave':return {...state,hovered:false};
    case 'focus-enter':return {...state,focused:true,explicitResume:false};
    case 'focus-leave':return {...state,focused:false,explicitResume:false};
  }
}
export function canAutoAdvance(state:{enabled:boolean;interacting:boolean;reading:boolean;hidden:boolean;reducedMotion:boolean;onScreen:boolean}){
  return state.enabled&&!state.interacting&&!state.reading&&!state.hidden&&!state.reducedMotion&&state.onScreen;
}
export function playbackInteracting(state:Playback){return state.hovered||(state.focused&&!state.explicitResume);}
