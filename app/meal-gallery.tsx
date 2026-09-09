'use client';
import {useEffect,useRef,useState,type ReactNode} from 'react';
import {ArrowLeft,ArrowRight,Pause,Play} from 'lucide-react';
import {Carousel,CarouselContent,CarouselItem,type CarouselApi} from '@/components/ui/carousel';
import {mealClock,mealOrder,canAutoAdvance} from '@/lib/meal-clock';
import {recipes,type Recipe} from '@/lib/recipes';

export function MealGallery({busy,renderCard}:{busy:boolean;renderCard:(dish:Recipe,index:number)=>ReactNode}) {
  const [now,setNow]=useState<Date|null>(null);
  const [planDate,setPlanDate]=useState<Date|null>(null);
  const [api,setApi]=useState<CarouselApi>();
  const [auto,setAuto]=useState(true);
  const [hover,setHover]=useState(false);
  const [focus,setFocus]=useState(false);
  const [hidden,setHidden]=useState(false);
  const [reduced,setReduced]=useState(true);
  const [visible,setVisible]=useState(true);
  const [position,setPosition]=useState(0);
  const surface=useRef<HTMLElement>(null);
  const blocked=busy||hover||focus||hidden;
  useEffect(()=>{
    const refresh=()=>{const date=new Date();setNow(previous=>previous&&Math.floor(previous.getTime()/60000)===Math.floor(date.getTime()/60000)?previous:date);if(!blocked)setPlanDate(previous=>previous&&mealClock(previous).key===mealClock(date).key?previous:date);};refresh();
    const timer=window.setInterval(()=>{if(!document.hidden)refresh();},1000);
    const visibility=()=>{setHidden(document.hidden);if(!document.hidden)refresh();};
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion=()=>setReduced(motion.matches);syncMotion();visibility();
    document.addEventListener('visibilitychange',visibility);motion.addEventListener('change',syncMotion);
    const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting));
    if(surface.current)observer.observe(surface.current);
    return()=>{clearInterval(timer);observer.disconnect();document.removeEventListener('visibilitychange',visibility);motion.removeEventListener('change',syncMotion);};
  },[blocked]);
  const key=planDate?mealClock(planDate).key:'initial';
  useEffect(()=>{
    if(!api)return;
    const sync=()=>setPosition(api.selectedScrollSnap());sync();api.on('select',sync);
    return()=>{api.off('select',sync);};
  },[api]);
  useEffect(()=>{
    if(!api||!canAutoAdvance({enabled:auto,interacting:hover||focus,reading:busy,hidden,reducedMotion:reduced,onScreen:visible}))return;
    const timer=window.setInterval(()=>{if(!document.hidden)api.scrollNext();},6000);
    return()=>clearInterval(timer);
  },[api,auto,hover,focus,busy,hidden,reduced,visible,key]);
  const menu=planDate?mealOrder(recipes,planDate):recipes;
  const plan=planDate?mealClock(planDate):null;
  function move(direction:number){setAuto(false);if(direction<0)api?.scrollPrev();else api?.scrollNext();}
  return <section ref={surface} className="recommendations" aria-labelledby="daily-title">
    <div className="section-heading"><div><p className="beijing-time"><span className="live-dot"/>北京时间 <time dateTime={now?.toISOString()}>{now?`${mealClock(now).day.replaceAll('-',' / ')} · ${mealClock(now).time}`:'正在同步'}</time></p><h1 id="daily-title">{plan?.title??'今天，想吃点什么？'}</h1></div><span className="daily-label">此刻推荐 · {menu.length} 道</span></div>
    <div onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)} onFocusCapture={()=>setFocus(true)} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget))setFocus(false);}}>
      <Carousel key={key} setApi={setApi} onPointerDownCapture={()=>setAuto(false)} opts={{align:'start',loop:true,duration:reduced?0:28,slidesToScroll:1}} className="meal-carousel" aria-label="此刻菜品推荐">
        <CarouselContent className="meal-track">{menu.map((dish,index)=><CarouselItem key={dish.id} className="meal-slide" aria-label={`${index+1} / ${menu.length}`}><div className="meal-slide-inner">{renderCard(dish,index)}</div></CarouselItem>)}</CarouselContent>
      </Carousel>
      <div className="gallery-controls"><span className="gallery-count" aria-live="off">{String(position+1).padStart(2,'0')} <span>/ {String(menu.length).padStart(2,'0')}</span></span><div className="gallery-buttons"><button type="button" onClick={()=>move(-1)} aria-label="上一道菜"><ArrowLeft size={19}/></button><button type="button" className="autoplay-button" disabled={reduced} onClick={()=>setAuto(value=>!value)} aria-label={auto&&!reduced?'暂停自动轮播':'开启自动轮播'}>{auto&&!reduced?<Pause size={16}/>:<Play size={16}/>}<span>{reduced?'手动浏览':auto?'暂停轮播':'自动轮播'}</span></button><button type="button" onClick={()=>move(1)} aria-label="下一道菜"><ArrowRight size={19}/></button></div></div>
    </div>
    <p className="menu-footnote">按北京时间切换用餐时段，每半小时调整推荐顺序。当前菜谱库共 6 道；操作卡片或阅读食谱时暂停更新与轮播。</p>
  </section>;
}
