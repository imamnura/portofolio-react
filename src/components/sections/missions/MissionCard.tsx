import { AnimatePresence, motion } from "framer-motion";
import { useId, useState } from "react";
import { useLang } from "../../../hooks/useLang";
import { usePrefersReducedMotion } from "../../../hooks/usePrefersReducedMotion";
import { EASE_OUT } from "../../../motion/easing";
import type { Experience } from "../../../types/portfolio";
import { StatusDot } from "../../ui/StatusDot";
import { Tag } from "../../ui/Tag";
import { SubMissionPanel } from "./SubMissionPanel";

type MissionCardProps = { experience: Experience; code: string };

const listVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE_OUT } },
};

export function MissionCard({ experience, code }: MissionCardProps) {
  const { lang, t } = useLang();
  const reduced = usePrefersReducedMotion();
  const [open, setOpen] = useState(false);
  const headingId = useId();
  const panelId = useId();

  const period = lang === "en" ? experience.periodEn : experience.periodId;
  const highlights = lang === "en" ? experience.highlightsEn : experience.highlightsId;
  const missions = experience.missions ?? [];
  const hasMissions = missions.length > 0;

  const panels = missions.map((m, i) => ({ m, i }));
  const list = reduced ? (
    <ol aria-label={t.missions2.subMissions} className="mt-6 grid gap-6">
      {panels.map(({ m, i }) => (
        <li key={m.id}>
          <SubMissionPanel mission={m} index={i} />
        </li>
      ))}
    </ol>
  ) : (
    <motion.ol
      key="list"
      aria-label={t.missions2.subMissions}
      className="mt-6 grid gap-6"
      variants={listVariants}
      initial="hidden"
      animate="show"
      exit="exit"
    >
      {panels.map(({ m, i }) => (
        <motion.li key={m.id} variants={itemVariants}>
          <SubMissionPanel mission={m} index={i} />
        </motion.li>
      ))}
    </motion.ol>
  );

  return (
    <article
      aria-labelledby={headingId}
      className="relative border-thick bg-surface-2 p-5 shadow-hard md:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-mono text-xs uppercase tracking-widest text-ink-soft">
            <span aria-hidden="true">{`${code} // `}</span>
            {period}
          </p>
          <h3
            id={headingId}
            className="mt-2 font-display text-2xl font-bold uppercase text-ink md:text-4xl"
          >
            {experience.company}
          </h3>
          <p className="mt-1 font-mono text-sm text-ink">
            {experience.role}
            <span aria-hidden="true"> · </span>
            <span className="text-ink-soft">{experience.location}</span>
          </p>
        </div>
        {experience.current ? (
          <span className="border-thick bg-surface px-2 py-1">
            <StatusDot status="online" label={t.missions2.active} />
          </span>
        ) : null}
      </div>

      {experience.summary ? (
        <p className="mt-5 max-w-prose text-ink-soft">{experience.summary[lang]}</p>
      ) : null}

      <h4 className="mt-6 font-mono text-xs uppercase tracking-widest text-ink">
        {t.missions2.highlights}
      </h4>
      <ul className="mt-2 space-y-2 text-ink-soft">
        {highlights.map((h) => (
          <li key={h} className="flex gap-2">
            <span
              aria-hidden="true"
              className="mt-2 h-2 w-2 shrink-0 border border-ink bg-accent"
            />
            <span>{h}</span>
          </li>
        ))}
      </ul>

      {experience.stack?.length ? (
        <>
          <h4 className="mt-6 font-mono text-xs uppercase tracking-widest text-ink">
            {t.missions2.stack}
          </h4>
          <ul className="mt-2 flex flex-wrap gap-2">
            {experience.stack.map((s) => (
              <li key={s}>
                <Tag>{s}</Tag>
              </li>
            ))}
          </ul>
        </>
      ) : null}

      {hasMissions ? (
        <>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((v) => !v)}
            className="focus-ring mt-8 inline-flex items-center gap-3 border-thick bg-ink px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-surface transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-hard focus-visible:-translate-y-0.5 motion-reduce:transition-none"
          >
            <span>{open ? t.missions2.collapse : t.missions2.expand}</span>
            <span className="border border-current px-1.5">{missions.length}</span>
            <span
              aria-hidden="true"
              className={`inline-block transition-transform duration-300 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
            >
              ▾
            </span>
          </button>
          <div id={panelId}>
            {reduced ? (
              open ? (
                list
              ) : null
            ) : (
              <AnimatePresence initial={false}>{open ? list : null}</AnimatePresence>
            )}
          </div>
        </>
      ) : null}
    </article>
  );
}
