import { act, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { DATA, DICT } from "../../../../constants";
import { LangProvider } from "../../../../hooks/useLang";
import {
  MOTION_STORAGE_KEY,
  MotionProvider,
  useMotionPreference,
} from "../../../../hooks/useMotionPreference";
import { mockMatchMedia } from "../../../../test/mockMedia";
import { HeroSection } from "../HeroSection";

const en = DICT.en;

const grabbed: { api: ReturnType<typeof useMotionPreference> | null } = { api: null };
function GrabMotion() {
  grabbed.api = useMotionPreference();
  return null;
}

function wrap(ui: ReactNode) {
  return render(<LangProvider initial="en">{ui}</LangProvider>);
}

describe("HeroSection", () => {
  it("is a labelled #hero region", () => {
    const { container } = wrap(<HeroSection />);
    const region = screen.getByRole("region", { name: en.sections.hero.title });
    expect(region).toHaveAttribute("id", "hero");
    expect(container.querySelectorAll("section#hero")).toHaveLength(1);
  });

  it("makes the owner's name the single h1", () => {
    wrap(<HeroSection />);
    const h1s = screen.getAllByRole("heading", { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0]).toHaveAccessibleName(DATA.profile.name);
  });

  it("renders the role as a label next to the name, not as a heading", () => {
    const { container } = wrap(<HeroSection />);
    const role = container.querySelector("[data-hero-role]");
    expect(role).toHaveTextContent(en.hero2.title);
    expect(role?.closest("h1, h2, h3")).toBeNull();
  });

  it("renders the tagline once, as a secondary paragraph rather than a heading", () => {
    const { container } = wrap(<HeroSection />);
    const tagline = container.querySelector("[data-hero-tagline]");
    expect(tagline?.tagName).toBe("P");
    expect(tagline).toHaveAttribute("lang", "en");
    expect(screen.getAllByText(en.hero2.tagline)).toHaveLength(1);
    expect(tagline?.closest("h1, h2, h3, h4, h5, h6")).toBeNull();
  });

  it("puts the name before the tagline in reading order", () => {
    const { container } = wrap(<HeroSection />);
    const h1 = screen.getByRole("heading", { level: 1 });
    const tagline = container.querySelector("[data-hero-tagline]") as Element;
    expect(h1.compareDocumentPosition(tagline) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("has a primary CTA to #archives and a secondary CTA to #connect", () => {
    wrap(<HeroSection />);
    expect(screen.getByRole("link", { name: new RegExp(en.hero2.ctaProjects) })).toHaveAttribute(
      "href",
      "#archives",
    );
    expect(screen.getByRole("link", { name: new RegExp(en.hero2.ctaContact) })).toHaveAttribute(
      "href",
      "#connect",
    );
  });

  it("shows the name, title, intro and the open-to-work status", () => {
    wrap(<HeroSection />);
    expect(screen.getByText(en.hero2.intro)).toBeInTheDocument();
    expect(screen.getAllByText(en.hero2.title).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(en.connect2.status)).toBeInTheDocument();
  });

  it("summarises the profile in a decorative code window", () => {
    const { container } = wrap(<HeroSection />);
    const win = container.querySelector("[data-code-window]") as HTMLElement;
    expect(win).toHaveAttribute("aria-hidden", "true");
    expect(win).toHaveTextContent(DATA.profile.location);
    expect(win).toHaveTextContent("openToWork");
    // Nothing from the retired "mission control" concept is left on the screen.
    expect(container.textContent).not.toMatch(/SYS\/STATUS|SECTOR|ORCHESTRATE/i);
  });

  it("renders without a boot overlay or any 3D canvas", () => {
    const { container } = wrap(<HeroSection />);
    expect(container.querySelector("canvas")).toBeNull();
    expect(screen.queryByRole("button", { name: /skip|lewati/i })).not.toBeInTheDocument();
  });

  it("renders in Indonesian too", () => {
    render(
      <LangProvider initial="id">
        <HeroSection />
      </LangProvider>,
    );
    const region = screen.getByRole("region", { name: DICT.id.sections.hero.title });
    expect(within(region).getByText(DICT.id.hero2.intro)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: new RegExp(DICT.id.hero2.ctaProjects) }),
    ).toHaveAttribute("href", "#archives");
  });

  it("renders without motion under reduced motion", () => {
    const restore = mockMatchMedia(["prefers-reduced-motion"]);
    try {
      wrap(<HeroSection />);
      expect(
        screen.getByRole("heading", { level: 1, name: DATA.profile.name }),
      ).toBeInTheDocument();
    } finally {
      restore();
    }
  });
});

describe("HeroSection motion", () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  it("types the tagline out and replays the name reveal when Motion is switched on", () => {
    const restore = mockMatchMedia(["prefers-reduced-motion"]);
    try {
      const { container } = render(
        <MotionProvider>
          <GrabMotion />
          <LangProvider initial="en">
            <HeroSection />
          </LangProvider>
        </MotionProvider>,
      );
      expect(container.querySelectorAll("[data-name-char]")).toHaveLength(0);
      expect(container.querySelectorAll("[data-type-char]")).toHaveLength(0);
      act(() => grabbed.api?.setMode("on"));
      expect(window.localStorage.getItem(MOTION_STORAGE_KEY)).toBe("on");
      expect(container.querySelectorAll("[data-name-char]").length).toBeGreaterThan(0);
      expect(container.querySelectorAll("[data-type-char]").length).toBeGreaterThan(0);
      expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName(DATA.profile.name);
    } finally {
      restore();
    }
  });
});
