import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { existsSync, statSync } from "node:fs";
import { Hero } from "@/components/hero/Hero";
import { WorkSection } from "@/components/cards/WorkSection";
import {
  AwardRow,
  AWARD_ANCHOR,
  AWARD_TEXT,
  BADGE_ALT,
  BADGE_BASE,
} from "@/components/hackathons/AwardRow";
import { links } from "@/lib/links";

/**
 * 013 Spec Delta. Three requirements: the NAME orients without scrolling (it is in the hero
 * markup, above the H1 — no scroll container to assert in jsdom, so the assertion is
 * structural: the name precedes the statement inside `.hero-copy`); the AWARD is present and
 * authentic (official alt text, unmodified asset, both credential names); and the CLAIM
 * becomes traceable only WHEN the Credly URL exists (no dead anchor when it does not).
 */
describe("the name orients without scrolling (013)", () => {
  it("renders the full name inside the hero copy, above the H1 statement", () => {
    const { container } = render(<Hero />);
    const copy = container.querySelector(".hero-copy")!;
    const name = screen.getByText("Ivan Mikheev");
    expect(copy).toContainElement(name);
    const h1 = container.querySelector("h1")!;
    // DOCUMENT_POSITION_FOLLOWING: the H1 comes after the name → the name reads first.
    expect(name.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("sets the name in mono (the hero's terminal grammar), not the sans body face", () => {
    render(<Hero />);
    expect(screen.getByText("Ivan Mikheev").className).toContain("font-mono");
  });
});

describe("the award is present and authentic (013)", () => {
  it("names both the award and the credential", () => {
    const { container } = render(<AwardRow credly={null} />);
    const text = container.textContent!;
    expect(text).toMatch(/awesome serverless award/i);
    expect(text).toMatch(/serverless ai champion credential/i);
    expect(AWARD_TEXT).toMatch(/awesome serverless award/i);
  });

  it("renders the official badge with the credential alt text and a webp+png pair", () => {
    const { container } = render(<AwardRow credly={null} />);
    const img = screen.getByAltText(BADGE_ALT) as HTMLImageElement;
    expect(img.getAttribute("src")).toBe(`${BADGE_BASE}.png`);
    expect(img.width).toBe(88);
    expect(img.height).toBe(88);
    const source = container.querySelector("picture source")!;
    expect(source.getAttribute("type")).toBe("image/webp");
    expect(source.getAttribute("srcSet") ?? source.getAttribute("srcset")).toBe(
      `${BADGE_BASE}.webp`,
    );
  });

  it("resolves both asset paths on disk, each within the ~176px @2x budget", () => {
    for (const ext of ["png", "webp"] as const) {
      const file = `public${BADGE_BASE}.${ext}`;
      expect(existsSync(file), file).toBe(true);
      // The 906px master is optimized down: neither file may exceed 40 KB.
      expect(statSync(file).size, file).toBeLessThan(40_000);
    }
  });

  it("carries the anchor the work-card chip scrolls to", () => {
    const { container } = render(<AwardRow credly={null} />);
    expect(container.querySelector(`#${AWARD_ANCHOR}`)).not.toBeNull();
  });
});

describe("the claim becomes traceable when the link exists (013)", () => {
  it("links badge and award text to the Credly verification page in a new tab", () => {
    const { container } = render(<AwardRow credly="https://www.credly.com/badges/abc/public_url" />);
    const a = container.querySelector("a")!;
    expect(a.getAttribute("href")).toBe("https://www.credly.com/badges/abc/public_url");
    expect(a.getAttribute("target")).toBe("_blank");
    expect(a.getAttribute("rel")).toContain("noopener");
    expect(a).toContainElement(screen.getByAltText(BADGE_ALT));
    expect(a.textContent).toMatch(/awesome serverless award/i);
  });

  it("emits no anchor at all when the URL is absent", () => {
    const { container } = render(<AwardRow credly={null} />);
    expect(container.querySelectorAll("a")).toHaveLength(0);
    expect(screen.getByAltText(BADGE_ALT)).toBeInTheDocument();
  });

  it("registers the credly URL in the link registry, nullable by contract", () => {
    if (links.credlyBadge !== null) {
      expect(links.credlyBadge).toMatch(/^https:\/\/www\.credly\.com\//);
    }
  });
});

describe("the twin card chips through to the award (013)", () => {
  it("renders an amber award chip anchored to the award row", () => {
    const { container } = render(<WorkSection />);
    const chip = Array.from(container.querySelectorAll("a")).find((a) =>
      /awesome serverless award/i.test(a.textContent ?? ""),
    )!;
    expect(chip, "the geofence twin carries an award chip").toBeTruthy();
    expect(chip.getAttribute("href")).toBe(`#${AWARD_ANCHOR}`);
  });

  it("keeps the chip out of the card's own anchor (no nested interactive content)", () => {
    const { container } = render(<WorkSection />);
    const chip = Array.from(container.querySelectorAll("a")).find((a) =>
      /awesome serverless award/i.test(a.textContent ?? ""),
    )!;
    expect(chip.closest("a")).toBe(chip);
    expect(chip.parentElement!.closest(".card")).toBeNull();
  });
});
