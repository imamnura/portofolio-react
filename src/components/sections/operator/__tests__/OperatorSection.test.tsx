import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DATA, DICT } from "../../../../constants";
import { LangProvider, useLang } from "../../../../hooks/useLang";

const openCert = vi.fn();
vi.mock("../../../../hooks/useModals", () => ({
  useModals: () => ({ openCert }),
}));

import { OperatorSection } from "../OperatorSection";

const en = DICT.en;

function LangSwitch() {
  const { setLang } = useLang();
  return (
    <button type="button" onClick={() => setLang("id")}>
      switch-id
    </button>
  );
}

function wrap(ui: ReactNode) {
  return render(<LangProvider initial="en">{ui}</LangProvider>);
}

describe("OperatorSection", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-03"));
    openCert.mockClear();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("is a labelled #operator region", () => {
    wrap(<OperatorSection />);
    const region = screen.getByRole("region", { name: en.sections.operator.title });
    expect(region).toHaveAttribute("id", "operator");
  });

  it("shows derived years of experience as 7+", () => {
    wrap(<OperatorSection />);
    expect(screen.getByText("7+")).toBeInTheDocument();
    expect(screen.getByText(en.operator2.years)).toBeInTheDocument();
  });

  it("shows current role, company, education and location", () => {
    wrap(<OperatorSection />);
    const current = DATA.experiences.find((e) => e.current) ?? DATA.experiences[0];
    expect(screen.getByText(current.role)).toBeInTheDocument();
    expect(screen.getByText(current.company)).toBeInTheDocument();
    expect(screen.getByText(/UNIKOM/)).toBeInTheDocument();
    expect(screen.getByText(DATA.profile.location)).toBeInTheDocument();
  });

  it("switches the summary with the language", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    wrap(
      <>
        <LangSwitch />
        <OperatorSection />
      </>,
    );
    expect(screen.getByText(DATA.profile.summary.en)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "switch-id" }));
    expect(screen.getByText(DATA.profile.summary.id)).toBeInTheDocument();
    expect(screen.queryByText(DATA.profile.summary.en)).not.toBeInTheDocument();
  });

  it("EN view: English dates, GPA label, no Indonesian-only strings", () => {
    wrap(<OperatorSection />);
    expect(screen.getByText(/Aug 2012 - Apr 2017/)).toBeInTheDocument();
    expect(screen.getByText(/GPA 3\.29 \/ 4\.00/)).toBeInTheDocument();
    expect(screen.getByText(DATA.education.degree.en)).toBeInTheDocument();
    expect(screen.queryByText(/IPK|Agu/)).not.toBeInTheDocument();
    for (const tag of en.operator2.specializationTags) {
      expect(screen.getByText(tag)).toBeInTheDocument();
    }
  });

  it("ID view: IPK label, Indonesian month, localized tags", () => {
    render(
      <LangProvider initial="id">
        <OperatorSection />
      </LangProvider>,
    );
    expect(screen.getByText(/Agu 2012 - Apr 2017/)).toBeInTheDocument();
    expect(screen.getByText(/IPK 3\.29 \/ 4\.00/)).toBeInTheDocument();
    expect(screen.getByText(DATA.education.degree.id)).toBeInTheDocument();
    for (const tag of DICT.id.operator2.specializationTags) {
      expect(screen.getByText(tag)).toBeInTheDocument();
    }
  });

  it("renders every certification as a button that calls openCert", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    wrap(<OperatorSection />);
    const group = screen.getByRole("list", { name: en.operator2.certifications });
    const buttons = within(group).getAllByRole("button");
    expect(buttons).toHaveLength(DATA.certifications.length);
    await user.click(buttons[1]);
    expect(openCert).toHaveBeenCalledWith(DATA.certifications[1]);
  });

  it("names each certification button with its visible text (WCAG 2.5.3 label in name)", () => {
    wrap(<OperatorSection />);
    const group = screen.getByRole("list", { name: en.operator2.certifications });
    const buttons = within(group).getAllByRole("button");
    DATA.certifications.forEach((cert, i) => {
      expect(buttons[i]).not.toHaveAttribute("aria-label");
      expect(buttons[i]).toHaveAccessibleName(
        `${en.a11y.viewCert}: ${cert.titleEn ?? cert.title} ${cert.issuer}`,
      );
    });
  });

  it("certification buttons are keyboard reachable and operable", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    wrap(<OperatorSection />);
    const group = screen.getByRole("list", { name: en.operator2.certifications });
    const first = within(group).getAllByRole("button")[0];
    first.focus();
    expect(first).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(openCert).toHaveBeenCalledWith(DATA.certifications[0]);
    await user.tab();
    expect(within(group).getAllByRole("button")[1]).toHaveFocus();
  });
});
