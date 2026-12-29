/** The numbers on the V.I.P stats page. Pure functions over one player's progress. */
import { addDays, daysBetween, type KidProgress } from "./gameRules";

export const RANGES = [7, 30, 90] as const;
export type Range = (typeof RANGES)[number];

/** Days in one column, so every range makes a chart that fits a phone. */
const COLUMN_DAYS: Record<Range, number> = { 7: 1, 30: 3, 90: 9 };

export interface Totals {
  right: number;
  missed: number;
  xp: number;
  minutes: number;
  /** Share of answers that were right, 0–100, or null with no answers. */
  pct: number | null;
}

export interface Column extends Totals {
  /** First and last day. */
  from: string;
  to: string;
}

/** Everything done from one day to another, both included. */
export function totals(p: KidProgress, from: string, to: string): Totals {
  let right = 0;
  let answered = 0;
  let xp = 0;
  let seconds = 0;
  for (const a of p.activity) {
    if (a.date < from || a.date > to) continue;
    xp += a.xp;
    seconds += a.seconds;
    if (a.kind === "mission") continue; // a claimed reward, not questions
    right += a.correct;
    answered += a.total;
  }
  return { right, missed: answered - right, xp, minutes: Math.round(seconds / 60), pct: answered ? Math.round((right / answered) * 100) : null };
}

/** The range that ends today, as columns for the chart, plus the same number of days before it to compare with. */
export function liveStats(p: KidProgress, today: string, days: Range) {
  const from = addDays(today, 1 - days);
  const size = COLUMN_DAYS[days];
  const columns: Column[] = Array.from({ length: days / size }, (_, i) => {
    const start = addDays(from, i * size);
    const end = addDays(start, size - 1);
    return { from: start, to: end, ...totals(p, start, end) };
  });
  // Activity is only kept for 90 days, so the longest range has nothing before it.
  const before = days === 90 ? null : totals(p, addDays(from, -days), addDays(from, -1));
  return { now: totals(p, from, today), before, columns };
}

/** Days in the range with any practice. */
export const activeDays = (p: KidProgress, today: string, days: Range) =>
  new Set(p.activity.filter((a) => a.kind !== "mission" && daysBetween(a.date, today) < days).map((a) => a.date)).size;
