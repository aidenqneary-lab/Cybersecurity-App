/**
 * Class-wide numbers for the parent/teacher dashboard and the test-data export.
 * Pure functions over saved agent profiles (no React, no storage).
 */
import { WORLDS, levelFromXp } from "./gameData";
import { displayStreak, findLesson, type FeedbackRating, weekKey, weekMinutes, weeklyXp } from "./gameRules";
import type { KidProfile } from "./storage";
import { BUILD_LABEL } from "./version";

export interface QuestionInsight {
  key: string;
  lessonId: string;
  lessonTitle: string;
  question: string;
  right: number;
  wrong: number;
  /** Share of answers that were right, 0–100. */
  pct: number;
}

/** Every question anyone has answered, hardest first. */
export function questionInsights(kids: KidProfile[]): QuestionInsight[] {
  const totals = new Map<string, { right: number; wrong: number }>();
  for (const k of kids) {
    for (const [key, s] of Object.entries(k.progress.questions ?? {})) {
      const t = totals.get(key) ?? { right: 0, wrong: 0 };
      totals.set(key, { right: t.right + s.right, wrong: t.wrong + s.wrong });
    }
  }
  return Array.from(totals.entries())
    .map(([key, t]) => {
      const [lessonId, qIndex] = key.split(":");
      const found = findLesson(lessonId);
      const q = found?.lesson.quiz[Number(qIndex)];
      return {
        key,
        lessonId,
        lessonTitle: found?.lesson.title ?? lessonId,
        question: q?.q ?? key,
        right: t.right,
        wrong: t.wrong,
        pct: Math.round((t.right / Math.max(1, t.right + t.wrong)) * 100),
      };
    })
    .sort((a, b) => a.pct - b.pct || b.wrong - a.wrong);
}

/** How many agents rated each lesson fun / ok / confusing. */
export function lessonRatings(kids: KidProfile[]) {
  const out = new Map<string, Record<FeedbackRating, number>>();
  for (const k of kids) {
    for (const f of k.progress.feedback ?? []) {
      const r = out.get(f.lessonId) ?? { fun: 0, ok: 0, confusing: 0 };
      r[f.rating] += 1;
      out.set(f.lessonId, r);
    }
  }
  return out;
}

export function agentSummary(k: KidProfile, today: string) {
  const p = k.progress;
  const dates = p.activity.map((a) => a.date).sort();
  return {
    passed: Object.values(p.lessons).filter((l) => l.passed).length,
    level: levelFromXp(p.xp).level,
    xp: p.xp,
    weekXp: weeklyXp(p, weekKey(today)),
    weekMinutes: weekMinutes(p, today).reduce((n, d) => n + d.minutes, 0),
    streak: displayStreak(p.streak, today),
    lastActive: dates[dates.length - 1] ?? null,
  };
}

export function csvCell(v: string | number | boolean | null | undefined) {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const COLUMNS = [
  "record", "agent", "lesson_id", "lesson", "question_key", "question", "right", "wrong",
  "attempts", "passed", "best_correct", "total", "rating", "level", "xp", "lessons_passed",
  "streak", "minutes_this_week", "last_active", "build",
] as const;

/**
 * One CSV with a row per agent, per lesson tried, and per question answered.
 * The `record` column says which kind of row it is.
 */
export function buildTestCsv(kids: KidProfile[], today: string) {
  const rows: Record<string, string | number | boolean | null>[] = [];
  for (const k of kids) {
    const sum = agentSummary(k, today);
    rows.push({
      record: "agent", agent: k.username, level: sum.level, xp: sum.xp, lessons_passed: sum.passed,
      streak: sum.streak, minutes_this_week: sum.weekMinutes, last_active: sum.lastActive,
    });
    const ratings = new Map((k.progress.feedback ?? []).map((f) => [f.lessonId, f.rating]));
    for (const w of WORLDS) {
      for (const l of w.lessons) {
        const rec = k.progress.lessons[l.id];
        if (!rec && !ratings.has(l.id)) continue;
        rows.push({
          record: "lesson", agent: k.username, lesson_id: l.id, lesson: l.title,
          attempts: rec?.attempts ?? 0, passed: rec?.passed ?? false, best_correct: rec?.bestCorrect ?? 0,
          total: rec?.total ?? l.quiz.length, rating: ratings.get(l.id) ?? null,
        });
      }
    }
    for (const [key, s] of Object.entries(k.progress.questions ?? {})) {
      const [lessonId, qIndex] = key.split(":");
      const found = findLesson(lessonId);
      rows.push({
        record: "question", agent: k.username, lesson_id: lessonId, lesson: found?.lesson.title ?? lessonId,
        question_key: key, question: found?.lesson.quiz[Number(qIndex)]?.q ?? "", right: s.right, wrong: s.wrong,
      });
    }
  }
  const lines = [COLUMNS.join(",")];
  for (const r of rows) lines.push(COLUMNS.map((c) => csvCell(c === "build" ? BUILD_LABEL : r[c])).join(","));
  return lines.join("\n");
}
