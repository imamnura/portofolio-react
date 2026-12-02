import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useId, useRef } from "react";
import { useLang } from "../../../hooks/useLang";
import { useModals } from "../../../hooks/useModals";
import { usePrefersReducedMotion } from "../../../hooks/usePrefersReducedMotion";
import type { Project } from "../../../types/portfolio";
import { isLiveUrl } from "../../../utils/links";
import { Tag } from "../../ui/Tag";
import { TiltCard } from "../../ui/TiltCard";

type DossierCardProps = { project: Project; index: number };

const imageClass =
  "absolute inset-x-0 -top-[10%] h-[120%] w-full object-cover transition-[scale] duration-700 ease-out group-hover:scale-105 group-focus-within:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-focus-within:scale-100";

export function DossierCard({ project, index }: DossierCardProps) {
  const { lang, t } = useLang();
  const { openProject } = useModals();
  const reduced = usePrefersReducedMotion();
  const titleId = useId();
  const frameRef = useRef<HTMLDivElement>(null);

  // Scroll parallax: the oversized image drifts inside its frame (transform only).
  const { scrollYProgress } = useScroll({ target: frameRef, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);

  const number = String(index + 1).padStart(2, "0");
  const hasLive = isLiveUrl(project.demoUrl);
  const imgProps = {
    src: project.images[0],
    loading: "lazy" as const,
    decoding: "async" as const,
    width: 1200,
    height: 750,
    className: imageClass,
  };

  return (
    <TiltCard max={5} className="h-full">
      <article
        aria-labelledby={titleId}
        className="group relative flex h-full flex-col border-thick bg-surface-2 shadow-hard transition-transform duration-300 focus-within:-translate-y-1 hover:-translate-y-1 motion-reduce:translate-none"
      >
        <div
          ref={frameRef}
          className="relative aspect-[16/10] overflow-hidden border-b-[3px] border-ink bg-ink"
        >
          {reduced ? (
            <img {...imgProps} alt="" />
          ) : (
            <motion.img {...imgProps} alt="" style={{ y }} />
          )}
          <span
            aria-hidden="true"
            className="absolute top-3 left-3 border-thick bg-surface px-2 py-0.5 font-mono text-xs font-bold uppercase tracking-widest text-ink"
          >
            {`ARCH/${number}`}
          </span>
          <span
            aria-hidden="true"
            className="absolute right-0 bottom-0 left-0 h-8 bg-[repeating-linear-gradient(-45deg,var(--ink)_0_2px,transparent_2px_10px)] opacity-40"
          />
        </div>

        <div className="flex flex-1 flex-col p-5 md:p-6">
          <div className="flex items-end gap-4">
            <span
              aria-hidden="true"
              className="font-mono text-5xl font-bold leading-none text-accent [-webkit-text-stroke:1.5px_var(--ink)] md:text-6xl"
            >
              {number}
            </span>
            <p className="pb-1 font-mono text-xs uppercase tracking-widest text-ink-soft">
              {t.archives2.dossier}
            </p>
          </div>

          <h3
            id={titleId}
            className="mt-4 font-display text-2xl font-bold uppercase leading-tight text-ink wrap-break-word md:text-3xl"
          >
            {project.title}
          </h3>
          <p className="mt-3 line-clamp-3 text-ink-soft">
            {lang === "id" ? project.descId : project.descEn}
          </p>

          <ul aria-label={t.archives2.stack} className="mt-5 flex flex-wrap gap-2">
            {project.tags.map((tag) => (
              <li key={tag}>
                <Tag>{tag}</Tag>
              </li>
            ))}
          </ul>

          <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
            <button
              type="button"
              onClick={() => openProject(project)}
              className="focus-ring inline-flex items-center gap-2 border-thick bg-ink px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-surface after:absolute after:inset-0 after:content-['']"
            >
              {t.archives2.open}
              <span className="sr-only">{`: ${project.title}`}</span>
              <ArrowRight
                size={16}
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
              />
            </button>
            {hasLive ? (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring relative z-10 inline-flex items-center gap-1 border-thick bg-surface px-3 py-2 font-mono text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:bg-ink hover:text-surface"
              >
                {t.archives2.live}
                <span className="sr-only">{`: ${project.title}`}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            ) : null}
          </div>
        </div>
      </article>
    </TiltCard>
  );
}
