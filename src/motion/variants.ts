import { EASE_OUT } from "./easing";

export { EASE_OUT } from "./easing";

export const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_OUT } },
};

export const maskReveal = {
  hidden: { y: "110%", opacity: 0 },
  show: { y: "0%", opacity: 1, transition: { duration: 0.7, ease: EASE_OUT } },
};

/*
 * Delays live inside the variants: when a variant defines `transition`, framer-motion uses it and
 * ignores the component's `transition` prop, so a delay passed as a prop never applied.
 */

/** fadeUp that starts after `delay` seconds. */
export function fadeUpAfter(delay: number) {
  return {
    hidden: fadeUp.hidden,
    show: { ...fadeUp.show, transition: { ...fadeUp.show.transition, delay } },
  };
}

/** maskReveal for split text: token `i` (passed as `custom`) starts at `base + i * step`. */
export function maskRevealStagger(step: number, base = 0) {
  return {
    hidden: maskReveal.hidden,
    show: (i: number) => ({
      y: "0%",
      opacity: 1,
      transition: { duration: 0.7, ease: EASE_OUT, delay: base + i * step },
    }),
  };
}

/** Grid of small cards: the container staggers, each item pops up from a slight scale. */
export const popIn = {
  container: {
    hidden: {},
    show: { transition: { staggerChildren: 0.045, delayChildren: 0.1 } },
  },
  item: {
    hidden: { opacity: 0, scale: 0.9, y: 14 },
    show: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.45, ease: EASE_OUT } },
  },
};
