'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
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
  const mounted=useRef(false);
  const started=useRef(false);
  const startScene=useCallback(()=>{
    if(started.current||!mounted.current||!mount.current)return;
    started.current=true;
    const host=mount.current;
    void import('./cookbook-scene').then(async({createCookbookScene})=>{
      if(!mounted.current)return;
      try{const instance=await createCookbookScene(host);if(!mounted.current){instance.dispose();return;}scene.current=instance;instance.setOpen(openIntent.current);setStatus('ready');}
      catch{if(mounted.current)setStatus('fallback');}
    }).catch(()=>{if(mounted.current)setStatus('fallback');});
  },[]);
  useEffect(()=>{
    mounted.current=true;
    const touchDevice=window.matchMedia('(hover: none)').matches;
    setTouch(touchDevice);
    if(touchDevice){openIntent.current=true;setOpened(true);startScene();}
    return()=>{mounted.current=false;scene.current?.dispose();scene.current=null;};
  },[startScene]);
  function preview(value:boolean){openIntent.current=value;setOpened(value);if(value)startScene();scene.current?.setOpen(value);}
  function activate(){if(touch&&!opened)preview(true);else onEnter();}
  return <main className="cookbook-entry fresh-entry" aria-labelledby="entry-title">
    <header className="entry-header"><span className="entry-brand">饭点<span>FAN DIAN</span></span><button type="button" onClick={onEnter}>直接选餐<ArrowUpRight size={18}/></button></header>
    <h1 id="entry-title" className="sr-only">饭点 · 翻开你的健身食谱</h1>
    <div className="cookbook-scene" data-ready={status==='ready'} data-opened={opened}>
      <div className="cookbook-poster" aria-hidden="true">
        <div className="poster-halo"/>
        <span className="poster-dish poster-dish-1"/>
        <span className="poster-dish poster-dish-2"/>
        <span className="poster-dish poster-dish-3"/>
        <span className="poster-dish poster-dish-4"/>
        <span className="poster-dish poster-dish-5"/>
        <span className="poster-dish poster-dish-6"/>
        <div className="poster-book">
          <div className="poster-page-block"/>
          <div className="poster-book-cover">
            <span className="poster-book-rule"/>
            <strong>饭 点</strong>
            <small>THE EVERYDAY COOKBOOK</small>
            <em>好好吃饭</em>
          </div>
        </div>
      </div>
      <div ref={mount} className="cookbook-canvas" aria-hidden="true"/>
      {status!=='ready'&&<div className="cookbook-fallback" aria-live="polite"><span className="sr-only">{status==='loading'?'正在准备立体食谱…':'已为当前设备切换轻量封面，仍可直接选餐'}</span></div>}
      <button className="book-hit-target" aria-label={touch&&!opened?'触摸食谱，打开并翻页':'点击食谱，进入选餐主页'} onPointerEnter={e=>{if(!touch&&e.pointerType!=='touch')preview(true);}} onPointerLeave={e=>{if(!touch&&e.pointerType!=='touch')preview(false);}} onFocus={()=>{if(!touch)preview(true);}} onBlur={()=>preview(false)} onClick={activate}><span className="sr-only">翻开健身食谱</span></button>
      {status==='ready'&&<button className="scene-playback" onClick={()=>setPaused(value=>{scene.current?.setPaused(!value);return !value;})} aria-label={paused?'播放菜品环绕动画':'暂停菜品环绕动画'}>{paused?<Play size={15}/>:<Pause size={15}/>}<span>{paused?'继续环绕':'暂停环绕'}</span></button>}
    </div>
    <div className="entry-invitation"><p aria-live="polite">{opened?'慢慢翻，挑一道今天想吃的。':status==='fallback'?'点击书本，进入你的食谱':touch?'轻触封面，翻开你的食谱':'鼠标轻停，翻开你的食谱'}</p><button type="button" className="entry-cta" onClick={onEnter}>进入食谱<ArrowUpRight size={19}/></button></div>
    <footer className="entry-footer"><span>减脂 · 增肌 · 日常均衡</span><span>菜品为 AI 摄影级示意 · 营养为配方估算</span></footer>
  </main>;
}
