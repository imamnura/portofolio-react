import { motion } from "framer-motion";
import { useLang } from "../../../hooks/useLang";
import { usePrefersReducedMotion } from "../../../hooks/usePrefersReducedMotion";

type HeroTaglineProps = {
  text: string;
  className?: string;
  /** False holds the characters hidden (same nodes); true types them out. */
  play?: boolean;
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
 * The brand line, secondary to the name: a paragraph (not a heading) in the active language.
 * Each sentence is its own line (no
 * orphan "I" on phones); the closing sentence is set in full ink for emphasis. With Motion on it types
 * itself out (opacity only, so the layout never moves) behind a blinking caret that then hides.
 */
export function HeroTagline({ text, className = "", delay = 0, play = true }: HeroTaglineProps) {
  const reduced = usePrefersReducedMotion();
  const { lang } = useLang();
  const sentences = splitSentences(text);
  const caretDelay = delay + text.length * TYPE_STEP;

  const lines = sentences.map((sentence, i) => {
    // Visual copy only: a one-letter first word ("I") never ends a line on its own.
    const shown = sentence.replace(/^(\S) /, "$1\u00a0");
    return (
      <span
        key={sentence}
        data-tagline-line
        className={`block ${i === sentences.length - 1 ? "text-ink" : ""}`}
      >
        {i > 0 ? " " : null}
        {reduced
          ? shown
          : Array.from(shown).map((ch, ci) => (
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
            // Out of the flow (absolute at its static position, right after the last character), so
            // it can never wrap onto a line of its own. The blink starts with the typing (play).
            className={`absolute mt-[0.12em] ml-1 inline-block h-[0.8em] w-[0.45em] bg-accent opacity-0 ${play ? "motion-on:animate-[caret_0.8s_steps(1,end)_both_6]" : ""}`}
            style={{ animationDelay: `${caretDelay.toFixed(2)}s` }}
          />
        ) : null}
      </span>
    );
  });

  return (
    <p data-hero-tagline lang={lang} className={className}>
      <span className="sr-only">{text}</span>
      {reduced ? (
        <span aria-hidden="true">{lines}</span>
      ) : (
        <motion.span
          key={text}
          aria-hidden="true"
          variants={typed.container(delay)}
          initial="hidden"
          animate={play ? "show" : "hidden"}
        >
          {lines}
        </motion.span>
      )}
    </p>
  );
}
