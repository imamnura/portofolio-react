import { Award } from "lucide-react";
import { useId } from "react";
import { useLang } from "../../hooks/useLang";
import type { Certification } from "../../types/portfolio";
import { DialogCloseButton, DialogFrame } from "./DialogFrame";

type CertificationModalProps = { cert: Certification; onClose: () => void };

export function CertificationModal({ cert, onClose }: CertificationModalProps) {
  const { lang, t } = useLang();
  const titleId = useId();

  return (
    <DialogFrame
      labelledBy={titleId}
      onClose={onClose}
      className="max-h-[calc(100dvh-1.5rem)] max-w-lg overflow-y-auto overscroll-contain p-6 sm:p-8"
    >
      <div className="flex items-start justify-between gap-4">
        <span
          aria-hidden="true"
          className="flex h-14 w-14 items-center justify-center border-thick bg-accent text-on-accent"
        >
          <Award size={28} />
        </span>
        <DialogCloseButton label={t.a11y.closeModal} onClick={onClose} />
      </div>

      <h3
        id={titleId}
        className="mt-6 font-display text-2xl font-bold uppercase leading-tight wrap-break-word md:text-3xl"
      >
        {lang === "en" ? (cert.titleEn ?? cert.title) : cert.title}
      </h3>
      <p className="mt-3 inline-block bg-ink px-2 py-1 font-mono text-xs font-bold uppercase tracking-wider text-surface">
        {cert.issuer}
      </p>

      <div className="mt-6 border-thick bg-surface-2 bg-grid p-5">
        <p className="leading-relaxed text-ink">{lang === "id" ? cert.descId : cert.descEn}</p>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="focus-ring mt-8 w-full border-thick bg-ink py-3 font-mono text-sm font-bold uppercase tracking-wider text-surface transition-transform hover:-translate-y-0.5 hover:shadow-hard motion-off:translate-none"
      >
        {t.contactModal.close}
      </button>
    </DialogFrame>
  );
}
