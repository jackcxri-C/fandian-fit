'use client';
import {useEffect,useRef,useState} from 'react';
import {ArrowUpRight,Pause,Play} from 'lucide-react';
import type {CookbookScene} from './cookbook-scene';

export function CookbookEntry({onEnter}:{onEnter:()=>void}){
  const mount=useRef<HTMLDivElement>(null);
  const scene=useRef<CookbookScene|null>(null);
  const [status,setStatus]=useState<'loading'|'ready'|'fallback'>('loading');
  const [opened,setOpened]=useState(false);
  const [paused,setPaused]=useState(false);
  const [touch,setTouch]=useState(false);
  useEffect(()=>{
    let gone=false;
    setTouch(window.matchMedia('(hover: none)').matches);
    import('./cookbook-scene').then(({createCookbookScene})=>{
      if(gone||!mount.current)return;
      try{scene.current=createCookbookScene(mount.current);setStatus('ready');}
      catch{setStatus('fallback');}
    }).catch(()=>{if(!gone)setStatus('fallback');});
    return()=>{gone=true;scene.current?.dispose();scene.current=null;};
  },[]);
  function preview(value:boolean){setOpened(value);scene.current?.setOpen(value);}
  function activate(){if(touch&&!opened&&status==='ready')preview(true);else onEnter();}
  return <main className="cookbook-entry" aria-labelledby="entry-title">
    <header className="entry-header"><span className="entry-brand">饭点<span>FAN DIAN</span></span><button type="button" onClick={onEnter}>直接选餐<ArrowUpRight size={18}/></button></header>
    <div className="entry-heading"><span className="entry-kicker">为每一种训练目标，翻开一页。</span><h1 id="entry-title">好好练。<br className="entry-mobile-break"/>也好好吃。</h1><p>减脂、增肌，或是好好吃一顿。</p></div>
    <div className="cookbook-scene" data-ready={status==='ready'}>
      <div ref={mount} className="cookbook-canvas" aria-hidden="true"/>
      {status!=='ready'&&<div className="cookbook-fallback"><img src="/images/cookbook-entry.webp" alt="立体菜谱的静态预览，周围摆放新鲜食材与餐盘"/><span>{status==='loading'?'正在摆好你的餐桌…':'当前设备显示静态封面，仍可正常选餐'}</span></div>}
      <button className="book-hit-target" aria-label={touch&&!opened?'触摸食谱，打开并翻页':'点击食谱，进入选餐主页'} onPointerEnter={e=>{if(!touch&&e.pointerType!=='touch')preview(true);}} onPointerLeave={e=>{if(!touch&&e.pointerType!=='touch')preview(false);}} onFocus={()=>{if(!touch)preview(true);}} onBlur={()=>preview(false)} onClick={activate}><span className="sr-only">翻开健身食谱</span></button>
      {status==='ready'&&<button className="scene-playback" onClick={()=>setPaused(value=>{scene.current?.setPaused(!value);return !value;})} aria-label={paused?'播放食材环绕动画':'暂停食材环绕动画'}>{paused?<Play size={15}/>:<Pause size={15}/>}<span>{paused?'继续环绕':'暂停环绕'}</span></button>}
    </div>
    <div className="entry-invitation"><p aria-live="polite">{opened?'这一页，吃出你的新状态。':touch?'轻触书本，看食谱翻开':'把鼠标放到书上，让灵感翻动'}</p><button type="button" className="entry-cta" onClick={onEnter}>翻开食谱，开始选餐<ArrowUpRight size={19}/></button></div>
    <footer className="entry-footer"><span>三种目标 · 每类 30 道目标餐</span><span>3D 互动食谱 · 营养为配方估算</span></footer>
  </main>;
}
