import { describe, expect, it } from "vitest";
import {
  CAMERA,
  CORE_COLORS,
  cameraZForScroll,
  createParticlePositions,
  damp,
  hoverStrength,
  ORBITS,
  PARTICLES,
} from "../coreConfig";

// Blue revision palette (index.css tokens, both themes).
const PALETTE = [
  "#F3F6FC",
  "#E4EAF6",
  "#0B1220",
  "#162033",
  "#2B55F5",
  "#6F8CFF",
  "#35D4FF",
  "#7C879C",
];

describe("coreConfig constants", () => {
  it("uses only design-palette colors", () => {
    for (const hex of Object.values(CORE_COLORS)) {
      expect(PALETTE).toContain(hex);
    }
  });

  it("is a cool metallic navy / blue scheme with cyan accents (no warm hues)", () => {
    expect(CORE_COLORS.blue).toBe("#2B55F5");
    expect(CORE_COLORS.cyan).toBe("#35D4FF");
    expect(Object.keys(CORE_COLORS)).not.toContain("orange");
    expect(Object.keys(CORE_COLORS)).not.toContain("lime");
  });

  it("keeps the particle budget at or under 300", () => {
    expect(PARTICLES.count).toBeGreaterThan(0);
    expect(PARTICLES.count).toBeLessThanOrEqual(300);
  });

  it("has 3 to 5 orbiting objects", () => {
    expect(ORBITS.length).toBeGreaterThanOrEqual(3);
    expect(ORBITS.length).toBeLessThanOrEqual(5);
  });

  it("uses the blue accent and cyan signal sparingly (at most one orbit each)", () => {
    expect(ORBITS.filter((o) => o.tone === "accent").length).toBeLessThanOrEqual(1);
    expect(ORBITS.filter((o) => o.tone === "signal").length).toBeLessThanOrEqual(1);
  });
});

describe("createParticlePositions", () => {
  it("returns xyz triples inside the requested shell", () => {
    const pos = createParticlePositions(120, 2, 3, 7);
    expect(pos).toBeInstanceOf(Float32Array);
    expect(pos.length).toBe(360);
    for (let i = 0; i < pos.length; i += 3) {
      const r = Math.hypot(pos[i], pos[i + 1], pos[i + 2]);
      expect(r).toBeGreaterThanOrEqual(2 - 1e-5);
      expect(r).toBeLessThanOrEqual(3 + 1e-5);
    }
  });

  it("is deterministic for a seed (no layout jump between mounts)", () => {
    expect(createParticlePositions(30, 1, 2, 3)).toEqual(createParticlePositions(30, 1, 2, 3));
    expect(createParticlePositions(30, 1, 2, 3)).not.toEqual(createParticlePositions(30, 1, 2, 4));
  });
});

describe("cameraZForScroll", () => {
  it("starts at the base distance and dollies out with scroll, clamped", () => {
    expect(cameraZForScroll(0, 800)).toBe(CAMERA.z);
    expect(cameraZForScroll(400, 800)).toBeCloseTo(CAMERA.z + CAMERA.scrollTravel / 2);
    expect(cameraZForScroll(5000, 800)).toBeCloseTo(CAMERA.z + CAMERA.scrollTravel);
    expect(cameraZForScroll(-50, 800)).toBe(CAMERA.z);
  });

  it("tolerates a zero-height viewport", () => {
    expect(cameraZForScroll(100, 0)).toBe(CAMERA.z);
  });
});

describe("hoverStrength", () => {
  const rect = { left: 100, top: 100, width: 400, height: 400 };

  it("is 1 at the center of the core and 0 well outside it", () => {
    expect(hoverStrength(300, 300, rect)).toBe(1);
    expect(hoverStrength(0, 0, rect)).toBe(0);
    expect(hoverStrength(499, 300, rect)).toBe(0);
  });

  it("falls off smoothly between the core and its rim", () => {
    const mid = hoverStrength(300 + 400 * 0.3, 300, rect);
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(1);
  });

  it("is 0 for an empty rect", () => {
    expect(hoverStrength(10, 10, { left: 0, top: 0, width: 0, height: 0 })).toBe(0);
  });
});

describe("damp", () => {
  it("moves towards the target without overshooting, frame-rate independent", () => {
    const one = damp(0, 1, 4, 1 / 30);
    const two = damp(damp(0, 1, 4, 1 / 60), 1, 4, 1 / 60);
    expect(one).toBeGreaterThan(0);
    expect(one).toBeLessThan(1);
    expect(two).toBeCloseTo(one, 6);
    expect(damp(0, 1, 4, 100)).toBeCloseTo(1, 6);
  });
});
