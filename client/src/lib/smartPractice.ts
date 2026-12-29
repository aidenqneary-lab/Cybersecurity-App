/**
 * Smart Practice (V.I.P): ten questions picked for one player from everything they've
 * been taught. Pure functions, covered by vip.test.ts.
 *
 * The mix: questions still on the Review list, then ones from their weakest topics,
 * then a few they got right a while ago, so those don't fade. A question missed during
 * the practice comes back once at the end (QuizRunner's `rematch`).
 */
import { BOOST_TIMES } from "./chests";
import { WORLDS, type Lesson, type World } from "./gameData";
import { finishRun, prepareQuestion, shuffle, updateStreak, type AnswerResult, type KidProgress, type PreparedQuestion } from "./gameRules";

export const PRACTICE_SIZE = 10;
/** Fewer questions than this and there's nothing to pick from yet. */
export const PRACTICE_MIN = 5;
/** Paid for the first practice of the day. After that only the V.I.P XP per right answer counts. */
export const PRACTICE_DAILY_XP = 20;
/** At most this many of each kind, as long as there are enough others. */
const MIX = { missed: 4, weak: 4, fresh: 2 };
/** Topics at or above this share of right answers aren't weak. */
const STRONG = 0.8;

export type Why = keyof typeof MIX;
export interface SmartQuestion {
  question: PreparedQuestion;
  why: Why;
}

export interface Topic {
  lesson: Lesson;
  world: World;
  right: number;
  wrong: number;
  /** Share of answers that were right, 0–100. */
  pct: number;
}

/** Leans a share of right answers towards a half until there are enough answers to trust it. */
const trust = (right: number, wrong: number) => (right + 1) / (right + wrong + 2);

/** Every topic with answers, the one that needs most work first. */
export function topicStrength(p: KidProgress): Topic[] {
  return WORLDS.flatMap((world) =>
    world.lessons.flatMap((lesson) => {
      const seen = lesson.quiz.flatMap((_, i) => p.questions?.[`${lesson.id}:${i}`] ?? []);
      const right = seen.reduce((n, s) => n + s.right, 0);
      const wrong = seen.reduce((n, s) => n + s.wrong, 0);
      return right + wrong ? [{ lesson, world, right, wrong, pct: Math.round((right / (right + wrong)) * 100) }] : [];
    }),
  ).sort((a, b) => trust(a.right, a.wrong) - trust(b.right, b.wrong));
}

/** The questions a player could be asked: every lesson they've played or tested out of. */
function pool(p: KidProgress, lessonId?: string) {
  return WORLDS.flatMap((w) => w.lessons)
    .filter((l) => (lessonId ? l.id === lessonId : true) && (p.lessons[l.id] || l.quiz.some((_, i) => p.questions?.[`${l.id}:${i}`])))
    .flatMap((l) => l.quiz.map((q, qIndex) => ({ key: `${l.id}:${qIndex}`, lessonId: l.id, qIndex, text: q.q })));
}

export const canPractise = (p: KidProgress) => pool(p).length >= PRACTICE_MIN;

