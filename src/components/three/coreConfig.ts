/**
 * Scene constants and pure helpers for the 3D intelligence core. Kept free of `three` imports
 * so it can be unit-tested in jsdom and never drags three into the entry chunk.
 */

/**
 * Design palette (verbatim, index.css tokens). The only colors the WebGL scene uses: a metallic
 * navy / graphite core, frost light, electric blue for the halo and one satellite, cyan accents.
 */
export const CORE_COLORS = {
  navy: "#0B1220",
  graphite: "#162033",
  frost: "#F3F6FC",
  steel: "#7C879C",
  /** Electric blue: one satellite and the halo glow only. */
  blue: "#2B55F5",
  /** Lifted blue: the core's metal tint on the dark theme. */
  blueLift: "#6F8CFF",
  /** Cyan signal: one satellite, its moving point light and a rim light only. */
  cyan: "#35D4FF",
} as const;

export const CAMERA = {
  fov: 35,
  /** Base distance: the core (radius 1) spans ~38% of the square viewport, outer orbit ~90%. */
  z: 8.4,
  /** How far the camera dollies out over the first viewport of scroll. */
  scrollTravel: 2.4,
} as const;

export const PARTICLES = {
  count: 260,
  inner: 1.8,
  outer: 3,
  size: 0.032,
  seed: 26,
} as const;

export type OrbitShape = "octa" | "box" | "tetra" | "sphere";
/** `ink` follows the theme (navy on light, frost on dark); `metal` is steel. */
export type OrbitTone = "ink" | "metal" | "accent" | "signal";

export type OrbitSpec = {
  radius: number;
  /** Radians per second; the sign sets the direction. */
  speed: number;
  /** Orbit plane tilt around x and z, in radians. */
  tilt: readonly [number, number];
  phase: number;
  shape: OrbitShape;
  size: number;
  tone: OrbitTone;
};

export const ORBITS: readonly OrbitSpec[] = [
  {
    radius: 1.75,
    speed: 0.42,
    tilt: [0.35, -0.38],
    phase: 0,
    shape: "octa",
    size: 0.13,
    tone: "accent",
  },
  {
    radius: 2.05,
    speed: -0.28,
    tilt: [-0.5, 0.66],
    phase: 2.1,
    shape: "box",
    size: 0.1,
    tone: "signal",
  },
  {
    radius: 2.4,
    speed: 0.2,
    tilt: [1.1, 0.2],
    phase: 4,
    shape: "tetra",
    size: 0.12,
    tone: "metal",
  },
  {
    radius: 1.6,
    speed: -0.55,
    tilt: [-0.9, -0.3],
    phase: 1.2,
    shape: "sphere",
    size: 0.06,
    tone: "ink",
  },
];

/** Small deterministic PRNG so the particle field looks the same on every mount. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** `count` xyz triples spread uniformly over directions, at radii between `inner` and `outer`. */
export function createParticlePositions(
  count: number,
  inner: number,
  outer: number,
  seed: number,
): Float32Array {
  const rand = mulberry32(seed);
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const cosTheta = 2 * rand() - 1;
    const sinTheta = Math.sqrt(1 - cosTheta * cosTheta);
    const phi = 2 * Math.PI * rand();
    const r = inner + (outer - inner) * rand();
    out[i * 3] = r * sinTheta * Math.cos(phi);
    out[i * 3 + 1] = r * cosTheta;
    out[i * 3 + 2] = r * sinTheta * Math.sin(phi);
  }
  return out;
}

/** Camera distance for a scroll offset: dollies out over the first viewport, then holds. */
export function cameraZForScroll(scrollY: number, viewportHeight: number): number {
  if (viewportHeight <= 0) return CAMERA.z;
  const progress = Math.min(Math.max(scrollY / viewportHeight, 0), 1);
  return CAMERA.z + progress * CAMERA.scrollTravel;
}

type Rect = { left: number; top: number; width: number; height: number };

/**
 * Hover response, 0..1: full over the core, fading out towards the rim of the core viewport.
 * Computed from coordinates so the canvas can stay `pointer-events: none`.
 */
export function hoverStrength(x: number, y: number, rect: Rect): number {
  const radius = Math.min(rect.width, rect.height) / 2;
  if (radius <= 0) return 0;
  const d = Math.hypot(x - (rect.left + rect.width / 2), y - (rect.top + rect.height / 2)) / radius;
  const t = Math.min(Math.max((0.75 - d) / (0.75 - 0.35), 0), 1);
  return t * t * (3 - 2 * t);
}

/** Exponential smoothing towards `target`, independent of frame rate. */
export function damp(current: number, target: number, lambda: number, dt: number): number {
  return target + (current - target) * Math.exp(-lambda * dt);
}
