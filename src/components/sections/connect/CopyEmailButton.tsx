import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLang } from "../../../hooks/useLang";

export const COPY_RESET_MS = 2000;

type CopyEmailButtonProps = { email: string; className?: string };

/**
 * Copies the email to the clipboard and announces it politely.
 * If the Clipboard API is missing or rejects, nothing is announced:
 * the email stays available as a visible mailto link next to this button.
 */
export function CopyEmailButton({ email, className = "" }: CopyEmailButtonProps) {
  const { t } = useLang();
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      window.clearTimeout(timer.current);
      timer.current = undefined;
    };
  }, []);

  const copy = async () => {
    const clipboard = typeof navigator === "undefined" ? undefined : navigator.clipboard;
    if (!clipboard || typeof clipboard.writeText !== "function") return;
    try {
      await clipboard.writeText(email);
    } catch {
      return;
    }
    if (!mounted.current) return;
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      timer.current = undefined;
      setCopied(false);
    }, COPY_RESET_MS);
  };

  const Icon = copied ? Check : Copy;
  return (
    <>
      <button
        type="button"
        onClick={() => {
          void copy();
        }}
        className={`focus-ring inline-flex min-h-11 items-center gap-2 border-thick bg-surface px-5 py-3 font-mono text-sm font-bold uppercase tracking-wider text-ink transition-colors hover:bg-surface-2 ${className}`}
      >
        <Icon size={16} aria-hidden="true" />
        <span>{copied ? t.connect2.copied : t.connect2.copy}</span>
      </button>
      <span aria-live="polite" className="sr-only">
        {copied ? t.connect2.copied : ""}
      </span>
    </>
  );
}
