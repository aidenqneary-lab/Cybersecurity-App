/**
 * CyberShield Academy — treasure chests and XP boosters.
 *
 * A chest waits after every 4th lesson of a world. It opens once those 4 lessons
 * are passed. Every chest looks blue until it is tapped: what's inside is rolled on
 * the first tap, and the chest may turn orange (rare) or red (legendary) on the way.
 * Pure functions, like gameRules.ts, and covered by chests.test.ts.
 */
import { CHARACTERS, WORLDS, inMainShop, type Character, type Rarity, type World } from "./gameData";
import { isPassed, type KidProgress } from "./gameRules";

export type ChestTier = "common" | "rare" | "legendary";

export type ChestReward = { kind: "keys"; keys: number } | { kind: "boost" } | { kind: "hero"; heroId: string };

export interface OpenedChest {
  tier: ChestTier;
  reward: ChestReward;
  openedOn: string;
}

export interface ChestSpot {
  /** The id of the lesson it comes after. */
  id: string;
  /** That lesson's place in the world's list. */
  after: number;
}

export type ChestState = "locked" | "ready" | "opened";

/* ----- Tunable numbers ----- */

export const CHEST_EVERY = 4;
/** Every number is a chance in 100, except the keys. The test page (/#/chests) can try out others. */
export interface ChestSettings {
  odds: Record<ChestTier, number>;
  /** Smallest and largest number of keys, in steps of 5. */
  keys: Record<ChestTier, [number, number]>;
  /** How often a common chest holds an XP booster instead of keys. */
  booster: number;
  /** How often a rare chest holds an agent. A legendary chest always does. */
  rareAgent: number;
}
export const CHEST_SETTINGS: ChestSettings = {
  odds: { common: 75, rare: 20, legendary: 5 },
  keys: { common: [20, 40], rare: [60, 100], legendary: [250, 300] },
  booster: 50,
  rareAgent: 50,
};
/** Which agents each chest can hold, and how likely each rarity is. Kit and limited heroes never come from chests. */
const HERO_WEIGHTS: Record<ChestTier, Partial<Record<Rarity, number>>> = {
  common: {},
  rare: { rare: 70, epic: 30 },
  legendary: { legendary: 65, mythical: 25, angelic: 10 },
};
export const BOOST_MINUTES = 15;
export const BOOST_TIMES = 2;

/* ----- Where chests are, and whether they open ----- */

export function worldChests(world: World): ChestSpot[] {
  return world.lessons.flatMap((l, i) => ((i + 1) % CHEST_EVERY === 0 ? [{ id: l.id, after: i }] : []));
}

/** The 4 lessons that fill a chest. */
const chestLessons = (world: World, spot: ChestSpot) => world.lessons.slice(spot.after + 1 - CHEST_EVERY, spot.after + 1);

/**
 * How many of a chest's lessons are done. Lessons skipped with a test-out only count
 * once they're practised, or one test would hand over every chest before it.
 */
export function chestProgress(p: KidProgress, world: World, spot: ChestSpot) {
  return chestLessons(world, spot).filter((l) => isPassed(p, l.id) && !p.lessons[l.id].testedOut).length;
}

/** True if some of what's left was skipped with a test-out, so it has to be practised. */
export const chestNeedsPractice = (p: KidProgress, world: World, spot: ChestSpot) =>
  chestLessons(world, spot).some((l) => p.lessons[l.id]?.testedOut);

export function chestState(p: KidProgress, world: World, spot: ChestSpot): ChestState {
  if (p.chests?.[spot.id]) return "opened";
  return chestProgress(p, world, spot) >= CHEST_EVERY ? "ready" : "locked";
}

/* ----- What's inside ----- */

function pickWeighted<T extends string>(weights: [T, number][], rand: () => number): T {
  let n = rand() * weights.reduce((sum, [, w]) => sum + w, 0);
  for (const [name, w] of weights) if ((n -= w) < 0) return name;
  return weights[weights.length - 1][0];
}

function rollKeys(tier: ChestTier, rand: () => number, settings: ChestSettings): ChestReward {
  const [min, max] = settings.keys[tier];
  return { kind: "keys", keys: min + 5 * Math.floor(rand() * (Math.max(0, max - min) / 5 + 1)) };
}

/** An agent this player doesn't have yet, or null if they have all that this chest can hold. */
function rollHero(p: KidProgress, tier: ChestTier, rand: () => number): Character | null {
  const left = CHARACTERS.filter((c) => inMainShop(c) && !p.ownedCharacters.includes(c.id));
  const weights = (Object.entries(HERO_WEIGHTS[tier]) as [Rarity, number][]).filter(([r]) => left.some((c) => c.rarity === r));
  if (!weights.length) return null;
  const rarity = pickWeighted(weights, rand);
  const pool = left.filter((c) => c.rarity === rarity);
  return pool[Math.floor(rand() * pool.length)];
}

/** What a chest of this colour holds. */
export function rollReward(p: KidProgress, tier: ChestTier, rand: () => number = Math.random, settings = CHEST_SETTINGS): ChestReward {
  if (tier === "common") return rand() * 100 < settings.booster ? { kind: "boost" } : rollKeys(tier, rand, settings);
  const hero = tier === "legendary" || rand() * 100 < settings.rareAgent ? rollHero(p, tier, rand) : null;
  return hero ? { kind: "hero", heroId: hero.id } : rollKeys(tier, rand, settings);
}

export function rollChest(p: KidProgress, rand: () => number = Math.random, settings = CHEST_SETTINGS): { tier: ChestTier; reward: ChestReward } {
  const tier = pickWeighted(Object.entries(settings.odds) as [ChestTier, number][], rand);
  return { tier, reward: rollReward(p, tier, rand, settings) };
}

/** Open a chest and add its reward. Null if it isn't ready, or was opened before. */
export function openChest(
  p: KidProgress,
  chestId: string,
  today: string,
  rand: () => number = Math.random,
): { progress: KidProgress; opened: OpenedChest } | null {
  const world = WORLDS.find((w) => w.lessons.some((l) => l.id === chestId));
  const spot = world && worldChests(world).find((s) => s.id === chestId);
  if (!world || !spot || chestState(p, world, spot) !== "ready") return null;
  const opened: OpenedChest = { ...rollChest(p, rand), openedOn: today };
  const next: KidProgress = { ...p, chests: { ...p.chests, [chestId]: opened } };
  const { reward } = opened;
  if (reward.kind === "keys") next.keys += reward.keys;
  else if (reward.kind === "boost") next.boosts = (p.boosts ?? 0) + 1;
  else next.ownedCharacters = [...p.ownedCharacters, reward.heroId];
  return { progress: next, opened };
}

/* ----- XP boosters ----- */

const BOOST_MS = BOOST_MINUTES * 60_000;

/** Milliseconds left on the running booster, 0 if there is none. */
export const boostLeft = (p: KidProgress, now: number) => Math.max(0, (p.boostUntil ?? 0) - now);

/** Drink a saved booster. If one is already running, this adds its time on the end. */
export function startBoost(p: KidProgress, now: number): KidProgress {
  if (!p.boosts) return p;
  return { ...p, boosts: p.boosts - 1, boostUntil: now + boostLeft(p, now) + BOOST_MS };
}

/** A lesson counts as boosted if the booster was running at any point during it, so time never runs out mid-lesson. */
export const boostedRun = (p: KidProgress, seconds: number, now: number) => (p.boostUntil ?? 0) > now - seconds * 1000;

/** 14:05 */
export function clock(ms: number) {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
