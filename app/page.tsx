'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight, ArrowLeft, Clock3, Utensils, Flame, Users, Heart, ListChecks, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogClose } from '@/components/ui/dialog';
import { nutrition, fitnessRecipes, type Recipe } from '@/lib/recipes';
import { FAVORITES_STORAGE_KEY, readFavoriteIds, toggleFavoriteId } from '@/lib/favorites';
import { previewFor, thumbnailFor } from '@/lib/recipe-images';
import { MealGallery } from './meal-gallery';
import { CookbookEntry } from './cookbook-entry';

const VALID_RECIPE_IDS=new Set(fitnessRecipes.map(recipe=>recipe.id));
const SITE_HOME=process.env.NEXT_PUBLIC_BASE_PATH?`${process.env.NEXT_PUBLIC_BASE_PATH}/`:'/';

function Photo({recipe,className,shared,eager=false}:{recipe:Recipe;className?:string;shared?:boolean;eager?:boolean}) {
  const [failed,setFailed] = useState(false);
  const [loaded,setLoaded] = useState(false);
  const thumbnail=thumbnailFor(recipe.image,recipe.imageTile);
  if(thumbnail!==recipe.image){
    const preview=previewFor(recipe.image,recipe.imageTile);
    return <div className={`photo-crop ${className||''}`}><div className="photo-square"><Image unoptimized className="photo-preview" src={preview} width={128} height={128} alt="" aria-hidden="true" loading={eager?'eager':'lazy'} fetchPriority={eager?'high':'auto'} decoding="async"/><Image unoptimized className={`photo-final${loaded?' is-loaded':''}`} src={thumbnail} width={414} height={414} alt={`${recipe.name}成品示意`} loading={eager?'eager':'lazy'} fetchPriority="auto" decoding="async" onLoad={()=>setLoaded(true)} onError={()=>setFailed(true)} style={{width:'100%',height:'100%',left:0,top:0}}/>{failed&&<span className="sr-only">当前显示{recipe.name}的轻量预览图</span>}</div></div>;
  }
  if(!failed&&recipe.imageTile!==undefined){
    const sheet=Math.max(0,Number(recipe.image.match(/sheet-(\d+)/)?.[1]??1)-1);
    const row=Math.floor(recipe.imageTile/3),column=recipe.imageTile%3;
    const rowSets=[[0,390,792,1254],[0,398,794,1254],[0,405,798,1254],[0,396,790,1254],[0,398,793,1254],[0,399,794,1254],[0,397,792,1254],[0,396,792,1254],[0,398,794,1254],[0,397,793,1254]];
    const rows=rowSets[sheet]??rowSets[0];
    // Crop the original image only at display time. Inset 2px avoids tile-edge bleed.
    const size=Math.min(414,rows[row+1]-rows[row]-4);
    const x=column*418+(418-size)/2,y=rows[row]+(rows[row+1]-rows[row]-size)/2;
    return <div className={`photo-crop ${className||''}`}><div className="photo-square"><Image unoptimized src={recipe.image} width={1254} height={1254} alt={`${recipe.name}成品示意`} loading={eager?'eager':'lazy'} fetchPriority={eager?'high':'auto'} decoding="async" onError={()=>setFailed(true)} style={{width:`${1254/size*100}%`,height:`${1254/size*100}%`,left:`${-x/size*100}%`,top:`${-y/size*100}%`}}/></div></div>;
  }
  return failed ? <div className={`photo-fallback ${className || ''}`}><Utensils size={32}/><span>{recipe.name}</span><small>图片暂时未加载，做法仍可查看</small></div> : <Image unoptimized width={1448} height={1086} className={className} src={recipe.image} alt={`${recipe.name}成品示意`} loading={eager?'eager':'lazy'} fetchPriority={eager?'high':'auto'} decoding="async" style={{viewTransitionName:shared?`photo-${recipe.id}`:'none'}} onError={()=>setFailed(true)}/>;
}

