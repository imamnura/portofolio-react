import { type ReactNode, useId } from "react";
import type { SectionId } from "../../constants/sections";
import { Reveal } from "./Reveal";

type SectionShellProps = {
  id: SectionId;
  code: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
};

export function SectionShell({ id, code, title, subtitle, children }: SectionShellProps) {
  const headingId = useId();
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="relative scroll-mt-20 border-t-2 border-ink bg-surface px-6 py-20 text-ink md:px-12 md:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <div className="mb-4 flex items-center gap-3 font-mono text-xs uppercase tracking-widest text-ink-soft">
            <span className="border-thick bg-accent px-2 py-0.5 text-ink dark:text-surface">
              {code}
            </span>
            <span aria-hidden="true" className="h-0.5 flex-1 bg-line" />
            <span>{`SEC/${id}`}</span>
          </div>
          <h2 id={headingId} className="font-display text-4xl font-bold uppercase md:text-6xl">
            {title}
          </h2>
          {subtitle ? <p className="mt-3 max-w-2xl text-lg text-ink-soft">{subtitle}</p> : null}
        </Reveal>
        <div className="mt-12">{children}</div>
      </div>
    </section>
  );
}
