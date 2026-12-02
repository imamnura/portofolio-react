import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DATA } from "../../../constants";
import { LangProvider } from "../../../hooks/useLang";
import { Footer } from "../Footer";

describe("Footer", () => {
  it("renders profile contact links and back-to-top", () => {
    render(
      <LangProvider initial="en">
        <Footer />
      </LangProvider>,
    );
    const p = DATA.profile;
    expect(document.querySelector(`a[href="mailto:${p.email}"]`)).not.toBeNull();
    expect(document.querySelector(`a[href="${p.linkedin}"]`)).not.toBeNull();
    expect(document.querySelector(`a[href="${p.github}"]`)).not.toBeNull();
    expect(document.querySelector(`a[href="${p.website}"]`)).not.toBeNull();
    expect(document.querySelector(`a[href="https://wa.me/${p.wa}"]`)).not.toBeNull();
    expect(document.querySelector('a[href="#hero"]')).not.toBeNull();
    expect(screen.getAllByText(new RegExp(p.name)).length).toBeGreaterThan(0);
  });
});
