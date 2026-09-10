'use client';
import {useEffect,useLayoutEffect,useMemo,useReducer,useRef,useState,type ReactNode} from 'react';
import {ArrowLeft,ArrowRight,Pause,Play,RefreshCw} from 'lucide-react';
import {Carousel,CarouselContent,CarouselItem,type CarouselApi} from '@/components/ui/carousel';
import {mealClock,recommend,filters,playbackReducer,playbackInteracting,canAutoAdvance,type MealFilter} from '@/lib/meal-clock';
import {recipes,type Recipe} from '@/lib/recipes';

export function MealGallery({busy,renderCard}:{busy:boolean;renderCard:(dish:Recipe,index:number)=>ReactNode}){
  const [now,setNow]=useState<Date|null>(null),[planDate,setPlanDate]=useState<Date|null>(null);
  const [menu,setMenu]=useState<Recipe[]>(recipes.slice(0,6));
  const [filter,setFilter]=useState<MealFilter>('all');
  const [api,setApi]=useState<CarouselApi>();
  const [playback,dispatch]=useReducer(playbackReducer,{enabled:true,hovered:false,focused:false,explicitResume:false});
  const [hidden,setHidden]=useState(false),[reduced,setReduced]=useState(true),[visible,setVisible]=useState(true);
  const [position,setPosition]=useState(0),[announcement,setAnnouncement]=useState('');
  const surface=useRef<HTMLElement>(null),history=useRef<string[]>([]),round=useRef(0),planKey=useRef('');
  const current=useRef({menu,position,filter,busy,playback});
  useLayoutEffect(()=>{current.current={menu,position,filter,busy,playback};},[menu,position,filter,busy,playback]);
  const preserve=useRef<{id:string;index:number}|null>(null);
  const opts=useMemo(()=>({align:'start' as const,loop:true,duration:reduced?0:22,slidesToScroll:1}),[reduced]);

  function updateMenu(date:Date,nextFilter:MealFilter,pin:boolean){
    const {menu:previous,position:index}=current.current;
    const anchor=pin&&previous[index]?{id:previous[index].id,index}:undefined;
    const next=recommend(recipes,date,{filter:nextFilter,round:round.current++,recent:history.current,anchor});
    history.current=[...history.current,...next.map(r=>r.id)].slice(-48);
    preserve.current=anchor??(next[0]?{id:next[0].id,index:0}:null);
    setMenu(next);setPlanDate(date);planKey.current=mealClock(date).key;
  }
  useEffect(()=>{
    const refresh=()=>{
      if(document.hidden)return;
      const date=new Date();setNow(previous=>previous&&Math.floor(previous.getTime()/60000)===Math.floor(date.getTime()/60000)?previous:date);
      const state=current.current;
      if(!state.busy&&!state.playback.hovered&&!state.playback.focused&&planKey.current!==mealClock(date).key)updateMenu(date,state.filter,!!planKey.current);
    };
    const visibility=()=>{setHidden(document.hidden);if(!document.hidden)refresh();};
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion=()=>setReduced(motion.matches);syncMotion();visibility();
    const timer=window.setInterval(refresh,1000);
    document.addEventListener('visibilitychange',visibility);motion.addEventListener('change',syncMotion);
    const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting));
    if(surface.current)observer.observe(surface.current);
    return()=>{clearInterval(timer);observer.disconnect();document.removeEventListener('visibilitychange',visibility);motion.removeEventListener('change',syncMotion);};
  },[]);
  useEffect(()=>{
    if(!api)return;
    const sync=()=>setPosition(api.selectedScrollSnap());sync();api.on('select',sync);
    return()=>{api.off('select',sync);};
  },[api]);
  useLayoutEffect(()=>{
    if(!api)return;
    const anchor=preserve.current;
    const index=anchor?Math.max(0,menu.findIndex(r=>r.id===anchor.id)):0;
    api.reInit({...opts,startIndex:index});api.scrollTo(index,true);setPosition(index);
  },[api,menu,opts]);
  const running=canAutoAdvance({enabled:playback.enabled,interacting:playbackInteracting(playback),reading:busy,hidden,reducedMotion:reduced,onScreen:visible})&&menu.length>1;
  useEffect(()=>{
    if(!api||!running)return;
    const timer=window.setInterval(()=>{if(!document.hidden)api.scrollNext();},3000);
    return()=>clearInterval(timer);
  },[api,running,menu]);
  function move(direction:number){dispatch('manual');if(direction<0)api?.scrollPrev();else api?.scrollNext();}
  function changeGroup(nextFilter=filter){dispatch('manual');setFilter(nextFilter);updateMenu(new Date(),nextFilter,false);setAnnouncement(filters.find(f=>f.id===nextFilter)?.label+'已更新，第 '+round.current+' 组');}
  const plan=planDate?mealClock(planDate):null;
  const status=reduced?'已跟随系统，使用手动浏览':!playback.enabled?'已暂停':running?'每 3 秒切换一道':playback.hovered?'鼠标移开后继续':'操作中暂缓';
  return <section ref={surface} className="recommendations" aria-labelledby="daily-title">
    <div className="section-heading"><div><p className="beijing-time"><span className="live-dot"/>北京时间 <time dateTime={now?.toISOString()}>{now?mealClock(now).day.replaceAll('-',' / ')+' · '+mealClock(now).time:'正在同步'}</time></p><h1 id="daily-title">{plan?.title??'今天，想吃点什么？'}</h1></div><span className="daily-label">精选 {menu.length} 道 · 菜谱库 {recipes.length} 道</span></div>
    <div className="menu-toolbar"><fieldset className="meal-filters" aria-label="按用餐需求筛选">{filters.map(item=><button type="button" key={item.id} aria-pressed={filter===item.id} onClick={()=>changeGroup(item.id)}>{item.label}</button>)}</fieldset><button type="button" className="refresh-menu" onClick={()=>changeGroup()}><RefreshCw size={17}/>换一组</button></div>
    <output className="sr-only">{announcement}</output>
    <div onFocusCapture={()=>dispatch('focus-enter')} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget))dispatch('focus-leave');}}>
      <Carousel setApi={setApi} opts={opts} onMouseEnter={()=>dispatch('hover-enter')} onMouseLeave={()=>dispatch('hover-leave')} onPointerDownCapture={()=>dispatch('manual')} onKeyDown={event=>{if(['ArrowLeft','ArrowRight'].includes(event.key))dispatch('manual');}} className="meal-carousel" aria-label="此刻菜品推荐">
        <CarouselContent className="meal-track">{menu.map((dish,index)=><CarouselItem key={dish.id} className="meal-slide" aria-label={(index+1)+' / '+menu.length}><div className="meal-slide-inner">{renderCard(dish,index)}</div></CarouselItem>)}</CarouselContent>
      </Carousel>
      <div className="gallery-controls"><div className="gallery-progress"><span className="gallery-count">{String(position+1).padStart(2,'0')} <span>/ {String(menu.length).padStart(2,'0')}</span></span><span className="playback-status">{status}</span></div><div className="gallery-buttons"><button type="button" onClick={()=>move(-1)} aria-label="上一道菜"><ArrowLeft size={19}/></button><button type="button" className="autoplay-button" disabled={reduced} onClick={()=>dispatch(playback.enabled?'pause':'start')} aria-label={playback.enabled?'暂停自动轮播':'开启自动轮播'}>{playback.enabled&&!reduced?<Pause size={16}/>:<Play size={16}/>}<span>{reduced?'手动浏览':playback.enabled?'暂停轮播':'自动轮播'}</span></button><button type="button" onClick={()=>move(1)} aria-label="下一道菜"><ArrowRight size={19}/></button></div></div>
    </div>
    <p className="menu-footnote">每半小时按北京时间更新推荐；保留正在看的菜，优先减少本次浏览中的重复。筛选结果不足 6 道时全部展示。营养为每份粗略估算。</p>
  </section>;
}
