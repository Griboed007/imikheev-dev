import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const css = readFileSync("app/globals.css", "utf8");

/** Body of the `.hero { ... }` rule inside the ≤760px media block. */
function mobileHero(): string {
  const media = /@media \(max-width: 760px\)\s*\{\s*\.hero\s*\{([^}]*)\}/.exec(css);
  expect(media, "≤760px .hero rule missing").not.toBeNull();
  return media![1];
}

/** Spec Delta (016): the mobile hero starts near the top and fits the first screen. */
describe("mobile hero gap (016)", () => {
  it("top-aligns the copy instead of centering it", () => {
    expect(mobileHero()).toMatch(/align-items:\s*flex-start/);
  });

  it("is one small viewport minus the 76px bars, with a vh fallback", () => {
    const body = mobileHero();
    expect(body).toMatch(/min-height:\s*calc\(100vh - 76px\)/);
    expect(body).toMatch(/min-height:\s*calc\(100svh - 76px\)/);
    // fallback must precede the svh declaration so svh wins where supported
    expect(body.indexOf("100vh - 76px")).toBeLessThan(body.indexOf("100svh - 76px"));
  });

  it("leaves desktop untouched: full height, centered", () => {
    const base = /\.hero\s*\{([^}]*)\}/.exec(css)![1];
    expect(base).toMatch(/min-height:\s*100vh/);
    expect(base).toMatch(/align-items:\s*center/);
  });
});
