import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SplitText } from "../SplitText";

describe("SplitText", () => {
  it("exposes the full text once via aria-label", () => {
    render(<SplitText text="I ORCHESTRATE" as="h1" />);
    expect(screen.getByLabelText("I ORCHESTRATE")).toBeInTheDocument();
  });

  it("hides each word span from assistive tech", () => {
    render(<SplitText text="I ORCHESTRATE" />);
    const wrapper = screen.getByLabelText("I ORCHESTRATE");
    const tokens = wrapper.querySelectorAll("[aria-hidden='true']");
    expect(tokens.length).toBeGreaterThanOrEqual(2);
    expect(wrapper.textContent).toContain("ORCHESTRATE");
  });

  it("splits by char when requested", () => {
    render(<SplitText text="AB" by="char" />);
    const wrapper = screen.getByLabelText("AB");
    expect(wrapper.querySelectorAll("[aria-hidden='true']").length).toBe(2);
  });
});
