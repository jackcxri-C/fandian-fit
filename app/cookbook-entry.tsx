'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import {ArrowUpRight,Pause,Play} from 'lucide-react';
import type {CookbookScene} from './cookbook-scene';

export function CookbookEntry({onEnter}:{onEnter:()=>void}){
  const mount=useRef<HTMLDivElement>(null);
  const film=useRef<HTMLVideoElement>(null);
  const scene=useRef<CookbookScene|null>(null);
  const [status,setStatus]=useState<'loading'|'ready'|'fallback'>('loading');
  const [filmState,setFilmState]=useState<'idle'|'loading'|'playing'|'paused'|'ended'|'failed'>('idle');
  const [filmPainted,setFilmPainted]=useState(false);
  const [opened,setOpened]=useState(true);
  const [paused,setPaused]=useState(false);
  const [touch,setTouch]=useState(false);
  const openIntent=useRef(true);
  const parkAtEnd=useRef(true);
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
  const playFilm=useCallback(()=>{
    const video=film.current;if(!video)return;
    if(video.ended||parkAtEnd.current){video.currentTime=0;parkAtEnd.current=false;}
    void video.play().then(()=>{setFilmState('playing');setPaused(false);}).catch(()=>{setFilmState('paused');setPaused(true);});
  },[]);
  const parkFilm=useCallback(()=>{
    const video=film.current;if(!video)return;
    const seek=()=>{if(Number.isFinite(video.duration)&&video.duration>0)video.currentTime=Math.max(0,video.duration-.05);};
    if(video.readyState>=1)seek();
    else video.addEventListener('loadedmetadata',seek,{once:true});
  },[]);
  const confirmFilmFrame=useCallback(()=>{
    const video=film.current;if(!video)return;
    const frameVideo=video as HTMLVideoElement&{requestVideoFrameCallback?:(callback:()=>void)=>number};
    if(frameVideo.requestVideoFrameCallback){
      frameVideo.requestVideoFrameCallback(()=>{if(mounted.current)setFilmPainted(true);});
      return;
    }
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(mounted.current&&video.currentTime>0)setFilmPainted(true);
    }));
  },[]);
  useEffect(()=>{
    mounted.current=true;
    let active=true;
    const touchDevice=window.matchMedia('(hover: none)').matches;
    queueMicrotask(()=>{
      if(!active)return;
      setTouch(touchDevice);
      openIntent.current=true;setOpened(true);
      if(touchDevice){setFilmState('loading');parkFilm();}
      else startScene();
    });
    return()=>{active=false;mounted.current=false;scene.current?.dispose();scene.current=null;};
  },[parkFilm,startScene]);
  function preview(value:boolean){openIntent.current=value;setOpened(value);if(value)startScene();scene.current?.setOpen(value);}
  function activate(){if(touch&&filmState!=='ended'&&film.current?.paused&&!film.current.ended){playFilm();return;}onEnter();}
  function togglePlayback(){
    if(touch&&film.current){
      if(!film.current.paused){film.current.pause();setFilmState('paused');setPaused(true);}else playFilm();
      return;
    }
    setPaused(value=>{scene.current?.setPaused(!value);return !value;});
  }
  const filmVisible=touch&&filmPainted&&(filmState==='playing'||filmState==='paused'||filmState==='ended');
  return <main className="cookbook-entry fresh-entry" aria-labelledby="entry-title">
    <header className="entry-header"><span className="entry-brand">饭点<span>FAN DIAN</span></span><button type="button" onClick={onEnter}>直接选餐<ArrowUpRight size={18}/></button></header>
    <h1 id="entry-title" className="sr-only">饭点 · 翻开你的健身食谱</h1>
    <div className="cookbook-scene" data-ready={status==='ready'} data-film-visible={filmVisible} data-opened={opened} data-motion-source={touch?'film':'webgl'}>
      <div className="cookbook-poster" aria-hidden="true">
        <div className="poster-halo"/>
        <span className="poster-dish poster-dish-1"/>
        <span className="poster-dish poster-dish-2"/>
        <span className="poster-dish poster-dish-3"/>
        <span className="poster-dish poster-dish-4"/>
        <span className="poster-dish poster-dish-5"/>
        <span className="poster-dish poster-dish-6"/>
        <div className="poster-book poster-book-open">
          <div className="poster-board"/>
          <div className="poster-spine"/>
          <div className="poster-ribbon"/>
          <div className="poster-spread">
            <div className="poster-page poster-page-left">
              <div className="poster-page-head">FAN DIAN / 好好吃饭</div>
              <strong>蒜香虾仁饭</strong>
              <small>GARLIC SHRIMP &amp; RICE</small>
              <div className="poster-section-label">食材</div>
              <p>虾仁 · 米饭</p>
              <p>时蔬 · 蒜末</p>
              <div className="poster-section-label">做法</div>
              <ol>
                <li><span>01</span>虾仁处理干净，沥去水分。</li>
                <li><span>02</span>蒜末炒香，加入虾仁炒熟。</li>
                <li><span>03</span>搭配米饭与熟蔬菜装盘。</li>
              </ol>
              <div className="poster-page-foot">进入食谱，查看完整用量与营养估算。</div>
            </div>
            <div className="poster-page poster-page-right">
              <div className="poster-page-head">FAN DIAN / 好好吃饭</div>
              <div className="poster-recipe-photo"/>
              <div className="poster-recipe-caption">
                <b>蒜香虾仁饭</b>
                <span>GARLIC SHRIMP &amp; RICE</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <video ref={film} className="cookbook-film" muted playsInline preload="auto" aria-hidden="true" onCanPlay={()=>{if(touch&&!parkAtEnd.current&&film.current?.paused&&filmState==='loading')playFilm();}} onSeeked={()=>{if(parkAtEnd.current){confirmFilmFrame();setFilmState('ended');setPaused(true);}}} onPlaying={()=>{setFilmState('playing');setPaused(false);confirmFilmFrame();}} onTimeUpdate={()=>{if(film.current&&film.current.currentTime>0)setFilmPainted(true);}} onPause={()=>{if(!film.current?.ended){setFilmState('paused');setPaused(true);}}} onEnded={()=>{setFilmState('ended');setPaused(true);}} onError={()=>{setFilmPainted(false);setFilmState('failed');}}><source src="/images/cookbook-mobile-baseline.mp4" type="video/mp4"/></video>
      <div ref={mount} className="cookbook-canvas" aria-hidden="true"/>
      {((!touch&&status!=='ready')||(touch&&!filmVisible))&&<div className="cookbook-fallback" aria-live="polite"><span className="sr-only">{touch?(filmState==='failed'?'动画暂不可用，仍可直接选餐':'正在准备立体食谱…'):status==='loading'?'正在准备立体食谱…':'已为当前设备切换轻量封面，仍可直接选餐'}</span></div>}
      <button className="book-hit-target" aria-label={touch&&filmState==='paused'?'继续翻阅食谱':'点击食谱，进入选餐主页'} onPointerEnter={e=>{if(!touch&&e.pointerType!=='touch')preview(true);}} onPointerLeave={e=>{if(!touch&&e.pointerType!=='touch')preview(false);}} onFocus={()=>{if(!touch)preview(true);}} onBlur={()=>{if(!touch)preview(false);}} onClick={activate}><span className="sr-only">翻开健身食谱</span></button>
      {((!touch&&status==='ready')||(touch&&(filmVisible||filmState==='paused')))&&<button className="scene-playback" onClick={togglePlayback} aria-label={paused?'播放菜品环绕动画':'暂停菜品环绕动画'}>{paused?<Play size={15}/>:<Pause size={15}/>}<span>{paused?(filmState==='ended'?'重新翻阅':'播放翻页'):'暂停环绕'}</span></button>}
    </div>
    <div className="entry-invitation"><p aria-live="polite">{touch?(filmState==='ended'?'翻好了，挑一道今天想吃的。':filmState==='playing'?'食谱正在自动翻页…':filmState==='paused'&&!filmPainted?'轻触书本，开始自动翻页':filmState==='failed'?'点击书本，直接进入食谱':'立体食谱正在准备…'):opened?'翻好了，挑一道今天想吃的。':status==='fallback'?'点击书本，进入你的食谱':'鼠标轻停，翻开你的食谱'}</p><button type="button" className="entry-cta" onClick={onEnter}>进入食谱<ArrowUpRight size={19}/></button></div>
    <footer className="entry-footer"><span>减脂 · 增肌 · 日常均衡</span><span>菜品为 AI 摄影级示意 · 营养为配方估算</span></footer>
  </main>;
}
