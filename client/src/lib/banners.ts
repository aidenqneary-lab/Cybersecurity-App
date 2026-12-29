/**
 * Banners: the picture behind a player's row in the Shield Leagues.
 * To add one, put its art in assets/images/banners, run `pnpm images` and add it here.
 */
import type { KidProgress } from "./gameRules";
import { IMAGE_ASSETS } from "./imageAssets";

export interface Banner {
  id: string;
  name: string;
  desc: string;
  img: string;
  /** "dark" words for pale art, "light" words with an outline for busy art. */
  ink: "dark" | "light";
  /** The day streak that earns it, for members of the Streak Society. */
  streak: number;
}

export const BANNERS: Banner[] = [
  { id: "ember", name: "Ember Banner", desc: "Flames lick the edges of your name in every league.", img: IMAGE_ASSETS.bannerEmber, ink: "dark", streak: 10 },
  { id: "inferno", name: "Inferno Banner", desc: "Your whole row is on fire. Everyone will see you coming!", img: IMAGE_ASSETS.bannerInferno, ink: "light", streak: 275 },
];

/** Once earned, a banner is kept, even if the streak ends. */
export const ownsBanner = (p: KidProgress, b: Banner) => !!p.streakSociety && p.streak.best >= b.streak;

/** The banner this player is showing, if any. */
export const wornBanner = (p: KidProgress) => BANNERS.find((b) => b.id === p.banner && ownsBanner(p, b));

/** Put a banner on, or take it off with null. */
export function wearBanner(p: KidProgress, id: string | null): KidProgress {
  const banner = BANNERS.find((b) => b.id === id);
  if (banner && !ownsBanner(p, banner)) return p;
  return { ...p, banner: banner?.id };
}
