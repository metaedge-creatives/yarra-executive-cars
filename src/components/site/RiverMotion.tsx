import { useEffect, useRef, useState } from "react";
import supercar from "@/assets/mclaren-intro.webp";
import wheelRear from "@/assets/intro-wheel-rear.webp";
import wheelFront from "@/assets/intro-wheel-front.webp";
import { prepareIntroEngine } from "./introSound";
import { INTRO_DURATION_MS, INTRO_PRELOAD_LIMIT_MS, introAudioPosition } from "./intro-timing";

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
  const titleRef = useRef<HTMLDivElement>(null); const carRef = useRef<HTMLDivElement>(null);
  // The name is erased exactly where the car's rear has already passed.
  useEffect(() => {
    if (!ready || finished) return;
    let raf = 0;
    const tick = () => {
      const t = titleRef.current, c = carRef.current;
      if (t && c) { const tr = t.getBoundingClientRect(), cr = c.getBoundingClientRect(); const cut = Math.max(0, cr.left + cr.width * 0.06 - tr.left); t.style.clipPath = `inset(0 0 0 ${cut}px)`; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ready, finished]);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setFinished(true); return; }
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let preloadTimer: ReturnType<typeof setTimeout> | undefined;
    const audio = prepareIntroEngine();
    const image = new Image();
    image.src = supercar;
    const start = async () => {
      // A slow asset must never hold a blank opening screen indefinitely.
      await Promise.race([
        Promise.all([image.decode().catch(() => {}), new Promise<void>(resolve => {
          if (audio.readyState >= 3) { resolve(); return; }
          audio.addEventListener("canplay", () => resolve(), { once: true });
          audio.addEventListener("error", () => resolve(), { once: true });
        })]),
        new Promise<void>(resolve => { preloadTimer = setTimeout(resolve, INTRO_PRELOAD_LIMIT_MS); }),
      ]);
      if (cancelled) return;
      const startedAt = performance.now();
      // Sound permission or buffering must not postpone the visual timeline.
      audio.addEventListener("playing", () => {
        if (cancelled) { audio.pause(); return; }
        const elapsed = performance.now() - startedAt;
        if (elapsed >= INTRO_DURATION_MS) { audio.pause(); return; }
        if (Math.abs(audio.currentTime - introAudioPosition(elapsed)) > 0.15) {
          audio.currentTime = introAudioPosition(elapsed);
        }
      }, { once: true });
      setReady(true);
      void audio.play().catch(() => {});
      timer = setTimeout(() => { cancelled = true; audio.pause(); audio.currentTime = 0; setFinished(true); }, INTRO_DURATION_MS);
    };
    void start();
    return () => { cancelled = true; clearTimeout(timer); clearTimeout(preloadTimer); audio.pause(); };
  }, []);
  if (finished) return null;
  return <div data-ready={ready} className="drive-intro pointer-events-none fixed inset-0 z-[100] overflow-hidden bg-background">
    <div ref={titleRef} aria-hidden className="intro-title absolute inset-x-5 top-[57%] flex h-[min(160px,24vw)] flex-col items-center justify-center text-center"><p className="text-[2.6rem] sm:text-6xl font-semibold text-primary md:text-8xl">YARRA</p><p className="mt-2 text-2xl font-medium text-primary md:text-3xl">Executive Cars</p></div>
    <div ref={carRef} aria-hidden className="intro-convoy absolute left-0 top-[57%] z-10 w-[min(560px,84vw)]">
      <div className="relative">
        <div className="exhaust absolute bottom-[24%] left-[3%]" aria-hidden><i /><i /><i /><i /></div>
        <img src={supercar} alt="" loading="eager" fetchPriority="high" className="relative w-full" />
        <img src={wheelRear} alt="" className="intro-wheel absolute" style={{left:"8.69%",top:"44.86%",width:"14.44%"}} />
        <img src={wheelFront} alt="" className="intro-wheel absolute" style={{left:"71.32%",top:"47.2%",width:"14.44%"}} />
      </div>
    </div>
  </div>;
}