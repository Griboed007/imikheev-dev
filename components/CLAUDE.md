# components/ — atomic design

- `primitives/` (atoms): Wrap, Section, Reveal, StatusChip, Pill, Ext, Toast, JsonLd (ld+json, `<` escaped).
- `shell/`: Statusline, Tickbar, CmdK, Progress, Footer.
- `hero/`, `map/`, `cards/`, `case/`, `story/`, `education/`, `hackathons/`,
  `methods/`, `statusline-showcase/`, `life/`, `motto`.
- Inline SVG glyphs are components with hover states driven by parent `:hover`
  (`.card:hover .x`) — no JS hover handlers for pure visuals.
- Canvas components: mount-guarded, `IntersectionObserver`-paused, dpr ≤ 2, cleanup on
  unmount. One rAF per component. Size the backing store from the element's own box
  (`clientWidth/clientHeight` × capped dpr — `bufferSize` in `lib/canvas/trail`), never from
  `window.innerWidth`, and pin every full-viewport canvas with `width/height: 100%`.
- Cursor decorations (star trail, card spotlight) gate on `lib/pointer`: the trail mounts
  only for `(hover: hover) and (pointer: fine)`, the spotlight ignores touch events.
- Color semantics from root CLAUDE.md are review-blocking. Brand-skin hexes stay inside
  their card variant files.
