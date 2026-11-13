import { useEffect, useState } from "react";
import supercar from "@/assets/mclaren-intro.webp";
import { prepareIntroEngine } from "./introSound";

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
  const [ready, setReady] = useState(false);
  const [finished, setFinished] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setFinished(true); return; }
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const audio = prepareIntroEngine();
    const image = new Image();
    image.src = supercar;
    const start = async () => {
      await image.decode().catch(() => {});
      if (cancelled) return;
      // Playback begins on the same frame as motion when autoplay is allowed.
      await audio.play().catch(() => {});
      if (cancelled) { audio.pause(); return; }
      setReady(true);
      timer = setTimeout(() => { audio.pause(); audio.currentTime = 0; setFinished(true); }, 3400);
    };
    void start();
    return () => { cancelled = true; clearTimeout(timer); audio.pause(); };
  }, []);
  if (finished) return null;
  return <div data-ready={ready} className="drive-intro pointer-events-none fixed inset-0 z-[100] overflow-hidden bg-background">
    <div aria-hidden className="intro-title absolute inset-x-5 top-[30%] text-center"><p className="text-6xl font-semibold text-primary md:text-8xl">YARRA</p><p className="mt-4 text-2xl font-medium text-primary md:text-3xl">Executive Cars</p></div>
    <div aria-hidden className="intro-convoy absolute left-0 top-[57%] w-[min(560px,84vw)]">
      <div className="relative">
        <div className="exhaust absolute bottom-[24%] left-[3%]" aria-hidden><i /><i /><i /><i /></div>
        <img src={supercar} alt="" loading="eager" fetchPriority="high" className="relative w-full" />
      </div>
    </div>
  </div>;
}