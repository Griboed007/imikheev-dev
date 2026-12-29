# CLAUDE.md — imikheev.dev (root conventions)

You are the **implementer** in a spec-driven agentic workflow
(`content/methods/spec-driven-agents.md` is the constitution). A strategist wrote the
proposals; a human operator approves anything irreversible and runs the live DoD.

## Non-negotiables

1. **Work only from the active proposal** in `openspec/changes/NNN-*/proposal.md`.
   If a task seems to need something the proposal marks out of scope — STOP and report.
2. **Test-first.** Write the failing test from the proposal's scenarios before the code.
3. **There is no database and there are no secrets in this project — by decision.**
   Telemetry is git-versioned JSON under `content/telemetry/`, zod-validated at build.
   If a task appears to need a DB or a secret, STOP and report; that arrives only as a
   new owner-approved proposal.
4. **Behavior from proposals; look from `design/reference/portfolio-mockup-v0.8.html`
   and `design/tokens.md`.** Do not invent styles; extract them.
5. **Additive contracts.** New columns nullable, new params optional with defaults.
6. **Never end a change without emitting a verification report**: files changed,
   invariants held, exact commands/URLs for the human live DoD.
7. **Reduced motion is a requirement, not polish.** Every animation added must appear in
   the reduced-motion kill list (`design/tokens.md §motion`).

## Stack decisions (settled — do not relitigate)

- Next.js App Router, TypeScript strict, no `src/` dir, alias `@/*`.
- Tailwind with tokens mapped from `design/tokens.md` into `tailwind.config.ts` theme.
- Fonts via `next/font/google`: IBM Plex Mono (400/500/600), Instrument Sans (400/500/600).
- Canvas work (orb, trail, bgmap) = client components with `IntersectionObserver` pause,
  `devicePixelRatio` capped at 2, and a single rAF loop per component.
- GSAP only for the spark spin; CSS fallback must exist (spark rays breathe without JS).
- Telemetry: server-only loaders over static JSON imports; malformed data fails the
  build (that is the integrity gate).
- MDX for `content/work/*` and `content/methods/*` rendered with the field-manual layout.
- Icons/glyphs are inline SVG components — no icon libraries.

## Semantics of color (enforced in review)

- **amber `#F5A742`** = live / interactive / now
- **teal `#3ECFAE`** = verified outcomes only (metrics, shipped)
- **clay `#DA7756`** = the Claude spark only
- brand skins: deckgen blue `#6B9BFF` and tracker violet `#8B5CF6` never leak outside
  their cards.

## Definition of done (every change)

Track A: unit/component tests green. Track B: the human clicked the live seams listed in
the proposal's final task group, on a Vercel preview URL. A green Track A alone is NOT done.

## Lessons ledger (append when you hit a footgun)

- (2026-07) This environment's shell may not brace-expand; write explicit paths in scripts.
- (2026-07) Decision: no DB. Supabase free slots host Deckgen + Tracker (kept alive);
  free-tier projects also pause after 7 idle days — wrong failure mode for a portfolio.
- (2026-07) Turbopack panics locally because the repo path contains Cyrillic
  (`…\Документы\…`): "byte index is not a char boundary". Local `next dev`/`next build`
  must use `--webpack` (see `dev:webpack`/`build:webpack` scripts). Vercel builds on an
  ASCII Linux path, so Turbopack is fine there. Durable fix: move the repo to an
  ASCII-only path (also avoids OneDrive syncing `node_modules`/`.next`).
- (2026-08) A `<canvas>` is a REPLACED element: `position: fixed; inset: 0` does NOT
  stretch it — with `width/height: auto` its CSS box equals the backing store. The trail
  sized that store as `innerWidth × dpr`, so at 125/150% display scaling (any ordinary 1080p
  laptop) the element became dpr× the viewport, anchored top-left, and the stars drew that
  far right of and below the cursor. Pin full-viewport canvases in CSS and size buffers from
  `clientWidth/clientHeight`. `.bgmap` was already pinned — which is why only the trail drifted.
- (2026-08) First raster image in the project (the credential badge): Tailwind's preflight
  sets `img { max-width: 100% }`, so an `<img>` inside a flex row gets squeezed to the
  shrunk box width while an explicit `height` holds — a distorted 44×88 sliver. Fixed-size
  images need `max-width: none` plus `flex: none` on the wrapping `<picture>`.
- (2026-07) Tailwind is v4 (CSS-first) but the stack doc says `tailwind.config.ts`.
  Reconciled: tokens live in `tailwind.config.ts` (single source), loaded via
  `@config "../tailwind.config.ts"` in `globals.css`; raw CSS vars mirrored into `:root`
  and guarded by a parity test. Consider updating the stack note to say so.
- (2026-12) Mobile hero showed a ~135px void above the first line: `.hero` was `min-height: 100vh`
  + `align-items: center` *below* 76px of fixed bars, so it overshot the first screen and centered
  a short copy block in the slack. On phones `100vh` also includes the area behind the address
  bar. Full-screen sections that sit under fixed bars: subtract the bars, use `svh` (with a `vh`
  fallback declared first), and top-align when the content is shorter than the screen (016).
