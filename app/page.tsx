'use client';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, ArrowLeft, Clock3, Utensils, Flame, Users, Info } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogClose } from '@/components/ui/dialog';
import { recipes, dailyRecipes, dayKey, nutrition, type Recipe } from '@/lib/recipes';
import { runViewTransition, type TransitionHandle } from '@/lib/view-transition';

function Photo({recipe,className,shared,eager=false}:{recipe:Recipe;className?:string;shared?:boolean;eager?:boolean}) {
  const [failed,setFailed] = useState(false);
  return failed ? <div className={`photo-fallback ${className || ''}`}><Utensils size={32}/><span>{recipe.name}</span><small>图片暂时未加载，做法仍可查看</small></div> : <Image unoptimized width={1448} height={1086} className={className} src={recipe.image} alt={`${recipe.name}成品示意`} loading={eager?'eager':'lazy'} decoding="async" style={{viewTransitionName:shared?`photo-${recipe.id}`:'none'}} onError={()=>setFailed(true)}/>;
}

export default function Home() {
  const [selected,setSelected] = useState<Recipe|null>(null);
  const [today,setToday] = useState('');
  const [transitionImage,setTransitionImage] = useState<string|null>(null);
  const triggerRef = useRef<HTMLButtonElement|null>(null);
  const transitionRef = useRef<TransitionHandle|null>(null);
  const transitionRequest = useRef(0);
  const menuPosition = useRef({left:0,top:0});
  useEffect(()=>()=>{transitionRequest.current++;transitionRef.current?.skipTransition();document.documentElement.removeAttribute('data-recipe-transition');},[]);
  useEffect(()=>{const refresh=()=>setToday(dayKey());refresh();const id=window.setInterval(refresh,60000);return()=>window.clearInterval(id);},[]);
  const menu = today ? dailyRecipes(today) : recipes;
  function transition(next:Recipe|null) {
    const request=++transitionRequest.current;
    transitionRef.current?.skipTransition();
    if(next)menuPosition.current={left:window.scrollX,top:window.scrollY};
    const imageId=next?.id??selected?.id??null;
    // Name only the image involved in this journey, not every background card.
    flushSync(()=>setTransitionImage(imageId));
    document.documentElement.setAttribute('data-recipe-transition',next?'opening':'closing');
    const handle=runViewTransition(()=>{
      if(request===transitionRequest.current)flushSync(()=>setSelected(next));
    },{
      reducedMotion:window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      start:typeof document.startViewTransition==='function'?update=>document.startViewTransition(update):undefined,
      nextFrame:()=>new Promise<void>(resolve=>requestAnimationFrame(()=>resolve())),
    });
    transitionRef.current=handle;
    const finish=()=>{if(request!==transitionRequest.current)return;transitionRef.current=null;setTransitionImage(null);document.documentElement.removeAttribute('data-recipe-transition');};
    if(handle)void handle.finished.then(finish,finish);else finish();
  }
  function restoreMenuFocus() {
    triggerRef.current?.focus({preventScroll:true});
    window.scrollTo({...menuPosition.current,behavior:'instant'});
    return false;
  }
  const macros = selected ? nutrition(selected) : null;
  return <main className="meal-app">
    <header className="site-header"><Link className="brand" href="/" aria-label="饭点首页"><span className="brand-icon"><Utensils size={20}/></span>饭点<span className="brand-en">FAN DIAN</span></Link><span className="header-note">好好吃饭，是每天的小事。</span></header>
    <section className="recommendations" aria-labelledby="daily-title"><div className="section-heading"><div><p className="eyebrow">THE DAILY MENU <span className="menu-date">{today ? today.replaceAll('-',' / ') : ''}</span></p><h1 id="daily-title">今天，想吃点什么<span>？</span></h1></div><div className="daily-label"><span className="live-dot"/>每日推荐 · {menu.length} 道</div></div>
      <div className="food-grid">{menu.map((dish,index)=>{const n=nutrition(dish);return <button className="food-card" key={dish.id} onClick={event=>{triggerRef.current=event.currentTarget;transition(dish);}} aria-label={`查看${dish.name}做法，每份约${n.kcal}千卡`} aria-haspopup="dialog"><div className="card-image"><Photo recipe={dish} eager={index<3} shared={transitionImage===dish.id&&selected?.id!==dish.id}/><span className="card-number">{dish.category}</span><span className="card-open"><ArrowUpRight size={22}/></span><div className="card-energy"><Flame size={14}/><strong>约 {n.kcal}</strong><span>千卡 / 份</span></div></div><div className="card-copy"><div className="card-title"><h2>{dish.name}</h2><span><Clock3 size={14}/>{dish.minutes} 分钟</span></div><p>{dish.description}</p><div className="card-macros"><span>蛋白质 <b>约 {n.protein} g</b></span><span>碳水 <b>约 {n.carbs} g</b></span><span>脂肪 <b>约 {n.fat} g</b></span></div></div></button>})}</div>
      <p className="menu-footnote"><Info size={14}/>每日按北京时间轮换这 6 道基础菜谱的顺序；营养为配方估算，不是实测值。</p>
    </section>
    <footer className="site-footer"><span>饭点 · 把日子过得有滋有味</span><span>家常参考做法 · 菜品示意图</span></footer>
    <Dialog open={!!selected} onOpenChange={open=>{if(!open)transition(null);}}><DialogContent className="recipe-dialog" showCloseButton={false} finalFocus={restoreMenuFocus}>
      {selected && macros && <><div className="recipe-layout" key={selected.id}>
        <div className="recipe-visual"><Photo recipe={selected} className="recipe-photo" shared={transitionImage===selected.id} eager/><div className="photo-caption"><span>{selected.category}</span><p>{selected.imageCredit}</p>{selected.imageSource&&<div><a href={selected.imageSource} target="_blank" rel="noreferrer">图片来源</a><a href={selected.license} target="_blank" rel="noreferrer">授权许可</a></div>}</div></div>
        <article className="recipe-body"><p className="eyebrow">FROM THE TABLE TO YOUR KITCHEN</p><DialogTitle className="recipe-title">{selected.name}</DialogTitle><DialogDescription className="recipe-description">{selected.description}</DialogDescription>
          <div className="recipe-meta"><span><Clock3 size={15}/>准备 {selected.prep} 分钟 · 总计约 {selected.minutes} 分钟</span><span><Users size={15}/>{selected.servings} 人份</span></div>
          <section className="nutrition-section" aria-label="每份营养估算"><div className="nutrition-heading"><h3>吃得明白</h3><span>整份配方的 1/{selected.servings}</span></div><div className="nutrition-grid"><div className="calorie-stat"><small>约</small><strong>{macros.kcal}</strong><span>千卡</span></div><div><strong>{macros.protein}<small> g</small></strong><span>蛋白质 · 约</span></div><div><strong>{macros.carbs}<small> g</small></strong><span>碳水 · 约</span></div><div><strong>{macros.fat}<small> g</small></strong><span>脂肪 · 约</span></div></div><p className="portion-note">{selected.riceIncluded?'包含清单中的主食；未列出的额外配菜不计入。':'仅计算这道菜，不含额外搭配的米饭或面食。'}</p><details className="nutrition-method"><summary>估算怎么算？</summary><p>按下方全部食材用量、手工录入的每 100 克蛋白质/碳水/脂肪参考近似值，加总后除以 {selected.servings}。热量采用蛋白质与碳水每克 4 千卡、脂肪每克 9 千卡粗略换算，四舍五入到十位。包含全部列出用油和酱料，忽略烹饪流失。</p><p>这些系数尚未逐项对照数据库或品牌标签核验，不能用于精确控卡。实际食材、油量、份量和调味品牌会改变结果；请优先参考包装标签或可靠营养数据库。食材除单独注明外按可食部分生重计。</p><a href="https://fdc.nal.usda.gov/" target="_blank" rel="noreferrer">可用于进一步核对：USDA FoodData Central ↗</a></details></section>
          <section className="ingredients-section"><div className="recipe-section-title"><h3>准备这些食材</h3><span>全配方 · {selected.servings} 人份</span></div><ul className="ingredient-list">{selected.ingredients.map(item=><li key={item.name}><div>{item.name}{item.note&&<small>{item.note}</small>}</div><span>{item.grams} 克</span></li>)}</ul></section>
          <section className="steps-section"><div className="recipe-section-title"><h3>把它做上餐桌</h3><span>{selected.steps.length} 个步骤</span></div><ol className="steps-list">{selected.steps.map((step,index)=><li key={step.title}><span className="step-number">{String(index+1).padStart(2,'0')}</span><div><h4>{step.title}</h4><p>{step.body}</p></div></li>)}</ol></section>
          <aside className="recipe-tip"><strong>一点小提醒</strong><p>{selected.tip}</p><p>过敏原提示：{selected.allergens}。</p></aside>
          <p className="recipe-disclaimer">本页为家常参考配方，未经实测；图片不用于判断份量或营养。烹饪时间会因设备与食材大小变化。<a href="https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/safe-temperature-chart" target="_blank" rel="noreferrer">食品安全温度参考 ↗</a></p>
          <DialogClose className="back-to-menu"><ArrowLeft size={16}/>返回每日推荐</DialogClose>
        </article>
      </div>
        <DialogClose className="close-recipe" aria-label="返回每日推荐"><ArrowLeft size={20}/><span>返回</span></DialogClose>
      </>}
    </DialogContent></Dialog>
  </main>;
}
