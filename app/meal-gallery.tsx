'use client';
import {useEffect,useLayoutEffect,useMemo,useReducer,useRef,useState,type ReactNode,type KeyboardEvent} from 'react';
import {ArrowLeft,ArrowRight,Pause,Play,RefreshCw} from 'lucide-react';
import {Carousel,CarouselContent,CarouselItem,type CarouselApi} from '@/components/ui/carousel';
import {mealClock,recommend,playbackReducer,playbackInteracting,canAutoAdvance,filters,type MealFilter} from '@/lib/meal-clock';
import {classicRecipes,recipes,type Recipe} from '@/lib/recipes';
import {fitnessGoals,goalRange,goalRecipes,type FitnessGoal} from '@/lib/fitness-goals';

export function MealGallery({busy,favoriteIds,renderCard}:{busy:boolean;favoriteIds:ReadonlySet<string>;renderCard:(dish:Recipe,index:number)=>ReactNode}){
  const [now,setNow]=useState<Date|null>(null),[planDate,setPlanDate]=useState<Date|null>(null);
  const [goal,setGoal]=useState<FitnessGoal>('cut'),[filter,setFilter]=useState<MealFilter>('all');
  const [menu,setMenu]=useState<Recipe[]>([]),[catalogOpen,setCatalogOpen]=useState(12);
  const [api,setApi]=useState<CarouselApi>();
  const [playback,dispatch]=useReducer(playbackReducer,{enabled:true,hovered:false,focused:false,explicitResume:false});
  const [hidden,setHidden]=useState(false),[reduced,setReduced]=useState(true),[visible,setVisible]=useState(true);
  const [position,setPosition]=useState(0),[announcement,setAnnouncement]=useState('');
  const surface=useRef<HTMLElement>(null),history=useRef<string[]>([]),round=useRef(0),planKey=useRef('');
  const current=useRef({menu,position,goal,filter,busy,playback});
  useLayoutEffect(()=>{current.current={menu,position,goal,filter,busy,playback};},[menu,position,goal,filter,busy,playback]);
  const preserve=useRef<{id:string;index:number}|null>(null);
  const opts=useMemo(()=>({align:'start' as const,loop:true,duration:reduced?0:22,slidesToScroll:1}),[reduced]);
  function updateMenu(date:Date,nextGoal:FitnessGoal,nextFilter:MealFilter,pin:boolean){
    const {menu:previous,position:index}=current.current;const pool=goalRecipes(recipes,nextGoal);
    const anchor=pin&&previous[index]?{id:previous[index].id,index}:undefined;
    const next=recommend(pool,date,{filter:nextFilter,round:round.current++,recent:history.current,anchor});
    history.current=[...history.current,...next.map(r=>r.id)].slice(-48);preserve.current=anchor??(next[0]?{id:next[0].id,index:0}:null);
    setMenu(next);setPlanDate(date);planKey.current=mealClock(date).key;
  }
  useEffect(()=>{
    const refresh=()=>{if(document.hidden)return;const date=new Date();setNow(previous=>previous&&Math.floor(previous.getTime()/60000)===Math.floor(date.getTime()/60000)?previous:date);const state=current.current;if(!state.busy&&!state.playback.hovered&&!state.playback.focused&&(menu.length===0||planKey.current!==mealClock(date).key))updateMenu(date,state.goal,state.filter,!!planKey.current);};
    const visibility=()=>{setHidden(document.hidden);if(!document.hidden)refresh();};const motion=window.matchMedia('(prefers-reduced-motion: reduce)');const syncMotion=()=>setReduced(motion.matches);syncMotion();visibility();
    const timer=window.setInterval(refresh,1000);document.addEventListener('visibilitychange',visibility);motion.addEventListener('change',syncMotion);const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting));if(surface.current)observer.observe(surface.current);
    return()=>{clearInterval(timer);observer.disconnect();document.removeEventListener('visibilitychange',visibility);motion.removeEventListener('change',syncMotion);};
  },[menu.length]);
  useEffect(()=>{if(!api)return;const sync=()=>setPosition(api.selectedScrollSnap());sync();api.on('select',sync);return()=>{api.off('select',sync);};},[api]);
  useLayoutEffect(()=>{if(!api||!menu.length)return;const anchor=preserve.current;const index=anchor?Math.max(0,menu.findIndex(r=>r.id===anchor.id)):0;api.reInit({...opts,startIndex:index});api.scrollTo(index,true);setPosition(index);},[api,menu,opts]);
  const running=canAutoAdvance({enabled:playback.enabled,interacting:playbackInteracting(playback),reading:busy,hidden,reducedMotion:reduced,onScreen:visible})&&menu.length>1;
  useEffect(()=>{if(!api||!running)return;const timer=window.setInterval(()=>{if(!document.hidden)api.scrollNext();},3000);return()=>clearInterval(timer);},[api,running,menu]);
  function move(direction:number){dispatch('manual');if(direction<0)api?.scrollPrev();else api?.scrollNext();}
  function changeGoal(next:FitnessGoal){dispatch('manual');setGoal(next);setFilter('all');setCatalogOpen(12);updateMenu(new Date(),next,'all',false);const item=fitnessGoals.find(g=>g.id===next);setAnnouncement(`${item?.title}已切换，${goalRecipes(recipes,next).length} 道菜谱可选`);}
  function changeFilter(next:MealFilter){dispatch('manual');setFilter(next);updateMenu(new Date(),goal,next,false);const item=filters.find(f=>f.id===next);setAnnouncement(`${item?.label}已筛选`);}
  const plan=planDate?mealClock(planDate):null,activeGoal=fitnessGoals.find(item=>item.id===goal)!;const pool=goalRecipes(recipes,goal),range=goalRange(pool),favoriteRecipes=recipes.filter(recipe=>favoriteIds.has(recipe.id));const beijingISO=now?new Date(now.getTime()+8*3600000).toISOString().replace('Z','+08:00'):undefined;
  const status=reduced?'已跟随系统，使用手动浏览':!playback.enabled?'已暂停':running?'每 3 秒切换一道':playback.hovered?'鼠标移开后继续':'操作中暂缓';
  return <section ref={surface} className="recommendations" aria-labelledby="daily-title">
    <div className="section-heading"><div><p className="beijing-time"><span className="live-dot"/>北京时间 <time dateTime={beijingISO}>{now?mealClock(now).day.replaceAll('-',' / ')+' · '+mealClock(now).time:'正在同步'}</time></p><h1 id="daily-title">今天，为哪个目标好好吃饭？</h1></div><span className="daily-label">实时推荐 · {plan?.title??'正在同步'}</span></div>
    <div className="goal-tabs" role="tablist" aria-label="健身目标"><p className="goal-tabs-label">先选今天的方向</p><div className="goal-tab-grid">{fitnessGoals.map((item,index)=><button key={item.id} type="button" role="tab" aria-selected={goal===item.id} className={`goal-tab goal-${item.id}`} onClick={()=>changeGoal(item.id)}><span className="goal-tab-index">0{index+1}</span><strong>{item.title}</strong><span>{item.subtitle}</span><em>30 道目标餐</em></button>)}</div></div>
    <div className="goal-intro"><div><p className="eyebrow">{activeGoal.title} · 选餐参考</p><h2>{activeGoal.description}</h2></div>{range&&<div className="goal-range"><span>本类 30 道 · 每份估算</span><strong>{range.minKcal}–{range.maxKcal} <small>千卡</small></strong><span>蛋白质约 {range.minProtein}–{range.maxProtein} g</span></div>}</div>
    <div className="menu-toolbar"><fieldset className="meal-filters" aria-label="按用餐需求筛选">{filters.map(item=><button type="button" key={item.id} aria-pressed={filter===item.id} onClick={()=>changeFilter(item.id)}>{item.label}</button>)}</fieldset><button type="button" className="refresh-menu" onClick={()=>{dispatch('manual');updateMenu(new Date(),goal,filter,false);setAnnouncement('已换一组精选菜品')}}><RefreshCw size={17}/>换一组</button></div>
    <output className="sr-only">{announcement}</output>
    <div onFocusCapture={()=>dispatch('focus-enter')} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget))dispatch('focus-leave');}}>
      <Carousel setApi={setApi} opts={opts} onMouseEnter={()=>dispatch('hover-enter')} onMouseLeave={()=>dispatch('hover-leave')} onPointerDownCapture={()=>dispatch('manual')} onKeyDown={(event:KeyboardEvent)=>{if(['ArrowLeft','ArrowRight'].includes(event.key))dispatch('manual');}} className="meal-carousel" aria-label={`${activeGoal.title}实时菜品推荐`}>
        <CarouselContent className="meal-track">{menu.map((dish,index)=><CarouselItem key={dish.id} className="meal-slide" aria-label={`${index+1} / ${menu.length}`}><div className="meal-slide-inner">{renderCard(dish,index)}</div></CarouselItem>)}</CarouselContent>
      </Carousel>
      <div className="gallery-controls"><div className="gallery-progress"><span className="gallery-count">{String(position+1).padStart(2,'0')} <span>/ {String(menu.length).padStart(2,'0')}</span></span><span className="playback-status">{status}</span></div><div className="gallery-buttons"><button type="button" onClick={()=>move(-1)} aria-label="上一道菜"><ArrowLeft size={19}/></button><button type="button" className="autoplay-button" disabled={reduced} onClick={()=>dispatch(playback.enabled?'pause':'start')} aria-label={playback.enabled?'暂停自动轮播':'开启自动轮播'}>{playback.enabled&&!reduced?<Pause size={16}/>:<Play size={16}/>}<span>{reduced?'手动浏览':playback.enabled?'暂停轮播':'自动轮播'}</span></button><button type="button" onClick={()=>move(1)} aria-label="下一道菜"><ArrowRight size={19}/></button></div></div>
    </div>
    <p className="menu-footnote">每半小时按北京时间更新推荐；保留正在看的菜，优先减少本次浏览中的重复。营养为每份粗略估算，三种目标不是个人饮食处方。</p>
    <section id="favorites" className="favorites-catalog" aria-labelledby="favorites-title"><div className="catalog-heading"><div><h2 id="favorites-title">我的收藏</h2><p>保存在当前浏览器，下一顿可以直接回来找。</p></div><span>{favoriteRecipes.length} 道</span></div>{favoriteRecipes.length?<div className="fitness-grid">{favoriteRecipes.map((dish,index)=><div key={dish.id}>{renderCard(dish,index+6)}</div>)}</div>:<div className="favorites-empty"><p>还没有收藏菜品</p><span>看到想吃的菜，点图片右上角的心形即可留在这里。</span></div>}</section>
    <section className="goal-catalog" aria-labelledby="catalog-title"><div className="catalog-heading"><div><p className="eyebrow">完整浏览</p><h2 id="catalog-title">{activeGoal.title}的 30 道目标餐</h2></div><span>已显示 {Math.min(catalogOpen,pool.length)} / {pool.length}</span></div><div className="fitness-grid">{pool.slice(0,catalogOpen).map((dish,index)=><div key={dish.id}>{renderCard(dish,index+6)}</div>)}</div>{catalogOpen<pool.length&&<button className="load-more" type="button" onClick={()=>setCatalogOpen(value=>Math.min(value+12,pool.length))}>再看 12 道</button>}</section>
    <details className="classic-catalog"><summary>原来的家常菜谱 · 24 道</summary><p>这些菜保留在菜谱库里，但没有强行归入三个训练目标；营养与图片同样仅作家常参考。</p><div className="classic-grid">{classicRecipes.map((dish,index)=><div key={dish.id}>{renderCard(dish,index+6)}</div>)}</div></details>
  </section>;
}
