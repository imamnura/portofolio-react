import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DATA, DICT } from "../../../../constants";
import { LangProvider } from "../../../../hooks/useLang";
import { mockMatchMedia } from "../../../../test/mockMedia";
import { MissionsSection } from "../MissionsSection";

const bluebird = DATA.experiences[0];
const missions = bluebird.missions ?? [];
const areaTitle = missions.find((m) => m.id === "area-management")?.title ?? "";
const reservation = missions.find((m) => m.url);

function wrap(lang: "en" | "id" = "en") {
  return render(
    <LangProvider initial={lang}>
      <MissionsSection />
    </LangProvider>,
  );
}

function cardFor(company: string) {
  const card = screen
    .getAllByRole("article")
    .find((a) => within(a).queryByRole("heading", { level: 3, name: company }));
  if (!card) throw new Error(`no card for ${company}`);
  return card;
}

function subHeading(name: string) {
  return screen.queryByRole("heading", { level: 4, name });
}

describe("MissionsSection", () => {
  let restore: (() => void) | undefined;
  afterEach(() => {
    restore?.();
    restore = undefined;
  });

  it("is a labelled #missions region with one card per experience, Bluebird first", () => {
    wrap();
    const region = screen.getByRole("region", { name: DICT.en.sections.missions.title });
    expect(region).toHaveAttribute("id", "missions");
    const cards = within(region).getAllByRole("article");
    expect(cards).toHaveLength(DATA.experiences.length);
    expect(
      within(cards[0]).getByRole("heading", { level: 3, name: "Bluebird Group" }),
    ).toBeInTheDocument();
  });

  it("flags the current mission as active", () => {
    wrap();
    const card = cardFor("Bluebird Group");
    expect(within(card).getByText(DICT.en.missions2.active)).toBeInTheDocument();
    expect(within(cardFor("Telkom Indonesia")).queryByText(DICT.en.missions2.active)).toBeNull();
  });

  it("hides the 6 sub-missions until the expand button is clicked", async () => {
    const user = userEvent.setup();
    wrap();
    expect(missions).toHaveLength(6);
    const card = cardFor("Bluebird Group");
    const button = within(card).getByRole("button", { name: new RegExp(DICT.en.missions2.expand) });
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveTextContent("6");
    const controls = button.getAttribute("aria-controls");
    expect(controls).toBeTruthy();
    expect(document.getElementById(controls as string)).not.toBeNull();
    expect(subHeading(areaTitle)).toBeNull();

    await user.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(button).toHaveTextContent(DICT.en.missions2.collapse);
    expect(subHeading(areaTitle)).toBeInTheDocument();
    for (const m of missions) expect(subHeading(m.titleEn ?? m.title)).toBeInTheDocument();

    await user.click(button);
    expect(button).toHaveAttribute("aria-expanded", "false");
    await waitFor(() => expect(subHeading(areaTitle)).toBeNull());
  });

  it("toggles with Enter and Space from the keyboard", async () => {
    const user = userEvent.setup();
    restore = mockMatchMedia(["prefers-reduced-motion"]);
    wrap();
    const button = within(cardFor("Bluebird Group")).getByRole("button");
    button.focus();
    expect(button).toHaveFocus();

    await user.keyboard("{Enter}");
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(subHeading(areaTitle)).toBeInTheDocument();

    await user.keyboard(" ");
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(subHeading(areaTitle)).toBeNull();

    await user.keyboard(" ");
    expect(button).toHaveAttribute("aria-expanded", "true");
  });

  it("renders missions without sub-missions with highlights and no expand button", () => {
    wrap();
    for (const company of ["Telkom Indonesia", "Blanja.com", "SALT Indonesia"]) {
      const card = cardFor(company);
      expect(within(card).queryByRole("button")).toBeNull();
      expect(within(card).queryByRole("link")).toBeNull();
    }
    const telkom = DATA.experiences.find((e) => e.company === "Telkom Indonesia");
    const card = cardFor("Telkom Indonesia");
    for (const h of telkom?.highlightsEn ?? [])
      expect(within(card).getByText(h)).toBeInTheDocument();
  });

  it("links the reservation sub-mission safely and renders no link for others", async () => {
    const user = userEvent.setup();
    wrap();
    expect(reservation?.url).toBe("https://reservation.bluebirdgroup.com/id/car-rental");
    await user.click(within(cardFor("Bluebird Group")).getByRole("button"));

    const links = screen.getAllByRole("link", { name: new RegExp(DICT.en.missions2.visit) });
    expect(links).toHaveLength(missions.filter((m) => m.url).length);
    const link = links[0];
    expect(link).toHaveAttribute("href", "https://reservation.bluebirdgroup.com/id/car-rental");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link).toHaveAttribute("target", "_blank");

    const area = subHeading(areaTitle)?.closest("li") as HTMLElement;
    expect(within(area).queryByRole("link")).toBeNull();
  });

  it("shows sub-mission summary, highlights, stack and scale in the active language", async () => {
    const user = userEvent.setup();
    wrap();
    await user.click(within(cardFor("Bluebird Group")).getByRole("button"));
    const first = missions[0];
    const panel = subHeading(first.title)?.closest("li") as HTMLElement;
    expect(within(panel).getByText(first.summary.en)).toBeInTheDocument();
    expect(within(panel).getByText(first.highlights.en[0])).toBeInTheDocument();
    expect(within(panel).getByText(first.stack[0])).toBeInTheDocument();
    expect(within(panel).getByText(first.scale.en)).toBeInTheDocument();
    expect(within(panel).queryByText(first.summary.id)).toBeNull();
  });

  it("uses the English period in EN and no Indonesian-only strings", () => {
    wrap("en");
    expect(
      within(cardFor("Telkom Indonesia")).getByText("Nov 2020 - Oct 2025"),
    ).toBeInTheDocument();
    expect(within(cardFor("Bluebird Group")).getByText("Jan 2026 - Present")).toBeInTheDocument();
    expect(screen.queryByText(/Sekarang|Okt 2025/)).toBeNull();
    expect(screen.queryByText(bluebird.summary?.id ?? "")).toBeNull();
  });

  it("uses the Indonesian period and copy in ID", () => {
    wrap("id");
    expect(
      within(cardFor("Telkom Indonesia")).getByText("Nov 2020 - Okt 2025"),
    ).toBeInTheDocument();
    const card = cardFor("Bluebird Group");
    expect(within(card).getByText(DICT.id.missions2.active)).toBeInTheDocument();
    expect(
      within(card).getByRole("button", { name: new RegExp(DICT.id.missions2.expand) }),
    ).toBeInTheDocument();
  });

  it("draws the timeline spine with the scroll position of the timeline", () => {
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      cb(0);
      return 1;
    });
    window.innerHeight = 1000;
    const rect = vi
      .spyOn(Element.prototype, "getBoundingClientRect")
      .mockReturnValue({ top: 2000, height: 1000 } as DOMRect);
    const { container } = wrap();
    const spine = container.querySelector("[data-mission-spine]") as HTMLElement;
    expect(spine).toHaveAttribute("aria-hidden", "true");
    expect(spine.style.transform).toBe("scaleY(0)");
    rect.mockReturnValue({ top: -1000, height: 1000 } as DOMRect);
    window.dispatchEvent(new Event("scroll"));
    expect(spine.style.transform).toBe("scaleY(1)");
    vi.restoreAllMocks();
  });

  it("shows the whole spine at once under reduced motion", () => {
    restore = mockMatchMedia(["prefers-reduced-motion"]);
    const { container } = wrap();
    const spine = container.querySelector("[data-mission-spine]") as HTMLElement;
    expect(spine.style.transform).toBe("");
  });
});
