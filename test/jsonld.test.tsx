import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { siteGraph, articleLd, whenToIso, PERSON_ID, WEBSITE_ID } from "@/lib/jsonld";
import { JsonLd } from "@/components/primitives/JsonLd";
import { SITE_URL } from "@/lib/site";
import { links } from "@/lib/links";

/** 019 Spec Delta: the site declares who it is, and the markup can't break out of its tag. */
describe("home entity graph (019)", () => {
  const graph = siteGraph();
  const nodes = graph["@graph"] as Record<string, unknown>[];
  const person = nodes.find((n) => n["@type"] === "Person")!;
  const site = nodes.find((n) => n["@type"] === "WebSite")!;

  it("has one WebSite and one Person with stable @ids", () => {
    expect(graph["@context"]).toBe("https://schema.org");
    expect(nodes.filter((n) => n["@type"] === "Person")).toHaveLength(1);
    expect(site["@id"]).toBe(WEBSITE_ID);
    expect(person["@id"]).toBe(PERSON_ID);
    expect(site.url).toBe(`${SITE_URL}/`);
  });

  it("states only what the site states", () => {
    expect(person.name).toBe("Ivan Mikheev");
    expect(person.jobTitle).toBe("AI engineer");
    expect(JSON.stringify(person.address)).toMatch(/Enschede/);
    expect(JSON.stringify(person.alumniOf)).toMatch(/University of Twente/);
    expect(person.sameAs).toEqual(
      expect.arrayContaining([links.github, links.linkedin, links.credlyBadge]),
    );
  });

  it("publishes no email, phone, photo or Instagram", () => {
    const text = JSON.stringify(graph);
    expect(text).not.toContain(links.email);
    expect(text).not.toContain(links.emailBranded);
    expect(text).not.toMatch(/instagram|mailto:|telephone|"image"/i);
  });
});

describe("article entity (019)", () => {
  const art = articleLd({
    path: "/work/geofence-twin",
    headline: "A headline",
    description: "A description.",
    when: "jun 2026",
  });

  it("points at the canonical URL and the Person @id", () => {
    expect(art["@type"]).toBe("Article");
    expect(art.url).toBe(`${SITE_URL}/work/geofence-twin`);
    expect(art.headline).toBe("A headline");
    expect(art.description).toBe("A description.");
    expect(art.author).toEqual({ "@id": PERSON_ID });
    expect(art.isPartOf).toEqual({ "@id": WEBSITE_ID });
  });

  it("dates only when the month parses", () => {
    expect(art.datePublished).toBe("2026-06");
    const none = articleLd({ path: "/methods/x", headline: "h", description: "d" });
    expect("datePublished" in none).toBe(false);
  });

  it("whenToIso parses month names and rejects the rest", () => {
    expect(whenToIso("jun 2026")).toBe("2026-06");
    expect(whenToIso("Dec 2025")).toBe("2025-12");
    expect(whenToIso("summer 2026")).toBeUndefined();
    expect(whenToIso("2026")).toBeUndefined();
    expect(whenToIso(undefined)).toBeUndefined();
  });
});

describe("<JsonLd> (019)", () => {
  it("renders one ld+json script that parses back to the data", () => {
    const { container } = render(<JsonLd data={{ "@context": "https://schema.org", a: 1 }} />);
    const s = container.querySelectorAll('script[type="application/ld+json"]');
    expect(s).toHaveLength(1);
    expect(JSON.parse(s[0].textContent!)).toEqual({ "@context": "https://schema.org", a: 1 });
  });

  it("escapes < so a value can never close the script tag", () => {
    const { container } = render(<JsonLd data={{ x: "</script><img src=x onerror=1>" }} />);
    const raw = container.querySelector("script")!.innerHTML;
    expect(raw).not.toContain("<");
    expect(JSON.parse(container.querySelector("script")!.textContent!).x).toContain("</script>");
  });
});

describe("page wiring (019)", () => {
  it.each([
    ["app/page.tsx", "siteGraph"],
    ["app/work/[slug]/page.tsx", "articleLd"],
    ["app/methods/[slug]/page.tsx", "articleLd"],
  ])("%s emits its JSON-LD", (file, fn) => {
    const src = readFileSync(file, "utf8");
    expect(src).toContain("<JsonLd");
    expect(src).toContain(fn);
  });
});
