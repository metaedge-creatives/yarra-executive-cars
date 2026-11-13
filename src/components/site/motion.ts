import { useEffect, useRef, type RefObject, type PointerEvent as RPointerEvent } from "react";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Runs `cb` every animation frame while the element is near the viewport, with
 * smoothed scroll progress (0..1) and smoothed pointer offset (-0.5..0.5).
 * mode "pin": progress across a tall section with a sticky stage.
 * mode "view": progress from entering the bottom to leaving the top.
 */
export function useScrollFrame(
  ref: RefObject<HTMLElement | null>,
  cb: (p: number, sx: number, sy: number) => void,
  mode: "pin" | "view" = "pin",
) {
  const cbRef = useRef(cb);
  cbRef.current = cb;
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let sp = -1;
    let sx = 0;
    let sy = 0;
    let mx = 0;
    let my = 0;
    let last = performance.now();
    const onMove = (e: PointerEvent) => {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    const loop = (t: number) => {
      const el = ref.current;
      const dt = Math.min(64, t - last);
      last = t;
      if (el) {
        const r = el.getBoundingClientRect();
        const vh = window.innerHeight;
        const near = r.bottom > -vh * 0.25 && r.top < vh * 1.25;
        if (near || sp < 0) {
          const p =
            mode === "pin"
              ? clamp(-r.top / Math.max(1, el.offsetHeight - vh))
              : clamp((vh - r.top) / (vh + r.height));
          if (sp < 0) sp = p;
          else {
            sp += (p - sp) * (1 - Math.pow(0.86, dt / 16.7));
            if (Math.abs(p - sp) < 0.0002) sp = p;
          }
          sx += (mx - sx) * 0.06;
          sy += (my - sy) * 0.06;
          cbRef.current(sp, sx, sy);
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, [ref, mode]);
}

/** Pointer tilt for cards: perspective rotate following the cursor. */
export const tilt = {
  onPointerMove(e: RPointerEvent<HTMLElement>) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(1000px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg)`;
  },
  onPointerLeave(e: RPointerEvent<HTMLElement>) {
    e.currentTarget.style.transform = "";
  },
};
