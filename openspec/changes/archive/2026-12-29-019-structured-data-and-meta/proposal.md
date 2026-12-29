# 019 — Structured data (JSON-LD) and honest per-page metadata

## Why
Discoverability follow-up to 018. An audit of the running site found:
- **No structured data anywhere.** Nothing tells a search engine or an LLM that "Ivan Mikheev"
  on this page, on GitHub, on LinkedIn and on Credly is one entity.
- **Case page description is a label, not a description:** `architect · builder · Nebius
  Serverless AI Challenge` — it becomes the Google snippet.
- **Method page has no description of its own:** it inherits the home page's, a duplicate.
- **Child pages emit the home page's social tags:** `og:title`, `og:description`, `og:type`
  (`website`) and — worst — `og:url` all point at the home page, because a child route that
  does not define `openGraph`/`twitter` inherits the root's. A shared link to a case study
  previews as the home page and names `/` as its URL.

## What Changes
- **JSON-LD** (schema.org, one `<script type="application/ld+json">` per page):
  - Home: a `@graph` of `WebSite` and `Person` (`@id`s `#website`, `#person`). Person facts are
    only those the site already states: name, job title "AI engineer", Enschede NL, the tagline,
    `sameAs` = GitHub + LinkedIn + Credly, `alumniOf` University of Twente, the Awesome
    Serverless Award.
  - Case and method pages: an `Article` whose author/publisher is the Person `@id`, with
    headline, description, canonical URL, `isPartOf` the WebSite, and `datePublished` only when
    the case's `when` ("jun 2026") parses to a month.
- **Per-page metadata** through one helper (`pageMetadata` in `lib/seo.ts`) so title,
  description, canonical, Open Graph and Twitter can no longer disagree:
  - Case: optional `description` frontmatter (added to the geofence case), falling back to the
    first sentence of the body; ≤160 chars.
  - Method: a description keyed by slug in `lib/seo.ts` (the governing doc itself is never
    edited), falling back to the doc's first sentence.
  - Home: description gains the name, role and place (≤160 chars).
  - `og:url`/`og:type`/`og:title`/`og:description` and the Twitter pair are correct per page.
- `lib/llms.ts` keeps its own summary sentence (it used the old home description string).

## Impact
- Affected code: `lib/seo.ts`, new `lib/jsonld.ts`, new `components/primitives/JsonLd.tsx`,
  `app/page.tsx`, `app/work/[slug]/page.tsx`, `app/methods/[slug]/page.tsx`, `lib/mdx.ts`
  (optional `description` on `CaseFrontmatter`), `lib/llms.ts`,
  `content/work/geofence-twin.mdx` (one frontmatter line).
- Affected docs: `lib/CLAUDE.md`, `components/CLAUDE.md`, `content/CLAUDE.md` (frontmatter
  field), `openspec/changes/README.md`.
- NOT touched: any visible UI, styles, the sitemap/robots/llms routes' behavior, the OG image
  routes, `content/methods/spec-driven-agents.md` (governing doc). No database, no secrets,
  no new dependencies.

## Design
Plain JSON-LD, hand-built from the same registries as everything else (`lib/links`,
`lib/seo`, `lib/mdx`) — no schema library. It is serialised with `<` escaped to `\u003c`, so
no field can ever close the script tag. Privacy follows 018: **no email, no phone, no
Instagram, no photo** in the structured data. Alternatives rejected: `ProfilePage` as the
home type (the home is a portfolio of many things, `WebSite` + `Person` is the standard entity
pair); `TechArticle` (stricter than the content warrants); asserting `knowsAbout`, a full
`worksFor`, or MSc `alumniOf` (the MSc is in progress — no claim beyond what the site shows);
a schema library (a dependency to emit ~40 lines of JSON). Honest hard part: structured data
is a hint, not a ranking switch, and Google only shows rich results for types that have a
Search feature — `Person` and `Article` mostly help entity understanding; and descriptions
are not a ranking factor either but they drive the snippet people see and click.

## Spec Delta
### Requirement: The site declares who it is
#### Scenario: home entity
- WHEN `/` renders
- THEN exactly one JSON-LD block is emitted containing a `WebSite` and a `Person` with
  `name` "Ivan Mikheev", `sameAs` including the GitHub, LinkedIn and Credly URLs, and neither
  an email address nor any Instagram URL
#### Scenario: article pages
- WHEN a case or method page renders
- THEN its JSON-LD is an `Article` with the page's canonical `url`, a `headline`, a
  `description`, and `author` referencing the Person `@id`
#### Scenario: injection-safe
- WHEN a JSON-LD value contains `</script>`
- THEN the serialised output contains no literal `<`

### Requirement: Every page describes itself
#### Scenario: unique descriptions
- WHEN the home, case and method metadata are generated
- THEN each description is unique, between 50 and 160 characters, and the case description
  is a sentence, not a `·`-separated label list
#### Scenario: correct social tags
- WHEN a case or method page's metadata is generated
- THEN `og:url` is that page's absolute URL, `og:type` is `article`, and `og:title`,
  `og:description` and the Twitter title/description match that page, not the home page
#### Scenario: date only when known
- WHEN a case's `when` is "jun 2026"
- THEN `datePublished` is "2026-06"; WHEN it does not parse, the field is omitted

## Tasks
- [x] tests (first, must fail): `test/seo-meta.test.ts` and `test/jsonld.test.ts` covering the
      Spec Delta (helpers, `generateMetadata` of both routes, JsonLd escaping, home wiring)
- [x] implement `lib/seo.ts` helpers, `lib/jsonld.ts`, `JsonLd` primitive, page wiring, the
      geofence `description` frontmatter
- [x] docs: `lib/CLAUDE.md`, `components/CLAUDE.md`, `content/CLAUDE.md`, changes README
- [x] Track A: `npx vitest run` + `npx tsc --noEmit`; view-source of the three page types
      (Result: tsc clean; new jsonld + seo-meta tests green. 2 pre-existing, unrelated TOC/slugify
      failures in mdx.test.tsx + methods.test.tsx remain, identical without this change.)
- [x] Live DoD (human, production): paste `https://imikheev.dev/` and a case URL into Google's
      Rich Results Test and the Schema Markup Validator (validator.schema.org) — Person,
      WebSite, Article parse with no errors; share a case URL into a LinkedIn/Slack message
      and confirm the preview shows the case title and description (LinkedIn Post Inspector
      re-scrapes the cache); in Search Console, re-request indexing for `/`

## Notes for the implementer
Assert only what the site already says. If a fact is not on the site (employer, MSc
completion, skills), leave it out and report. If this seems to need a visible UI change, new
content beyond the one frontmatter line, or a dependency — stop; out of scope.
