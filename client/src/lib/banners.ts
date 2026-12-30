/**
 * Banners: the picture behind a player's row in the Shield Leagues.
 * To add one, put its art in assets/images/banners, run `pnpm images` and add it here.
 */
import { LEAGUES, levelFromXp } from "./gameData";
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
  /** Where it comes from: the shop, winning the top league, or a society, whose members are the only ones who can have it. */
  source: "shop" | "league" | "streak" | "shadow" | "rank";
  /**
   * What it takes: Cyber Keys in the shop, the league to win (counted from 1), a day streak for the
   * Streak Society, finished worlds for the Shadow Shield Society or a level for the High Rankers.
   */
  need: number;
}

export const BANNERS: Banner[] = [
  { id: "binary", name: "Binary Banner", desc: "Glowing ones and zeros, the secret language of every computer.", img: IMAGE_ASSETS.bannerBinary, ink: "light", source: "shop", need: 500 },
  {
    id: "ultimate",
    name: "Ultimate Banner",
    desc: "Black and gold circuits. Only winners of the Ultimate League have it.",
    img: IMAGE_ASSETS.bannerUltimate,
    ink: "light",
    source: "league",
    need: LEAGUES.length,
  },
  { id: "ember", name: "Ember Banner", desc: "Flames lick the edges of your name in every league.", img: IMAGE_ASSETS.bannerEmber, ink: "dark", source: "streak", need: 10 },
  { id: "inferno", name: "Inferno Banner", desc: "Your whole row is on fire. Everyone will see you coming!", img: IMAGE_ASSETS.bannerInferno, ink: "light", source: "streak", need: 275 },
  {
    id: "shadow",
    name: "Shadow Banner",
    desc: "Black and gold, with the society's own seal. Members only.",
    img: IMAGE_ASSETS.bannerShadow,
    emblem: IMAGE_ASSETS.shadowEmblem,
    ink: "light",
    source: "shadow",
    need: 5,
  },
  { id: "skyline", name: "Skyline Banner", desc: "Neon light climbing to the very top, just like you.", img: IMAGE_ASSETS.bannerSkyline, ink: "light", source: "rank", need: 50 },
];
export const bannersOf = (source: Banner["source"]) => BANNERS.filter((b) => b.source === source);

/** How far a player is towards a banner, in keys, leagues, days, worlds or levels. */
export const bannerProgress = (p: KidProgress, b: Banner) =>
  ({ shop: () => p.keys, league: () => p.league.index + 1, streak: () => p.streak.best, shadow: () => finishedWorlds(p).length, rank: () => levelFromXp(p.xp).level })[b.source]();

/**
 * Bought and won banners are kept for good, whatever happens to the keys or the league after.
 * Streak and High Ranker banners are kept for good. The Shadow Banner has to be unveiled in the
 * vault first (shadowSociety.ts), goes away with V.I.P and comes back with it.
 */
export function ownsBanner(p: KidProgress, b: Banner, vip: boolean) {
  if (b.source === "shop" || b.source === "league") return !!p.banners?.includes(b.id);
  if (bannerProgress(p, b) < b.need) return false;
  if (b.source === "shadow") return vip && !!p.shadowSociety?.opened.includes(b.id);
  return b.source === "streak" ? !!p.streakSociety : !!p.rankSociety;
}

/** The banner this player is showing, if any. */
export const wornBanner = (p: KidProgress, vip: boolean) => BANNERS.find((b) => b.id === p.banner && ownsBanner(p, b, vip));

/** Put a banner on, or take it off with null. */
export function wearBanner(p: KidProgress, id: string | null, vip: boolean): KidProgress {
  const banner = BANNERS.find((b) => b.id === id);
  if (banner && !ownsBanner(p, banner, vip)) return p;
  return { ...p, banner: banner?.id };
}

/** Add a banner to the player's collection and put it on. */
const collect = (p: KidProgress, id: string): KidProgress => ({ ...p, banners: [...(p.banners ?? []), id], banner: id });

/** Swap keys for a banner from the shop. */
export function buyBanner(p: KidProgress, id: string): { ok: boolean; reason?: string; progress: KidProgress } {
  const banner = BANNERS.find((b) => b.id === id && b.source === "shop");
  if (!banner || p.banners?.includes(id)) return { ok: false, progress: p };
  if (p.keys < banner.need) return { ok: false, reason: `You need ${banner.need - p.keys} more Cyber Keys!`, progress: p };
  return { ok: true, progress: { ...collect(p, id), keys: p.keys - banner.need } };
}

/** The prize for finishing a week first in the top league. Winning again changes nothing. */
export function awardLeagueBanner(p: KidProgress): { banner?: Banner; progress: KidProgress } {
  const banner = bannersOf("league").find((b) => !p.banners?.includes(b.id));
  return banner ? { banner, progress: collect(p, banner.id) } : { progress: p };
}
