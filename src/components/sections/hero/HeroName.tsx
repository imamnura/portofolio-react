import { motion } from "framer-motion";
import { Fragment } from "react";
import { usePrefersReducedMotion } from "../../../hooks/usePrefersReducedMotion";
import { maskRevealStagger } from "../../../motion/variants";

type HeroNameProps = {
  name: string;
  /** Seconds before the first character starts its reveal. */
  delay?: number;
  className?: string;
  /** False holds the characters at their hidden pose (same nodes); true plays the reveal. */
  play?: boolean;
};

/** Seconds between two characters of the reveal. */
const CHAR_STAGGER = 0.035;

/**
 * The page's single h1: the owner's name in display type. All words but the last share the
 * first line and the last word (the family name) takes the second line in the accent colour.
 * Screen readers get the plain name from an sr-only copy; the visual copy is split into
 * characters that slide up out of a mask, one after the other (static under reduced motion).
 */
export function HeroName({ name, delay = 0, className = "", play = true }: HeroNameProps) {
  const reduced = usePrefersReducedMotion();
  const words = name.split(/\s+/).filter(Boolean);
  const lines = words.length > 1 ? [words.slice(0, -1), words.slice(-1)] : [words];
  // Per-character delay inside the variant (a `transition` prop would be overridden by it).
  const variants = maskRevealStagger(CHAR_STAGGER, delay);
  const starts = lines.map((_, li) =>
    lines.slice(0, li).reduce((n, line) => n + line.join("").length, 0),
  );

  return (
    <h1 className={className}>
      <span className="sr-only">{name}</span>
      <span aria-hidden="true" className="block">
        {lines.map((line, li) => (
          <span
            key={line.join(" ")}
            data-name-line={li}
            className={`block whitespace-nowrap ${li === lines.length - 1 && li > 0 ? "w-fit bg-accent px-2 text-on-accent" : ""}`}
          >
            {/* Collapses at the start of the block; keeps copy/paste as "Nur Arifin". */}
            {li > 0 ? " " : null}
            {line.map((word, wi) => {
              const offset = starts[li] + line.slice(0, wi).join("").length;
              return (
                <Fragment key={`${word}-${offset}`}>
                  {wi > 0 ? " " : null}
                  {/* Vertical padding offset by a negative margin, so the mask keeps descenders. */}
                  <span className="-my-[0.1em] inline-block overflow-hidden py-[0.1em] align-bottom">
                    {Array.from(word).map((ch, ci) => {
                      const key = `${ch}-${offset + ci}`;
                      return reduced ? (
                        <span key={key} className="inline-block">
                          {ch}
                        </span>
                      ) : (
                        <motion.span
                          key={key}
                          data-name-char
                          className="inline-block"
                          variants={variants}
                          custom={offset + ci}
                          initial="hidden"
                          animate={play ? "show" : "hidden"}
                        >
                          {ch}
                        </motion.span>
                      );
                    })}
                  </span>
                </Fragment>
              );
            })}
          </span>
        ))}
      </span>
    </h1>
  );
}
