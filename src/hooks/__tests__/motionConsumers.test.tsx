import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { Cursor } from "../../components/layout/Cursor";
import { HeroName } from "../../components/sections/hero/HeroName";
import { Counter } from "../../components/ui/Counter";
import { MagneticButton } from "../../components/ui/MagneticButton";
import { Reveal } from "../../components/ui/Reveal";
import { SplitText } from "../../components/ui/SplitText";
import { TiltCard } from "../../components/ui/TiltCard";
import { mockMatchMedia } from "../../test/mockMedia";
import { MOTION_STORAGE_KEY, type MotionMode, MotionProvider } from "../useMotionPreference";

/**
 * Every motion consumer reads the MotionProvider, so the navbar control overrides the OS in both
 * directions: "on" animates although the OS asks to reduce, "off" stays still although it allows.
 */
let restore: (() => void) | undefined;

function setup(mode: MotionMode, osReduce: boolean) {
  window.localStorage.setItem(MOTION_STORAGE_KEY, mode);
  restore = mockMatchMedia(osReduce ? ["prefers-reduced-motion"] : []);
}

const inProvider = (ui: ReactNode) => render(<MotionProvider>{ui}</MotionProvider>);

afterEach(() => {
  restore?.();
  restore = undefined;
  window.localStorage.clear();
});

describe.each([
  ["on", true, "animated"],
  ["off", false, "static"],
] as const)("Motion %s with OS reduce=%s", (mode, osReduce, expected) => {
  const animated = expected === "animated";

  it(`Counter is ${expected}`, () => {
    setup(mode, osReduce);
    inProvider(<Counter value={1400} />);
    // Static shows the final value at once; animated starts from 0 and counts up in view.
    expect(screen.getByText(animated ? "0" : "1,400")).toBeInTheDocument();
  });

  it(`Reveal is ${expected}`, () => {
    setup(mode, osReduce);
    const { container } = inProvider(<Reveal>content</Reveal>);
    const el = container.firstElementChild as HTMLElement;
    expect(el.style.opacity).toBe(animated ? "0" : "");
  });

  it(`SplitText is ${expected}`, () => {
    setup(mode, osReduce);
    const { container } = inProvider(<SplitText text="I ORCHESTRATE" />);
    const tokens = container.querySelectorAll("[aria-hidden='true'] span.inline-block > span");
    expect(tokens.length).toBe(2);
    expect((tokens[0] as HTMLElement).style.opacity).toBe(animated ? "0" : "");
  });

  it(`HeroName is ${expected}`, () => {
    setup(mode, osReduce);
    const { container } = inProvider(<HeroName name="Imam Nur" />);
    expect(container.querySelectorAll("[data-name-char]").length).toBe(animated ? 7 : 0);
  });

  it(`TiltCard is ${expected}`, () => {
    setup(mode, osReduce);
    const { container } = inProvider(<TiltCard>card</TiltCard>);
    const outer = container.firstElementChild as HTMLElement;
    expect(outer.style.perspective).toBe(animated ? "900px" : "");
  });

  it(`MagneticButton is ${expected}`, () => {
    setup(mode, osReduce);
    inProvider(<MagneticButton>go</MagneticButton>);
    const btn = screen.getByRole("button", { name: "go" });
    expect(btn.hasAttribute("style")).toBe(animated);
  });

  it(`Cursor is ${animated ? "rendered" : "absent"}`, () => {
    setup(mode, osReduce);
    const { container } = inProvider(<Cursor />);
    expect(container.firstElementChild !== null).toBe(animated);
  });

  it(`html[data-motion] is ${animated ? "on" : "off"}`, () => {
    setup(mode, osReduce);
    inProvider(<span />);
    expect(document.documentElement.dataset.motion).toBe(animated ? "on" : "off");
  });
});
