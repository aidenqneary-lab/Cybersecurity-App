/**
 * The High Rankers Society: a tower where every level is a floor, and the lift opens at level 50.
 *
 * Perks come from the player's level, up to Zenith on the roof at level 100. Levels never go
 * down, so members are in for good. There is also a climb to finish every week.
 * Pure functions, like gameRules.ts, and covered by rankSociety.test.ts.
 */
import { bannersOf, wearBanner } from "./banners";
import { CHARACTERS, levelFromXp } from "./gameData";
import { weekKey, weeklyXp, type KidProgress } from "./gameRules";
import { takeGift, type Gift } from "./streakSociety";

/* ----- Tunable numbers ----- */

export const JOIN_LEVEL = 50;
export const NEON_RING_LEVEL = 60;
export const TITLE_LEVEL = 65;
/** The hero on the roof. The level it takes is `unlock.level` in CHARACTERS. */
export const RANK_HERO = CHARACTERS.find((c) => c.id === "zenith")!;
/** The weekly climb: XP to earn this week, and the keys for getting there. */
export const CLIMB = [
  { xp: 50, keys: 10 },
  { xp: 100, keys: 20 },
  { xp: 200, keys: 40 },
];
/** What a member can be called on their profile. Picked from this list, never typed. */
export const TITLES = ["Top Agent", "Phish Fighter", "Firewall Boss", "Bug Crusher", "Code Cracker", "Password Pro", "Virus Stomper", "Net Ninja"];

export interface RankPerk {
  id: string;
  level: number;
  title: string;
  text: string;
  /** Gifts wait to be opened. Everything else works by itself, except the hero, who waits to be met. */
  gift?: Gift;
  bannerId?: string;
  heroId?: string;
}

/** The floors of the tower with something on them, lowest first. */
export const RANK_PERKS: RankPerk[] = [
  ...bannersOf("rank").map((b) => ({ id: b.id, level: b.need, title: b.name, text: b.desc, bannerId: b.id })),
  { id: "locker", level: 55, title: "Locker room", text: "Your own locker, with 200 Cyber Keys inside.", gift: { keys: 200 } },
  { id: "ring", level: NEON_RING_LEVEL, title: "Neon Ring", text: "A ring of neon light spins around your hero in the leagues and on your profile." },
  { id: "title", level: TITLE_LEVEL, title: "Name plate", text: "Pick a title for your profile, like Firewall Boss or Net Ninja." },
  { id: "workshop", level: 70, title: "Workshop", text: "3 XP boosters to speed up your climb.", gift: { boosts: 3 } },
  { id: "freezer", level: 80, title: "Freezer floor", text: "A streak freeze and 300 Cyber Keys. Brrr!", gift: { freezes: 1, keys: 300 } },
  { id: "treasure", level: 90, title: "Treasure floor", text: "750 Cyber Keys and 3 XP boosters.", gift: { keys: 750, boosts: 3 } },
  { id: "hero", level: RANK_HERO.unlock!.level!, title: RANK_HERO.name, text: "The hero on the roof. Get to the top and Zenith joins your team.", heroId: RANK_HERO.id },
].sort((a, b) => a.level - b.level);

const levelOf = (p: KidProgress) => levelFromXp(p.xp).level;

/* ----- Getting in ----- */

export const liftOpen = (p: KidProgress) => levelOf(p) >= JOIN_LEVEL;
export const isRanker = (p: KidProgress) => !!p.rankSociety;

/** Ride up. The first banner goes straight on. */
export function joinRankers(p: KidProgress, today: string): KidProgress {
  if (isRanker(p) || !liftOpen(p)) return p;
  return wearBanner({ ...p, rankSociety: { joined: today, opened: [] } }, bannersOf("rank")[0].id, false);
}

/* ----- Perks ----- */

export type RankPerkState = "locked" | "waiting" | "earned";

export function rankPerkState(p: KidProgress, perk: RankPerk): RankPerkState {
  if (!isRanker(p) || levelOf(p) < perk.level) return "locked";
  if (perk.heroId) return p.ownedCharacters.includes(perk.heroId) ? "earned" : "waiting";
  return perk.gift && !p.rankSociety!.opened.includes(perk.id) ? "waiting" : "earned";
}

