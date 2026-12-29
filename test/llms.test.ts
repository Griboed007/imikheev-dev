import { describe, it, expect } from "vitest";
import { buildLlmsTxt, firstSentence } from "@/lib/llms";
import { GET, dynamic } from "@/app/llms.txt/route";
import robots from "@/app/robots";
import { SITE_URL } from "@/lib/site";
import { links } from "@/lib/links";
import { listCaseSlugs, listMethodSlugs } from "@/lib/mdx";

/** 018 Spec Delta: llms.txt is served, complete, canonical and free of contact harvesting. */
describe("llms.txt (018)", () => {
  const text = buildLlmsTxt();

  it("opens with the name H1 and a blockquote summary (llmstxt.org shape)", () => {
    const lines = text.split("\n");
    expect(lines[0]).toBe("# Ivan Mikheev");
    expect(lines.find((l) => l.trim() !== "" && l !== lines[0])).toMatch(/^> .{40,}/);
  });

  it("lists every case and method from the same slug source as the routes", () => {
    for (const s of listCaseSlugs()) expect(text).toContain(`(${SITE_URL}/work/${s})`);
    for (const s of listMethodSlugs()) expect(text).toContain(`(${SITE_URL}/methods/${s})`);
  });

  it("carries the profile, CV and credential links from the registry", () => {
    expect(text).toContain(`(${links.github})`);
    expect(text).toContain(`(${links.linkedin})`);
    expect(text).toContain(`(${SITE_URL}${links.cv})`);
    expect(text).toContain(`(${links.credlyBadge})`);
  });

  it("uses only absolute http(s) URLs in its links", () => {
    const urls = [...text.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]);
    expect(urls.length).toBeGreaterThan(5);
    for (const u of urls) expect(u).toMatch(/^https?:\/\//);
  });

  it("does not publish the email address or Instagram", () => {
    expect(text).not.toContain(links.email);
    expect(text).not.toContain(links.emailBranded);
    expect(text).not.toContain("instagram");
    expect(text).not.toContain("mailto:");
  });

  it("is served as static text/plain", async () => {
    expect(dynamic).toBe("force-static");
    const res = await GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toMatch(/^text\/plain/);
    expect(await res.text()).toBe(text);
  });
});

describe("firstSentence (018)", () => {
  it("strips markdown emphasis and stops at the first sentence end", () => {
    expect(firstSentence("A method for **building** software. Second sentence.")).toBe(
      "A method for building software.",
    );
  });
  it("caps long unpunctuated text", () => {
    expect(firstSentence("x".repeat(500)).length).toBeLessThanOrEqual(200);
  });
});

describe("crawlers stay welcome (018 guard on 011)", () => {
  const r = robots();
  const rules = ([] as NonNullable<typeof r.rules>[]).concat(
    (Array.isArray(r.rules) ? r.rules : [r.rules]) as never,
  ) as unknown as { userAgent?: string | string[]; allow?: string | string[]; disallow?: string | string[] }[];

  it("allows / for every agent and disallows nothing", () => {
    expect(rules.length).toBeGreaterThan(0);
    for (const rule of rules) {
      expect(rule.userAgent).toBe("*");
      expect([rule.allow].flat()).toContain("/");
      expect(rule.disallow ?? []).toEqual([]);
    }
  });

  it("names the sitemap", () => {
    expect(r.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });
});
