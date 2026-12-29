import { abs } from "./site";
import { links } from "./links";
import { baseMetadata } from "./seo";
import { getCase, getMethod, listCaseSlugs, listMethodSlugs } from "./mdx";

/**
 * `/llms.txt` (018, llmstxt.org shape): the machine-readable map of the site for LLM agents.
 * Pure + build-time so it is unit-testable and can't drift — cases and methods come from the
 * SAME slug source the routes and the sitemap use (`lib/mdx`); every external URL comes from
 * the link registry. Crawler-facing, so it deliberately omits the email and Instagram.
 */

const NAME = "Ivan Mikheev";
// The hero kicker's facts + the site's own meta description — no new claims invented here.
const SUMMARY = `AI engineer and entrepreneur based in Enschede, NL. ${
  baseMetadata.description ?? ""
} This site is a digital twin of Ivan's work: every moving element maps to live state.`;

/** First sentence of a markdown paragraph, emphasis stripped, capped at 200 chars. */
export function firstSentence(md: string): string {
  const plain = md.replace(/[*_`]/g, "").replace(/\s+/g, " ").trim();
  const m = /^(.+?[.!?])(\s|$)/.exec(plain);
  const s = m ? m[1] : plain;
  return s.length > 200 ? `${s.slice(0, 199).trimEnd()}…` : s;
}

/** First prose paragraph under the doc's h1 (skips headings, rules and blanks). */
function firstParagraph(content: string): string {
  const para = content
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .find((b) => b && !b.startsWith("#") && !/^[-*_]{3,}$/.test(b));
  return para ?? "";
}

const item = (name: string, url: string, desc?: string) =>
  `- [${name}](${url})${desc ? `: ${desc}` : ""}`;

export function buildLlmsTxt(): string {
  const cases = listCaseSlugs().map((slug) => {
    const { frontmatter: f } = getCase(slug);
    return item(
      f.title,
      abs(`/work/${slug}`),
      [f.role, f.context, f.when, f.status].filter(Boolean).join(" · "),
    );
  });

  const methods = listMethodSlugs().map((slug) => {
    const { title, content } = getMethod(slug);
    return item(title, abs(`/methods/${slug}`), firstSentence(firstParagraph(content)));
  });

  const profile = [
    item("Home", abs("/"), "hero, system map, work, story, education, hackathons, methods"),
    item("CV (PDF)", abs(links.cv), "curriculum vitae"),
    item("GitHub", links.github),
    item("LinkedIn", links.linkedin),
    ...(links.credlyBadge
      ? [
          item(
            "Credly — Serverless AI Champion",
            links.credlyBadge,
            "Awesome Serverless Award · Serverless AI Champion credential (Nebius Academy), verifiable",
          ),
        ]
      : []),
  ];

  const writing = [
    item("Geofence twin article", links.geofenceArticle, "how the semantic digital twin was built"),
    item("Bachelor thesis (University of Twente)", links.thesisPdf, "Creative Technology"),
  ];

  return (
    [
      `# ${NAME}`,
      "",
      `> ${SUMMARY.replace(/\s+/g, " ").trim()}`,
      "",
      "## Case studies",
      "",
      ...cases,
      "",
      "## Methods",
      "",
      ...methods,
      "",
      "## Profile and credentials",
      "",
      ...profile,
      "",
      "## Writing",
      "",
      ...writing,
    ].join("\n") + "\n"
  );
}