export default function Home() {
  const [showEntry,setShowEntry] = useState(true);
  const [selected,setSelected] = useState<Recipe|null>(null);
  const [favoriteIds,setFavoriteIds] = useState<Set<string>>(new Set());
  const [favoritesReady,setFavoritesReady] = useState(false);
  const [favoriteNotice,setFavoriteNotice] = useState('');
  const [cooking,setCooking] = useState(false);
  const [stepIndex,setStepIndex] = useState(0);
  const [showCookingIngredients,setShowCookingIngredients] = useState(false);
  const triggerRef = useRef<HTMLButtonElement|null>(null);
  const menuPosition = useRef({left:0,top:0});
  const ingredientsRef = useRef<HTMLElement|null>(null);
  const stepsRef = useRef<HTMLElement|null>(null);
  useEffect(()=>{
    try{setFavoriteIds(new Set(readFavoriteIds(window.localStorage.getItem(FAVORITES_STORAGE_KEY),VALID_RECIPE_IDS)));}
    catch{setFavoriteNotice('当前浏览器未能读取收藏，但本次打开期间仍可使用。');}
    finally{setFavoritesReady(true);}
  },[]);
  useEffect(()=>{
    if(!favoritesReady)return;
    try{window.localStorage.setItem(FAVORITES_STORAGE_KEY,JSON.stringify([...favoriteIds]));}
    catch{setFavoriteNotice('当前浏览器未能保存收藏，但本次打开期间仍可使用。');}
  },[favoriteIds,favoritesReady]);
  function toggleFavorite(recipe:Recipe){
    const adding=!favoriteIds.has(recipe.id);
    setFavoriteIds(current=>toggleFavoriteId(current,recipe.id));
    setFavoriteNotice(adding?`已收藏${recipe.name}`:`已取消收藏${recipe.name}`);
  }
  function transition(next:Recipe|null) {
    if(next)menuPosition.current={left:window.scrollX,top:window.scrollY};
    // Selection is immediate. Decorative motion never gates opening or closing.
    setCooking(false);setStepIndex(0);setShowCookingIngredients(false);
    setSelected(next);
  }
  function jumpTo(section:HTMLElement|null){section?.scrollIntoView({block:'start',behavior:'instant'});section?.focus({preventScroll:true});}
  function restoreMenuFocus() {
    triggerRef.current?.focus({preventScroll:true});
    window.scrollTo({...menuPosition.current,behavior:'instant'});
    return false;
  }
  const macros = selected ? nutrition(selected) : null;
  if(showEntry) return <CookbookEntry onEnter={()=>setShowEntry(false)}/>;
  return <main className="meal-app">
    <header className="site-header"><a className="brand" href={SITE_HOME} aria-label="饭点首页"><span className="brand-icon"><Utensils size={20}/></span>饭点<span className="brand-en">FAN DIAN</span></a><div className="header-actions"><span className="header-note">好好吃饭，是每天的小事。</span><button type="button" className="favorites-link" onClick={()=>document.getElementById('favorites')?.scrollIntoView({behavior:'smooth',block:'start'})}><Heart size={16} fill={favoriteIds.size?'currentColor':'none'}/>收藏 <span>{favoriteIds.size}</span></button><button type="button" className="cover-link" onClick={()=>setShowEntry(true)}>回到封面</button></div></header>
    <output className="favorite-notice sr-only" aria-live="polite">{favoriteNotice}</output>
    <MealGallery busy={!!selected} favoriteIds={favoriteIds} renderCard={(dish,index)=>{const n=nutrition(dish),favorite=favoriteIds.has(dish.id);return <article className="food-card-shell"><button className="food-card" onClick={event=>{triggerRef.current=event.currentTarget;transition(dish);}} aria-label={`查看${dish.name}做法，每份约${n.kcal}千卡`} aria-haspopup="dialog"><div className="card-image"><Photo recipe={dish} eager={index<6}/><span className="card-number">{dish.category}</span><span className="card-open"><ArrowUpRight size={22}/></span><div className="card-energy"><Flame size={14}/><strong>约 {n.kcal}</strong><span>千卡 / 份</span></div></div><div className="card-copy"><div className="card-title"><h2>{dish.name}</h2><span><Clock3 size={14}/>{dish.minutes} 分钟</span></div><p className="meal-scope">{dish.riceIncluded?'含主食的一餐':'仅这道菜 · 不含米饭'}</p><p>{dish.description}</p><div className="card-macros"><span>蛋白质 <b>约 {n.protein} g</b></span><span>碳水 <b>约 {n.carbs} g</b></span><span>脂肪 <b>约 {n.fat} g</b></span></div></div></button><button type="button" className={`card-favorite${favorite?' is-favorite':''}`} aria-pressed={favorite} aria-label={favorite?`取消收藏${dish.name}`:`收藏${dish.name}`} onClick={()=>toggleFavorite(dish)}><Heart size={20} fill={favorite?'currentColor':'none'}/></button></article>;}}/>
    <footer className="site-footer"><span>饭点 · 把日子过得有滋有味</span><span>目标餐参考配方 · 营养数据库约值 · 菜品示意图</span></footer>
    <Dialog open={!!selected} onOpenChange={open=>{if(!open)transition(null);}}><DialogContent className={`recipe-dialog max-[650px]:top-0 max-[650px]:left-0 max-[650px]:translate-x-0 max-[650px]:translate-y-0 ${cooking?'is-cooking':''}`} showCloseButton={false} finalFocus={restoreMenuFocus}>
      {selected && macros && <>{cooking?<article className="cooking-mode" key={`${selected.id}-cooking`}>
        <header className="cooking-header"><div><span className="cooking-label">做菜模式</span><DialogTitle>{selected.name}</DialogTitle><DialogDescription className="sr-only">逐步查看这道菜的制作方法</DialogDescription></div><button type="button" className="cooking-exit" onClick={()=>setCooking(false)}>退出模式</button></header>
        <div className="cooking-progress" role="progressbar" aria-label="烹饪进度" aria-valuemin={1} aria-valuemax={selected.steps.length} aria-valuenow={stepIndex+1}><span style={{transform:`scaleX(${(stepIndex+1)/selected.steps.length})`}}/></div>
        <div className="cooking-tools"><button type="button" aria-expanded={showCookingIngredients} onClick={()=>setShowCookingIngredients(value=>!value)}><ListChecks size={19}/>{showCookingIngredients?'收起食材':'查看食材'}</button><span>第 {stepIndex+1} 步，共 {selected.steps.length} 步</span></div>
        {showCookingIngredients&&<section className="cooking-ingredients" aria-label="食材清单"><div><strong>全配方 · {selected.servings} 人份</strong><span>处理生熟食材时请分开工具</span></div><ul>{selected.ingredients.map(item=><li key={item.name}><span>{item.name}</span><b>{item.grams} 克</b></li>)}</ul></section>}
        <section className="cooking-step" aria-live="polite"><span>{String(stepIndex+1).padStart(2,'0')}</span><h2>{selected.steps[stepIndex].title}</h2><p>{selected.steps[stepIndex].body}</p>{stepIndex===selected.steps.length-1&&<aside><strong>出锅前再看一眼</strong><p>{selected.tip}</p><p>过敏原提示：{selected.allergens}。</p></aside>}</section>
        <nav className="cooking-nav" aria-label="切换烹饪步骤"><button type="button" disabled={stepIndex===0} onClick={()=>setStepIndex(index=>Math.max(0,index-1))}><ChevronLeft size={20}/>上一步</button>{stepIndex<selected.steps.length-1?<button type="button" className="cooking-next" onClick={()=>setStepIndex(index=>Math.min(selected.steps.length-1,index+1))}>下一步<ChevronRight size={20}/></button>:<button type="button" className="cooking-next" onClick={()=>{setCooking(false);setShowCookingIngredients(false);setFavoriteNotice(`${selected.name}的步骤已完成`);}}><Check size={20}/>完成</button>}</nav>
      </article>:<div className="recipe-layout" key={selected.id}>
        <div className="recipe-visual"><Photo recipe={selected} className="recipe-photo" eager/><div className="photo-caption"><span>{selected.category}</span><p>{selected.imageCredit}</p>{selected.imageSource&&<div><a href={selected.imageSource} target="_blank" rel="noreferrer">图片来源</a><a href={selected.license} target="_blank" rel="noreferrer">授权许可</a></div>}</div></div>
        <article className="recipe-body"><div className="recipe-heading-row"><DialogTitle className="recipe-title">{selected.name}</DialogTitle><button type="button" className={`detail-favorite${favoriteIds.has(selected.id)?' is-favorite':''}`} aria-pressed={favoriteIds.has(selected.id)} onClick={()=>toggleFavorite(selected)}><Heart size={18} fill={favoriteIds.has(selected.id)?'currentColor':'none'}/>{favoriteIds.has(selected.id)?'已收藏':'收藏'}</button></div><DialogDescription className="recipe-description">{selected.description}</DialogDescription>
          <div className="recipe-meta"><span><Clock3 size={15}/>准备 {selected.prep} 分钟 · 总计约 {selected.minutes} 分钟</span><span><Users size={15}/>{selected.servings} 人份</span></div>
          <nav className="recipe-shortcuts" aria-label="快速查看食谱"><button type="button" onClick={()=>{setStepIndex(0);setShowCookingIngredients(false);setCooking(true);}}>开始做 · {selected.steps.length} 步<ArrowUpRight size={18}/></button><button type="button" onClick={()=>jumpTo(ingredientsRef.current)}>看食材</button></nav>
          <section className="nutrition-section" aria-label="每份营养估算"><div className="nutrition-heading"><h3>吃得明白</h3><span>整份配方的 1/{selected.servings}</span></div><div className="nutrition-grid"><div className="calorie-stat"><small>约</small><strong>{macros.kcal}</strong><span>千卡</span></div><div><strong>{macros.protein}<small> g</small></strong><span>蛋白质 · 约</span></div><div><strong>{macros.carbs}<small> g</small></strong><span>碳水 · 约</span></div><div><strong>{macros.fat}<small> g</small></strong><span>脂肪 · 约</span></div></div><p className="portion-note">{selected.riceIncluded?'包含清单中的主食；未列出的额外配菜不计入。':'仅计算这道菜，不含额外搭配的米饭或面食。'}</p><details className="nutrition-method"><summary>估算怎么算？</summary><p>按下方全部食材克数与对应的每 100 克蛋白质、碳水和脂肪参考值加总，再除以 {selected.servings}。热量采用蛋白质与碳水每克 4 千卡、脂肪每克 9 千卡粗略换算，并四舍五入到最接近的 10 千卡；包含全部列出的用油和调味料，忽略烹饪流失。</p><p>180 道目标餐已于 2026-09-12 逐道重算并通过来源键、克数和舍入规则校验。基础原料主要对照 USDA FoodData Central；面条、卷饼、酱料等加工食品使用数据库代理值，包装标签优先。实际值仍会因品种、部位、品牌、含水量、沥干程度和实际用油而变化，不能视为实验室精确值。食材除单独注明外按可食部分生重计。</p><a href="https://fdc.nal.usda.gov/" target="_blank" rel="noreferrer">参考数据库：USDA FoodData Central ↗</a></details></section>
          <section ref={ingredientsRef} tabIndex={-1} className="ingredients-section"><div className="recipe-section-title"><h3>准备这些食材</h3><span>全配方 · {selected.servings} 人份</span></div><ul className="ingredient-list">{selected.ingredients.map(item=><li key={item.name}><div>{item.name}{item.note&&<small>{item.note}</small>}</div><span>{item.grams} 克</span></li>)}</ul></section>
          <section ref={stepsRef} tabIndex={-1} className="steps-section"><div className="recipe-section-title"><h3>把它做上餐桌</h3><span>{selected.steps.length} 个步骤</span></div><ol className="steps-list">{selected.steps.map((step,index)=><li key={step.title}><span className="step-number">{String(index+1).padStart(2,'0')}</span><div><h4>{step.title}</h4><p>{step.body}</p></div></li>)}</ol></section>
          <aside className="recipe-tip"><strong>一点小提醒</strong><p>{selected.tip}</p><p>过敏原提示：{selected.allergens}。</p></aside>
          <p className="recipe-disclaimer">本页为家常参考配方，未经实测；图片不用于判断份量或营养。烹饪时间会因设备与食材大小变化。<a href="https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/safe-temperature-chart" target="_blank" rel="noreferrer">食品安全温度参考 ↗</a></p>
          <DialogClose className="back-to-menu"><ArrowLeft size={16}/>返回每日推荐</DialogClose>
        </article>
      </div>}
        <DialogClose className="close-recipe" aria-label="返回每日推荐"><ArrowLeft size={20}/><span>返回</span></DialogClose>
      </>}
    </DialogContent></Dialog>
  </main>;
}
