import { useRef } from "react";
import { useScrollProgress } from "../../hooks/useScrollProgress";

/**
 * Thin accent bar over the navbar's bottom border that fills with the page scroll. It is a
 * position indicator driven directly by the scroll (no timed animation), so it stays under
 * reduced motion too; the transform is written straight to the element, React never re-renders.
 */
export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);
  useScrollProgress(null, (p) => {
    if (bar.current) bar.current.style.transform = `scaleX(${p})`;
  });
  return (
    <div
      aria-hidden="true"
      data-scroll-progress
      className="pointer-events-none absolute inset-x-0 -bottom-[3px] h-[3px]"
    >
      <div ref={bar} className="h-full w-full origin-left bg-accent" />
    </div>
  );
}
