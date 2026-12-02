import { motion } from "framer-motion";
import { Fragment } from "react";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import { maskReveal } from "../../motion/variants";

type SplitTextProps = {
  text: string;
  by?: "word" | "char";
  as?: "h1" | "h2" | "p" | "span";
  className?: string;
  delay?: number;
  /** BCP 47 language of the text when it differs from the page language (WCAG 3.1.2). */
  lang?: string;
};

export function SplitText({
  text,
  by = "word",
  as = "span",
  className,
  delay = 0,
  lang,
}: SplitTextProps) {
  const reduced = usePrefersReducedMotion();
  const Tag = as;
  const tokens = by === "word" ? text.split(/\s+/).filter(Boolean) : Array.from(text);

  return (
    <Tag className={className} lang={lang}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {tokens.map((token, i) => {
          const key = `${i}-${token}`;
          // Char mode keeps spaces as non-collapsing characters; word mode uses real spaces.
          const label = token === " " ? " " : token;
          return (
            <Fragment key={key}>
              {by === "word" && i > 0 ? " " : null}
              {/* Vertical padding offset by negative margin so overflow-hidden does not clip descenders. */}
              <span className="inline-block overflow-hidden py-[0.12em] -my-[0.12em] align-bottom">
                {reduced ? (
                  <span className="inline-block">{label}</span>
                ) : (
                  <motion.span
                    className="inline-block"
                    variants={maskReveal}
                    initial="hidden"
                    animate="show"
                    transition={{ ...maskReveal.show.transition, delay: delay + i * 0.05 }}
                  >
                    {label}
                  </motion.span>
                )}
              </span>
            </Fragment>
          );
        })}
      </span>
    </Tag>
  );
}
