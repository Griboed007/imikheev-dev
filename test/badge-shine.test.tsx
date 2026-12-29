import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { AwardRow, BADGE_ALT } from "@/components/hackathons/AwardRow";

// Comments stripped: one of them contains a literal `}` that would truncate a rule body.
const css = readFileSync("app/globals.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

/** Body of the first rule whose selector list matches `selector` exactly. */
function rule(selector: string, from = 0): string {
  const esc = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const m = new RegExp(`(?:^|\\})\\s*${esc}\\s*\\{([^}]*)\\}`, "m").exec(css.slice(from));
  expect(m, `${selector} rule missing`).not.toBeNull();
  return m![1];
}

/** 017 Spec Delta: full brightness always; decorative sparkles; the mark itself untouched. */
describe("the badge is always at full brightness (017)", () => {
  it("has no idle filter or opacity on the image", () => {
    const body = rule(".award-badge img");
    expect(body).not.toMatch(/filter\s*:/);
    expect(body).not.toMatch(/opacity\s*:/);
  });

  it("has no leftover hover bloom rules", () => {
    expect(css).not.toMatch(/\.award-badge:hover img/);
  });
});

describe("the badge emits small sparkles (017)", () => {
  it("renders five decorative, unfocusable sparkles beside the badge", () => {
    const { container } = render(<AwardRow credly={null} />);
    const sparks = container.querySelectorAll(".award-sparkles > .award-spark");
    expect(sparks).toHaveLength(5);
    expect(container.querySelector(".award-sparkles")!.getAttribute("aria-hidden")).toBe("true");
    sparks.forEach((s) => expect(s.hasAttribute("tabindex")).toBe(false));
  });

  it("leaves the accessible badge and the single Credly anchor unchanged", () => {
    const { container } = render(<AwardRow credly="https://www.credly.com/badges/abc/public_url" />);
    expect(screen.getByAltText(BADGE_ALT)).toBeInTheDocument();
    expect(container.querySelectorAll("a")).toHaveLength(1);
  });

  it("never applies the sparkles to the image itself (siblings, not effects)", () => {
    const { container } = render(<AwardRow credly={null} />);
    const img = container.querySelector("img")!;
    expect(img.closest(".award-sparkles")).toBeNull();
    expect(img.getAttribute("style")).toBeNull();
  });

  it("twinkles on a keyframe loop, and the keyframes exist", () => {
    const body = rule(".award-spark");
    expect(body).toMatch(/animation:[^;]*award-twinkle[^;]*infinite/);
    expect(css).toMatch(/@keyframes award-twinkle/);
  });

  it("hides the sparkles under reduced motion (the kill list names them)", () => {
    const rm = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
    expect(rm).toMatch(/\.award-sparkles\s*\{[^}]*display:\s*none/);
  });
});
