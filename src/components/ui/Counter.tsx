import { animate, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import { EASE_OUT } from "../../motion/easing";

type CounterProps = {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
};

export function Counter({ value, prefix = "", suffix = "", duration = 1.6 }: CounterProps) {
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (reduced || !inView) return;
    const controls = animate(0, value, {
      duration,
      ease: EASE_OUT,
      onUpdate: (v) => setCurrent(Math.round(v)),
    });
    return () => controls.stop();
  }, [reduced, inView, value, duration]);

  const shown = reduced ? value : current;
  return (
    <span ref={ref} className="tabular-nums">
      {`${prefix}${shown.toLocaleString("en-US")}${suffix}`}
    </span>
  );
}
