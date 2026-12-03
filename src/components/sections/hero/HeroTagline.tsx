type HeroTaglineProps = {
  text: string;
  className?: string;
};

/** Splits "First sentence. Second sentence." after each full stop. */
export function splitSentences(text: string): string[] {
  return text.split(/(?<=\.)\s+/).filter(Boolean);
}

/**
 * The brand line, secondary to the name: a paragraph (not a heading), always `lang="en"` because
 * the Indonesian dictionary keeps it in English (WCAG 3.1.2). Each sentence starts a new line
 * from `sm` up; the closing sentence is set in full ink for emphasis.
 */
export function HeroTagline({ text, className = "" }: HeroTaglineProps) {
  const sentences = splitSentences(text);
  return (
    <p data-hero-tagline lang="en" className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {sentences.map((sentence, i) => (
          <span
            key={sentence}
            className={`sm:block ${i === sentences.length - 1 ? "text-ink" : ""}`}
          >
            {i > 0 ? " " : null}
            {sentence}
          </span>
        ))}
      </span>
    </p>
  );
}
