import { useRef, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, ArrowRight, ArrowUpRight, Users, Briefcase } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { fleet } from './data';
import { collection } from './collection';
import { Reveal } from './Reveal';
import { useScrollFrame } from './motion';

export function FleetShowcase({page=false}:{page?:boolean}){
 const [selected,setSelected]=useState(0);const [detail,setDetail]=useState(false);
 const section=useRef<HTMLElement|null>(null);const visual=useRef<HTMLDivElement|null>(null);
 useScrollFrame(section,(p,sx)=>{if(visual.current)visual.current.style.transform=`translate3d(${sx*12}px,${(p-.5)*-24}px,0)`},'view');
 const car=fleet[selected];if(!car)return null;
 const reference=collection.find(c=>car.model.includes(c.model));
 const image=detail&&reference?reference.alternate:reference?.image??car.image;
 const move=(d:number)=>{setSelected((selected+d+fleet.length)%fleet.length);setDetail(false)};
 return <section ref={section} id="fleet" className={cn('home-fleet overflow-hidden border-y border-border bg-background px-5 pb-14 md:px-9',page?'pt-36':'pt-16')}><div className="mx-auto max-w-[1400px]">
 <Reveal><div className="grid items-end gap-7 md:grid-cols-[minmax(0,1fr)_auto]"><div className="min-w-0"><p className="text-base font-medium text-primary">The Yarra collection</p><h2 className="mt-4 text-4xl font-medium leading-tight md:text-6xl">Your journey.<br/><span className="font-serif-italic text-primary">Its own signature.</span></h2></div><Button asChild variant="link" className="w-fit gap-4 px-0 text-base"><Link to="/fleet">View the full collection<ArrowUpRight/></Link></Button></div></Reveal>
 <div className="mt-10 grid items-stretch border-y border-border lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
 <div className="relative min-w-0 overflow-hidden bg-secondary/35 px-4 py-6 md:px-8"><p className="text-base text-primary">{car.name}</p><div ref={visual} className="relative"><img key={`${selected}-${detail}`} src={image} alt={car.model} loading="eager" decoding="async" className="fleet-switch aspect-[16/9] w-full object-contain"/></div><div className="flex items-center justify-between gap-3 border-t border-border pt-5"><div role="group" aria-label="Vehicle view" className="flex gap-2"><Button variant={detail?'ghost':'outline'} aria-pressed={!detail} className="text-base" onClick={()=>setDetail(false)}>Full view</Button><Button variant={detail?'outline':'ghost'} aria-pressed={detail} className="text-base" onClick={()=>setDetail(true)}>Details</Button></div><div className="flex shrink-0 gap-2"><Button size="icon" variant="outline" aria-label="Previous vehicle" className="rounded-full" onClick={()=>move(-1)}><ArrowLeft/></Button><Button size="icon" variant="outline" aria-label="Next vehicle" className="rounded-full" onClick={()=>move(1)}><ArrowRight/></Button></div></div></div>
 <div key={car.name} className="fleet-switch min-w-0 px-2 py-8 lg:border-l lg:border-border lg:px-9"><p className="text-base font-medium text-primary">Chauffeur driven</p><h3 className="mt-4 text-3xl font-medium leading-tight md:text-4xl">{car.model.replace(' or similar','')}</h3><p className="mt-5 text-lg leading-relaxed text-muted-foreground">{car.text}</p><div className="mt-7 grid grid-cols-2 gap-5 border-y border-border py-5"><div><Users className="h-5 w-5 text-primary"/><p className="mt-3 text-lg font-medium">{car.pax} passengers</p></div><div><Briefcase className="h-5 w-5 text-primary"/><p className="mt-3 text-lg font-medium">{car.bags}</p></div></div><p className="mt-5 text-base leading-relaxed text-muted-foreground">Model reference. Exact vehicle and availability confirmed by our team.</p><Button asChild className="mt-7 h-12 w-full justify-between gap-4 px-5 text-base"><Link to="/booking">Request this vehicle class<ArrowUpRight/></Link></Button></div></div>
 <div role="tablist" aria-label="Vehicle collection" className="no-scrollbar mt-6 grid grid-cols-2 gap-3 md:grid-cols-5">{fleet.map((f,i)=><Button key={f.name} role="tab" aria-selected={selected===i} variant="ghost" onClick={()=>{setSelected(i);setDetail(false)}} className={cn('fleet-choice group h-auto min-w-0 flex-col gap-2 rounded-md border px-3 py-4 text-foreground hover:bg-secondary hover:text-foreground',selected===i?'border-primary bg-secondary':'border-border')}><img src={collection.find(c=>f.model.includes(c.model))?.image??f.image} alt="" loading="eager" className="aspect-[16/8] w-full object-contain transition-transform duration-500 group-hover:scale-110"/><span className="whitespace-normal text-center text-base">{f.name}</span></Button>)}</div>
 </div></section>;
}
