import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "../../../hooks/usePrefersReducedMotion";

type HeroTaglineProps = {
  text: string;
  className?: string;
  /** Seconds before the first character is typed. */
  delay?: number;
};

/** Seconds between two typed characters. */
const TYPE_STEP = 0.022;

/** Splits "First sentence. Second sentence." after each full stop. */
export function splitSentences(text: string): string[] {
  return text.split(/(?<=\.)\s+/).filter(Boolean);
}

const typed = {
  container: (delay: number) => ({
    hidden: {},
    show: { transition: { staggerChildren: TYPE_STEP, delayChildren: delay } },
  }),
  char: { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.01 } } },
};

/**
 * The brand line, secondary to the name: a paragraph (not a heading), always `lang="en"` because
 * the Indonesian dictionary keeps it in English (WCAG 3.1.2). Each sentence starts a new line
 * from `sm` up; the closing sentence is set in full ink for emphasis. With Motion on it types
 * itself out (opacity only, so the layout never moves) behind a blinking caret that then hides.
 */
export function HeroTagline({ text, className = "", delay = 0 }: HeroTaglineProps) {
  const reduced = usePrefersReducedMotion();
  const sentences = splitSentences(text);
  const caretDelay = delay + text.length * TYPE_STEP;

  const lines = sentences.map((sentence, i) => (
    <span key={sentence} className={`sm:block ${i === sentences.length - 1 ? "text-ink" : ""}`}>
      {i > 0 ? " " : null}
      {reduced
        ? sentence
        : Array.from(sentence).map((ch, ci) => (
            <motion.span
              // biome-ignore lint/suspicious/noArrayIndexKey: characters of a fixed string
              key={ci}
              data-type-char
              variants={typed.char}
            >
              {ch}
            </motion.span>
          ))}
      {/* The caret follows the last character, inside the last sentence's line. */}
      {!reduced && i === sentences.length - 1 ? (
        <span
          data-caret
          className="ml-1 inline-block h-[0.8em] w-[0.45em] bg-accent align-baseline opacity-0 motion-on:animate-[caret_0.8s_steps(1,end)_both_6]"
          style={{ animationDelay: `${caretDelay.toFixed(2)}s` }}
        />
      ) : null}
    </span>
  ));

  return (
    <p data-hero-tagline lang="en" className={className}>
      <span className="sr-only">{text}</span>
      {reduced ? (
        <span aria-hidden="true">{lines}</span>
      ) : (
        <motion.span
          aria-hidden="true"
          variants={typed.container(delay)}
          initial="hidden"
          animate="show"
        >
          {lines}
        </motion.span>
      )}
    </p>
  );
}
