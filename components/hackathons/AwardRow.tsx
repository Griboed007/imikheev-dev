import { Ext } from "@/components/primitives/Ext";
import { links } from "@/lib/links";
import { AWARD_ANCHOR, AWARD_TEXT, BADGE_ALT, BADGE_BASE } from "./award";

export { AWARD_ANCHOR, AWARD_TEXT, BADGE_ALT, BADGE_BASE };

/**
 * The official credential, served exactly as issued: no recolor, no mask, no palette
 * adaptation (013 §Design — a credential's recognizability is its verification value). The
 * quiet idle state is a CSS *filter* on `.award-badge img`, not an animation, so reduced
 * motion simply clears it and the badge stands in full official color, statically.
 */
function Badge() {
  return (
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
  );
}

/**
 * Award row inside the Nebius hackathon card (013). One anchor wraps BOTH badge and text
 * when the Credly URL exists — one link, one focus stop, and hovering either end blooms the
 * badge. When `credly` is null the same markup renders link-free: no dead anchor is emitted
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
