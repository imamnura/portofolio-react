import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { mockMatchMedia } from "../../../test/mockMedia";
import { TiltCard } from "../TiltCard";

describe("TiltCard", () => {
  let restore: () => void;
  afterEach(() => restore?.());

  it("renders children as a plain element under a coarse pointer", () => {
    restore = mockMatchMedia(["pointer: coarse"]);
    const { container } = render(
      <TiltCard>
        <span>card</span>
      </TiltCard>,
    );
    expect(screen.getByText("card")).toBeInTheDocument();
    expect(container.querySelector("[style]")).toBeNull();
  });

  it("renders a plain element under reduced motion", () => {
    restore = mockMatchMedia(["prefers-reduced-motion"]);
    const { container } = render(
      <TiltCard>
        <span>card</span>
      </TiltCard>,
    );
    expect(container.querySelector("[style]")).toBeNull();
  });

  it("applies a tilt transform on pointer move when enabled", async () => {
    restore = mockMatchMedia([]);
    render(
      <TiltCard max={10}>
        <span>card</span>
      </TiltCard>,
    );
    const inner = screen.getByText("card").parentElement as HTMLElement;
    inner.getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100 }) as DOMRect;
    fireEvent.pointerMove(inner, { clientX: 100, clientY: 50 });
    await waitFor(() => expect(inner.style.transform).toMatch(/rotateY\((?!0deg)/));
  });
});
