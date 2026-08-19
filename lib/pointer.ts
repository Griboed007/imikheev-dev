"use client";

import { useEffect, useState } from "react";

/**
 * Input-capability gate for the CURSOR effects (star trail, card spotlight). A finger is not
 * a cursor: on a touch device the trail spawned stars along every scroll drag and the card
 * spotlight lit up under the finger and stayed there. Both effects are decorations of a
 * hovering, precise pointer — so both ask for one.
 *
 * `(hover: hover) and (pointer: fine)` describes the PRIMARY input: a touchscreen laptop
 * with a mouse still answers yes (and keeps its trail), while phones and tablets answer no.
 */
export const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

/**
 * True when the primary input is a hovering, fine pointer. Mirrors `useReducedMotion`:
 * reads matchMedia synchronously on the client and subscribes to changes (plugging a mouse
 * into a tablet flips it). Returns false during SSR and wherever matchMedia is missing —
 * "no cursor" is the safe default, since every caller is a cursor decoration.
 */
export function useFinePointer(): boolean {
  const [fine, setFine] = useState<boolean>(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia(FINE_POINTER_QUERY).matches;
  });

  useEffect(() => {
    if (!window.matchMedia) return;
    const mql = window.matchMedia(FINE_POINTER_QUERY);
    const onChange = () => setFine(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return fine;
}

/**
 * Per-EVENT gate for the card spotlight. The media query above describes the device; this
 * describes the pointer that actually moved — a touchscreen laptop passes the query, but a
 * finger drag on that same laptop must still leave the spotlight alone.
 */
export function spotlightsFor(pointerType: string): boolean {
  return pointerType !== "touch";
}
