import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { DATA, DICT } from "../../../../constants";
import { LangProvider } from "../../../../hooks/useLang";
import { mockMatchMedia } from "../../../../test/mockMedia";
import { MARQUEE_SKILLS, TechMarquee } from "../TechMarquee";

const en = DICT.en.motion;

function renderMarquee(lang: "en" | "id" = "en") {
  return render(
    <LangProvider initial={lang}>
      <TechMarquee />
    </LangProvider>,
  );
}

let restore: (() => void) | undefined;
afterEach(() => {
  restore?.();
  restore = undefined;
});

describe("TechMarquee", () => {
  it("lists the real skills from DATA.skills, each once", () => {
    const all = Object.values(DATA.skills).flat();
    expect(MARQUEE_SKILLS.length).toBeGreaterThanOrEqual(10);
    for (const s of MARQUEE_SKILLS) expect(all).toContain(s);
    expect(new Set(MARQUEE_SKILLS).size).toBe(MARQUEE_SKILLS.length);
  });

  it("exposes one labelled list and hides the looping duplicate from assistive tech", () => {
    const { container } = renderMarquee();
    const list = screen.getByRole("list", { name: en.marquee });
    expect(list.querySelectorAll("li")).toHaveLength(MARQUEE_SKILLS.length);
    const lists = container.querySelectorAll("ul");
    expect(lists).toHaveLength(2);
    expect(lists[1]).toHaveAttribute("aria-hidden", "true");
    expect(screen.getAllByRole("list")).toHaveLength(1);
  });

  it("has a pause / play toggle with a bilingual label and pressed state", async () => {
    const { container } = renderMarquee();
    const track = container.querySelector("[data-marquee-track]") as HTMLElement;
    const pause = screen.getByRole("button", { name: en.pauseMarquee });
    expect(pause).toHaveAttribute("aria-pressed", "false");
    expect(track).toHaveAttribute("data-paused", "false");
    await userEvent.click(pause);
    // Same name, pressed state flips (a toggle button keeps its label).
    expect(pause).toHaveAttribute("aria-pressed", "true");
    expect(track).toHaveAttribute("data-paused", "true");
    expect(track.style.animationPlayState).toBe("paused");
    await userEvent.click(pause);
    expect(pause).toHaveAttribute("aria-pressed", "false");
    expect(track.style.animationPlayState).toBe("");
  });

  it("is labelled in Indonesian too", () => {
    renderMarquee("id");
    expect(screen.getByRole("list", { name: DICT.id.motion.marquee })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: DICT.id.motion.pauseMarquee })).toBeInTheDocument();
  });

  it("loops only through the motion-on variant and pauses on hover / focus", () => {
    const { container } = renderMarquee();
    const track = container.querySelector("[data-marquee-track]") as HTMLElement;
    expect(track.className).toContain("motion-on:animate-[marquee");
    expect(track.className).toContain("group-hover:[animation-play-state:paused]");
    expect(track.className).toContain("group-focus-within:[animation-play-state:paused]");
  });

  it("drops the pause control when motion is reduced (nothing moves)", () => {
    restore = mockMatchMedia(["prefers-reduced-motion"]);
    renderMarquee();
    expect(screen.queryByRole("button", { name: en.pauseMarquee })).not.toBeInTheDocument();
    expect(screen.getByRole("list", { name: en.marquee })).toBeInTheDocument();
  });
});
