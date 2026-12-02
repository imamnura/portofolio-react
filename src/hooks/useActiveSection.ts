import { useEffect, useState } from "react";
import type { SectionId } from "../constants/sections";

/**
 * Id of the section crossing the middle band of the viewport. Sections may mount after the
 * hook (they are lazy-loaded), so a MutationObserver keeps the observed set in sync with the DOM
 * (throttled to one re-sync per animation frame).
 */
export function useActiveSection(ids: readonly SectionId[]): SectionId | null {
  const [active, setActive] = useState<SectionId | null>(null);
  const key = ids.join("|");

  // biome-ignore lint/correctness/useExhaustiveDependencies: key is the stable identity of ids
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id as SectionId;
          if (entry.isIntersecting) setActive(id);
          // Leaving the band (into the hero / connect, or after an instant jump) clears it, so a
          // stale link never stays highlighted.
          else setActive((current) => (current === id ? null : current));
        }
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    const tracked = new Map<string, Element>();
    const sync = () => {
      for (const id of ids) {
        const el = document.getElementById(id);
        const prev = tracked.get(id);
        if (el === prev) continue;
        if (prev) observer.unobserve(prev);
        if (el) {
          observer.observe(el);
          tracked.set(id, el);
        } else {
          tracked.delete(id);
        }
      }
    };
    sync();
    // A lazy chunk rendering produces bursts of mutations; re-sync at most once per frame.
    let frame = 0;
    const mutations =
      typeof MutationObserver === "undefined"
        ? null
        : new MutationObserver(() => {
            if (frame) return;
            frame = window.requestAnimationFrame(() => {
              frame = 0;
              sync();
            });
          });
    mutations?.observe(document.body, { childList: true, subtree: true });
    return () => {
      mutations?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      observer.disconnect();
    };
  }, [key]);

  return active;
}
