# 015 — Remove the counter band

## Why
The counter band (added in 005) is a four-figure strip between the system map and the work
section: `0.8247 roc-auc` · `24 380 rdf triples` · `194 tests` · `7 nodes`. The owner has
decided it should not be on the home page. Each figure is already carried where it is
evidenced (work card metrics, the geofence-twin case stats, the ticker, the graph), so the
band is a second, unevidenced view of numbers the site already proves in context.

## What Changes
- Home: `<CounterBand />` is removed from `app/page.tsx`. The map section is followed
  directly by the work section.
- The `CounterBand` component, the `lib/counters.ts` module (`COUNTERS`, `formatCounter`,
  `THIN`) and the `.band` / `.band-wrap` / `.big` styles are deleted — no dead code kept.
- Docs follow the code: the reduced-motion kill-list entry, the `tokens.md` counters row,
  the `content/` and `Stats` "one value, two views" notes, and the `openspec` context
  (route/section list) no longer mention the band.

## Impact
- Affected code: `app/page.tsx`, `components/cards/CounterBand.tsx` (deleted),
  `lib/counters.ts` (deleted), `test/counters.test.ts` (replaced by `test/band-removed.test.ts`),
  `app/globals.css` (band + `.big` rules, kill-list comment).
- Affected docs: `design/tokens.md` §motion, `content/CLAUDE.md`,
  `components/case/Stats.tsx` (comment), `openspec/config.yaml` (sections list),
  `openspec/changes/README.md` (range).
- Archived change 005 is history and is NOT edited; this change supersedes its
  "Counter band" requirement.
- NOT touched: work card metrics (`roc-auc 0.8247 · 24 380 triples · 1.9 s batch`), the
  geofence-twin case `<Stat>`s, the `status.json` ticker entry, `lib/graph.ts` text, the
  CV, and the design mockup under `design/reference/` (a frozen reference). No database, no
  secrets, no new dependencies.

## Design
Straight deletion. Alternatives rejected: hiding the band with CSS or a flag (leaves a
dead component, dead tests and a kill-list entry for motion that no longer exists);
keeping `lib/counters.ts` for "future use" (nothing consumes it; the case stats already
hold their own values). The `.big` class is only used by the band, so it goes with it.
Honest hard part: the removal must not orphan an anchor or a scroll target — nothing
links to the band (no id, no ⌘K entry), verified by grep before deletion.

## Spec Delta
### Requirement: The home page has no counter band
#### Scenario: home render order
- WHEN `/` renders
- THEN the system map section is followed directly by the work section AND no element
  with class `band` or `big` is present
#### Scenario: figures stay evidenced in context
- WHEN the work cards and the geofence-twin case page render
- THEN `roc-auc 0.8247` and `24 380 triples` still appear there (unchanged)
#### Scenario: no dead motion
- WHEN `prefers-reduced-motion: reduce` is set
- THEN nothing on `/` depends on a count-up, and the kill-list names no counter band

## Tasks
- [x] tests (first, must fail): `test/band-removed.test.ts` — `app/page.tsx` does not
      reference `CounterBand`; `components/cards/CounterBand.tsx` and `lib/counters.ts`
      do not exist; `globals.css` has no `.band` / `.big` rule; the work cards still carry
      `roc-auc 0.8247`
- [x] delete `CounterBand.tsx`, `lib/counters.ts`, `test/counters.test.ts`; remove the
      import + usage from `app/page.tsx`; remove the band + `.big` CSS
- [x] docs: kill-list comment in `globals.css`, `design/tokens.md` (counters row + reduced
      sentence), `content/CLAUDE.md`, `Stats.tsx` comment, `openspec/config.yaml`,
      `openspec/changes/README.md`
- [x] Track A: `npm test` + `npx tsc --noEmit` + `npm run lint` green
      (Result: tsc clean; new guard test green. Pre-existing and unrelated, identical without
      this change: 2 TOC/slugify test failures in mdx.test.tsx + methods.test.tsx, 10 lint findings.)
- [x] Live DoD (human, Vercel preview): load `/` — the map is followed directly by the
      work cards, no gap or empty band; scroll the whole page (progress bar and section
      reveals unaffected); work card still reads `roc-auc 0.8247`; `/work/geofence-twin`
      stats unchanged; with reduced motion on, page loads with no console errors

## Notes for the implementer
Delete, do not hide. If a task seems to need touching the work cards, case stats, ticker,
graph or the design mockup — stop; out of scope. After the live DoD the operator archives
this change.
