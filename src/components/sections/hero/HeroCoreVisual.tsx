import { type MotionProps, motion, useTransform } from "framer-motion";
import type { ReactNode } from "react";
import type { Parallax } from "../../../hooks/usePointerParallax";
import { CoreFallback } from "../../three/CoreFallback";
import { OrbitalDecor } from "./OrbitalDecor";

/** Navy in both themes: the only surface where cyan signal text is allowed. */
const DARK_PANEL = "bg-ink text-surface dark:bg-surface-2 dark:text-ink";

type HeroCoreVisualProps = {
  /** Core node (normally IntelligenceCore); the static CoreFallback when omitted. */
  core?: ReactNode;
  /** Pointer parallax source; layers move by a few pixels at different depths. */
  parallax: Parallax;
  /** Entrance animation props from the hero (empty under reduced motion). */
  enter: MotionProps;
};

/**
 * The hero's core visual: orbital decor behind, the core in its square slot, viewport corner
 * marks and two floating annotation labels. With Motion on and a fine pointer the decor and the
 * core drift against each other with the pointer (opposite directions, so it reads as depth).
 */
export function HeroCoreVisual({ core, parallax, enter }: HeroCoreVisualProps) {
  const decorX = useTransform(parallax.x, (v) => v * -18);
  const decorY = useTransform(parallax.y, (v) => v * -12);
  const coreX = useTransform(parallax.x, (v) => v * 8);
  const coreY = useTransform(parallax.y, (v) => v * 6);

  return (
    <motion.div
      className="relative -mt-2 mr-[-12%] ml-auto w-[min(84vw,24rem)] sm:mr-0 sm:w-[min(64vw,28rem)] lg:col-start-6 lg:col-end-13 lg:row-start-1 lg:row-end-3 lg:m-0 lg:w-[min(100%,38rem,70svh)] lg:self-center lg:justify-self-end"
      {...enter}
    >
      {/* The decor bleeds 22 % past the core; from 1024 to 1279 px the core is large next to the
          text column, so it bleeds 12 % there to keep its satellites out of the copy. */}
      <motion.div
        aria-hidden="true"
        data-parallax="decor"
        className="absolute -inset-[22%] -z-10 lg:-inset-[12%] xl:-inset-[22%]"
        style={{ x: decorX, y: decorY }}
      >
        <OrbitalDecor className="absolute inset-0" />
      </motion.div>
      <motion.div data-core-slot className="relative aspect-square" style={{ x: coreX, y: coreY }}>
        {core ? (
          <div className="absolute inset-0">{core}</div>
        ) : (
          <CoreFallback className="absolute inset-0" />
        )}
      </motion.div>
      {/* Viewport annotations */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <span className="absolute top-0 left-0 h-5 w-5 border-t-[3px] border-l-[3px] border-ink" />
        <span className="absolute top-0 right-0 h-5 w-5 border-t-[3px] border-r-[3px] border-ink" />
        <span className="absolute bottom-0 left-0 h-5 w-5 border-b-[3px] border-l-[3px] border-ink" />
        <span className="absolute right-0 bottom-0 h-5 w-5 border-r-[3px] border-b-[3px] border-ink" />
        <span
          data-float-label
          className={`absolute -bottom-3 left-6 inline-flex items-center gap-2 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.2em] motion-on:animate-[float-y_5s_ease-in-out_infinite] lg:-top-3 lg:right-6 lg:bottom-auto lg:left-auto ${DARK_PANEL}`}
        >
          <span className="h-1.5 w-1.5 bg-signal motion-on:animate-pulse" />
          CORE/AF-01
        </span>
        <span
          data-float-label
          className="absolute right-2 bottom-8 hidden font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft [writing-mode:vertical-rl] motion-on:animate-[float-y_6s_ease-in-out_1.2s_infinite] sm:block"
        >
          {"Ø 0.618 / θ 23.4°"}
        </span>
      </div>
    </motion.div>
  );
}
