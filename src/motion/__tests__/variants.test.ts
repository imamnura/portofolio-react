import { describe, expect, it } from "vitest";
import { EASE_OUT } from "../easing";
import { fadeUp, fadeUpAfter, maskReveal, maskRevealStagger, popIn } from "../variants";

describe("motion variants", () => {
  it("exposes the cubic-bezier ease", () => {
    expect(EASE_OUT).toEqual([0.22, 1, 0.36, 1]);
  });

  it("fadeUp and maskReveal define hidden/show", () => {
    expect(fadeUp.hidden).toMatchObject({ opacity: 0 });
    expect(fadeUp.show).toMatchObject({ opacity: 1, y: 0 });
    expect(maskReveal.hidden).toBeDefined();
    expect(maskReveal.show).toBeDefined();
  });

  // framer gives a variant's own `transition` priority over the component's `transition` prop,
  // so a delay passed as a prop was silently dropped. The delay must live in the variant.
  it("maskRevealStagger puts the per-token delay inside the variant", () => {
    const v = maskRevealStagger(0.05, 0.2);
    expect(v.hidden).toMatchObject({ y: "110%", opacity: 0 });
    expect(v.show(0).transition.delay).toBeCloseTo(0.2);
    expect(v.show(4).transition.delay).toBeCloseTo(0.4);
    expect(v.show(4)).toMatchObject({ y: "0%", opacity: 1 });
  });

  it("fadeUpAfter carries its delay inside the variant", () => {
    expect(fadeUpAfter(0.3).show.transition.delay).toBe(0.3);
    expect(fadeUpAfter(0).hidden).toMatchObject({ opacity: 0, y: 24 });
  });

  it("popIn staggers children and pops each one from a slight scale", () => {
    expect(popIn.container.show.transition.staggerChildren).toBeGreaterThan(0);
    expect(popIn.item.hidden).toMatchObject({ opacity: 0, scale: 0.9 });
    expect(popIn.item.show).toMatchObject({ opacity: 1, scale: 1, y: 0 });
  });
});
