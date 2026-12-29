/**
 * Tiny text helpers shared by `lib/llms` and `lib/seo` (019 split them out so neither imports
 * the other). Pure; no I/O.
 */

/** First sentence of a markdown paragraph, emphasis stripped, capped at 200 chars. */
export function firstSentence(md: string): string {
  const plain = md.replace(/[*_`]/g, "").replace(/\s+/g, " ").trim();
  const m = /^(.+?[.!?])(\s|$)/.exec(plain);
  const s = m ? m[1] : plain;
  return s.length > 200 ? `${s.slice(0, 199).trimEnd()}…` : s;
}

/** First prose paragraph of a markdown doc (skips headings, rules and blanks). */
export function firstParagraph(content: string): string {
  const para = content
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .find((b) => b && !b.startsWith("#") && !/^[-*_]{3,}$/.test(b));
  return para ?? "";
}
