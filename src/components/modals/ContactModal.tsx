import { CheckCircle, LoaderCircle, Send } from "lucide-react";
import { type FormEvent, useEffect, useId, useRef } from "react";
import { useLang } from "../../hooks/useLang";
import { DialogCloseButton, DialogFrame } from "./DialogFrame";

export type ContactStatus = "idle" | "submitting" | "success";

type ContactModalProps = {
  onClose: () => void;
  contactStatus: ContactStatus;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
};

const labelClass = "mb-2 block font-mono text-xs font-bold uppercase tracking-widest text-ink";
const fieldClass =
  "focus-ring w-full border-thick bg-surface-2 px-4 py-3 text-ink outline-none transition-shadow focus:shadow-hard disabled:opacity-60";

export function ContactModal({ onClose, contactStatus, onSubmit }: ContactModalProps) {
  const { t, lang } = useLang();
  const titleId = useId();
  const nameId = useId();
  const emailId = useId();
  const messageId = useId();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const isSubmitting = contactStatus === "submitting";

  // The focused control disappears or is disabled when the status changes: keep focus in the dialog.
  useEffect(() => {
    if (contactStatus === "submitting") dialogRef.current?.focus();
    else if (contactStatus === "success") closeRef.current?.focus();
  }, [contactStatus]);

  return (
    <DialogFrame
      labelledBy={titleId}
      onClose={onClose}
      canClose={!isSubmitting}
      dialogRef={dialogRef}
      className="max-h-[calc(100dvh-1.5rem)] max-w-xl overflow-y-auto overscroll-contain p-6 sm:p-8 md:p-10"
    >
      <div className="flex items-start justify-between gap-4">
        <h3
          id={titleId}
          // The Indonesian dictionary keeps this title in English.
          lang={lang === "id" ? "en" : undefined}
          className="font-display text-3xl font-bold uppercase leading-none tracking-tight md:text-4xl"
        >
          {t.contactModal.title}
        </h3>
        {isSubmitting ? null : (
          <DialogCloseButton label={t.contactModal.close} onClick={onClose} buttonRef={closeRef} />
        )}
      </div>

      {contactStatus === "success" ? (
        <div role="status" className="flex flex-col items-center py-12 text-center">
          <span
            aria-hidden="true"
            className="mb-6 flex h-20 w-20 items-center justify-center border-thick bg-signal text-charcoal shadow-hard"
          >
            <CheckCircle size={40} />
          </span>
          <p className="mb-3 font-display text-3xl font-bold uppercase">
            {t.contactModal.thankYou}
          </p>
          <p className="text-lg text-ink-soft">{t.contactModal.success}</p>
        </div>
      ) : (
        <>
          <p className="mt-5 mb-8 border-l-[6px] border-accent pl-4 text-sm leading-relaxed text-ink-soft md:text-base">
            {t.contactModal.desc}
          </p>

          <form onSubmit={onSubmit} className="space-y-5">
            <div>
              <label htmlFor={nameId} className={labelClass}>
                {t.contactModal.name}
              </label>
              <input
                id={nameId}
                name="name"
                type="text"
                autoComplete="name"
                required
                disabled={isSubmitting}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor={emailId} className={labelClass}>
                {t.contactModal.email}
              </label>
              <input
                id={emailId}
                name="email"
                type="email"
                autoComplete="email"
                required
                disabled={isSubmitting}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor={messageId} className={labelClass}>
                {t.contactModal.message}
              </label>
              <textarea
                id={messageId}
                name="message"
                required
                rows={4}
                disabled={isSubmitting}
                className={`${fieldClass} resize-none`}
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="focus-ring flex w-full items-center justify-center gap-3 border-thick bg-ink py-4 font-mono text-sm font-bold uppercase tracking-wider text-surface transition-transform hover:-translate-y-0.5 hover:shadow-hard disabled:cursor-not-allowed disabled:opacity-80 disabled:hover:translate-y-0 disabled:hover:shadow-none motion-reduce:translate-none"
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle size={18} aria-hidden="true" className="motion-safe:animate-spin" />
                  {t.contactModal.sending}
                </>
              ) : (
                <>
                  <Send size={18} aria-hidden="true" />
                  {t.contactModal.send}
                </>
              )}
            </button>
          </form>
        </>
      )}
    </DialogFrame>
  );
}
