import { DATA } from "../../../constants";
import { useLang } from "../../../hooks/useLang";
import { getYearsOfExperience } from "../../../utils/career";

const STACK = ["React", "Next.js", "TypeScript"] as const;

/** Syntax colours: keys in ink, strings in the accent, values in the lavender signal. */
const KEY = "text-surface";
const STR = "text-accent";
const VAL = "text-signal";
const DIM = "text-surface/70";

/**
 * A code-editor card that introduces the owner as a typed object. Decorative: every fact in it is
 * also written in the page's own text, so assistive tech skips it (aria-hidden).
 */
export function HeroCodeWindow({ className = "" }: { className?: string }) {
  const { t } = useLang();
  const { profile } = DATA;
  const years = getYearsOfExperience(profile.careerStart);

  return (
    <div aria-hidden="true" data-code-window className={`relative ${className}`}>
      {/* Offset accent block: the one loud shape of the hero. */}
      <div className="absolute inset-0 translate-x-3 translate-y-3 border-thick bg-accent sm:translate-x-4 sm:translate-y-4" />
      <div className="relative border-thick bg-ink text-surface shadow-hard">
        <div className="flex items-center gap-2 border-b-[3px] border-ink bg-surface px-3 py-2 text-ink">
          <span className="h-3 w-3 border-2 border-ink bg-accent" />
          <span className="h-3 w-3 border-2 border-ink bg-signal" />
          <span className="h-3 w-3 border-2 border-ink bg-surface-2" />
          <span className="ml-2 font-mono text-xs font-bold">imam.ts</span>
        </div>
        <pre className="m-0 overflow-x-auto p-4 font-mono text-[13px] leading-7 sm:p-6 sm:text-sm">
          <code>
            <span className={DIM}>{"// "}</span>
            <span className={DIM}>{t.hero2.title}</span>
            {"\n"}
            <span className={VAL}>const</span> <span className={KEY}>imam</span> = {"{"}
            {"\n  "}
            <span className={KEY}>role</span>: <span className={STR}>{`"${t.hero2.title}"`}</span>,
            {"\n  "}
            <span className={KEY}>stack</span>: [
            {STACK.map((s, i) => (
              <span key={s}>
                <span className={STR}>{`"${s}"`}</span>
                {i < STACK.length - 1 ? ", " : ""}
              </span>
            ))}
            ],
            {"\n  "}
            <span className={KEY}>experience</span>: <span className={VAL}>{years}</span>,{" "}
            <span className={DIM}>{"// years"}</span>
            {"\n  "}
            <span className={KEY}>location</span>:{" "}
            <span className={STR}>{`"${profile.location}"`}</span>,{"\n  "}
            <span className={KEY}>openToWork</span>: <span className={VAL}>true</span>,{"\n"}
            {"};"}
          </code>
        </pre>
      </div>
    </div>
  );
}
