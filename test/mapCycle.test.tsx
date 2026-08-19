import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { SystemMapSection } from "@/components/map/SystemMapSection";
import { nodes, nodeDetail } from "@/lib/graph";
import {
  AUTO_ADVANCE_MS,
  HOLD_AFTER_SELECT_MS,
  advanceDelay,
  nextNodeId,
} from "@/lib/map-cycle";

function setReducedMotion(reduced: boolean): void {
  window.matchMedia = ((query: string) => ({
    matches: reduced && query.includes("reduce"),
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

/** The rAF drift loop must stay REAL — faking it would spin thousands of frames per tick. */
beforeEach(() => {
  setReducedMotion(false);
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });
});
afterEach(() => vi.useRealTimers());

const tick = async (ms: number) => {
  await act(async () => {
    vi.advanceTimersByTime(ms);
  });
};
const panelTitle = () => nodeDetail(nodes[0].id).title;

describe("the map tours itself when nobody is driving", () => {
  it("walks the graph in order and wraps at the end", () => {
    expect(nextNodeId(null)).toBe(nodes[0].id);
    expect(nextNodeId(nodes[0].id)).toBe(nodes[1].id);
    expect(nextNodeId(nodes[nodes.length - 1].id)).toBe(nodes[0].id);
    // An id that is no longer in the graph restarts the tour rather than stalling it.
    expect(nextNodeId("not-a-node")).toBe(nodes[0].id);
  });

  it("holds a hand-picked node for a full 20 seconds", () => {
    expect(HOLD_AFTER_SELECT_MS).toBe(20_000);
    expect(AUTO_ADVANCE_MS).toBeLessThan(HOLD_AFTER_SELECT_MS);
    expect(advanceDelay(1_000, 5_000)).toBe(4_000);
    // A deadline already past fires on the next tick, never negative.
    expect(advanceDelay(9_000, 5_000)).toBe(0);
  });

  it("selects the first node, then the next, once the visitor sits still", async () => {
    render(<SystemMapSection />);
    expect(screen.getByText("select a node")).toBeInTheDocument();

    await tick(AUTO_ADVANCE_MS);
    expect(screen.getByText(panelTitle())).toBeInTheDocument();

    await tick(AUTO_ADVANCE_MS);
    expect(screen.getByText(nodeDetail(nodes[1].id).title)).toBeInTheDocument();
  });
});

describe("a visitor's own choice outranks the tour", () => {
  it("keeps the picked node past the tour's cadence and resumes only after 20s", async () => {
    render(<SystemMapSection />);
    const picked = nodes[3];
    fireEvent.click(screen.getByRole("button", { name: picked.label }));
    expect(screen.getByText(nodeDetail(picked.id).title)).toBeInTheDocument();

    // The tour's own cadence passes several times over — the choice stands.
    await tick(AUTO_ADVANCE_MS * 3);
    expect(screen.getByText(nodeDetail(picked.id).title)).toBeInTheDocument();

    // Only once the 20s hold is spent does the tour take the wheel again.
    await tick(HOLD_AFTER_SELECT_MS - AUTO_ADVANCE_MS * 3);
    expect(screen.getByText(nodeDetail(nodes[4].id).title)).toBeInTheDocument();
  });

  it("freezes while a node is being traced, and resumes when the pointer leaves", async () => {
    render(<SystemMapSection />);
    const traced = screen.getByRole("button", { name: nodes[2].label });

    fireEvent.mouseEnter(traced);
    await tick(AUTO_ADVANCE_MS * 4);
    expect(screen.getByText("select a node")).toBeInTheDocument();

    fireEvent.mouseLeave(traced);
    await tick(AUTO_ADVANCE_MS);
    expect(screen.getByText(panelTitle())).toBeInTheDocument();
  });
});

describe("reduced motion gets a still map", () => {
  it("never advances on its own", async () => {
    setReducedMotion(true);
    render(<SystemMapSection />);
    await tick(HOLD_AFTER_SELECT_MS * 3);
    expect(screen.getByText("select a node")).toBeInTheDocument();
  });
});
