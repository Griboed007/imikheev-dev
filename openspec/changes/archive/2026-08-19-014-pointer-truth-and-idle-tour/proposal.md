# 014 — Pointer truth and the idle tour

## Why
Two owner-reported defects in how the site reads its visitor's input, written up after the
fact from a live session (the strategist did not gate this one; the operator directed it
mid-flight and the record is reconstructed here so the archive stays complete).

First, the star trail missed the cursor on any screen with display scaling: the owner saw
stars land well to the right of the pointer on a 1080p panel, while the same page was exact
on a dpr-1 monitor. Second, the cursor decorations ran on phones, where there is no cursor —
a finger drag is a scroll, and the trail chased it while the card spotlight lit under the
thumb and stayed lit. Third, the system map sat inert until clicked: a visitor who did not
know the nodes were interactive saw a decorative graph and a panel reading "select a node".

## What Changes
- Star trail: the canvas is pinned to the viewport in CSS (`width/height: 100%`) and its
  backing store is derived from the element's own box, not `window.innerWidth`.
- Star trail: mounts only for a hovering, fine pointer — no canvas, no listeners, no rAF on
  touch devices.
- Card spotlight: ignores `touch` pointer events; mouse and pen keep it.
- System map: an idle tour — with nobody driving, the map selects the next node every 3.8s in
  graph order, wrapping. A hand-picked node holds 20s before the tour resumes; the tour
  freezes entirely while a node is hovered or keyboard-focused; reduced motion never starts it.

## Impact
- Affected code: `components/hero/StarTrail.tsx`, `components/cards/Card.tsx`,
  `components/map/SystemMap.tsx` (new optional `onTrace` prop),
  `components/map/SystemMapSection.tsx` (owns the tour), `app/globals.css` (`.star-trail`),
  `lib/canvas/trail.ts` (`bufferSize`), new `lib/pointer.ts`, new `lib/map-cycle.ts`.
- Docs: `design/tokens.md` §motion (trail is fine-pointer only; new map-tour row; the tour
  joins the reduced-motion kill list), `components/CLAUDE.md` (canvas sizing + cursor gating
  rules), root `CLAUDE.md` lessons ledger (the replaced-element canvas footgun).
- NOT touched: the graph itself, the map's projection math and drift loop, the orb, the bg
  map, case/method pages, telemetry — and per standing rule, no database, no secrets, no new
  dependencies.

## Design
A `<canvas>` is a REPLACED element, so `position: fixed; inset: 0` does not stretch it: with
`width/height: auto` its CSS box equals its backing store. Sizing that store as
`innerWidth × dpr` therefore inflated the element to dpr× the viewport, anchored top-left,
while `setTransform(dpr…)` scaled the drawing on top — so a star spawned at `clientX` painted
at `clientX × dpr`. `.bgmap` and `.edu-dots` were already pinned, which is why only the trail
drifted. Chosen fix: pin in CSS AND measure the element (`clientWidth/clientHeight` × capped
dpr, via `bufferSize`), which also absorbs the scrollbar gutter the old code stretched across.
Alternative rejected: dividing coordinates by dpr at draw time — it hides the real defect (an
element the wrong size) and leaves the box overhanging the viewport.

For input, the device question and the event question are answered separately:
`(hover: hover) and (pointer: fine)` decides whether the trail exists at all, while the
spotlight checks `pointerType` per event — a touchscreen laptop keeps its trail but must not
light the spotlight under a finger.

The map tour holds an ABSOLUTE deadline, not a countdown: time spent hovering after a click
counts toward the 20s, so a visitor never pays the wait twice. Honest hard part: the tour
changes CONTENT on its own, which is motion in every sense that matters — it belongs in the
reduced-motion kill list, not in the exceptions.

## Spec Delta
### Requirement: Cursor decorations land on the cursor
#### Scenario: a scaled display
- WHEN the page runs at `devicePixelRatio` 1.25 or 1.5 (a 1080p screen at 125/150% scaling)
- THEN trail particles are drawn at the pointer's client coordinates, not offset right/below
#### Scenario: a scrollbar is present
- WHEN the document scrolls vertically
- THEN the trail canvas spans the viewport minus the scrollbar with no horizontal stretch

### Requirement: A finger is not a cursor
#### Scenario: touch device
- WHEN the primary input has no hover and a coarse pointer
- THEN the star trail never mounts (no canvas, no listeners, no rAF)
#### Scenario: touch drag on a card
- WHEN a `touch` pointer moves across a card
- THEN no spotlight coordinates are written to that card

### Requirement: The map tours itself when nobody is driving
#### Scenario: idle visitor
- WHEN no one has hovered, focused, or clicked the map
- THEN it selects the next node in graph order every 3.8s, wrapping at the end
#### Scenario: a visitor picks a node
- WHEN a node is clicked or activated by keyboard
- THEN that node stays selected for 20s before the tour resumes, continuing from the node
  after it
#### Scenario: a visitor is reading
- WHEN a node is hovered or keyboard-focused
- THEN the tour holds still, and resumes once the pointer or focus leaves
#### Scenario: reduced motion
- WHEN `prefers-reduced-motion: reduce` is set
- THEN the tour never starts and the panel keeps whatever the visitor last picked

## Tasks
- [x] tests: `bufferSize` math + a CSS guard that `.star-trail` stays pinned; trail does not
      mount without a fine pointer; spotlight ignores touch; map tour order/wrap, the 20s
      hold, the trace freeze, and the reduced-motion silence
- [x] implement the canvas sizing fix, the pointer gates (`lib/pointer.ts`), and the idle
      tour (`lib/map-cycle.ts` + the section effect)
- [x] docs: tokens.md §motion inventory and kill list, components/CLAUDE.md, lessons ledger
- [ ] Live DoD (human): on the 1080p screen at 125/150% scaling, stars sit under the cursor
      at the right edge as well as the left; on a phone, no trail and no spotlight; on
      desktop, the map tours at ~3.8s, a clicked node holds ~20s, hover freezes it

## Notes for the implementer
The dpr cap of 2 stays (components/CLAUDE.md). Do not "fix" a canvas by dividing coordinates
at draw time — pin the element and size the buffer from its box. The tour's cadence lives in
`lib/map-cycle.ts`; it is a design token in spirit, so change it there and in tokens.md
together, never inline in a component.
