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
    const en = texts.map((m) => m.text.en);
    for (const v of ["30–40%", ">80%", "15–25 pts"]) expect(en).toContain(v);
  });

  it("localizes the Lighthouse points text (poin in Indonesian)", () => {
    expect(texts.find((m) => m.id === "lighthouse")?.text).toEqual({
      id: "15–25 poin",
      en: "15–25 pts",
    });
  });

  it("gives every text metric a value in both languages", () => {
    for (const m of texts) {
      expect(m.text.id).toBeTruthy();
      expect(m.text.en).toBeTruthy();
    }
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
