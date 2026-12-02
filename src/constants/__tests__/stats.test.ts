import { describe, expect, it } from "vitest";
import { METRICS } from "../stats";

const counters = METRICS.flatMap((m) => (m.kind === "counter" ? [m] : []));
const texts = METRICS.flatMap((m) => (m.kind === "text" ? [m] : []));

describe("METRICS", () => {
  it("includes the expected counter values", () => {
    const values = counters.map((m) => m.value);
    for (const v of [1400, 17, 6, 4458, 601]) expect(values).toContain(v);
  });

  it("prefixes the 1400 commits counter with ~", () => {
    expect(counters.find((m) => m.value === 1400)?.prefix).toBe("~");
  });

  it("includes the expected static text metrics", () => {
    const t = texts.map((m) => m.text);
    for (const v of ["30–40%", ">80%", "15–25 pts"]) expect(t).toContain(v);
  });

  it("has bilingual labels and unique ids", () => {
    for (const m of METRICS) {
      expect(m.label.id).toBeTruthy();
      expect(m.label.en).toBeTruthy();
    }
    expect(new Set(METRICS.map((m) => m.id)).size).toBe(METRICS.length);
  });

  it("counters are single integers", () => {
    for (const m of counters) expect(Number.isInteger(m.value)).toBe(true);
  });
});
