import { useEffect, useState } from "react";
import type { SectionId } from "../constants/sections";

/**
 * Id of the section crossing the middle band of the viewport. Sections may mount after the
 * hook (they are lazy-loaded), so a MutationObserver keeps the observed set in sync with the DOM.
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
          if (entry.isIntersecting) setActive(entry.target.id as SectionId);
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
    const mutations = typeof MutationObserver === "undefined" ? null : new MutationObserver(sync);
    mutations?.observe(document.body, { childList: true, subtree: true });
    return () => {
      mutations?.disconnect();
      observer.disconnect();
    };
  }, [key]);

  return active;
}
