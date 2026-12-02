import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect } from "react";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";

const HOVER_SELECTOR = '[data-cursor="hover"], a, button';

export function Cursor() {
  const reduced = usePrefersReducedMotion();
  const coarse = useMediaQuery("(pointer: coarse)");
  const enabled = !reduced && !coarse;

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 300, damping: 30, mass: 0.4 });
  const ringY = useSpring(y, { stiffness: 300, damping: 30, mass: 0.4 });
  const scale = useSpring(1, { stiffness: 300, damping: 22 });

  useEffect(() => {
    if (!enabled) return;
    const onMove = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const target = e.target instanceof Element ? e.target : null;
      scale.set(target?.closest(HOVER_SELECTOR) ? 2.2 : 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [enabled, x, y, scale]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90]">
      <motion.div
        style={{ x, y }}
        className="absolute left-0 top-0 -ml-1 -mt-1 h-2 w-2 rounded-full bg-accent"
      />
      <motion.div
        style={{ x: ringX, y: ringY, scale }}
        className="absolute left-0 top-0 -ml-4 -mt-4 h-8 w-8 rounded-full border-2 border-accent"
      />
    </div>
  );
}
