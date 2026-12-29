# 017 — The credential badge shines

## Why
013 shipped the Nebius "Champion · Serverless AI" badge deliberately quiet: at idle it is
`saturate(.35) opacity(.75)` and only blooms to full color on hover/focus. The owner wants the
opposite posture — it is a prize, and a prize should look like one. The badge should be at
full brightness all the time and give off small sparkles.

## What Changes
- The idle filter/opacity on the badge image is removed: it is always full official color and
  full opacity. The hover/focus "bloom" is therefore gone (nothing left to bloom to).
- A small set of sparkles — tiny four-point stars — twinkles around the badge edge: each fades
  and scales in and out on a staggered loop, so at any moment a couple are lit, never all.
- Sparkles are decorative: `aria-hidden`, not focusable, no pointer events. The badge, its alt
  text and its single Credly anchor are unchanged.
- Reduced motion: the sparkles are not rendered (hidden). The badge stays full color and static.

## Impact
- Affected code: `components/hackathons/AwardRow.tsx` (wrapper + sparkle spans),
  `app/globals.css` (badge idle rules removed, sparkle rules + keyframes added, reduced-motion
  block updated).
- Affected docs: `design/tokens.md` (the credential-badge motion row + reduced-motion paragraph),
  `public/badges/README.md` (the "presentation liberty" paragraph, now obsolete),
  the `AwardRow.tsx` doc comment.
- Supersedes 013's "quiet at idle / hover bloom" behavior. 013's authenticity rules are KEPT:
  the asset is served unmodified (no recolor, mask, or filter on the mark itself — the sparkles
  are separate elements layered beside it, never applied to the image).
- NOT touched: the badge asset files, alt text, Credly link wiring, the work-card award chip,
  anything outside `.award-*`. No JS, no canvas, no new dependency, no database, no secrets.

## Design
Pure CSS: five absolutely-positioned `<i>` elements inside a wrapper around the `<picture>`,
each a ~7–10px square clipped to a four-point star, animated with one shared keyframe set
(scale 0 → 1 → 0, opacity 0 → 1 → 0, slight rotate) at ~2.8s with per-sparkle delays so they
never sync. Color is the warm neutral `--ink`: teal is reserved for verified outcomes, amber
for live/interactive, clay for the Claude spark, and the badge's own pink/violet is a foreign
palette that must not be echoed outside it — a neutral glint adds light without claiming a
semantic or leaking a brand color. Alternatives rejected: a canvas/particle emitter (CLAUDE.md
allows canvas for orb/trail/bgmap only; ~5 twinkles do not justify a rAF loop); a shimmer
sweep across the image (would be a filter/mask on a third-party mark, violating 013);
teal sparkles (would read as a "verified metric" signal, which is the Credly link's job).
"Motion without a data meaning" is on the Never list: the data meaning here is *this is an
earned credential*, which is exactly what the sparkles mark. Honest hard part: the sparkles
sit just outside the 88px badge box, so they must not be clipped by the card or make the row
jump — they are absolutely positioned inside a fixed 88×88 wrapper and overflow visibly into
the row's existing 14px gap/padding.

## Spec Delta
### Requirement: The badge is always at full brightness
#### Scenario: idle
- WHEN the hackathon card renders and nothing is hovered or focused
- THEN the badge image has no desaturating filter and full opacity
#### Scenario: no leftover bloom
- WHEN a pointer hovers or keyboard focus reaches the badge
- THEN nothing about the image changes (it was already at full brightness)

### Requirement: The badge emits small sparkles
#### Scenario: sparkles present
- WHEN the award row renders
- THEN several decorative sparkle elements exist beside the badge, hidden from assistive tech,
  each with a staggered looping twinkle animation
#### Scenario: the mark is untouched
- WHEN the sparkles animate
- THEN no filter, mask or overlay is applied to the badge `<img>` itself, and the accessible
  name, the single Credly anchor and the alt text are unchanged
#### Scenario: reduced motion
- WHEN `prefers-reduced-motion: reduce` is set
- THEN the sparkles are not displayed AND the badge renders in full color, static

## Tasks
- [x] tests (first, must fail): `test/badge-shine.test.tsx` — five `aria-hidden` sparkles in
      the award row, none focusable, anchor count unchanged, alt text still resolves;
      CSS guards: `.award-badge img` has no `filter`/`opacity`, sparkle rule animates with a
      keyframe, the reduced-motion block hides `.award-sparkles`
- [x] implement the wrapper + sparkles in `AwardRow.tsx` and the CSS in `globals.css`
- [x] docs: `design/tokens.md` motion row + reduced-motion paragraph, `public/badges/README.md`,
      kill-list comment in `globals.css`, `AwardRow.tsx` doc comment
- [x] Track A: `npx vitest run` + `npx tsc --noEmit`
      (Result: tsc clean; new badge-shine tests green. 2 pre-existing, unrelated TOC/slugify failures in
      mdx.test.tsx + methods.test.tsx remain, identical without this change.)
- [x] Live DoD (human, preview): scroll to the Nebius hackathon card — the badge is bright
      and vivid without hovering, a few small sparkles twinkle around it, no layout jump;
      hover and tab to it — no dimming/blooming, link still opens Credly; DevTools →
      Rendering → emulate `prefers-reduced-motion: reduce` — sparkles gone, badge still bright;
      check the row on a phone width (sparkles not clipped, row not wider)

## Notes for the implementer
The badge image is never filtered, masked or recolored — sparkles are siblings, not effects on
it. If the effect seems to need JS, a canvas, a new dependency, or a change to the asset —
stop; out of scope. Every animation added must be in the reduced-motion kill list.
