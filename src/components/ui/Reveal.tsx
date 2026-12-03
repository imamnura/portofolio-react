import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import { fadeUpAfter } from "../../motion/variants";

type RevealProps = { children: ReactNode; className?: string; once?: boolean; delay?: number };

export function Reveal({ children, className, once = true, delay = 0 }: RevealProps) {
  const reduced = usePrefersReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      // The delay sits in the variant: a `transition` prop would be overridden by it.
      variants={fadeUpAfter(delay)}
      initial="hidden"
      whileInView="show"
      viewport={{ once, margin: "-10% 0px" }}
    >
      {children}
    </motion.div>
  );
}
