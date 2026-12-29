import { SITE_URL, abs } from "./site";
import { links } from "./links";
import { TAGLINE } from "./seo";

/**
 * schema.org JSON-LD (019), hand-built from the registries the rest of the site uses — no
 * library. Rule: assert ONLY what the site already states. No email, phone, photo or
 * Instagram (018's privacy line holds here too); no employer, no MSc-completion claim.
 */

export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** "jun 2026" → "2026-06"; anything that is not `<month> <year>` → undefined. */
export function whenToIso(when?: string): string | undefined {
  const m = /^([a-z]{3})[a-z]*\s+(\d{4})$/i.exec((when ?? "").trim());
  if (!m) return undefined;
  const i = MONTHS.indexOf(m[1].toLowerCase());
  return i < 0 ? undefined : `${m[2]}-${String(i + 1).padStart(2, "0")}`;
}

/** Home: WebSite + Person in one @graph, cross-referenced by @id. */
export function siteGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: `${SITE_URL}/`,
        name: "imikheev.dev",
        description: TAGLINE,
        publisher: { "@id": PERSON_ID },
      },
      {
        "@type": "Person",
        "@id": PERSON_ID,
        name: "Ivan Mikheev",
        url: `${SITE_URL}/`,
        jobTitle: "AI engineer",
        description: TAGLINE,
        address: { "@type": "PostalAddress", addressLocality: "Enschede", addressCountry: "NL" },
        alumniOf: { "@type": "CollegeOrUniversity", name: "University of Twente" },
        award: "Awesome Serverless Award (Nebius Academy) · Serverless AI Champion",
        sameAs: [links.github, links.linkedin, links.credlyBadge].filter(
          (u): u is string => typeof u === "string",
        ),
      },
    ],
  };
}

interface ArticleInput {
  path: string;
  headline: string;
  description: string;
  /** Case frontmatter `when`, e.g. "jun 2026" — used for `datePublished` only if it parses. */
  when?: string;
}

/** Case / method page: an Article authored by the Person, part of the WebSite. */
export function articleLd({ path, headline, description, when }: ArticleInput) {
  const datePublished = whenToIso(when);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline,
    description,
    url: abs(path),
    mainEntityOfPage: abs(path),
    author: { "@id": PERSON_ID },
    publisher: { "@id": PERSON_ID },
    isPartOf: { "@id": WEBSITE_ID },
    inLanguage: "en",
    ...(datePublished ? { datePublished } : {}),
  };
}
