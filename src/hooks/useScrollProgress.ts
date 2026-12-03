import { type RefObject, useEffect, useRef } from "react";

/**
 * 0..1 progress of an element through the viewport: 0 while its top is below `start` (a fraction
 * of the viewport height), 1 once its bottom passed `end`, linear in between.
 */
export function scrollProgress(
  rect: { top: number; height: number },
  viewport: number,
  start: number,
  end: number,
): number {
  const startY = viewport * start;
  const endY = viewport * end;
  const span = rect.height + startY - endY;
  if (span <= 0) return 1;
  return Math.min(Math.max((startY - rect.top) / span, 0), 1);
}

type Options = { start?: number; end?: number };

/**
 * Calls `onProgress` with the scroll progress of `ref`'s element (or of the whole page when `ref`
 * is null) on mount and after scroll / resize, at most once per animation frame. The callback
 * writes styles directly (e.g. a scale transform), so scrolling never re-renders React.
 */
export function useScrollProgress(
  ref: RefObject<HTMLElement | null> | null,
  onProgress: (progress: number) => void,
  { start = 0.8, end = 0.6 }: Options = {},
): void {
  const callback = useRef(onProgress);
  useEffect(() => {
    callback.current = onProgress;
  });

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const vh = window.innerHeight;
      if (ref) {
        const el = ref.current;
        if (!el) return;
        callback.current(scrollProgress(el.getBoundingClientRect(), vh, start, end));
        return;
      }
      const max = document.documentElement.scrollHeight - vh;
      callback.current(max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [ref, start, end]);
}
