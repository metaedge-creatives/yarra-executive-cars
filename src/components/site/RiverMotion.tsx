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
  return <div aria-hidden className="drive-intro pointer-events-none fixed inset-0 z-[100] overflow-hidden bg-background">
    <div className="intro-name absolute inset-0 grid place-items-center">
      <div className="text-center"><p className="text-6xl font-semibold text-primary md:text-8xl">YARRA</p><p className="mt-4 text-lg text-secondary-foreground">Executive Cars</p></div>
    </div>
    <RiverMotion className="absolute inset-x-0 bottom-[24%] h-28" />
    <div className="intro-car absolute bottom-[24%] left-0 w-64 text-primary md:w-96">
      <svg viewBox="0 0 360 120" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20 80V66q0-12 17-14l47-7 35-29q8-7 24-7h86q15 0 28 11l37 30 38 7q15 3 15 16v15H20z" fill="var(--primary)" />
        <path d="M102 45l30-25h91q12 0 20 8l22 20z" fill="var(--secondary)" stroke="var(--background)" />
        <path d="M185 20v28M30 66h29M307 65h26M140 62h20" stroke="var(--background)" />
        <g fill="var(--foreground)" stroke="var(--background)"><circle cx="83" cy="85" r="23"/><circle cx="283" cy="85" r="23"/></g>
        <g className="intro-wheels" stroke="var(--secondary)"><path d="M83 70v30m-15-15h30M283 70v30m-15-15h30" /></g>
      </svg>
    </div>
  </div>;
}