/** The ring a society puts around its members' heroes, in the leagues and on their profile. */
import { wornBanner, type Banner } from "./banners";
import type { KidProgress } from "./gameRules";
import { hasNeonRing } from "./rankSociety";
import { hasShadowRing } from "./shadowSociety";
import { hasFireRing } from "./streakSociety";

export type HeroRing = "fire" | "shadow" | "neon";

const SOCIETY_RING: Partial<Record<Banner["source"], HeroRing>> = { streak: "fire", shadow: "shadow", rank: "neon" };

/** With more than one, the ring matches the banner the player is wearing. */
export function heroRing(p: KidProgress, vip: boolean): HeroRing | undefined {
  const rings: HeroRing[] = [];
  if (hasFireRing(p)) rings.push("fire");
  if (hasShadowRing(p, vip)) rings.push("shadow");
  if (hasNeonRing(p)) rings.push("neon");
  const worn = wornBanner(p, vip);
  return rings.find((r) => worn && r === SOCIETY_RING[worn.source]) ?? rings[0];
}
