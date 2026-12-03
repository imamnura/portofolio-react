import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { mockMatchMedia } from "../../../test/mockMedia";
import { SectionShell } from "../SectionShell";

describe("SectionShell", () => {
  it("renders a section labelled by its h2", () => {
    const { container } = render(
      <SectionShell id="missions" code="04" title="Missions" subtitle="What I shipped">
        <p>body</p>
      </SectionShell>,
    );
    const section = container.querySelector("section#missions");
    expect(section).not.toBeNull();
    const heading = screen.getByRole("heading", { level: 2, name: "Missions" });
    expect(section?.getAttribute("aria-labelledby")).toBe(heading.id);
    expect(screen.getByText("04")).toBeInTheDocument();
    expect(screen.getByText("What I shipped")).toBeInTheDocument();
    expect(screen.getByText("body")).toBeInTheDocument();
  });

  it("reveals the title word by word and rolls the section number in on first view", () => {
    const { container } = render(
      <SectionShell id="arsenal" code="03" title="Engineering Arsenal">
        <p>body</p>
      </SectionShell>,
    );
    const heading = screen.getByRole("heading", { level: 2, name: "Engineering Arsenal" });
    expect(heading.querySelectorAll("[aria-hidden='true'] span.overflow-hidden")).toHaveLength(2);
    const ticker = container.querySelector("[data-code-ticker]");
    expect(ticker).not.toBeNull();
    expect(ticker?.closest("[aria-hidden='true']")).not.toBeNull();
    // Each digit is a 0-9 column; the readable code stays available once.
    expect(ticker?.children).toHaveLength(2);
    expect(screen.getAllByText("03")).toHaveLength(1);
  });

  it("renders the plain code and a static title under reduced motion", () => {
    const restore = mockMatchMedia(["prefers-reduced-motion"]);
    try {
      const { container } = render(
        <SectionShell id="arsenal" code="03" title="Engineering Arsenal">
          <p>body</p>
        </SectionShell>,
      );
      expect(container.querySelector("[data-code-ticker]")).toBeNull();
      expect(screen.getByText("03")).toBeInTheDocument();
    } finally {
      restore();
    }
  });

  it("draws its section rule in when scrolled into view (starts collapsed)", () => {
    const { container } = render(
      <SectionShell id="arsenal" code="03" title="Engineering Arsenal">
        <p>body</p>
      </SectionShell>,
    );
    const rule = container.querySelector("[data-section-rule]") as HTMLElement;
    expect(rule).toHaveAttribute("aria-hidden", "true");
    expect(rule.style.transform).toBe("scaleX(0)");
    expect(rule.className).not.toContain("animate-");
  });

  it("shows a static full-width rule under reduced motion", () => {
    const restore = mockMatchMedia(["prefers-reduced-motion"]);
    try {
      const { container } = render(
        <SectionShell id="arsenal" code="03" title="Engineering Arsenal">
          <p>body</p>
        </SectionShell>,
      );
      const rule = container.querySelector("[data-section-rule]") as HTMLElement;
      expect(rule.style.transform).toBe("");
    } finally {
      restore();
    }
  });
});
