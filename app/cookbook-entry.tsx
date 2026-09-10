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
  const openIntent=useRef(false);
  useEffect(()=>{
    let gone=false;
    setTouch(window.matchMedia('(hover: none)').matches);
    import('./cookbook-scene').then(async({createCookbookScene})=>{
      if(gone||!mount.current)return;
      try{const instance=await createCookbookScene(mount.current);if(gone){instance.dispose();return;}scene.current=instance;instance.setOpen(openIntent.current);setStatus('ready');}
      catch{if(!gone)setStatus('fallback');}
    }).catch(()=>{if(!gone)setStatus('fallback');});
    return()=>{gone=true;scene.current?.dispose();scene.current=null;};
  },[]);
  function preview(value:boolean){openIntent.current=value;setOpened(value);scene.current?.setOpen(value);}
  function activate(){if(touch&&!opened&&status==='ready')preview(true);else onEnter();}
  return <main className="cookbook-entry fresh-entry" aria-labelledby="entry-title">
    <header className="entry-header"><span className="entry-brand">饭点<span>FAN DIAN</span></span><button type="button" onClick={onEnter}>直接选餐<ArrowUpRight size={18}/></button></header>
    <h1 id="entry-title" className="sr-only">饭点 · 翻开你的健身食谱</h1>
    <div className="cookbook-scene" data-ready={status==='ready'}>
      <div ref={mount} className="cookbook-canvas" aria-hidden="true"/>
      {status!=='ready'&&<div className="cookbook-fallback"><img src="/images/fresh-cover.webp" alt="奶油白植物纹理的饭点立体食谱封面"/><span>{status==='loading'?'正在展开这一餐的故事…':'暂时显示静态食谱，你仍可直接选餐'}</span></div>}
      <button className="book-hit-target" aria-label={touch&&!opened?'触摸食谱，打开并翻页':'点击食谱，进入选餐主页'} onPointerEnter={e=>{if(!touch&&e.pointerType!=='touch')preview(true);}} onPointerLeave={e=>{if(!touch&&e.pointerType!=='touch')preview(false);}} onFocus={()=>{if(!touch)preview(true);}} onBlur={()=>preview(false)} onClick={activate}><span className="sr-only">翻开健身食谱</span></button>
      {status==='ready'&&<button className="scene-playback" onClick={()=>setPaused(value=>{scene.current?.setPaused(!value);return !value;})} aria-label={paused?'播放菜品环绕动画':'暂停菜品环绕动画'}>{paused?<Play size={15}/>:<Pause size={15}/>}<span>{paused?'继续环绕':'暂停环绕'}</span></button>}
    </div>
    <div className="entry-invitation"><p aria-live="polite">{opened?'一页菜园，一餐好饭。':touch?'轻触食谱，让一页菜园立起来':'鼠标轻停，让一页菜园立起来'}</p><button type="button" className="entry-cta" onClick={onEnter}>进入食谱<ArrowUpRight size={19}/></button></div>
    <footer className="entry-footer"><span>减脂 · 增肌 · 日常均衡</span><span>菜品为 AI 摄影级示意 · 营养为配方估算</span></footer>
  </main>;
}
