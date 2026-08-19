import { describe, it, expect, vi } from "vitest";
import { render, fireEvent } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { StarTrail } from "@/components/hero/StarTrail";
import { Card } from "@/components/cards/Card";
import { bufferSize, DPR_CAP } from "@/lib/canvas/trail";
import { FINE_POINTER_QUERY, spotlightsFor } from "@/lib/pointer";

/** Drive both media queries the cursor effects read: reduced motion and pointer class. */
function setEnvironment({ reduced = false, fine = true } = {}): void {
  window.matchMedia = ((query: string) => ({
    matches: query.includes("reduce")
      ? reduced
      : query.includes("hover") || query.includes("pointer")
        ? fine
        : false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

/**
 * The trail canvas is a REPLACED element: `position: fixed; inset: 0` does NOT stretch it —
 * with `width`/`height` auto it takes its CSS size from the backing store. Sizing that store
 * from `window.innerWidth * dpr` therefore made the element dpr× the viewport, anchored at
 * left/top 0, while `setTransform(dpr…)` scaled the drawing on top: at dpr 1.25–1.5 (a 1080p
 * screen at Windows 125/150% scaling) every star landed right of and below the cursor,
 * worst at the right edge. The buffer must come from the element's own CSS box.
 */
describe("the star trail lands on the cursor at any device pixel ratio", () => {
  it("derives the backing store from the CSS box, not the viewport", () => {
    expect(bufferSize(1280, 720, 1.5)).toEqual({ w: 1920, h: 1080, scale: 1.5 });
    expect(bufferSize(1280, 720, 1)).toEqual({ w: 1280, h: 720, scale: 1 });
  });

  it("still caps the ratio at 2 (components/CLAUDE.md: dpr ≤ 2)", () => {
    expect(DPR_CAP).toBe(2);
    expect(bufferSize(1000, 500, 3)).toEqual({ w: 2000, h: 1000, scale: 2 });
    expect(bufferSize(1000, 500, 0)).toEqual({ w: 1000, h: 500, scale: 1 });
  });

  it("pins the canvas to the viewport in CSS so the box can never follow the buffer", () => {
    const css = readFileSync("app/globals.css", "utf8");
    const rule = /\.star-trail\s*\{([^}]*)\}/.exec(css);
    expect(rule, ".star-trail rule missing").not.toBeNull();
    expect(rule![1]).toMatch(/width:\s*100%/);
    expect(rule![1]).toMatch(/height:\s*100%/);
  });
});

describe("cursor effects belong to cursors, not fingers", () => {
  it("asks for a real hovering, fine pointer", () => {
    expect(FINE_POINTER_QUERY).toContain("hover: hover");
    expect(FINE_POINTER_QUERY).toContain("pointer: fine");
  });

  it("does not mount the trail on a coarse-pointer (touch) device", () => {
    setEnvironment({ fine: false });
    const { container } = render(<StarTrail />);
    expect(container.querySelector("canvas")).toBeNull();
  });

  it("mounts the trail for a mouse when motion is allowed", () => {
    setEnvironment({ fine: true });
    const { container } = render(<StarTrail />);
    expect(container.querySelector("canvas.star-trail")).not.toBeNull();
  });

  it("still never mounts under reduced motion, mouse or not", () => {
    setEnvironment({ reduced: true, fine: true });
    const { container } = render(<StarTrail />);
    expect(container.querySelector("canvas")).toBeNull();
  });

  it("leaves the card spotlight to mouse and pen, never to touch", () => {
    expect(spotlightsFor("mouse")).toBe(true);
    expect(spotlightsFor("pen")).toBe(true);
    expect(spotlightsFor("touch")).toBe(false);
  });

  it("writes no spotlight coordinates for a finger drag", () => {
    setEnvironment({ fine: false });
    const { container } = render(
      <Card as="div">
        <span>card</span>
      </Card>,
    );
    const card = container.querySelector(".card") as HTMLElement;
    fireEvent.pointerMove(card, { pointerType: "touch", clientX: 40, clientY: 40 });
    expect(card.style.getPropertyValue("--mx")).toBe("");
    fireEvent.pointerMove(card, { pointerType: "mouse", clientX: 40, clientY: 40 });
    expect(card.style.getPropertyValue("--mx")).not.toBe("");
  });
});
