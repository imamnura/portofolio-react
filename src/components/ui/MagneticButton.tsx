import { motion, useMotionValue, useSpring } from "framer-motion";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, PointerEvent } from "react";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";

type Common = { strength?: number };
type AnchorProps = Common & { as: "a" } & AnchorHTMLAttributes<HTMLAnchorElement>;
type ButtonProps = Common & { as?: "button" } & ButtonHTMLAttributes<HTMLButtonElement>;
export type MagneticButtonProps = AnchorProps | ButtonProps;

export function MagneticButton(props: MagneticButtonProps) {
  const reduced = usePrefersReducedMotion();
  const coarse = useMediaQuery("(pointer: coarse)");
  const enabled = !reduced && !coarse;
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 18 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 18 });

  const strength = props.strength ?? 0.25;
  const move = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };
  const motionProps = enabled
    ? { style: { x, y }, onPointerMove: move, onPointerLeave: reset }
    : {};

  if (props.as === "a") {
    const { as: _as, strength: _s, ...rest } = props;
    return <motion.a {...(rest as object)} {...motionProps} />;
  }
  const { as: _as, strength: _s, type = "button", ...rest } = props;
  return <motion.button type={type} {...(rest as object)} {...motionProps} />;
}
