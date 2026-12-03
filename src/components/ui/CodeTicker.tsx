import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import { EASE_OUT } from "../../motion/easing";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

/**
 * Section number ("02") that rolls into place like an odometer the first time it scrolls into
 * view: every digit is a 0-9 column sliding up to its value, the later digits a little slower.
 * Screen readers read the plain code; non-numeric codes and reduced motion render it as is.
 */
export function CodeTicker({ code }: { code: string }) {
  const reduced = usePrefersReducedMotion();
  if (reduced || !/^\d+$/.test(code)) return <>{code}</>;
  return (
    <>
      <span className="sr-only">{code}</span>
      <span aria-hidden="true" data-code-ticker className="inline-flex">
        {Array.from(code).map((digit, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: digits of a fixed code, position is identity
          <span key={i} className="inline-block h-[1em] overflow-hidden leading-none">
            <motion.span
              className="flex flex-col"
              initial={{ y: "0%" }}
              whileInView={{ y: `${-Number(digit) * 10}%` }}
              viewport={{ once: true }}
              transition={{ duration: 0.9 + i * 0.25, ease: EASE_OUT, delay: 0.1 }}
            >
              {DIGITS.map((d) => (
                <span key={d} className="block h-[1em]">
                  {d}
                </span>
              ))}
            </motion.span>
          </span>
        ))}
      </span>
    </>
  );
}
