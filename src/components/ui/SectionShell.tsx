import { motion } from "framer-motion";
import { type ReactNode, useId } from "react";
import type { SectionId } from "../../constants/sections";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import { EASE_OUT } from "../../motion/easing";
import { CodeTicker } from "./CodeTicker";
import { Reveal } from "./Reveal";
import { SplitText } from "./SplitText";

type SectionShellProps = {
  id: SectionId;
  code: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
};

export function SectionShell({ id, code, title, subtitle, children }: SectionShellProps) {
  const headingId = useId();
  const reduced = usePrefersReducedMotion();
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="relative scroll-mt-20 border-t-2 border-ink bg-surface px-6 py-20 text-ink md:px-12 md:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <div className="mb-4 flex items-center gap-3 font-mono text-xs uppercase tracking-widest text-ink-soft">
            <span className="border-thick bg-accent px-2 py-0.5 text-on-accent">
              <CodeTicker code={code} />
            </span>
            {reduced ? (
              <span aria-hidden="true" data-section-rule className="h-0.5 flex-1 bg-line" />
            ) : (
              // Draws in from the left the first time the header scrolls into view.
              <motion.span
                aria-hidden="true"
                data-section-rule
                className="h-0.5 flex-1 origin-left bg-line"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, margin: "-10% 0px" }}
                transition={{ duration: 1.1, ease: EASE_OUT, delay: 0.15 }}
              />
            )}
            <span>{`SEC/${id}`}</span>
          </div>
        </Reveal>
        {/* Title words slide out of a mask the first time the heading scrolls into view. */}
        <SplitText
          as="h2"
          id={headingId}
          text={title}
          trigger="view"
          className="font-display text-4xl font-bold uppercase md:text-6xl"
        />
        {subtitle ? (
          <Reveal delay={0.2}>
            <p className="mt-3 max-w-2xl text-lg text-ink-soft">{subtitle}</p>
          </Reveal>
        ) : null}
        <div className="mt-12">{children}</div>
      </div>
    </section>
  );
}
