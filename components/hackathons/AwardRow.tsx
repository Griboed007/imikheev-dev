import { Ext } from "@/components/primitives/Ext";
import { links } from "@/lib/links";
import { AWARD_ANCHOR, AWARD_TEXT, BADGE_ALT, BADGE_BASE } from "./award";

export { AWARD_ANCHOR, AWARD_TEXT, BADGE_ALT, BADGE_BASE };

/** Sparkle count (017). Positions + stagger live in CSS (`.award-spark:nth-child(n)`). */
const SPARKS = 5;

/**
 * The official credential, served exactly as issued: no recolor, no mask, no palette
 * adaptation (013 §Design — a credential's recognizability is its verification value). Since
 * 017 it is ALWAYS at full brightness (the 013 idle dimming + hover bloom are gone) and gives
 * off a few small sparkles. The sparkles are decorative SIBLINGS of the image — nothing is
 * ever applied to the mark itself — and are hidden under reduced motion.
 */
function Badge() {
  return (
    <span className="award-badge-wrap">
      <picture className="award-badge">
        <source srcSet={`${BADGE_BASE}.webp`} type="image/webp" />
        {/* A plain <img>, deliberately: a third-party mark ships byte-stable from /public —
            the WebP+PNG pair is pre-optimized in the repo, and next/image would re-encode it
            and cannot express the <picture> fallback. */}
        <img
          src={`${BADGE_BASE}.png`}
          alt={BADGE_ALT}
          width={88}
          height={88}
          loading="lazy"
          decoding="async"
        />
      </picture>
      <span className="award-sparkles" aria-hidden="true">
        {Array.from({ length: SPARKS }, (_, i) => (
          <i className="award-spark" key={i} />
        ))}
      </span>
    </span>
  );
}

/**
 * Award row inside the Nebius hackathon card (013). One anchor wraps BOTH badge and text
 * when the Credly URL exists — one link, one focus stop. When `credly` is null the same
 * markup renders link-free: no dead anchor is emitted
 * (Spec Delta: "the claim becomes traceable when the link exists").
 */
export function AwardRow({ credly = links.credlyBadge }: { credly?: string | null }) {
  const body = (
    <>
      <Badge />
      <span className="award-text">{AWARD_TEXT}</span>
    </>
  );

  return (
    <div id={AWARD_ANCHOR} className="award-row">
      {credly ? (
        <Ext href={credly} className="award-link">
          {body}
        </Ext>
      ) : (
        <div className="award-link">{body}</div>
      )}
    </div>
  );
}
