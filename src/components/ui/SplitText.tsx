import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import { maskReveal } from "../../motion/variants";

type SplitTextProps = {
  text: string;
  by?: "word" | "char";
  as?: "h1" | "h2" | "p" | "span";
  className?: string;
  delay?: number;
};

export function SplitText({
  text,
  by = "word",
  as = "span",
  className,
  delay = 0,
}: SplitTextProps) {
  const reduced = usePrefersReducedMotion();
  const Tag = as;
  const tokens = by === "word" ? text.split(" ") : Array.from(text);

  return (
    <Tag aria-label={text} className={className}>
      {tokens.map((token, i) => {
        const key = `${i}-${token}`;
        const space = by === "word" && i < tokens.length - 1 ? " " : "";
        const label = token === " " ? " " : token;
        return (
          <span key={key} aria-hidden="true" className="inline-block overflow-hidden align-bottom">
            {reduced ? (
              <span className="inline-block">
                {label}
                {space}
              </span>
            ) : (
              <motion.span
                className="inline-block"
                variants={maskReveal}
                initial="hidden"
                animate="show"
                transition={{ ...maskReveal.show.transition, delay: delay + i * 0.05 }}
              >
                {label}
                {space}
              </motion.span>
            )}
          </span>
        );
      })}
    </Tag>
  );
}
