import { Pause, Play } from "lucide-react";
import { useRef, useState } from "react";
import { DATA } from "../../../constants";
import { useLang } from "../../../hooks/useLang";
import { useOffscreenPause } from "../../../hooks/useOffscreenPause";
import { usePrefersReducedMotion } from "../../../hooks/usePrefersReducedMotion";

/** Every skill from DATA.skills, in data order, each once. */
export const MARQUEE_SKILLS: readonly string[] = Array.from(
  new Set(Object.values(DATA.skills).flat()),
);

function SkillList({ hidden = false, label }: { hidden?: boolean; label?: string }) {
  return (
    <ul
      aria-label={hidden ? undefined : label}
      aria-hidden={hidden ? "true" : undefined}
      className="m-0 flex shrink-0 list-none items-center p-0"
    >
      {MARQUEE_SKILLS.map((skill) => (
        <li key={skill} className="flex items-center whitespace-nowrap">
          <span className="px-5 md:px-7">{skill}</span>
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 rotate-45 border-2 border-current bg-signal"
          />
        </li>
      ))}
    </ul>
  );
}

/**
 * Kinetic strip of the real tech stack between the hero and the Operator section: a CSS
 * transform loop (two copies, the second aria-hidden). It runs only with Motion on, pauses on
 * hover / keyboard focus, while off screen, and from its own pause button (WCAG 2.2.2).
 */
export function TechMarquee() {
  const { t } = useLang();
  const reduced = usePrefersReducedMotion();
  const [paused, setPaused] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useOffscreenPause(root);

  return (
    <div
      ref={root}
      data-tech-marquee
      // On the inverted band the focus ring uses the surface colour (about 17:1 against ink).
      className="group relative flex items-center overflow-hidden border-y-[3px] border-ink bg-ink py-4 [--focus:var(--surface)] font-display text-xl font-extrabold uppercase tracking-tight text-surface md:py-5 md:text-3xl"
    >
      <div
        data-marquee-track
        data-paused={paused ? "true" : "false"}
        style={paused ? { animationPlayState: "paused" } : undefined}
        className="flex w-max motion-on:animate-[marquee_55s_linear_infinite] group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]"
      >
        <SkillList label={t.motion.marquee} />
        <SkillList hidden />
      </div>
      {reduced ? null : (
        <button
          type="button"
          aria-pressed={paused}
          aria-label={t.motion.pauseMarquee}
          onClick={() => setPaused((p) => !p)}
          className="focus-ring absolute right-2 z-10 inline-flex h-9 w-9 items-center justify-center border-2 border-surface bg-ink text-surface md:right-4"
        >
          {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
        </button>
      )}
    </div>
  );
}
