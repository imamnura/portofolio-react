import { type MotionValue, useMotionValue, useSpring } from "framer-motion";
import { useEffect } from "react";

export type Parallax = {
  /** Pointer position relative to the viewport centre, -1..1 (raw). */
  nx: MotionValue<number>;
  ny: MotionValue<number>;
  /** Spring-smoothed versions of nx / ny, for styles. */
  x: MotionValue<number>;
  y: MotionValue<number>;
};

/**
 * Pointer-follow parallax source. While `enabled` (Motion on and a fine pointer), a passive
 * window `pointermove` listener writes the pointer position as -1..1 motion values; consumers map
 * them to a few pixels of translate per layer. Motion values update styles without re-rendering.
 */
export function usePointerParallax(enabled: boolean): Parallax {
  const nx = useMotionValue(0);
  const ny = useMotionValue(0);
  const x = useSpring(nx, { stiffness: 60, damping: 18, mass: 0.6 });
  const y = useSpring(ny, { stiffness: 60, damping: 18, mass: 0.6 });

  useEffect(() => {
    if (!enabled) {
      nx.set(0);
      ny.set(0);
      return;
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      nx.set((e.clientX / window.innerWidth) * 2 - 1);
      ny.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [enabled, nx, ny]);

  return { nx, ny, x, y };
}
