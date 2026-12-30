/**
 * Banners: the picture behind a player's row in the Shield Leagues.
 * To add one, put its art in assets/images/banners, run `pnpm images` and add it here.
 */
import { levelFromXp } from "./gameData";
import { finishedWorlds, type KidProgress } from "./gameRules";
import { IMAGE_ASSETS } from "./imageAssets";

export interface Banner {
  id: string;
  name: string;
  desc: string;
  img: string;
  /** An emblem that sits between the name and the score. */
  emblem?: string;
  /** "dark" words for pale art, "light" words with an outline for busy art. */
  ink: "dark" | "light";
  /** The society that gives it. Only its members can have it. */
  society: "streak" | "shadow" | "rank";
  /** What it takes: a day streak for the Streak Society, finished worlds for the Shadow Shield Society, a level for the High Rankers. */
  need: number;
}

export const BANNERS: Banner[] = [
  { id: "ember", name: "Ember Banner", desc: "Flames lick the edges of your name in every league.", img: IMAGE_ASSETS.bannerEmber, ink: "dark", society: "streak", need: 10 },
  { id: "inferno", name: "Inferno Banner", desc: "Your whole row is on fire. Everyone will see you coming!", img: IMAGE_ASSETS.bannerInferno, ink: "light", society: "streak", need: 275 },
  {
    id: "shadow",
    name: "Shadow Banner",
    desc: "Black and gold, with the society's own seal. Members only.",
    img: IMAGE_ASSETS.bannerShadow,
    emblem: IMAGE_ASSETS.shadowEmblem,
    ink: "light",
    society: "shadow",
    need: 5,
  },
  { id: "skyline", name: "Skyline Banner", desc: "Neon light climbing to the very top, just like you.", img: IMAGE_ASSETS.bannerSkyline, ink: "light", society: "rank", need: 50 },
];
export const bannersOf = (society: Banner["society"]) => BANNERS.filter((b) => b.society === society);

/** How far a player is towards a banner, in days, worlds or levels. */
export const bannerProgress = (p: KidProgress, b: Banner) =>
  ({ streak: () => p.streak.best, shadow: () => finishedWorlds(p).length, rank: () => levelFromXp(p.xp).level })[b.society]();

/**
 * Streak and High Ranker banners are kept for good. The Shadow Banner has to be unveiled in the
 * vault first (shadowSociety.ts), goes away with V.I.P and comes back with it.
 */
export function ownsBanner(p: KidProgress, b: Banner, vip: boolean) {
  if (bannerProgress(p, b) < b.need) return false;
  if (b.society === "shadow") return vip && !!p.shadowSociety?.opened.includes(b.id);
  return b.society === "streak" ? !!p.streakSociety : !!p.rankSociety;
}

/** The banner this player is showing, if any. */
export const wornBanner = (p: KidProgress, vip: boolean) => BANNERS.find((b) => b.id === p.banner && ownsBanner(p, b, vip));

/** Put a banner on, or take it off with null. */
export function wearBanner(p: KidProgress, id: string | null, vip: boolean): KidProgress {
  const banner = BANNERS.find((b) => b.id === id);
  if (banner && !ownsBanner(p, banner, vip)) return p;
  return { ...p, banner: banner?.id };
}
