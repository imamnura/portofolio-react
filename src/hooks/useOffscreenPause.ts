import { type RefObject, useEffect } from "react";

/**
 * Marks `ref`'s element with `data-offscreen="true|false"` from an IntersectionObserver. index.css
 * pauses every CSS animation inside a `[data-offscreen="true"]` container, so decorative loops
 * (orbits, grid drift, the tech ticker) cost nothing while scrolled away.
 */
export function useOffscreenPause(ref: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window.IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (entry) el.dataset.offscreen = entry.isIntersecting ? "false" : "true";
      },
      { rootMargin: "64px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
}
