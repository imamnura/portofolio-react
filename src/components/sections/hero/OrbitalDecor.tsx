type OrbitalDecorProps = { className?: string };

/**
 * Decorative orbital geometry behind the hero (pure SVG, aria-hidden).
 * Rotation is opt-in via `motion-on` (html[data-motion]), so with Motion off it is a static drawing.
 */
export function OrbitalDecor({ className = "" }: OrbitalDecorProps) {
  return (
    <div aria-hidden="true" data-orbital-decor className={`pointer-events-none ${className}`}>
      <svg
        aria-hidden="true"
        viewBox="0 0 800 800"
        className="h-full w-full text-line"
        focusable="false"
      >
        <g fill="none" stroke="currentColor">
          <circle cx="400" cy="400" r="396" strokeWidth="1" />
          <circle cx="400" cy="400" r="300" strokeWidth="1" strokeDasharray="1 7" />
          <path d="M400 4 V40 M400 760 V796 M4 400 H40 M760 400 H796" strokeWidth="2" />
        </g>
        <g className="origin-center [transform-box:view-box] motion-on:animate-[spin-slow_120s_linear_infinite]">
          <ellipse
            cx="400"
            cy="400"
            rx="380"
            ry="140"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            transform="rotate(-14 400 400)"
          />
          <rect
            x="757"
            y="296"
            width="12"
            height="12"
            fill="var(--accent)"
            stroke="var(--ink)"
            strokeWidth="1.5"
          />
          <circle
            cx="31"
            cy="491"
            r="5"
            fill="var(--signal)"
            stroke="var(--ink)"
            strokeWidth="1.5"
          />
        </g>
        <g className="origin-center [transform-box:view-box] motion-on:animate-[spin-slow_160s_linear_infinite_reverse]">
          <ellipse
            cx="400"
            cy="400"
            rx="250"
            ry="360"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="10 8"
            transform="rotate(28 400 400)"
          />
          <rect x="392" y="36" width="9" height="9" fill="var(--ink)" />
        </g>
      </svg>
    </div>
  );
}
