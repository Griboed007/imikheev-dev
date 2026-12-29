import type { Metadata } from "next";
import { SITE_URL } from "./site";
import { getCase, getMethod } from "./mdx";
import { firstParagraph, firstSentence } from "./text";

/**
 * Metadata (011, reworked in 019). `metadataBase` is what makes the file-convention OG image
 * and every canonical/relative URL resolve to absolute `https://imikheev.dev/...`. The
 * `title.template` suffixes child-route titles (case/method pages return a bare title).
 * The OG `images` field is deliberately absent — the `app/opengraph-image.tsx` route
 * auto-injects it; setting it here too would double-wire the card.
 *
 * 019: a child route that sets any `openGraph`/`twitter` replaces the root's wholesale, and one
 * that sets none inherits the HOME page's og:url/og:title. So every route goes through
 * `pageMetadata`, which writes title, description, canonical, OG and Twitter together.
 */
const SITE_NAME = "Ivan Mikheev";
const TITLE = "Ivan Mikheev — I engineer adoption";
/** The positioning line — also the llms.txt summary's second sentence. */
export const TAGLINE =
  "Interfaces between intelligent systems and the people who use them: protocols, products, teams.";
/** Home meta description: name + role + place + positioning, ≤160 chars (the snippet). */
export const HOME_DESCRIPTION = `Ivan Mikheev — AI engineer and entrepreneur in Enschede, NL. ${TAGLINE}`;

/** Trim to `max` chars at a word boundary with an ellipsis; short text passes through. */
export function metaDescription(text: string, max = 160): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const at = cut.lastIndexOf(" ");
  return `${(at > 40 ? cut.slice(0, at) : cut).replace(/[\s,;:.\-—]+$/, "")}…`;
}

interface PageMeta {
  /** Bare title — the layout template appends " — Ivan Mikheev" for <title>. */
  title: string;
  description: string;
  /** Site-relative path; also the canonical and og:url (resolved by `metadataBase`). */
  path: string;
  type?: "website" | "article";
}

export function pageMetadata({ title, description, path, type = "website" }: PageMeta): Metadata {
  const full = `${title} — ${SITE_NAME}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type, siteName: "imikheev.dev", title: full, description, url: path },
    twitter: { card: "summary_large_image", title: full, description },
  };
}

/** Per-method descriptions. The governing doc is never edited (content/CLAUDE.md), so its
 *  hand-written meta description lives here, keyed by slug; unknown slugs derive from the doc. */
const METHOD_DESCRIPTIONS: Record<string, string> = {
  "spec-driven-agents":
    "A framework for building software with AI agents: intent, schema and code never drift apart, and nothing is done until it runs live.",
};

/** A case's meta description: explicit frontmatter, else the body's first sentence. */
export function caseDescription(slug: string): string {
  const { frontmatter, content } = getCase(slug);
  return metaDescription(
    frontmatter.description ?? firstSentence(firstParagraph(stripHeadings(content))),
  );
}

export function methodDescription(slug: string): string {
  const { content } = getMethod(slug);
  return metaDescription(
    METHOD_DESCRIPTIONS[slug] ?? firstSentence(firstParagraph(content)),
  );
}

/** Drop `## ` heading lines so the first paragraph is prose, not the "Overview" heading. */
function stripHeadings(md: string): string {
  return md.replace(/^#{1,6}[ \t].*$/gm, "");
}

export const baseMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: `%s — ${SITE_NAME}` },
  description: HOME_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "imikheev.dev",
    title: TITLE,
    description: HOME_DESCRIPTION,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: HOME_DESCRIPTION,
  },
};
