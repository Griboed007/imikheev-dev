import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(__dirname, "..");
const read = (p: string) => readFileSync(resolve(root, p), "utf8");

/** Spec Delta (015): the home page has no counter band; figures stay evidenced in context. */
describe("counter band is removed (015)", () => {
  it("home no longer mounts the band", () => {
    expect(read("app/page.tsx")).not.toMatch(/CounterBand/);
  });

  it("the component and its data module are gone", () => {
    expect(existsSync(resolve(root, "components/cards/CounterBand.tsx"))).toBe(false);
    expect(existsSync(resolve(root, "lib/counters.ts"))).toBe(false);
  });

  it("no band / big styles remain", () => {
    const css = read("app/globals.css");
    expect(css).not.toMatch(/\.band\b/);
    expect(css).not.toMatch(/\.big\b/);
  });

  it("the figures stay evidenced in the work cards", () => {
    expect(read("components/cards/WorkSection.tsx")).toContain("roc-auc 0.8247");
  });
});
