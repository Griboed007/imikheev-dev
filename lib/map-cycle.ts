import { nodes } from "@/lib/graph";

/**
 * The system map's idle tour: with nobody driving, the map selects its nodes one after
 * another so the inspector panel reads as a self-playing tour of the graph. A visitor's own
 * click outranks it — the picked node holds for a full 20 seconds before the tour resumes.
 *
 * Pure timing/order helpers live here; the timer itself is one effect in
 * <SystemMapSection>, which owns the selection. Reduced motion turns the tour off entirely
 * (design/tokens.md §motion) — an unasked-for change of content is motion too.
 */

/** Dwell per node while the tour is running. Matches the life-tile shuffle cadence. */
export const AUTO_ADVANCE_MS = 3800;
/** How long a hand-picked node keeps the tour out of the way (the owner's 20s). */
export const HOLD_AFTER_SELECT_MS = 20_000;

/**
 * The next node in graph order — systems first, then domains, wrapping at the end. `null`
 * (nothing selected yet) and any id that has since left the graph both start the tour over,
 * so a stale selection can never stall it.
 */
export function nextNodeId(current: string | null): string {
  const i = current ? nodes.findIndex((n) => n.id === current) : -1;
  return nodes[(i + 1) % nodes.length].id;
}

/** Milliseconds until the deadline, clamped at 0 — a past deadline fires on the next tick. */
export function advanceDelay(now: number, resumeAt: number): number {
  return Math.max(resumeAt - now, 0);
}
