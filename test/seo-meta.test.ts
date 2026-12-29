import { describe, it, expect } from "vitest";
import { metaDescription, pageMetadata, baseMetadata } from "@/lib/seo";
import { generateMetadata as caseMeta } from "@/app/work/[slug]/page";
import { generateMetadata as methodMeta } from "@/app/methods/[slug]/page";
import { SITE_URL } from "@/lib/site";

const slug = (s: string) => ({ params: Promise.resolve({ slug: s }) });
type OG = { url?: string | URL; type?: string; title?: string; description?: string };
const og = (m: { openGraph?: unknown }) => m.openGraph as OG;
const tw = (m: { twitter?: unknown }) => m.twitter as { title?: string; description?: string };

/** 019 Spec Delta: every page describes itself, and social tags stop pointing at home. */
describe("metaDescription (019)", () => {
  it("passes short text through and trims long text at a word boundary with an ellipsis", () => {
    expect(metaDescription("Short one.")).toBe("Short one.");
    const long = "word ".repeat(80);
    const out = metaDescription(long);
    expect(out.length).toBeLessThanOrEqual(160);
    expect(out.endsWith("…")).toBe(true);
    expect(out).not.toMatch(/\bwor…$/);
  });
});

describe("pageMetadata (019)", () => {
  const m = pageMetadata({ title: "T", description: "D desc.", path: "/work/x", type: "article" });
  it("keeps title, description, canonical, OG and Twitter in agreement", () => {
    expect(m.title).toBe("T");
    expect(m.description).toBe("D desc.");
    expect(m.alternates?.canonical).toBe("/work/x");
    expect(og(m).url).toBe("/work/x");
    expect(og(m).type).toBe("article");
    expect(og(m).title).toBe("T — Ivan Mikheev");
    expect(og(m).description).toBe("D desc.");
    expect(tw(m).title).toBe("T — Ivan Mikheev");
    expect(tw(m).description).toBe("D desc.");
  });
});

describe("per-page descriptions (019)", () => {
  it("are unique, 50–160 chars, and the case one is a sentence not a label list", async () => {
    const home = baseMetadata.description!;
    const c = (await caseMeta(slug("geofence-twin"))).description!;
    const m = (await methodMeta(slug("spec-driven-agents"))).description!;
    for (const d of [home, c, m]) {
      expect(d.length).toBeGreaterThanOrEqual(50);
      expect(d.length).toBeLessThanOrEqual(160);
    }
    expect(new Set([home, c, m]).size).toBe(3);
    expect(c).not.toMatch(/·/);
    expect(c).toMatch(/[.!?…]$/);
    expect(home).toMatch(/Ivan Mikheev/);
  });

  it("home social tags match the home description", () => {
    expect(og(baseMetadata).description).toBe(baseMetadata.description);
    expect(tw(baseMetadata).description).toBe(baseMetadata.description);
  });
});

describe("case and method social tags are about the page, not the home (019)", () => {
  it.each([
    ["case", () => caseMeta(slug("geofence-twin")), "/work/geofence-twin"],
    ["method", () => methodMeta(slug("spec-driven-agents")), "/methods/spec-driven-agents"],
  ])("%s", async (_n, get, path) => {
    const m = await get();
    expect(m.alternates?.canonical).toBe(path);
    expect(og(m).url).toBe(path); // resolved against metadataBase → absolute at render time
    expect(og(m).type).toBe("article");
    expect(og(m).title).not.toBe(String(baseMetadata.title && (baseMetadata.title as { default: string }).default));
    expect(og(m).description).toBe(m.description);
    expect(tw(m).title).toBe(og(m).title);
    expect(tw(m).description).toBe(m.description);
    expect(String(new URL(path, SITE_URL))).toBe(`${SITE_URL}${path}`);
  });
});
