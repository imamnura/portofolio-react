import { ChevronRight } from "lucide-react";
import { useLang } from "../../../hooks/useLang";
import { useModals } from "../../../hooks/useModals";
import type { Certification } from "../../../types/portfolio";
import { Reveal } from "../../ui/Reveal";

export function CertificationGrid({ certifications }: { certifications: Certification[] }) {
  const { lang, t } = useLang();
  const { openCert } = useModals();

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-ink">
          {t.operator2.certifications}
        </h3>
        <p className="font-mono text-xs text-ink-soft">{t.operator2.certHint}</p>
      </div>
      <ul
        aria-label={t.operator2.certifications}
        className="m-0 grid list-none grid-cols-1 gap-3 p-0 md:grid-cols-2"
      >
        {certifications.map((cert, index) => (
          <li key={`${cert.title}-${cert.issuer}`}>
            <Reveal delay={index * 0.04}>
              <button
                type="button"
                onClick={() => openCert(cert)}
                className="focus-ring group flex w-full cursor-pointer items-center gap-4 border-thick bg-surface p-3 text-left text-ink transition-transform hover:-translate-y-0.5 hover:shadow-hard"
              >
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center border-thick bg-ink font-mono text-sm font-bold text-surface group-hover:bg-accent group-hover:text-on-accent"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                {/* Name = this prefix + the visible title and issuer (label in name). */}
                <span className="sr-only">{`${t.a11y.viewCert}:`}</span>{" "}
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold md:text-base">
                    {lang === "en" ? (cert.titleEn ?? cert.title) : cert.title}
                  </span>{" "}
                  <span className="font-mono text-xs uppercase text-ink-soft">{cert.issuer}</span>
                </span>
                <ChevronRight size={18} className="shrink-0" aria-hidden="true" />
              </button>
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  );
}
