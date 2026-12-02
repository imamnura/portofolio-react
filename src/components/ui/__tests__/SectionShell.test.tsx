import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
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
});
