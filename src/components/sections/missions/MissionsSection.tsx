import { useRef } from "react";
import { DATA } from "../../../constants";
import { useLang } from "../../../hooks/useLang";
import { usePrefersReducedMotion } from "../../../hooks/usePrefersReducedMotion";
import { useScrollProgress } from "../../../hooks/useScrollProgress";
import { Reveal } from "../../ui/Reveal";
import { SectionShell } from "../../ui/SectionShell";
import { MissionCard } from "./MissionCard";

const EXPERIENCES = DATA.experiences;

/** Decorative job number derived from position: oldest is 01, newest the highest. */
function missionCode(index: number) {
  return `${String(EXPERIENCES.length - index).padStart(2, "0")}`;
}

export function MissionsSection() {
  const { t } = useLang();
  const s = t.sections.missions;
  const reduced = usePrefersReducedMotion();
  const timeline = useRef<HTMLDivElement>(null);
  const spine = useRef<HTMLSpanElement>(null);
  // The spine draws itself as the timeline scrolls through the viewport (scaleY, no re-render).
  useScrollProgress(timeline, (p) => {
    if (spine.current) spine.current.style.transform = reduced ? "" : `scaleY(${p})`;
  });
  return (
    <SectionShell id="missions" code={s.code} title={s.title} subtitle={s.subtitle}>
      <div ref={timeline} className="relative">
        {/* Faint full-height track, with the ink spine drawn over it. */}
        <span
          aria-hidden="true"
          className="absolute top-0 bottom-0 left-4 hidden w-1 bg-line md:left-8 md:block"
        />
        <span
          ref={spine}
          aria-hidden="true"
          data-mission-spine
          className="absolute top-0 bottom-0 left-4 hidden w-1 origin-top bg-ink md:left-8 md:block"
        />
        <ol>
          {EXPERIENCES.map((exp, i) => {
            const code = missionCode(i);
            return (
              <li key={exp.id ?? exp.company} className="relative pb-8 last:pb-0 md:pb-12 md:pl-24">
                <span
                  aria-hidden="true"
                  className={`absolute top-6 left-1.5 hidden h-6 w-6 border-thick md:left-5.5 md:block ${exp.current ? "bg-signal" : "bg-accent"}`}
                />
                <span
                  aria-hidden="true"
                  className="absolute top-14 left-0 hidden font-display text-2xl font-bold leading-none text-ink [writing-mode:vertical-rl] md:block md:left-12"
                >
                  {code}
                </span>
                <Reveal>
                  <MissionCard experience={exp} />
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </SectionShell>
  );
}
