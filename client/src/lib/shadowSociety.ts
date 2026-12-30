/**
 * The Shadow Shield Society: V.I.P agents only.
 *
 * A V.I.P pass opens the vault. Inside, perks come from finishing worlds (called modules in
 * the teacher portal), and there is a secret message to crack every day. When V.I.P ends the
 * vault closes, but the codename, gifts and progress are all still there if it comes back.
 * Every function takes `vip`, whether the plan is running now.
 * Pure functions, like gameRules.ts, and covered by shadowSociety.test.ts.
 */
import { bannersOf, wearBanner, wornBanner } from "./banners";
import { finishedWorlds, type KidProgress } from "./gameRules";
import { secretMessage } from "./secretMessages";
import { hasFireRing, takeGift, type Gift } from "./streakSociety";

/* ----- Tunable numbers ----- */

export const MESSAGE_KEYS = 10;
/** The finished worlds that put a golden ring around the player's hero, and that turn their card gold. */
export const SHADOW_RING_WORLDS = 3;
export const GOLD_CARD_WORLDS = 12;

export interface ShadowPerk {
  id: string;
  /** Finished worlds it takes. */
  worlds: number;
  title: string;
  text: string;
  /** Gifts and banners wait to be opened. Everything else works by itself. */
  gift?: Gift;
  bannerId?: string;
}

/** The way up through the society, fewest worlds first. */
export const SHADOW_PERKS: ShadowPerk[] = [
  { id: "drop", worlds: 1, title: "Gadget drop", text: "2 XP boosters, left for you in the dark.", gift: { boosts: 2 } },
  { id: "stash", worlds: 2, title: "Hidden stash", text: "150 Cyber Keys that nobody else knows about.", gift: { keys: 150 } },
  { id: "ring", worlds: SHADOW_RING_WORLDS, title: "Shadow Ring", text: "A golden ring turns around your hero in the leagues and on your profile." },
  ...bannersOf("shadow").map((b) => ({ id: b.id, worlds: b.need, title: b.name, text: b.desc, bannerId: b.id })),
  { id: "cover", worlds: 7, title: "Deep cover", text: "A streak freeze and 200 Cyber Keys.", gift: { freezes: 1, keys: 200 } },
  { id: "arsenal", worlds: 9, title: "Secret arsenal", text: "3 XP boosters and 300 Cyber Keys.", gift: { boosts: 3, keys: 300 } },
  { id: "gold", worlds: GOLD_CARD_WORLDS, title: "Solid gold card", text: "Your member card turns to gold, with 1,000 Cyber Keys behind it.", gift: { keys: 1000 } },
].sort((a, b) => a.worlds - b.worlds);

/* ----- Rank ----- */

const RANKS: [number, string][] = [[12, "Shadow Master"], [8, "Shadow Elite"], [5, "Shadow Agent"], [2, "Operative"], [0, "Initiate"]];
export const shadowRank = (p: KidProgress) => RANKS.find(([n]) => finishedWorlds(p).length >= n)![1];

/* ----- Getting in ----- */

const FIRST = ["Midnight", "Silent", "Golden", "Phantom", "Obsidian", "Hidden", "Velvet", "Starless", "Lunar", "Gilded", "Whisper", "Secret"];
const LAST = ["Raven", "Panther", "Comet", "Lynx", "Falcon", "Sparrow", "Jaguar", "Moth", "Cipher", "Wolf", "Lantern", "Compass"];
const pick = (words: string[], rand: () => number) => words[Math.floor(rand() * words.length)];

export const isInside = (p: KidProgress, vip: boolean) => vip && !!p.shadowSociety;

/** Scan the pass. The codename is given once and kept. */
export function joinShadow(p: KidProgress, vip: boolean, today: string, rand: () => number = Math.random): KidProgress {
  if (!vip || p.shadowSociety) return p;
  return { ...p, shadowSociety: { joined: today, codename: `${pick(FIRST, rand)} ${pick(LAST, rand)}`, opened: [] } };
}

/* ----- Perks ----- */

export type ShadowPerkState = "locked" | "waiting" | "earned";

export function shadowPerkState(p: KidProgress, vip: boolean, perk: ShadowPerk): ShadowPerkState {
  if (!isInside(p, vip) || finishedWorlds(p).length < perk.worlds) return "locked";
  return (perk.gift || perk.bannerId) && !p.shadowSociety!.opened.includes(perk.id) ? "waiting" : "earned";
}

/** Open a gift, or unveil a banner, which goes straight on. A gift stays waiting if there is no room for the freeze inside. */
export function openShadowGift(p: KidProgress, vip: boolean, perkId: string, today: string): { ok: boolean; reason?: string; progress: KidProgress } {
  const perk = SHADOW_PERKS.find((x) => x.id === perkId);
  if (!perk || shadowPerkState(p, vip, perk) !== "waiting") return { ok: false, progress: p };
  const r = takeGift(p, perk.gift ?? {}, today);
  if (!r.ok) return r;
  const next = { ...r.progress, shadowSociety: { ...p.shadowSociety!, opened: [...p.shadowSociety!.opened, perk.id] } };
  return { ok: true, progress: perk.bannerId ? wearBanner(next, perk.bannerId, vip) : next };
}

/** What finishing one more world just earned, if anything. */
export function newShadowPerk(before: KidProgress, after: KidProgress, vip: boolean) {
  const [from, to] = [finishedWorlds(before).length, finishedWorlds(after).length];
  return isInside(after, vip) ? SHADOW_PERKS.findLast((perk) => perk.worlds > from && perk.worlds <= to) : undefined;
}

/* ----- The ring around the hero ----- */

export type HeroRing = "fire" | "shadow";

/** The fire ring comes from the Streak Society. With both, the Shadow Banner brings out the golden one. */
export function heroRing(p: KidProgress, vip: boolean): HeroRing | undefined {
  const fire = hasFireRing(p);
  const shadow = isInside(p, vip) && finishedWorlds(p).length >= SHADOW_RING_WORLDS;
  if (fire && shadow) return wornBanner(p, vip)?.society === "shadow" ? "shadow" : "fire";
  return fire ? "fire" : shadow ? "shadow" : undefined;
}

/* ----- The secret message ----- */

export const messageCracked = (p: KidProgress, today: string) => p.shadowSociety?.crackedOn === today;

/** Try a dial setting on today's message. The keys come once a day. */
export function crackMessage(p: KidProgress, vip: boolean, dial: number, today: string): { ok: boolean; progress: KidProgress } {
  if (!isInside(p, vip) || messageCracked(p, today) || dial !== secretMessage(today).shift) return { ok: false, progress: p };
  return { ok: true, progress: { ...p, keys: p.keys + MESSAGE_KEYS, shadowSociety: { ...p.shadowSociety!, crackedOn: today } } };
}

/** How many things are waiting: the vault itself, unopened gifts and today's message. */
export function shadowWaiting(p: KidProgress, vip: boolean, today: string): number {
  if (!vip) return 0;
  if (!p.shadowSociety) return 1;
  return SHADOW_PERKS.filter((perk) => shadowPerkState(p, vip, perk) === "waiting").length + (messageCracked(p, today) ? 0 : 1);
}
