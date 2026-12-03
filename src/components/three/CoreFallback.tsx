import { useId } from "react";
import { useLang } from "../../hooks/useLang";

type CoreFallbackProps = { className?: string };

const RING_TICKS = Array.from({ length: 72 }, (_, i) => i * 5);

/**
 * Static SVG intelligence core: concentric rings, tilted orbits and a gradient sphere.
 * It is the paint-time placeholder for the lazy WebGL core and the permanent fallback for
 * no-WebGL, reduced motion and low-end devices. Slow ring rotation runs only with
 * `motion-on` (html[data-motion]), so with Motion off it is a fully static image.
 */
export function CoreFallback({ className = "" }: CoreFallbackProps) {
  const { t } = useLang();
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const sphere = `core-sphere-${uid}`;
  const glow = `core-glow-${uid}`;
  const clip = `core-clip-${uid}`;

  return (
    <svg
      role="img"
      aria-label={t.a11y.coreImage}
      viewBox="0 0 400 400"
      className={`block h-full w-full text-ink ${className}`}
      data-core-fallback
    >
      <defs>
        <radialGradient id={sphere} cx="36%" cy="30%" r="75%">
          <stop
            offset="0%"
            style={{ stopColor: "color-mix(in srgb, var(--accent) 45%, #ffffff)" }}
          />
          <stop offset="38%" style={{ stopColor: "var(--accent)" }} />
          <stop
            offset="78%"
            style={{ stopColor: "color-mix(in srgb, var(--charcoal) 72%, var(--accent))" }}
          />
          <stop offset="100%" style={{ stopColor: "var(--charcoal)" }} />
        </radialGradient>
        <radialGradient id={glow} cx="50%" cy="50%" r="50%">
          <stop offset="55%" style={{ stopColor: "var(--accent)", stopOpacity: 0.22 }} />
          <stop offset="100%" style={{ stopColor: "var(--accent)", stopOpacity: 0 }} />
        </radialGradient>
        <clipPath id={clip}>
          <circle cx="200" cy="200" r="92" />
        </clipPath>
      </defs>

      {/* Ambient glow */}
      <circle cx="200" cy="200" r="170" fill={`url(#${glow})`} />

      {/* Outer measurement ring with ticks */}
      <g className="origin-center [transform-box:view-box] motion-on:animate-[spin-slow_45s_linear_infinite]">
        <circle cx="200" cy="200" r="188" fill="none" stroke="currentColor" strokeWidth="1" />
        {RING_TICKS.map((deg) => (
          <line
            key={deg}
            x1="200"
            y1={deg % 45 === 0 ? 4 : 8}
            x2="200"
            y2="14"
            stroke="currentColor"
            strokeWidth={deg % 45 === 0 ? 2 : 0.75}
            transform={`rotate(${deg} 200 200)`}
          />
        ))}
      </g>

      {/* Dashed inner ring, counter-rotating */}
      <g className="origin-center [transform-box:view-box] motion-on:animate-[spin-slow_30s_linear_infinite_reverse]">
        <circle
          cx="200"
          cy="200"
          r="150"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="2 10"
        />
        <rect x="196" y="46" width="8" height="8" fill="var(--signal)" stroke="currentColor" />
      </g>

      {/* Tilted orbits with satellites */}
      <g transform="rotate(-22 200 200)">
        <ellipse
          cx="200"
          cy="200"
          rx="176"
          ry="58"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
        />
        <circle
          cx="376"
          cy="200"
          r="6"
          fill="var(--accent)"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </g>
      <g transform="rotate(38 200 200)">
        <ellipse
          cx="200"
          cy="200"
          rx="168"
          ry="44"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.75"
          strokeDasharray="6 6"
        />
        <rect x="27" y="195" width="10" height="10" fill="var(--signal)" stroke="currentColor" />
      </g>

      {/* Sphere with wireframe shell */}
      <circle cx="200" cy="200" r="92" fill={`url(#${sphere})`} />
      <g
        clipPath={`url(#${clip})`}
        fill="none"
        style={{ stroke: "color-mix(in srgb, var(--signal) 55%, #ffffff)" }}
        strokeOpacity="0.32"
        strokeWidth="1"
      >
        <ellipse cx="200" cy="200" rx="92" ry="30" />
        <ellipse cx="200" cy="200" rx="92" ry="62" />
        <ellipse cx="200" cy="200" rx="30" ry="92" />
        <ellipse cx="200" cy="200" rx="62" ry="92" />
        <line x1="108" y1="200" x2="292" y2="200" />
        <line x1="200" y1="108" x2="200" y2="292" />
      </g>
      <circle cx="200" cy="200" r="92" fill="none" stroke="currentColor" strokeWidth="2" />

      {/* Crosshair */}
      <g stroke="currentColor" strokeWidth="1">
        <line x1="200" y1="88" x2="200" y2="100" />
        <line x1="200" y1="300" x2="200" y2="312" />
        <line x1="88" y1="200" x2="100" y2="200" />
        <line x1="300" y1="200" x2="312" y2="200" />
      </g>
    </svg>
  );
}
