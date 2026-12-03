import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { DATA } from "../constants/data";
import { DICT } from "../constants/dictionary";

// A section chunk that never loads (every retry fails), as when the browser cancels the fetch.
vi.mock("../components/sections/records/RecordsSection", () => {
  throw new TypeError("Failed to fetch dynamically imported module");
});

beforeEach(() => {});

afterEach(() => {
  window.sessionStorage.clear();
});

describe("App with a section chunk that fails to load", { timeout: 25_000 }, () => {
  it("keeps the hero and navigation and explains the failure instead of a blank page", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<App />);
    // Two real retry delays (400 + 800 ms) plus a full App render: generous under a loaded runner.
    const alert = await screen.findByRole("alert", {}, { timeout: 18_000 });
    expect(alert).toHaveTextContent(DICT.id.errors.sectionsFailed);
    expect(screen.getByRole("button", { name: DICT.id.errors.reload })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName(DATA.profile.name);
    expect(screen.getByRole("navigation", { name: DICT.id.a11y.mainNav })).toBeInTheDocument();
    consoleError.mockRestore();
  });
});
