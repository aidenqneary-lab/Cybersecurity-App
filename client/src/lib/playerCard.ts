/**
 * What other people see of a player: their profile, in a form small enough to send. It has an
 * agent's game results and nothing else: no real name, class, answers or history of when they played.
 *
 * Cards from other devices could hold anything, so readCard rebuilds each one from scratch.
 * Pure functions, covered by playerCard.test.ts.
 */
import { BANNERS, wornBanner, type Banner } from "./banners";
import { BADGES, CHARACTERS, LEAGUES, WORLDS } from "./gameData";
import { addDays, isPassed, type KidProgress, type Podiums } from "./gameRules";
import { heroRing, type HeroRing } from "./heroRing";
import { JOIN_LEVEL, TITLES, agentTitle, isRanker } from "./rankSociety";
import { isInside } from "./shadowSociety";
import type { Family, KidProfile } from "./storage";
import { JOIN_STREAK, isMember } from "./streakSociety";
import { isVip } from "./vip";

export interface PlayerCard {
  hero: string;
  title: string;
  xp: number;
  /** Which of LEAGUES they are in. */
  league: number;
  /** `until` is the last day the streak holds if they don't play again. Null once they have none. */
  streak: { count: number; best: number; until: string | null };
  podiums: Podiums;
  badges: string[];
  /** Lessons passed in each module that has been started. */
  modules: Record<string, number>;
  pages: PageId[];
  banner?: string;
  ring?: HeroRing;
}

/* ----- Pages that have to be unlocked ----- */

export type PageId = "streak" | "shadow" | "rank" | "practice" | "stats";

/** `how` is what it takes, for a page that is still locked. */
export const SECRET_PAGES: { id: PageId; name: string; how: string; open: (p: KidProgress, vip: boolean) => boolean }[] = [
  { id: "streak", name: "Streak Society", how: `Needs a ${JOIN_STREAK}-day streak`, open: isMember },
  { id: "rank", name: "High Rankers Society", how: `Needs level ${JOIN_LEVEL}`, open: isRanker },
  { id: "shadow", name: "Shadow Shield Society", how: "Needs V.I.P", open: isInside },
  { id: "practice", name: "Smart Practice", how: "Needs V.I.P", open: (_p, vip) => vip },
  { id: "stats", name: "V.I.P Stats Review", how: "Needs V.I.P", open: (_p, vip) => vip },
];

/* ----- Students ----- */

/** Anyone in a class, whether they joined with a code or play on a teacher's device. They only follow classmates, and only classmates follow them. */
export const isStudent = (family: Family | null, kid: KidProfile) => family?.role === "teacher" || !!kid.joined;

/* ----- Making and reading cards ----- */

export function cardOf(p: KidProgress, vip: boolean): PlayerCard {
  const { count, best, lastDate, freezes } = p.streak;
  return {
    hero: p.selectedCharacter,
    title: agentTitle(p),
    xp: p.xp,
    league: p.league.index,
    streak: { count, best, until: lastDate && addDays(lastDate, 1 + freezes) },
    podiums: p.league.podiums ?? [0, 0, 0],
    badges: p.badges,
    modules: Object.fromEntries(WORLDS.map((w) => [w.id, w.lessons.filter((l) => isPassed(p, l.id)).length] as const).filter(([, n]) => n)),
    pages: SECRET_PAGES.filter((s) => s.open(p, vip)).map((s) => s.id),
    banner: wornBanner(p, vip)?.id,
    ring: heroRing(p, vip),
  };
}

const RINGS: HeroRing[] = ["fire", "shadow", "neon"];
const obj = (v: unknown) => (typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const num = (v: unknown, max: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(0, Math.round(v))) : 0);
const isDay = (v: unknown): v is string => typeof v === "string" && /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v);
/** The ones from `known` that are in `v`, in our own order, so nothing unknown or repeated gets through. */
const known = <T extends string>(v: unknown, ids: T[]) => ids.filter((id) => Array.isArray(v) && v.includes(id));

export function readCard(v: unknown): PlayerCard {
  const c = obj(v);
  const streak = obj(c.streak);
  const podiums = Array.isArray(c.podiums) ? c.podiums : [];
  const modules = obj(c.modules);
  return {
    hero: CHARACTERS.find((x) => x.id === c.hero)?.id ?? CHARACTERS[0].id,
    title: TITLES.find((t) => t === c.title) ?? "Cyber Agent",
    xp: num(c.xp, 1e6),
    league: num(c.league, LEAGUES.length - 1),
    streak: { count: num(streak.count, 9999), best: num(streak.best, 9999), until: isDay(streak.until) ? streak.until : null },
    podiums: [num(podiums[0], 9999), num(podiums[1], 9999), num(podiums[2], 9999)],
    badges: known(c.badges, BADGES.map((b) => b.id)),
    modules: Object.fromEntries(WORLDS.map((w) => [w.id, num(modules[w.id], w.lessons.length)] as const).filter(([, n]) => n)),
    pages: known(c.pages, SECRET_PAGES.map((s) => s.id)),
    banner: BANNERS.find((b) => b.id === c.banner)?.id,
    ring: RINGS.find((r) => r === c.ring),
  };
}

/* ----- Showing them ----- */

/** The streak today: a card may have been sent days ago. */
export const cardStreak = (c: PlayerCard, today: string) => (c.streak.until && c.streak.until >= today ? c.streak.count : 0);
export const cardHero = (c: PlayerCard) => CHARACTERS.find((x) => x.id === c.hero) ?? CHARACTERS[0];
export const cardTop3 = (c: PlayerCard) => c.podiums[0] + c.podiums[1] + c.podiums[2];
export const cardBanner = (c: PlayerCard): Banner | undefined => BANNERS.find((b) => b.id === c.banner);

/** What earns each statistic its special background. The streak's is for Streak Society members. */
export const STAR_XP = 5000;
export const STAR_TOP3 = 10;
export const specialStats = (c: PlayerCard) => ({ streak: c.pages.includes("streak"), xp: c.xp >= STAR_XP, top3: cardTop3(c) >= STAR_TOP3 });

/* ----- Players from the server ----- */

export interface SeenPlayer {
  agent: string;
  card: PlayerCard;
  /** I follow them. */
  following: boolean;
  followsMe: boolean;
}

/** Everyone else in a class that shares the teacher's device. Students on their own devices can't be followed from here. */
export function localClassmates(family: Family | null, me: KidProfile): SeenPlayer[] {
  if (family?.role !== "teacher") return [];
  return family.kids
    .filter((k) => k.id !== me.id && !k.remote)
    .map((k) => ({
      agent: k.username,
      card: cardOf(k.progress, isVip(family, k.id)),
      following: !!me.following?.includes(k.id),
      followsMe: !!k.following?.includes(me.id),
    }))
    .sort((a, b) => a.agent.localeCompare(b.agent));
}

export function readPlayer(v: unknown): SeenPlayer {
  const p = obj(v);
  return { agent: String(p.agent ?? ""), card: readCard(p.card), following: p.following === true, followsMe: p.followsMe === true };
}
export const readPlayers = (v: unknown) => (Array.isArray(v) ? v.map(readPlayer) : []);
