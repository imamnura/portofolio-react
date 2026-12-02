import { describe, expect, it } from "vitest";
import { getYearsOfExperience } from "../career";

describe("getYearsOfExperience", () => {
  it("returns full years since career start", () => {
    expect(getYearsOfExperience("2019-01", new Date("2026-12-03"))).toBe(7);
  });

  it("floors to 0 within the first year", () => {
    expect(getYearsOfExperience("2019-01", new Date("2019-06-01"))).toBe(0);
  });

  it("does not count an incomplete year", () => {
    expect(getYearsOfExperience("2019-06", new Date("2020-05-31"))).toBe(0);
    expect(getYearsOfExperience("2019-06", new Date("2020-06-01"))).toBe(1);
  });
});
