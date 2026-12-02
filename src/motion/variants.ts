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

export function stagger(delay = 0.08) {
  return {
    hidden: {},
    show: { transition: { staggerChildren: delay, delayChildren: 0 } },
  };
}
