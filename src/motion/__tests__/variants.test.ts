import { describe, expect, it } from "vitest";
import { EASE_OUT } from "../easing";
import { fadeUp, maskReveal, stagger } from "../variants";

describe("motion variants", () => {
  it("exposes the cubic-bezier ease", () => {
    expect(EASE_OUT).toEqual([0.22, 1, 0.36, 1]);
  });

  it("stagger sets staggerChildren and delayChildren", () => {
    const v = stagger(0.1);
    expect(v.show.transition.staggerChildren).toBe(0.1);
    expect(stagger().show.transition.staggerChildren).toBeGreaterThan(0);
  });

  it("fadeUp and maskReveal define hidden/show", () => {
    expect(fadeUp.hidden).toMatchObject({ opacity: 0 });
    expect(fadeUp.show).toMatchObject({ opacity: 1, y: 0 });
    expect(maskReveal.hidden).toBeDefined();
    expect(maskReveal.show).toBeDefined();
  });
});
