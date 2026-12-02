import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useId, useState } from "react";
import { useLang } from "../../hooks/useLang";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import { EASE_OUT } from "../../motion/easing";
import type { Project } from "../../types/portfolio";
import { isLiveUrl } from "../../utils/links";
import { Tag } from "../ui/Tag";
import { DialogCloseButton, DialogFrame } from "./DialogFrame";

type ProjectModalProps = { project: Project; onClose: () => void };

const navButton =
  "focus-ring absolute top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center border-thick bg-surface text-ink transition-colors hover:bg-ink hover:text-surface focus-visible:bg-ink focus-visible:text-surface";

/** Image carousel; keyed by project so the slide index resets when the project changes. */
function ProjectCarousel({ project }: { project: Project }) {
  const { t } = useLang();
  const reduced = usePrefersReducedMotion();
  const [imgIndex, setImgIndex] = useState(0);

  const count = project.images.length;
  const position = `${imgIndex + 1} ${t.a11y.slideOf} ${count}`;
  const alt = `${project.title} (${position})`;
  const imgProps = {
    src: project.images[imgIndex],

    width: 1200,
    height: 675,
    decoding: "async" as const,
    className: "absolute inset-0 h-full w-full object-cover",
  };

  const next = () => setImgIndex((i) => (i + 1) % count);
  const prev = () => setImgIndex((i) => (i === 0 ? count - 1 : i - 1));

  return (
    <div className="relative aspect-video w-full overflow-hidden border-b-[3px] border-ink bg-surface-2 md:aspect-[21/9]">
      {reduced ? (
        <img key={imgIndex} {...imgProps} alt={alt} />
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          <motion.img
            key={imgIndex}
            {...imgProps}
            alt={alt}
            initial={{ opacity: 0, x: 48 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -48 }}
            transition={{ duration: 0.28, ease: EASE_OUT }}
          />
        </AnimatePresence>
      )}

      {count > 1 ? (
        <>
          <button
            type="button"
            onClick={prev}
            aria-label={t.a11y.previousImage}
            className={`${navButton} left-3`}
          >
            <ChevronLeft size={22} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label={t.a11y.nextImage}
            className={`${navButton} right-3`}
          >
            <ChevronRight size={22} aria-hidden="true" />
          </button>

          <p
            aria-live="polite"
            className="absolute bottom-3 left-3 border-thick bg-surface px-2 py-0.5 font-mono text-xs font-bold uppercase text-ink"
          >
            {position}
          </p>

          <div className="absolute right-3 bottom-3 flex gap-1 border-thick bg-surface p-0.5">
            {project.images.map((image, idx) => (
              <button
                type="button"
                // biome-ignore lint/suspicious/noArrayIndexKey: the image list is static and never reordered; URLs may repeat, so the position is part of the key.
                key={`${idx}-${image}`}
                onClick={() => setImgIndex(idx)}
                aria-label={`${t.a11y.goToSlide} ${idx + 1} ${t.a11y.slideOf} ${count}`}
                aria-current={idx === imgIndex ? "true" : undefined}
                className="focus-ring group flex h-6 w-6 items-center justify-center"
              >
                <span
                  aria-hidden="true"
                  className={`block h-3 w-3 border-2 border-ink transition-colors ${
                    idx === imgIndex ? "bg-accent" : "bg-surface group-hover:bg-ink"
                  }`}
                />
              </button>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const { lang, t } = useLang();
  const titleId = useId();
  const hasLive = isLiveUrl(project.demoUrl);

  return (
    <DialogFrame
      labelledBy={titleId}
      onClose={onClose}
      className="flex max-h-[calc(100dvh-1.5rem)] max-w-5xl flex-col overflow-hidden sm:max-h-[min(calc(100dvh-3rem),900px)]"
    >
      <div className="flex items-center justify-between gap-4 border-b-[3px] border-ink bg-surface-2 py-2 pr-2 pl-4 sm:pl-6">
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-ink">
          <span aria-hidden="true">{"// "}</span>
          {t.archives2.dossier}
        </p>
        <DialogCloseButton label={t.a11y.closeModal} onClick={onClose} />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {project.images.length > 0 ? (
          <ProjectCarousel key={project.title} project={project} />
        ) : null}

        <div className="grid gap-8 p-5 sm:p-8 md:grid-cols-[minmax(0,1fr)_16rem]">
          <div className="min-w-0">
            <h3
              id={titleId}
              className="font-display text-3xl font-bold uppercase leading-none wrap-break-word md:text-5xl"
            >
              {project.title}
            </h3>
            <p className="mt-5 max-w-prose text-base leading-relaxed text-ink-soft md:text-lg">
              {lang === "id" ? project.descId : project.descEn}
            </p>
          </div>

          <div className="border-t-[3px] border-dashed border-ink pt-6 md:border-t-0 md:border-l-[3px] md:pt-0 md:pl-6">
            <h4 className="font-mono text-xs font-bold uppercase tracking-widest text-ink">
              {t.archives2.stack}
            </h4>
            <ul className="mt-3 flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <li key={tag}>
                  <Tag>{tag}</Tag>
                </li>
              ))}
            </ul>

            {hasLive ? (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring mt-6 inline-flex w-full items-center justify-center gap-2 border-thick bg-ink px-5 py-3 font-mono text-sm font-bold uppercase tracking-wider text-surface transition-transform hover:-translate-y-0.5 hover:shadow-hard motion-reduce:translate-none"
              >
                {t.archives2.live}
                <span className="sr-only">{`: ${project.title}`}</span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </DialogFrame>
  );
}
