import { useEffect, useRef } from 'react';
import { useLocation } from '@tanstack/react-router';
import { useScrollFrame } from './motion';

/** Shared, presentation-only motion. Forms and eagerly loaded vehicle images stay visible. */
export function PageMotion(){
 const {pathname}=useLocation();
 const root=useRef<HTMLElement|null>(null);
 const cover=useRef<HTMLImageElement|null>(null);
 useScrollFrame(root,(progress)=>{
  if(cover.current)cover.current.style.transform=`translateY(${(progress-.5)*28}px) scale(1.06)`;
 },'view');
 useEffect(()=>{
  if(pathname==='/')return;
  const main=document.querySelector('main');
  if(!main)return;
  main.classList.add('motion-page');
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return ()=>main.classList.remove('motion-page');
  const first=main.querySelector('section');
  root.current=first;
  cover.current=first?.querySelector<HTMLImageElement>('img.absolute')??null;
  const elements=Array.from(main.querySelectorAll<HTMLElement>('section > div,section h1,section h2,section h3,section article, main > article h1'))
   .filter(el=>!el.closest('form')&&!el.closest('.reveal'));
  elements.forEach((el,i)=>{el.classList.add('page-scroll-reveal');el.style.setProperty('--motion-delay',`${(i%3)*65}ms`)});
  const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add('page-scroll-shown');observer.unobserve(entry.target)}}},{threshold:.08});
  elements.forEach(el=>observer.observe(el));
  return ()=>{observer.disconnect();main.classList.remove('motion-page');elements.forEach(el=>{el.classList.remove('page-scroll-reveal','page-scroll-shown');el.style.removeProperty('--motion-delay')});if(cover.current)cover.current.style.transform='';cover.current=null;root.current=null};
 },[pathname]);
 return null;
}
