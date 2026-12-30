/**
 * The Streak Society: a club for players who have reached a 10-day streak.
 *
 * The doors open at 10 days, and walking in gives the first banner. Every later perk
 * comes from the best streak, so nothing earned is ever taken away. Only the campfire
 * needs a streak that is still burning.
 * Pure functions, like gameRules.ts, and covered by streakSociety.test.ts.
 */
import { bannersOf, wearBanner } from "./banners";
import { STREAK_HEROES } from "./gameData";
import { addFreeze, displayStreak, freezeStatus, MAX_FREEZES, type KidProgress } from "./gameRules";

/* ----- Tunable numbers ----- */

export const JOIN_STREAK = 10;
/** The streak that puts a ring of fire around the player's hero. */
export const FIRE_RING_STREAK = 50;
export const CAMPFIRE_KEYS = 5;

export interface Gift {
  keys?: number;
  freezes?: number;
  boosts?: number;
}

export interface Perk {
  id: string;
  /** The day streak that earns it. */
  days: number;
  title: string;
  text: string;
  /** Gifts wait to be opened. Everything else works by itself. */
  gift?: Gift;
  bannerId?: string;
  heroId?: string;
}

/** The path through the society, shortest streak first. */
export const PERKS: Perk[] = [
  ...bannersOf("streak").map((b) => ({ id: b.id, days: b.need, title: b.name, text: b.desc, bannerId: b.id })),
  ...STREAK_HEROES.map((h) => ({ id: h.id, days: h.unlock!.streak!, title: h.name, text: h.desc, heroId: h.id })),
  { id: "freeze", days: 25, title: "Free streak freeze", text: "It saves your streak if you miss a day.", gift: { freezes: 1 } },
  { id: "ring", days: FIRE_RING_STREAK, title: "Ring of Fire", text: "Flames spin around your hero in the leagues and on your profile." },
  { id: "boosts", days: 75, title: "2 XP boosters", text: "Each one gives you double XP for 15 minutes.", gift: { boosts: 2 } },
  { id: "keys", days: 150, title: "300 Cyber Keys", text: "A big pile of keys to spend in the shop.", gift: { keys: 300 } },
  { id: "treasure", days: 200, title: "Ember treasure", text: "400 Cyber Keys and 2 XP boosters.", gift: { keys: 400, boosts: 2 } },
].sort((a, b) => a.days - b.days);

/* ----- Getting in ----- */

export const isMember = (p: KidProgress) => !!p.streakSociety;
export const doorsOpen = (p: KidProgress) => p.streak.best >= JOIN_STREAK;

/** Walk in. The first banner goes on straight away. */
export function joinSociety(p: KidProgress, today: string): KidProgress {
  if (isMember(p) || !doorsOpen(p)) return p;
  return wearBanner({ ...p, streakSociety: { joined: today, opened: [] } }, bannersOf("streak")[0].id, false);
}

export const hasFireRing = (p: KidProgress) => isMember(p) && p.streak.best >= FIRE_RING_STREAK;

/* ----- Gifts ----- */

export type PerkState = "locked" | "waiting" | "earned";

export function perkState(p: KidProgress, perk: Perk): PerkState {
  if (!isMember(p) || p.streak.best < perk.days) return "locked";
  return perk.gift && !p.streakSociety!.opened.includes(perk.id) ? "waiting" : "earned";
}

/** Open a gift. It stays waiting if the player has no room for the freeze inside. */
export function openGift(p: KidProgress, perkId: string, today: string): { ok: boolean; reason?: string; progress: KidProgress } {
  const perk = PERKS.find((x) => x.id === perkId);
  if (!perk?.gift || perkState(p, perk) !== "waiting") return { ok: false, progress: p };
  const r = takeGift(p, perk.gift, today);
  if (!r.ok) return r;
  return { ok: true, progress: { ...r.progress, streakSociety: { ...p.streakSociety!, opened: [...p.streakSociety!.opened, perk.id] } } };
}

/** Put what's inside a gift in the player's bag, unless there is no room for a freeze. The Shadow Shield Society uses it too. */
export function takeGift(p: KidProgress, { keys = 0, boosts = 0, freezes = 0 }: Gift, today: string): { ok: boolean; reason?: string; progress: KidProgress } {
  if (freezes && freezeStatus(p.streak, today).ready + freezes > MAX_FREEZES)
    return { ok: false, reason: `You're already holding ${MAX_FREEZES} freezes. This one will wait for you.`, progress: p };
  let { streak } = p;
  for (let i = 0; i < freezes; i++) streak = addFreeze(streak, today);
  return { ok: true, progress: { ...p, streak, keys: p.keys + keys, ...(boosts && { boosts: (p.boosts ?? 0) + boosts }) } };
}

/* ----- The campfire: a few keys every day, while the streak is still burning ----- */

/** "out": the streak is under 10 days. "play": nothing passed yet today. */
export type CampfireState = "out" | "play" | "ready" | "done";

export function campfireState(p: KidProgress, today: string): CampfireState {
  if (!isMember(p) || displayStreak(p.streak, today) < JOIN_STREAK) return "out";
  if (p.streakSociety!.warmedOn === today) return "done";
  return p.streak.lastDate === today ? "ready" : "play";
}

export function warmUp(p: KidProgress, today: string): { ok: boolean; progress: KidProgress } {
  if (campfireState(p, today) !== "ready") return { ok: false, progress: p };
  return { ok: true, progress: { ...p, keys: p.keys + CAMPFIRE_KEYS, streakSociety: { ...p.streakSociety!, warmedOn: today } } };
}

/** How many things are waiting inside: the open doors, unopened gifts and today's campfire. */
export function societyWaiting(p: KidProgress, today: string): number {
  if (!isMember(p)) return doorsOpen(p) ? 1 : 0;
  return PERKS.filter((perk) => perkState(p, perk) === "waiting").length + (campfireState(p, today) === "ready" ? 1 : 0);
}

/** What the society has for a player on the exact day a streak gets there. Heroes have a scene of their own. */
export const perkOnDay = (days: number) => PERKS.find((perk) => perk.days === days && !perk.heroId);
