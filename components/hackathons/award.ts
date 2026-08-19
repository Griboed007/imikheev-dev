/**
 * Award constants (013), split out of <AwardRow> so the client-side work cards can import
 * the anchor id without dragging the row component into their bundle.
 */

/** The anchor the geofence-twin work card chips through to. */
export const AWARD_ANCHOR = "award-nebius";
/** Alt text names the issuer and the credential — the badge IS the claim (Spec Delta). */
export const BADGE_ALT = "Nebius Academy — Serverless AI Champion badge";
/** Extension-less base: `.webp` first, `.png` fallback (both 176px @2x of the 88px slot). */
export const BADGE_BASE = "/badges/nebius-serverless-ai-champion";
/** Both names, in the owner's words: the award, and the credential it carries. */
export const AWARD_TEXT = "Awesome Serverless Award · Serverless AI Champion credential";
