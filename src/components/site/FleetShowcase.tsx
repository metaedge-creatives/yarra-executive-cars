import { useRef, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, ArrowRight, ArrowUpRight, Users, Briefcase, ZoomIn, CarFront } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { fleet } from './data';
import { collection } from './collection';
import { Reveal } from './Reveal';
import { useScrollFrame } from './motion';

export function FleetShowcase({ page = false }: { page?: boolean }) {
 const [selected,setSelected]=useState(0); const [detail,setDetail]=useState(false);
 const section=useRef<HTMLElement|null>(null); const visual=useRef<HTMLDivElement|null>(null);
 const choices=useRef<Array<HTMLButtonElement|null>>([]);
 useScrollFrame(section,(p,sx)=>{if(visual.current)visual.current.style.transform=`translate3d(${sx*10}px,${(p-.5)*-18}px,0)`},'view');
 const car=fleet[selected]; if(!car)return null;
 const reference=collection.find(c=>car.model.includes(c.model));
 const image=detail&&reference?reference.alternate:reference?.image??car.image;
 const choose=(i:number)=>{setSelected(i);setDetail(false)};
 const move=(d:number)=>choose((selected+d+fleet.length)%fleet.length);
 return <section ref={section} id="fleet" className={cn('home-fleet overflow-hidden border-y border-border bg-background px-5 pb-16 md:px-9',page?'pt-40':'pt-20')}><div className="mx-auto max-w-[1400px]">
  <Reveal><div className="flex flex-wrap items-end justify-between gap-6"><div><p className="text-base font-medium text-primary">The Yarra collection</p><h2 className="mt-4 text-4xl font-medium leading-tight md:text-6xl">A class of <span className="font-serif-italic text-primary">your own.</span></h2></div><Button asChild variant="link" className="gap-4 px-0 text-base"><Link to="/fleet">Explore the full collection<ArrowUpRight/></Link></Button></div></Reveal>
  <div role="tablist" aria-label="Vehicle collection" className="mt-10 grid grid-cols-2 border-b border-border md:grid-cols-5">{fleet.map((f,i)=><Button key={f.name} ref={el=>{choices.current[i]=el}} id={`fleet-tab-${i}`} role="tab" aria-selected={selected===i} aria-controls="fleet-panel" tabIndex={selected===i?0:-1} variant="ghost" onClick={()=>choose(i)} onKeyDown={e=>{let n:number|undefined;if(e.key==='ArrowRight')n=(i+1)%fleet.length;if(e.key==='ArrowLeft')n=(i+fleet.length-1)%fleet.length;if(e.key==='Home')n=0;if(e.key==='End')n=fleet.length-1;if(n===undefined)return;e.preventDefault();choose(n);choices.current[n]?.focus()}} className={cn('fleet-class-tab h-16 min-w-0 gap-2 whitespace-normal rounded-none border-b-2 px-3 text-base text-foreground hover:bg-secondary hover:text-primary',selected===i?'border-primary text-primary':'border-transparent')}><CarFront className="h-4 w-4 shrink-0"/>{f.name}</Button>)}</div>
  <div id="fleet-panel" role="tabpanel" aria-labelledby={`fleet-tab-${selected}`} className="grid gap-8 pt-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-12">
   <div className="fleet-gallery relative flex min-w-0 flex-col justify-between overflow-hidden bg-secondary/40 px-4 py-6 md:px-7">
    <div className="flex items-center justify-between gap-4"><p className="text-base text-primary">{car.name}</p><Button variant="ghost" size="icon" title={detail?'Show full vehicle':'Inspect vehicle details'} aria-label={detail?'Show full vehicle':'Inspect vehicle details'} aria-pressed={detail} className="h-10 w-10 rounded-full border border-border text-primary hover:bg-background hover:text-primary" onClick={()=>setDetail(!detail)}><ZoomIn/></Button></div>
    <div className="fleet-stage relative"><div aria-hidden="true" className="fleet-ground absolute inset-x-[12%] bottom-[17%] h-3 rounded-full"/><div ref={visual} className="relative"><img key={`${selected}-${detail}`} src={image} alt={car.model} loading="eager" decoding="async" className="fleet-switch aspect-[16/9] w-full object-contain"/></div></div>
    <div className="flex items-center justify-between gap-4 border-t border-border pt-5"><p className="text-base text-muted-foreground">{detail?'Detail study':'Exterior view'}</p><div className="flex gap-2"><Button size="icon" variant="outline" aria-label="Previous vehicle" className="h-10 w-10 rounded-full" onClick={()=>move(-1)}><ArrowLeft/></Button><Button size="icon" variant="outline" aria-label="Next vehicle" className="h-10 w-10 rounded-full" onClick={()=>move(1)}><ArrowRight/></Button></div></div>
   </div>
   <div key={car.name} className="fleet-switch min-w-0 py-3"><p className="text-base font-medium text-primary">{reference?.brand??'Chauffeur driven'}</p><h3 className="mt-4 text-4xl font-medium leading-tight md:text-5xl">{reference?.model??car.model.replace(' or similar','')}</h3><p className="mt-5 text-lg leading-relaxed text-muted-foreground">{car.text}</p><dl className="mt-7 divide-y divide-border border-y border-border"><div className="flex items-center justify-between gap-5 py-5"><dt className="flex items-center gap-3 text-base text-muted-foreground"><Users className="h-5 w-5 text-primary"/>Passengers</dt><dd className="text-xl font-medium">{car.pax}</dd></div><div className="flex flex-wrap items-center justify-between gap-3 py-5"><dt className="flex items-center gap-3 text-base text-muted-foreground"><Briefcase className="h-5 w-5 text-primary"/>Luggage</dt><dd className="text-base font-medium">{car.bags}</dd></div></dl><p className="mt-5 text-base leading-relaxed text-muted-foreground">Model reference. Exact vehicle and availability confirmed by our team.</p><Button asChild className="mt-6 h-12 w-full justify-between px-5 text-base"><Link to="/booking">Request this vehicle class<ArrowUpRight/></Link></Button></div>
  </div>
  <div className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-5">{fleet.map((f,i)=><Button key={f.name} variant="ghost" onClick={()=>choose(i)} aria-label={`Preview ${f.name}`} aria-pressed={selected===i} className={cn('fleet-choice group h-auto min-w-0 flex-col gap-2 rounded-md border px-3 py-3 text-foreground hover:bg-secondary hover:text-foreground',selected===i?'border-primary bg-secondary/50':'border-border')}><img src={collection.find(c=>f.model.includes(c.model))?.image??f.image} alt="" loading="lazy" className="aspect-[16/7] w-full object-contain transition-transform duration-500 group-hover:scale-105"/><span className="whitespace-normal text-base">{collection.find(c=>f.model.includes(c.model))?.model??f.name}</span></Button>)}</div>
 </div></section>;
}
