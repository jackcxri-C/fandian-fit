'use client';
import Image from 'next/image';
import {ArrowUpRight,BookOpen} from 'lucide-react';

/** Existing-world extension, user-pinned: a real open cookbook surrounded by food.
 * Entrance is a brief invitation, never a blocking animation or mandatory timer.
 */
export function CookbookEntry({onEnter}:{onEnter:()=>void}){
  return <main className="cookbook-entry" aria-labelledby="entry-title">
    <header className="entry-header"><span className="entry-brand">饭点<span>FAN DIAN</span></span><button type="button" onClick={onEnter}>直接选餐<ArrowUpRight size={18}/></button></header>
    <div className="entry-heading"><h1 id="entry-title">翻开你的<br className="entry-mobile-break"/>健身食谱。</h1><p>减脂、增肌，或是好好吃一顿。</p></div>
    <div className="cookbook-scene"><Image unoptimized src="/images/cookbook-entry.webp" alt="一本摊开的菜谱摆在中央，周围环绕鸡肉、鱼虾、蔬菜和谷物餐盘" width={1536} height={1024} loading="eager" fetchPriority="high" className="cookbook-art"/><button type="button" className="open-cookbook" onClick={onEnter} aria-label="点击摊开的菜谱，进入选餐主页"><span className="book-action"><BookOpen size={21}/><span>点击菜谱 · 开始选餐</span><ArrowUpRight size={19}/></span></button></div>
    <footer className="entry-footer"><span>三种目标 · 每类 30 道目标餐</span><span>图片为 AI 示意 · 营养为配方估算</span></footer>
  </main>;
}
