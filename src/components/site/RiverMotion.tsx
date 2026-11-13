import bmw from "@/assets/bmw-intro-cutout.png";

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
    <RiverMotion className="absolute inset-x-0 top-[65%] h-28" />
    <div className="intro-convoy absolute left-0 top-[33%] w-[310px] md:w-[560px]">
      <div className="mb-6 text-center"><p className="text-5xl font-semibold text-primary md:text-7xl">YARRA</p><p className="mt-3 text-lg text-primary">Executive Cars</p></div>
      <div className="relative">
        <div className="exhaust absolute bottom-[24%] left-[3%]" aria-hidden><i /><i /><i /><i /></div>
        <img src={bmw} alt="" className="relative w-full" />
      </div>
    </div>
    <a href="https://commons.wikimedia.org/wiki/File:2023_BMW_735i_G70_Pure_Excellence,_front_right.jpg" className="absolute bottom-5 inset-x-5 text-center text-base text-muted-foreground">BMW photo: Ethan Llamas · CC BY-SA 4.0 · background and plate retouched</a>
  </div>;
}