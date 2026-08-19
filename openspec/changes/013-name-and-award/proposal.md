# 013 — Name on the front page & the Nebius award

## Why
Two identity gaps on the live site, both shippable today. The owner's human-readable
name appears nowhere on the first screen (only `ivan@imikheev.dev` in terminal grammar,
which business readers do not parse as a name). And the Awesome Serverless Award with
its Serverless AI Champion credential (Nebius Academy) exists only on the CV, not on
the site whose thesis is that every claim is visible and traceable. Change 012 scoped
the name inside a larger identity block, but 012 is gated on the portrait asset; the
name and the award should not wait for a photo shoot.

## What Changes
- Hero: full name "Ivan Mikheev" set in mono directly above the H1 statement, per the
  012 design. The statement line and cycling word stay untouched.
- Hackathons, Nebius card: an award row is added — the official Nebius Academy
  "Champion · Serverless AI" badge (~88px) beside the text "Awesome Serverless Award ·
  Serverless AI Champion credential". Badge idles slightly desaturated and dimmed;
  on hover/focus it blooms to full official color.
- Work cards, geofence twin: a small amber chip `awesome serverless award` linking to
  the hackathon card's award row (anchor scroll).
- Asset: the provided badge PNG lands as `public/badges/nebius-serverless-ai-champion`
  (resized/optimized, WebP + PNG fallback, ~176px @2x), served unmodified in color and
  form.
- Credly verification link: wired onto the badge and the award text WHEN the owner
  supplies the URL; until then the badge renders without a link (owner task below).
- Optional, no code: add a ticker item to `content/telemetry/status.json` —
  `awesome serverless award · nebius academy`.

## Impact
- Affected code: `components/hero/*` (name line), `components/hackathons/*` (award
  row), `components/cards/*` (twin chip), `public/badges/*`, `lib/links.ts` (credly
  entry, nullable), optionally `content/telemetry/status.json`.
- Relationship to 012: this change delivers 012's "name visible" requirement early.
  012's remaining scope — portrait, whoami block, proof strip, copy diet, the
  ten-second test — is UNCHANGED and still pending the portrait asset. When 012 is
  implemented, its name task is marked complete by reference to 013.
- NOT touched: system map, case pages, methods, life telemetry code, CV, and — per
  standing rule — no database, no secrets, no new dependencies.

## Design
The badge is a third-party credential: it ships in its official colors and geometry,
unrecolored, because a credential's recognizability is its verification value.
Alternatives rejected: recoloring/duotoning the badge into the site palette (destroys
authenticity; we do not edit other organizations' marks); full-color always-on (an
unscoped saturated accent violates the palette discipline the brand-skin cards
established). Chosen: the deckgen/tracker precedent — a foreign palette scoped to its
card, quiet at idle (`filter: saturate(.35) opacity(.75)`), full color on
hover/focus-visible. Honest hard part: the idle treatment must be a filter transition,
not an animation, so reduced-motion users simply see the full-color badge statically.

## Spec Delta
### Requirement: The name orients without scrolling
#### Scenario: desktop first visit
- WHEN a first-time visitor lands on `/` at desktop width
- THEN "Ivan Mikheev" is visible without scrolling, adjacent to the headline
#### Scenario: mobile first visit
- WHEN the same visitor lands at ≤430px width
- THEN the name appears within the first screen

### Requirement: The award is present and authentic
#### Scenario: hackathon card
- WHEN the Nebius hackathon card renders
- THEN the official badge appears in unmodified colors and geometry with alt text
  "Nebius Academy — Serverless AI Champion badge" AND the award text names both the
  Awesome Serverless Award and the Serverless AI Champion credential
#### Scenario: hover bloom
- WHEN a pointer hovers or keyboard focus reaches the badge
- THEN it transitions from the quiet idle state to full official color
#### Scenario: reduced motion
- WHEN `prefers-reduced-motion: reduce` is set
- THEN the badge renders in full color, static, with no transition

### Requirement: The claim becomes traceable when the link exists
#### Scenario: credly wired
- WHEN `links.credlyBadge` is set
- THEN badge and award text link to the Credly verification page in a new tab
#### Scenario: credly absent
- WHEN `links.credlyBadge` is null
- THEN the badge renders without a link and no dead anchor is emitted

## Tasks
- [ ] owner: drop the badge PNG into the repo;  supply the Credly
      verification URL: https://www.credly.com/badges/5cb9f4b2-d3dc-4627-a2d8-3d0ff3d72a90/public_url
- [ ] tests: hero renders the name; badge alt text and asset path resolve; credly
      link renders when set and is absent when null; twin chip anchors to the award
      row
- [ ] implement name line, award row, twin chip, asset pipeline (WebP + PNG fallback)
- [ ] optional: telemetry ticker item (content edit, commit)
- [ ] Live DoD (human): phone + desktop — name visible on first screen both;
      badge quiet at idle, full color on hover; tab to the badge and see the same
      bloom via focus; if the Credly URL landed, click through to the verification
      page; Lighthouse a11y still 100 on `/`

## Notes for the implementer
The badge asset is served as provided: no recoloring, no masking, no palette
adaptation — the CSS filter idle treatment is presentational and must fully clear on
hover/focus. Nothing else from 012 enters this change: no portrait, no whoami block,
no proof strip. If a task appears to need any of those, or a new dependency, stop —
out of scope.