# 018 — llms.txt, and a crawler-access guard

## Why
The owner wants the site discoverable by search crawlers and by LLM-based agents. An audit of
the running site shows the classic layer already shipped in 011 and is correct — `/robots.txt`
(allow all, sitemap + host declared) and `/sitemap.xml` (every route, generated from the same
slug source as the routes). What is missing is `/llms.txt`: today it 404s, so an agent that
looks for the machine-readable summary of the site finds nothing.

## What Changes
- New `/llms.txt` (llmstxt.org format): H1 name, a blockquote summary, then link lists — case
  studies, methods, profile/credentials — each as an absolute URL with a one-line description.
  Generated at build time from the same sources as the routes (`lib/mdx`, `lib/links`,
  `lib/seo`), so a new case or method appears the moment it ships and nothing is hand-copied.
- A regression guard on `robots.txt`: the crawler rules must keep allowing `/` for everyone
  (including the named AI crawlers) and keep pointing at the sitemap. No behavior change.
- `sitemap.xml` and `robots.txt` themselves are NOT changed (see Design).

## Impact
- Affected code: new `lib/llms.ts` (pure builder), new `app/llms.txt/route.ts` (static GET).
- Affected docs: `app/CLAUDE.md` (routes list), `lib/CLAUDE.md` (file list),
  `openspec/changes/README.md`.
- NOT touched: sitemap, robots, page metadata, any component or style, `content/`. No JSON-LD
  (see Design — recommended as the next change, not smuggled in here). No database, no
  secrets, no new dependencies.

## Design
A route handler with `dynamic = "force-static"` returns `text/plain; charset=utf-8`; the text
comes from a pure `buildLlmsTxt()` so it is unit-testable without a server. Descriptions come
from data that already exists: a case's frontmatter (`role · context · when · status`), a
method's first sentence (markdown emphasis stripped), and fixed labels for profile links.
Privacy: the file is crawler-facing, so it carries GitHub, LinkedIn, the CV and the credential —
and deliberately NOT the email address or Instagram (the footer already publishes the email to
humans; a machine-readable file is a harvesting target and adds no discovery value).
Alternatives rejected: a hand-written static `public/llms.txt` (drifts the first time a case
ships — the exact failure the sitemap was built to avoid); an `llms-full.txt` dump of every
page (not requested, doubles the surface to keep honest); adding `lastmod` to the sitemap
(file mtimes on Vercel are clone-time, so every deploy would claim every page changed, which
teaches Google to ignore the field); naming each AI crawler in robots (`*` already covers
them, and a longer list is more to rot — a guard test pins the behavior instead).
Honest hard part: `llms.txt` is a proposal-stage convention, not a standard any major search
engine has committed to reading; it is cheap, harmless, and aimed at agents/RAG tools, and the
proposal makes no ranking claim for it.

## Spec Delta
### Requirement: The site publishes an llms.txt
#### Scenario: served
- WHEN `/llms.txt` is requested
- THEN it responds 200 with `text/plain` and starts with an H1 `# Ivan Mikheev` followed by a
  `>` summary line
#### Scenario: enumerates everything that is built
- WHEN a case or method exists under `content/`
- THEN `/llms.txt` lists it with its absolute URL, from the same slug source the routes use
#### Scenario: absolute, canonical URLs only
- WHEN `/llms.txt` is generated
- THEN every link is an absolute URL on `SITE_URL` or an external URL from the link registry
#### Scenario: no personal contact harvesting
- WHEN `/llms.txt` is generated
- THEN it contains neither the email address nor the Instagram URL

### Requirement: Crawlers stay welcome
#### Scenario: robots guard
- WHEN `robots()` is evaluated
- THEN `/` is allowed for all user agents, nothing is disallowed, and the sitemap URL is named

## Tasks
- [x] tests (first, must fail): `test/llms.test.ts` — the Spec Delta scenarios above against
      `buildLlmsTxt()` and the route's `GET`; robots guard
- [x] implement `lib/llms.ts` and `app/llms.txt/route.ts`
- [x] docs: `app/CLAUDE.md`, `lib/CLAUDE.md`, `openspec/changes/README.md`
- [x] Track A: `npx vitest run` + `npx tsc --noEmit`
      (Result: tsc clean; llms tests green. 2 pre-existing, unrelated TOC/slugify failures in
      mdx.test.tsx + methods.test.tsx remain, identical without this change.)
- [x] Live DoD (human, Vercel preview/production): open `/llms.txt`, `/robots.txt`,
      `/sitemap.xml` — all three load as plain text/XML; every link in `llms.txt` opens;
      then in Google Search Console submit `https://imikheev.dev/sitemap.xml` and run URL
      Inspection on `/` (owner task — requires the owner's Google account)

## Notes for the implementer
Generated, never hand-copied. If this seems to need JSON-LD, page-metadata changes, new
content, or the email/Instagram links — stop; out of scope.
