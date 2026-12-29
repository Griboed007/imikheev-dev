# Changes 001–019

Each folder holds one `proposal.md` following the anatomy in
`content/methods/spec-driven-agents.md` §3: Why · What Changes · Impact (incl. what is
NOT touched) · Design · Spec Delta (WHEN/THEN scenarios) · Tasks (TDD-ordered, ending in
a manual Live DoD group) · Notes for the implementer (hard fences).

Execute strictly in order. Archive after the live DoD, then start the next.

Numbering notes: 012 (identity block — portrait, whoami, proof strip) was never opened; it
waits on the portrait asset, and 013 delivered its "name visible" requirement early. 014 was
written after implementation, from an operator-directed live session — the exception, not the
pattern: a proposal normally precedes its code.

015 removes the counter band delivered by 005 (an owner decision to drop the strip; the figures
remain evidenced in the work cards and case pages). It supersedes 005's "Counter band"
requirement; the archived 005 proposal is left as history.

016 closes the mobile hero gap (≤760px only): copy top-aligned, hero height `100svh − 76px`.
It is a deliberate mobile-only deviation from the mockup, which has no mobile hero rule.

017 makes the credential badge always full brightness and adds decorative sparkles around it
(CSS only, hidden under reduced motion). It supersedes 013's "quiet at idle / hover bloom";
013's rule that the mark itself is never filtered, masked or recolored still stands.

018 adds `/llms.txt` (generated from the same sources as the routes; omits email/Instagram) and a
crawler-access guard test. Sitemap and robots, shipped in 011, were audited and left unchanged.

019 adds JSON-LD (WebSite + Person on home, Article on case/method pages) and fixes per-page
metadata: unique descriptions, and case/method pages no longer emit the home page's og:url/og:title.
