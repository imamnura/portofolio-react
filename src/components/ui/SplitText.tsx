import { motion } from "framer-motion";
import { Fragment } from "react";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import { maskRevealStagger } from "../../motion/variants";

type SplitTextProps = {
  text: string;
  by?: "word" | "char";
  as?: "h1" | "h2" | "h3" | "p" | "span";
  className?: string;
  delay?: number;
  /** "mount" reveals right away; "view" waits until the text scrolls into view (once). */
  trigger?: "mount" | "view";
  /** BCP 47 language of the text when it differs from the page language (WCAG 3.1.2). */
  lang?: string;
  id?: string;
};

/** Seconds between two tokens. */
const STEP = { word: 0.06, char: 0.025 } as const;

export function SplitText({
  text,
  by = "word",
  as = "span",
  className,
  delay = 0,
  trigger = "mount",
  lang,
  id,
}: SplitTextProps) {
  const reduced = usePrefersReducedMotion();
  const Tag = as;
  const tokens = by === "word" ? text.split(/\s+/).filter(Boolean) : Array.from(text);
  const variants = maskRevealStagger(STEP[by], delay);
  // The token layer drives the reveal; each token picks its delay from its index (`custom`).
  const layer =
    trigger === "view"
      ? {
          initial: "hidden" as const,
          whileInView: "show" as const,
          viewport: { once: true, margin: "-8% 0px" },
        }
      : { initial: "hidden" as const, animate: "show" as const };

  const content = tokens.map((token, i) => {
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
            <motion.span className="inline-block" variants={variants} custom={i}>
              {label}
            </motion.span>
          )}
        </span>
      </Fragment>
    );
  });

  return (
    <Tag className={className} lang={lang} id={id}>
      <span className="sr-only">{text}</span>
      {reduced ? (
        <span aria-hidden="true">{content}</span>
      ) : (
        // Keyed by the text: a language switch remounts the layer, so the new words replay the
        // reveal instead of staying at their hidden pose.
        <motion.span key={text} aria-hidden="true" {...layer}>
          {content}
        </motion.span>
      )}
    </Tag>
  );
}
