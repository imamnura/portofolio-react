import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import { fadeUp } from "../../motion/variants";

type RevealProps = { children: ReactNode; className?: string; once?: boolean; delay?: number };

export function Reveal({ children, className, once = true, delay = 0 }: RevealProps) {
  const reduced = usePrefersReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once, margin: "-10% 0px" }}
      transition={{ ...fadeUp.show.transition, delay }}
    >
      {children}
    </motion.div>
  );
}
