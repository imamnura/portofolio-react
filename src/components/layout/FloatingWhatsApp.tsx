import { useEffect, useState } from "react";
import { useLang } from "../../hooks/useLang";
import { WhatsAppIcon } from "../icons/WhatsAppIcon";

type FloatingWhatsAppProps = {
  waNumber: string;
  /** While any of these elements is on screen the button steps aside, so it never covers them. */
  hideWhenVisible?: readonly string[];
};

const DEFAULT_HIDE_TARGETS = ["#connect", "footer"] as const;

export function FloatingWhatsApp({
  waNumber,
  hideWhenVisible = DEFAULT_HIDE_TARGETS,
}: FloatingWhatsAppProps) {
  const { t } = useLang();
  const [hidden, setHidden] = useState(false);
  const selectors = hideWhenVisible.join(",");

  useEffect(() => {
    if (typeof window.IntersectionObserver === "undefined" || !selectors) return;
    const tracked = new Set<Element>();
    const onScreen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!tracked.has(entry.target)) continue;
        if (entry.isIntersecting) onScreen.add(entry.target);
        else onScreen.delete(entry.target);
      }
      setHidden(onScreen.size > 0);
    });

    // Targets may mount later (lazy sections) or disappear, so re-sync with the DOM.
    const sync = () => {
      const current = new Set(Array.from(document.querySelectorAll(selectors)));
      for (const el of Array.from(tracked)) {
        if (current.has(el)) continue;
        io.unobserve(el);
        tracked.delete(el);
        onScreen.delete(el);
      }
      for (const el of current) {
        if (tracked.has(el)) continue;
        tracked.add(el);
        io.observe(el);
      }
      setHidden(onScreen.size > 0);
    };
    sync();

    let frame = 0;
    const mo =
      typeof window.MutationObserver === "undefined"
        ? undefined
        : new MutationObserver(() => {
            if (frame) return;
            frame = window.requestAnimationFrame(() => {
              frame = 0;
              sync();
            });
          });
    mo?.observe(document.body, { childList: true, subtree: true });

    return () => {
      mo?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      io.disconnect();
      setHidden(false);
    };
  }, [selectors]);

  return (
    <a
      href={`https://wa.me/${waNumber}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.a11y.whatsappContact}
      data-state={hidden ? "hidden" : "visible"}
      tabIndex={hidden ? -1 : undefined}
      className={`focus-ring fixed right-[max(1rem,env(safe-area-inset-right,0px))] bottom-[max(1rem,env(safe-area-inset-bottom,0px))] z-40 inline-flex h-14 w-14 items-center justify-center border-2 border-ink bg-ink text-surface shadow-hard transition-[opacity,transform,visibility] duration-200 motion-reduce:transition-none sm:right-[max(1.5rem,env(safe-area-inset-right,0px))] sm:bottom-[max(1.5rem,env(safe-area-inset-bottom,0px))] ${
        hidden
          ? "pointer-events-none invisible translate-y-4 opacity-0"
          : "visible translate-y-0 opacity-100 hover:-translate-y-0.5"
      }`}
    >
      <WhatsAppIcon className="h-7 w-7" aria-hidden="true" />
      <span
        aria-hidden="true"
        className="absolute -top-1 -right-1 h-3 w-3 border-2 border-ink bg-signal"
      />
    </a>
  );
}
