/**
 * What the day-streak screens show. The rules that change a streak are updateStreak and
 * finishRun in gameRules.ts; this file only reads one.
 */
import { STREAK_HEROES, type Character } from "./gameData";
import { addDays, daysBetween, displayStreak, freezeStatus, type KidProgress, type StreakState } from "./gameRules";
import { JOIN_STREAK, perkOnDay } from "./streakSociety";

export interface StreakDay {
  date: string;
  /** "open" is today, before anything has been passed. */
  state: "done" | "frozen" | "missed" | "open";
}

/** The last 7 days, ending today. */
export function streakWeek(p: Pick<KidProgress, "streak" | "activity">, today: string): StreakDay[] {
  const { lastDate, frozen = [] } = p.streak;
  const played = new Set(p.activity.filter((a) => a.passed && a.kind !== "mission").map((a) => a.date));
  if (lastDate) played.add(lastDate);
  const alive = displayStreak(p.streak, today) > 0;
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(today, i - 6);
    // Freezes are only spent on the next pass, but the days they cover are already safe.
    const covered = alive && !!lastDate && date > lastDate && date < today;
    const state = played.has(date) ? "done" : frozen.includes(date) || covered ? "frozen" : date === today ? "open" : "missed";
    return { date, state };
  });
}

/** "We", "Th"… for a date. */
export const dayName = (date: string) => ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"][(((daysBetween("2026-01-04", date) % 7) + 7) % 7)];

export const playedToday = (s: StreakState, today: string) => s.lastDate === today;

/** The next hero a streak can earn, and how many more days it takes. */
export function nextStreakHero(p: KidProgress, today: string): { hero: Character; days: number } | null {
  const hero = STREAK_HEROES.find((c) => !p.ownedCharacters.includes(c.id));
  return hero ? { hero, days: Math.max(1, hero.unlock!.streak! - displayStreak(p.streak, today)) } : null;
}

export interface Celebration {
  count: number;
  /** The hero this exact day earns. */
  hero?: Character;
  /** False when the hero was already earned on an earlier streak. */
  firstTime: boolean;
  /** How many days in a row, right before today, a freeze saved. */
  frozen: number;
}

/** The streak screen to show now: once a day, after the first thing passed that day. */
export function streakCelebration(s: StreakState, today: string): Celebration | null {
  if (!playedToday(s, today) || s.celebrated === today) return null;
  let frozen = 0;
  while (s.frozen?.includes(addDays(today, -1 - frozen))) frozen++;
  return { count: s.count, hero: STREAK_HEROES.find((c) => c.unlock!.streak === s.count), firstTime: s.count >= s.best, frozen };
}

/** The line under the week on the day the ice breaks. */
export function thawMessage(p: KidProgress, frozen: number, today: string): string {
  const { ready } = freezeStatus(p.streak, today);
  const saved = frozen === 1 ? "A freeze saved your streak *yesterday*." : `Freezes saved your streak for *${frozen} days*.`;
  return `${saved} You have ${ready ? `*${ready} left*` : "*none left*"}.`;
}

/** What today's streak just earned in the Streak Society. Only on the first streak to get that far. */
export const newPerk = ({ streak: { count, best } }: KidProgress) => (count === best ? perkOnDay(count) : undefined);

/** One honest line under the week. `*stars*` mark the words to colour. */
export function streakMessage(p: KidProgress, today: string): string {
  const next = nextStreakHero(p, today);
  const { count, best } = p.streak;
  const perk = newPerk(p);
  if (perk) return count === JOIN_STREAK ? "The *Streak Society* just opened its doors to you!" : `You earned something in the Streak Society: *${perk.title}*!`;
  if (count > 1 && best < JOIN_STREAK) return `${JOIN_STREAK - count === 1 ? "Just *1 more day*" : `*${JOIN_STREAK - count} more days*`} until the Streak Society opens its doors!`;
  if (p.streak.count === 1) return "Your streak has *started*! Come back tomorrow to make it grow.";
  if (!next) return "You earned *every streak hero*. Now keep that fire burning!";
  const days = next.days === 1 ? "Just *1 more day*" : `*${next.days} more days*`;
  return `${days} until ${next.hero.name.split(" ")[0]} joins your team!`;
}