/** Open a gift. It stays waiting if the player has no room for the freeze inside. The hero comes from unlockCharacter instead. */
export function openRankGift(p: KidProgress, perkId: string, today: string): { ok: boolean; reason?: string; progress: KidProgress } {
  const perk = RANK_PERKS.find((x) => x.id === perkId);
  if (!perk?.gift || rankPerkState(p, perk) !== "waiting") return { ok: false, progress: p };
  const r = takeGift(p, perk.gift, today);
  if (!r.ok) return r;
  return { ok: true, progress: { ...r.progress, rankSociety: { ...p.rankSociety!, opened: [...p.rankSociety!.opened, perk.id] } } };
}

export const hasNeonRing = (p: KidProgress) => isRanker(p) && levelOf(p) >= NEON_RING_LEVEL;

/* ----- Titles ----- */

export const canPickTitle = (p: KidProgress) => isRanker(p) && levelOf(p) >= TITLE_LEVEL;

/** Use a title, or go back to plain Cyber Agent with null. */
export function pickTitle(p: KidProgress, title: string | null): KidProgress {
  if (!canPickTitle(p) || (title && !TITLES.includes(title))) return p;
  return { ...p, rankSociety: { ...p.rankSociety!, title: title ?? undefined } };
}

/** What the profile calls this player. */
export const agentTitle = (p: KidProgress) => (canPickTitle(p) && p.rankSociety!.title) || "Cyber Agent";

/* ----- The weekly climb ----- */

/** This week's XP, and each step of the climb. */
export function weeklyClimb(p: KidProgress, today: string) {
  const week = weekKey(today);
  const xp = weeklyXp(p, week);
  const claimed = p.rankSociety?.climb?.week === week ? p.rankSociety.climb.claimed : 0;
  const steps = CLIMB.map((s, i) => ({ ...s, state: i < claimed ? ("claimed" as const) : xp >= s.xp ? ("ready" as const) : ("ahead" as const) }));
  const ready = steps.filter((s) => s.state === "ready");
  return { week, xp, steps, readyKeys: ready.reduce((n, s) => n + s.keys, 0), readyCount: ready.length };
}

/** Collect the keys for every step reached and not yet claimed. */
export function claimClimb(p: KidProgress, today: string): { ok: boolean; keys: number; progress: KidProgress } {
  const { week, steps, readyKeys } = weeklyClimb(p, today);
  if (!isRanker(p) || !readyKeys) return { ok: false, keys: 0, progress: p };
  const claimed = steps.filter((s) => s.state !== "ahead").length;
  return { ok: true, keys: readyKeys, progress: { ...p, keys: p.keys + readyKeys, rankSociety: { ...p.rankSociety!, climb: { week, claimed } } } };
}

/* ----- News ----- */

/** How many things are waiting: the open lift, gifts, the hero and this week's climb. */
export function rankWaiting(p: KidProgress, today: string): number {
  if (!isRanker(p)) return liftOpen(p) ? 1 : 0;
  return RANK_PERKS.filter((perk) => rankPerkState(p, perk) === "waiting").length + (weeklyClimb(p, today).readyCount ? 1 : 0);
}

/** What going up a level just opened, if anything. */
export function rankNews(before: KidProgress, after: KidProgress): { title: string; text: string } | undefined {
  const [from, to] = [levelOf(before), levelOf(after)];
  if (to <= from) return;
  const passed = (level: number) => from < level && level <= to;
  if (!isRanker(after))
    return passed(JOIN_LEVEL) ? { title: `Level ${JOIN_LEVEL}! The lift is open`, text: "The High Rankers Society is waiting for you." } : undefined;
  const perk = RANK_PERKS.findLast((x) => passed(x.level));
  return perk && { title: `Floor ${perk.level}: ${perk.title}`, text: perk.gift || perk.heroId ? "It's waiting for you in the High Rankers Society." : perk.text };
}
