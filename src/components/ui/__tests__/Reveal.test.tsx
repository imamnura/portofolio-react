import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { mockMatchMedia } from "../../../test/mockMedia";
import { Reveal } from "../Reveal";

describe("Reveal", () => {
  let restore: () => void;
  afterEach(() => restore?.());

  it("renders children when motion is allowed", () => {
    restore = mockMatchMedia([]);
    render(<Reveal>hello</Reveal>);
    expect(screen.getByText("hello")).toBeInTheDocument();
  });

  it("renders a plain visible wrapper under reduced motion", () => {
    restore = mockMatchMedia(["prefers-reduced-motion"]);
    render(
      <Reveal className="x">
        <span>hello</span>
      </Reveal>,
    );
    const wrapper = screen.getByText("hello").parentElement as HTMLElement;
    expect(wrapper).toHaveClass("x");
    expect(wrapper.getAttribute("style")).toBeNull();
  });
});