/** Pick today's questions. `lessonId` keeps to one topic, however few questions it has. */
export function pickPractice(p: KidProgress, lessonId?: string, rand: () => number = Math.random): SmartQuestion[] {
  const missed = new Set(p.mistakes.map((m) => `${m.lessonId}:${m.qIndex}`));
  const strength = new Map(topicStrength(p).map((t) => [t.lesson.id, trust(t.right, t.wrong)]));
  const texts = new Set<string>();
  const all = shuffle(pool(p, lessonId), rand).flatMap((ref) => {
    if (texts.has(ref.text)) return [];
    texts.add(ref.text);
    const s = p.questions?.[ref.key] ?? { right: 0, wrong: 0 };
    const own = trust(s.right, s.wrong);
    const topic = strength.get(ref.lessonId) ?? 0.5;
    const why: Why = missed.has(ref.key) ? "missed" : s.wrong >= s.right || topic < STRONG ? "weak" : "fresh";
    return [{ ...ref, why, need: 1 - (own + topic) / 2, last: s.last ?? "" }];
  });
  const groups = {
    missed: all.filter((q) => q.why === "missed"),
    weak: all.filter((q) => q.why === "weak").sort((a, b) => b.need - a.need),
    // Longest ago first; never answered (tested out) counts as longest ago.
    fresh: all.filter((q) => q.why === "fresh").sort((a, b) => a.last.localeCompare(b.last)),
  };
  const kinds = Object.keys(MIX) as Why[];
  const picked = kinds.flatMap((k) => groups[k].slice(0, MIX[k]));
  const spare = kinds.flatMap((k) => groups[k].slice(MIX[k]));
  return shuffle([...picked, ...spare.slice(0, PRACTICE_SIZE - picked.length)], rand).flatMap((q) => {
    const question = prepareQuestion(q.lessonId, q.qIndex, rand);
    return question ? [{ question, why: q.why }] : [];
  });
}

export interface PracticeOutcome {
  xp: number;
  /** The part of `xp` for being the first practice today. */
  dailyXp: number;
  boosted: boolean;
  /** Right on the first try, out of `total` different questions. */
  correct: number;
  total: number;
  /** Questions cleared from the Review list. */
  fixed: number;
  /** Missed at first, then right when they came back. */
  comebacks: number;
  /** How each practised topic moved, most improved first. */
  topics: { lesson: Lesson; before: number | null; after: number }[];
  newBadges: string[];
}

/**
 * Finish a practice. Only a right first try clears a question from the Review list:
 * getting it right minutes after reading the answer doesn't show it stuck.
 */
export function applyPractice(
  p: KidProgress,
  input: { answers: AnswerResult[]; seconds: number; today: string; perRight?: number; boosted?: boolean },
): { progress: KidProgress; outcome: PracticeOutcome } {
  const { answers, seconds, today, perRight = 0, boosted = false } = input;
  const first = answers.filter((a, i) => answers.findIndex((b) => b.key === a.key) === i);
  const right = new Set(first.filter((a) => a.correct).map((a) => a.key));
  const everRight = new Set(answers.filter((a) => a.correct).map((a) => a.key));
  const dailyXp = everRight.size && p.practisedOn !== today ? PRACTICE_DAILY_XP * (boosted ? BOOST_TIMES : 1) : 0;
  const xp = dailyXp + everRight.size * perRight;

  const keyOf = (m: { lessonId: string; qIndex: number }) => `${m.lessonId}:${m.qIndex}`;
  const kept = p.mistakes.filter((m) => !right.has(keyOf(m)));
  const known = new Set(kept.map(keyOf));
  const added = first.filter((a) => !a.correct && !known.has(a.key)).map((a) => ({ lessonId: a.lessonId, qIndex: a.qIndex, addedOn: today }));

  const { progress, newBadges } = finishRun(
    {
      ...p,
      xp: p.xp + xp,
      practisedOn: today,
      mistakes: [...kept, ...added],
    },
    answers,
    { date: today, kind: "review", passed: everRight.size > 0, xp, seconds },
  );

  const before = new Map(topicStrength(p).map((t) => [t.lesson.id, t.pct]));
  const topics = topicStrength(progress)
    .filter((t) => first.some((a) => a.lessonId === t.lesson.id))
    .map((t) => ({ lesson: t.lesson, before: before.get(t.lesson.id) ?? null, after: t.pct }))
    .sort((a, b) => b.after - (b.before ?? b.after) - (a.after - (a.before ?? a.after)));
  return {
    progress,
    outcome: {
      xp,
      dailyXp,
      boosted: boosted && dailyXp > 0,
      correct: right.size,
      total: first.length,
      fixed: p.mistakes.length - kept.length,
      comebacks: everRight.size - right.size,
      topics,
      newBadges,
    },
  };
}
