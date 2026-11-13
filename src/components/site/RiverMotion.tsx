import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import supercar from "@/assets/mclaren-side-blue.png";
import { playIntroEngine } from "./introSound";

export function RiverMotion({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`river-motion pointer-events-none overflow-hidden ${className}`}>
    <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="river-wave h-full w-[200%] text-primary/20" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M0 70 Q180 5 360 70 T720 70 T1080 70 T1440 70" />
      <path d="M0 86 Q180 22 360 86 T720 86 T1080 86 T1440 86" />
      <path d="M0 102 Q180 40 360 102 T720 102 T1080 102 T1440 102" />
    </svg>
  </div>;
}

export function DriveIntro() {
  const [run, setRun] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const image = new Image();
    image.src = supercar;
    const start = () => { setReady(true); void playIntroEngine().catch(() => {}); };
    if (image.complete) start(); else { image.onload = start; image.onerror = start; }
    return () => { image.onload = null; image.onerror = null; };
  }, []);
  return <><div key={run} className={`drive-intro pointer-events-none fixed inset-0 z-[100] overflow-hidden bg-background ${ready ? "" : "[animation-play-state:paused]"}`}>
    <div aria-hidden className={`intro-title absolute inset-x-5 top-[30%] text-center ${ready ? "" : "[animation-play-state:paused]"}`}><p className="text-6xl font-semibold text-primary md:text-8xl">YARRA</p><p className="mt-4 text-2xl font-medium text-primary md:text-3xl">Executive Cars</p></div>
    <div aria-hidden className={`intro-convoy absolute left-0 top-[57%] w-[min(560px,84vw)] ${ready ? "" : "[animation-play-state:paused]"}`}>
      <div className="relative">
        <div className="exhaust absolute bottom-[24%] left-[3%]" aria-hidden><i /><i /><i /><i /></div>
        <img src={supercar} alt="" className="relative w-full" />
      </div>
    </div>
  </div><Button variant="outline" size="icon" title="Replay with engine sound" aria-label="Replay with engine sound" className="fixed bottom-6 right-6 z-[110] rounded-full bg-background shadow-soft" onClick={() => { void playIntroEngine().then(() => setRun(x => x + 1)).catch(() => {}); }}><Volume2 /></Button></>;
}