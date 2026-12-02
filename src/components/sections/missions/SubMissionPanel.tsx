import { useId } from "react";
import { useLang } from "../../../hooks/useLang";
import type { SubMission } from "../../../types/portfolio";
import { Tag } from "../../ui/Tag";

type SubMissionPanelProps = { mission: SubMission; index: number };

/** Typographic "blueprint" block for one sub-mission: numeral + mono metadata, no imagery. */
export function SubMissionPanel({ mission, index }: SubMissionPanelProps) {
  const { lang, t } = useLang();
  const headingId = useId();
  const num = String(index + 1).padStart(2, "0");

  return (
    <article
      aria-labelledby={headingId}
      className="relative border-thick bg-surface p-5 md:p-6 bg-grid"
    >
      <div
        aria-hidden="true"
        className="mb-4 flex items-center gap-3 font-mono text-xs uppercase tracking-widest text-ink-soft"
      >
        <span className="font-display text-5xl font-bold leading-none text-accent [-webkit-text-stroke:1px_var(--ink)]">
          {num}
        </span>
        <span className="h-0.5 flex-1 bg-line" />
        <span>{`SUB/${mission.id}`}</span>
      </div>

      <h4 id={headingId} className="font-display text-xl font-bold uppercase text-ink md:text-2xl">
        {mission.title}
      </h4>
      <p className="mt-3 max-w-prose text-ink-soft">{mission.summary[lang]}</p>

      <h5 className="mt-5 font-mono text-xs uppercase tracking-widest text-ink">
        {t.missions2.highlights}
      </h5>
      <ul className="mt-2 space-y-2 text-sm text-ink-soft">
        {mission.highlights[lang].map((h) => (
          <li key={h} className="flex gap-2">
            <span
              aria-hidden="true"
              className="mt-1.5 h-2 w-2 shrink-0 border border-ink bg-accent"
            />
            <span>{h}</span>
          </li>
        ))}
      </ul>

      <h5 className="mt-5 font-mono text-xs uppercase tracking-widest text-ink">
        {t.missions2.stack}
      </h5>
      <ul className="mt-2 flex flex-wrap gap-2">
        {mission.stack.map((s) => (
          <li key={s}>
            <Tag>{s}</Tag>
          </li>
        ))}
      </ul>

      <dl className="mt-5 border-t-2 border-ink pt-3 font-mono text-xs text-ink">
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          <dt className="uppercase tracking-widest">{t.missions2.scale}</dt>
          <dd className="text-ink-soft">{mission.scale[lang]}</dd>
        </div>
      </dl>

      {mission.url ? (
        <a
          href={mission.url}
          target="_blank"
          rel="noopener noreferrer"
          className="focus-ring mt-5 inline-flex items-center gap-2 border-thick bg-ink px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-surface transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-hard focus-visible:-translate-y-0.5 motion-reduce:transition-none"
        >
          {t.missions2.visit}
          <span className="sr-only">{`: ${mission.title}`}</span>
          <span aria-hidden="true">↗</span>
        </a>
      ) : null}
    </article>
  );
}
