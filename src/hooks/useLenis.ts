import Lenis from "lenis";
import { useEffect } from "react";

/** Lenis options. `anchors` makes in-page `#section` links glide too (Lenis honours each
 * section's scroll-margin-top, so the fixed navbar never covers the heading). */
export const LENIS_OPTIONS = { duration: 1.1, anchors: true } as const;

export function useLenis(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return;
    const lenis = new Lenis(LENIS_OPTIONS);
    let rafId = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [enabled]);
}
