# 016 — Mobile hero: close the gap above the copy

## Why
Owner-reported on a phone: a large blank space sits between the top bars and the first line
of the hero (`// ai engineer · entrepreneur · enschede, nl`). Measured at 390×760 on the live
page: the statusline + tickbar occupy the top 76px; `.hero` is `min-height: 100vh` (760px)
*below* them, so it already overshoots the first screen by 76px, and `align-items: center`
splits the leftover height around a 491px copy block — the kicker starts at y=211, a ~135px
void under the tickbar. On a real phone `100vh` also includes the area behind the browser's
address bar, which makes the void larger still. The desktop look is correct and unchanged;
the mockup has no mobile-specific hero rule, so this is a deliberate, mobile-only deviation
from it (behavior from this proposal; look otherwise from the mockup/tokens).

## What Changes
- At ≤760px only, the hero copy is top-aligned with a fixed breathing gap under the tickbar
  instead of being vertically centered.
- At ≤760px only, the hero's minimum height is one *small* viewport minus the fixed bars
  (`100svh − 76px`, with a `100vh − 76px` fallback), so the hero fits the first screen and
  the `scroll ▾` cue stays visible without scrolling.
- Desktop/tablet (>760px): unchanged — still `min-height: 100vh`, centered.

## Impact
- Affected code: `app/globals.css` (the existing `@media (max-width: 760px) .hero` rule).
- Affected docs: `design/tokens.md` §Layout (mobile hero rule), root `CLAUDE.md` lessons
  ledger (the `100vh` footgun).
- NOT touched: `Hero.tsx` markup, the orb (it anchors to `.hero-inner`, which is
  content-sized, so it follows the copy), the reveal animations, the tickbar/statusline,
  any desktop rule, the mockup. No new motion, so nothing is added to the reduced-motion
  kill list. No database, no secrets, no new dependencies.

## Design
Chosen: top-align + `svh` min-height, scoped to the existing ≤760px block. Alternatives
rejected: keep centering and only swap to `svh` (the void shrinks but remains ~90px, and
on short phones the copy re-centers unpredictably); drop the min-height entirely (the next
section's top would creep into the first screen and the scroll cue would sit under the
hints). Constants: top gap 40px; bar height 76px = 38px statusline + 38px tickbar (see
`design/tokens.md` — fixed 38px bar). Honest hard part: the 76px is the sum of two bars
defined elsewhere; it is written once, in a CSS comment beside the rule, and guarded by a
test so a bar-height change cannot silently re-open the gap.

## Spec Delta
### Requirement: The mobile hero starts near the top
#### Scenario: phone first visit
- WHEN a visitor lands on `/` at ≤760px width
- THEN the hero kicker line begins within ~40px below the tickbar, with no centered void
  above it
#### Scenario: first screen fits
- WHEN the same visitor has not scrolled
- THEN the hero's height is no more than one small viewport minus the 76px bars AND the
  `scroll ▾` cue is inside the first screen
#### Scenario: desktop unchanged
- WHEN the viewport is wider than 760px
- THEN the hero is still `min-height: 100vh` and vertically centered

## Tasks
- [x] tests (first, must fail): `test/hero-mobile.test.ts` — the ≤760px `.hero` rule
      top-aligns (`align-items: flex-start`), uses `svh` with a `vh` fallback and the
      `76px` bar offset; the base `.hero` rule keeps `min-height: 100vh` + `align-items: center`
- [x] implement the rule in `app/globals.css`
- [x] docs: `design/tokens.md` §Layout, lessons ledger in root `CLAUDE.md`
- [x] Track A: `npx vitest run` + `npx tsc --noEmit`
      (Result: tsc clean; new guard test green. 2 pre-existing, unrelated TOC/slugify failures in
      mdx.test.tsx + methods.test.tsx remain, identical without this change.)
- [x] Live DoD (human, phone or devtools ≤760px): kicker sits just under the tickbar with
      no large void; `scroll ▾` visible on the first screen; orb still sits behind the copy;
      rotate to landscape and to a tablet width (>760px) — desktop layout unchanged; reduced
      motion on — hero shows final state

## Notes for the implementer
Mobile-only. If the fix seems to need Hero.tsx markup, the orb, the bars or any desktop
rule — stop; out of scope. Do not recolor or restyle anything.
