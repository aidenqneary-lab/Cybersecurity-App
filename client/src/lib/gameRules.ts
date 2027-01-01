/**
 * CyberShield Academy — game rules.
 *
 * Every rule that changes a kid's progress lives here as a pure function:
 * (progress, input) -> new progress. Screens call these through GameContext, and
 * gameRules.test.ts covers them. Nothing in this file touches React or storage.
 */
import {
  BADGES,
  BOSS_COLLECTIBLES,
  BOT_AVATARS,
  BOT_NAMES,
  CHARACTERS,
  KITS,
  COLLECTIBLES,
  DAILY_TIPS,
  DEMOTE_COUNT,
  LEAGUES,
  LEAGUE_SIZE,
  PHISHING_LESSONS,
  PROMOTE_COUNT,
  STREAK_HEROES,
  WORLDS,
  isAvailable,
  isStarter,
  levelFromXp,
  type Character,
  type ChatExample,
  type Lesson,
  type MatchQuestion,
  type SortQuestion,
  type SpotQuestion,
  type Visual,
  type World,
} from "./gameData";
import type { Banner } from "./banners";
import type { HeroRing } from "./heroRing";
import { BOOST_TIMES, type OpenedChest } from "./chests";

/* ============================================================
 * Types
 * ========================================================== */

export interface LessonRecord {
  attempts: number;
  passed: boolean;
  bestCorrect: number;
  total: number;
  perfect: boolean;
  firstPassedOn?: string;
  /** Passed by testing out (skip test) rather than by playing the lesson. */
  testedOut?: boolean;
}

export interface Mistake {
  lessonId: string;
  qIndex: number;
  addedOn: string;
}

export interface ActivityEntry {
  date: string; // YYYY-MM-DD, local time
  kind: "lesson" | "review" | "mission" | "skip";
  lessonId?: string;
  correct: number;
  total: number;
  passed: boolean;
  perfect: boolean;
  xp: number;
  seconds: number;
  phishCorrect: number;
}

export interface StreakState {
  count: number;
  best: number;
  lastDate: string | null;
  freezes: number;
  /** Latest days a freeze saved. */
  frozen?: string[];
  /** The day whose streak screen has been shown (dayStreak.ts). */
  celebrated?: string;
}

export interface LeagueState {
  index: number;
  weekKey: string;
  lastChange?: { weekKey: string; from: number; to: number };
  /** The player's XP this week when they last looked at the leagues (see leagueClimb.ts). */
  seenXp?: number;
  /** Weeks finished 1st, 2nd and 3rd, in any league. */
  podiums?: Podiums;
}
export type Podiums = [first: number, second: number, third: number];

export interface KidProgress {
  xp: number;
  keys: number;
  lessons: Record<string, LessonRecord>;
  streak: StreakState;
  ownedCharacters: string[];
  selectedCharacter: string;
  collectibles: string[];
  badges: string[];
  claimedMissions: string[]; // `${missionId}@${periodKey}`
  mistakes: Mistake[];
  activity: ActivityEntry[];
  league: LeagueState;
  /** Right/wrong counts per question (`lessonId:qIndex`), for parent/teacher insights. */
  questions?: Record<string, { right: number; wrong: number; /** Day it was last answered. */ last?: string }>;
  /** The last day a Smart Practice was finished (see smartPractice.ts). */
  practisedOn?: string;
  /** Chests opened so far, by id (see chests.ts). */
  chests?: Record<string, OpenedChest>;
  /** XP boosters saved for later. */
  boosts?: number;
  /** When the running XP booster ends (ms since 1970). */
  boostUntil?: number;
  /** Set on joining the Streak Society (see streakSociety.ts). */
  streakSociety?: {
    joined: string;
    /** Gifts opened so far, by perk id. */
    opened: string[];
    /** The last day the campfire gave its keys. */
    warmedOn?: string;
  };
  /** Set on joining the Shadow Shield Society (see shadowSociety.ts). It waits here if V.I.P ends. */
  shadowSociety?: {
    joined: string;
    /** Made up by the app, never typed. */
    codename: string;
    /** Gifts opened so far, by perk id. */
    opened: string[];
    /** The last day the secret message was cracked. */
    crackedOn?: string;
  };
  /** Set on joining the High Rankers Society (see rankSociety.ts). */
  rankSociety?: {
    joined: string;
    /** Gifts opened so far, by perk id. */
    opened: string[];
    /** The title on their profile, from TITLES. */
    title?: string;
    /** The steps of the weekly climb claimed in the week starting on `week`. */
    climb?: { week: string; claimed: number };
  };
  /** The banner on show in the leagues (see banners.ts). */
  banner?: string;
  /** Banners bought in the shop or won in the top league, by id. The others come with their society. */
  banners?: string[];
  /** How the kid rated each lesson when testing ("fun", "ok", "confusing"). */
  feedback?: LessonFeedback[];
}

export type FeedbackRating = "fun" | "ok" | "confusing";

export interface LessonFeedback {
  lessonId: string;
  rating: FeedbackRating;
  date: string;
}

/* ============================================================
 * Tunable numbers
 * ========================================================== */

export const FIRST_PASS_KEYS = 10;
export const PERFECT_BONUS_KEYS = 5;
export const PRACTICE_XP_SHARE = 0.2; // replays earn 20% of the lesson's XP, no keys
export const REVIEW_XP_PER_FIX = 5;
export const FREEZE_COST = 200;
export const MAX_FREEZES = 2;
export const ACTIVITY_DAYS_KEPT = 90;
/** Enough for the longest possible battle (see battle.ts), so it never runs out of questions. */
export const BOSS_QUESTION_COUNT = 20;
/** Questions from earlier worlds mixed into each boss (interleaved review). */
export const BOSS_PAST_WORLD_QUESTIONS = 2;
export const RECHARGE_QUESTION_COUNT = 6;
/** Skip tests: how many questions, and how many mistakes are allowed (3 shields = out on the 3rd). */
export const SKIP_TEST_SIZE = 10;
export const SKIP_MAX_MISTAKES = 2;
export const SKIP_XP_PER_LESSON = 5;
export const SKIP_KEYS = 20;

/** Correct answers needed to pass: two-thirds, rounded up (2 of 3, 4 of 6). */
export function passMark(total: number) {
  return Math.ceil((total * 2) / 3);
}

export type StreakLevel = "none" | "fire" | "lightning";

/**
 * Right answers in a row that light up the quiz progress bar: fire at half the
 * module, lightning at three quarters. Short modules only get fire.
 * 3 questions: fire 2 · 6: 3, 5 · 8: 4, 6 · 10: 5, 8.
 */
export function streakGoals(total: number): { fire: number; lightning: number | null } {
  return {
    fire: Math.max(2, Math.ceil(total / 2)),
    lightning: total >= 6 ? Math.ceil(total * 0.75) : null,
  };
}

export function streakLevel(total: number, streak: number): StreakLevel {
  const { fire, lightning } = streakGoals(total);
  if (lightning !== null && streak >= lightning) return "lightning";
  return streak >= fire ? "fire" : "none";
}

/* ============================================================
 * Dates (local calendar days, stored as YYYY-MM-DD)
 * ========================================================== */

export function dateKey(d = new Date()) {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function parseKey(k: string) {
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(k: string, n: number) {
  const d = parseKey(k);
  d.setDate(d.getDate() + n);
  return dateKey(d);
}

export function daysBetween(a: string, b: string) {
  return Math.round((parseKey(b).getTime() - parseKey(a).getTime()) / 86_400_000);
}

/** The Monday that starts the week containing `day`. */
export function weekKey(day: string) {
  const d = parseKey(day);
  return addDays(day, -((d.getDay() + 6) % 7));
}

/** How far through the current week we are, 0..1 (weeks start Monday 00:00 local). */
export function weekFraction(now = new Date()) {
  const start = parseKey(weekKey(dateKey(now))).getTime();
  return Math.min(1, Math.max(0, (now.getTime() - start) / (7 * 86_400_000)));
}

export function msUntilWeeklyReset(now = new Date()) {
  const next = parseKey(addDays(weekKey(dateKey(now)), 7)).getTime();
  return next - now.getTime();
}

/* ============================================================
 * New players
 * ========================================================== */

export function newProgress(starterId: string, today: string): KidProgress {
  const starters = CHARACTERS.filter(isStarter).map((c) => c.id);
  return {
    xp: 0,
    keys: 0,
    lessons: {},
    streak: { count: 0, best: 0, lastDate: null, freezes: 0 },
    ownedCharacters: starters,
    selectedCharacter: starters.includes(starterId) ? starterId : starters[0],
    collectibles: [],
    badges: [],
    claimedMissions: [],
    mistakes: [],
    activity: [],
    league: { index: 0, weekKey: weekKey(today) },
  };
}

export { generateUsername } from "./agentNames";

/* ============================================================
 * Worlds and lessons
 * ========================================================== */

export const isPassed = (p: KidProgress, lessonId: string) => !!p.lessons[lessonId]?.passed;

export function isWorldUnlocked(world: World, p: KidProgress) {
  return !world.unlockAfter || isPassed(p, world.unlockAfter);
}

/** `worldOpen` lets a teacher's module rules replace the usual world unlock. */
export function isLessonUnlocked(world: World, index: number, p: KidProgress, worldOpen = isWorldUnlocked(world, p)) {
  if (!worldOpen) return false;
  return index === 0 || isPassed(p, world.lessons[index - 1].id) || isPassed(p, world.lessons[index].id);
}

/** The next lesson to play: the first unlocked lesson that hasn't been passed yet. */
export function nextLesson(
  p: KidProgress,
  worldOpen: (w: World) => boolean = (w) => isWorldUnlocked(w, p),
): { world: World; lesson: Lesson } | null {
  for (const world of WORLDS) {
    if (!worldOpen(world)) continue;
    const i = world.lessons.findIndex((l) => !isPassed(p, l.id));
    if (i >= 0 && isLessonUnlocked(world, i, p, true)) return { world, lesson: world.lessons[i] };
  }
  return null;
}

export function findLesson(lessonId: string) {
  for (const world of WORLDS) {
    const lesson = world.lessons.find((l) => l.id === lessonId);
    if (lesson) return { world, lesson };
  }
  return null;
}

/* ============================================================
 * Quiz questions
 * ========================================================== */

interface PreparedBase {
  key: string; // `${lessonId}:${qIndex}`
  lessonId: string;
  qIndex: number;
  q: string;
  explain: string;
  chat?: ChatExample;
  visual?: Visual;
}

export type PreparedQuestion =
  | (PreparedBase & { type: "choice"; options: string[]; answer: number })
  | (PreparedBase & { type: "sort"; bins: [string, string]; items: SortQuestion["items"]; neutral?: boolean })
  | (PreparedBase & { type: "spot"; frame: SpotQuestion["frame"]; parts: SpotQuestion["parts"] })
  /** `steps` is the correct order; `shuffled` is the order the tiles are shown in (indices into steps). */
  | (PreparedBase & { type: "order"; steps: string[]; shuffled: number[] })
  /** `rights` holds indices into pairs, in the order the right-hand tiles are shown. */
  | (PreparedBase & { type: "match"; pairs: MatchQuestion["pairs"]; rights: number[] })
  | (PreparedBase & { type: "input"; accept: string[]; placeholder?: string; hint?: string });

/** Lower-case letters and digits only, so "Cat flag.txt " matches "catflagtxt". */
export function normalizeAnswer(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]/g, "");
}

/** Shuffle so the result is never already in the right order (when there's more than one item). */
function scrambled(n: number, rand: () => number) {
  const ids = Array.from({ length: n }, (_, i) => i);
  if (n < 2) return ids;
  for (let tries = 0; tries < 10; tries++) {
    const out = shuffle(ids, rand);
    if (out.some((v, i) => v !== i)) return out;
  }
  return [...ids.slice(1), ids[0]];
}

export function shuffle<T>(items: T[], rand: () => number = Math.random) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function prepareQuestion(
  lessonId: string,
  qIndex: number,
  rand: () => number = Math.random,
): PreparedQuestion | null {
  const found = findLesson(lessonId);
  const source = found?.lesson.quiz[qIndex];
  if (!source) return null;
  const base = {
    key: `${lessonId}:${qIndex}`,
    lessonId,
    qIndex,
    q: source.q,
    explain: source.explain,
    chat: source.chat,
    visual: source.visual,
  };
  switch (source.type) {
    case "sort":
      return { ...base, type: "sort", bins: source.bins, items: shuffle(source.items, rand), neutral: source.neutral };
    case "spot":
      return { ...base, type: "spot", frame: source.frame, parts: source.parts };
    case "order":
      return { ...base, type: "order", steps: source.steps, shuffled: scrambled(source.steps.length, rand) };
    case "match":
      return { ...base, type: "match", pairs: source.pairs, rights: scrambled(source.pairs.length, rand) };
    case "input":
      return { ...base, type: "input", accept: source.accept, placeholder: source.placeholder, hint: source.hint };
  }
  // Shuffle the answers so the right one isn't always in the same spot.
  const order = shuffle(source.options.map((_, i) => i), rand);
  return {
    ...base,
    type: "choice",
    options: order.map((i) => source.options[i].replace(" (correct)", "")),
    answer: order.indexOf(source.answer),
  };
}

type QuestionRef = { lessonId: string; qIndex: number; text: string };

const refsOf = (lessons: Lesson[]): QuestionRef[] =>
  lessons.flatMap((l) => l.quiz.map((q, i) => ({ lessonId: l.id, qIndex: i, text: q.q })));

/** Drop questions whose text was already used. */
function unique(refs: QuestionRef[], seen: Set<string>) {
  return refs.filter((r) => (seen.has(r.text) ? false : (seen.add(r.text), true)));
}

/**
 * Questions for one run of a lesson's quiz.
 * - Lessons and quizzes: their own questions.
 * - Recharge Stations: their own questions plus earlier lessons in the world, up to 6.
 * - Bosses: their own questions, a couple from earlier worlds, and the rest of the
 *   world's lessons, up to 8. Mixing old material back in (spacing and interleaving)
 *   is what makes it stick.
 */
export function prepareQuiz(world: World, lesson: Lesson, rand: () => number = Math.random) {
  const own: QuestionRef[] = refsOf([lesson]);
  let refs: QuestionRef[] = own;
  const seen = new Set(own.map((r) => r.text));
  const index = world.lessons.findIndex((l) => l.id === lesson.id);

  if (lesson.kind === "review") {
    const earlier = unique(refsOf(world.lessons.slice(0, index)), seen);
    const fill = shuffle(earlier, rand).slice(0, Math.max(0, RECHARGE_QUESTION_COUNT - own.length));
    refs = shuffle([...own, ...fill], rand);
  } else if (lesson.kind === "boss") {
    const wi = WORLDS.findIndex((w) => w.id === world.id);
    const pastCount = lesson.pastWorldQuestions ?? BOSS_PAST_WORLD_QUESTIONS;
    const total = BOSS_QUESTION_COUNT + Math.max(0, pastCount - BOSS_PAST_WORLD_QUESTIONS);
    const pastPool = unique(refsOf(WORLDS.slice(0, Math.max(0, wi)).flatMap((w) => w.lessons)), seen);
    const past = shuffle(pastPool, rand).slice(0, pastCount);
    const worldPool = unique(
      refsOf(world.lessons.filter((l) => l.id !== lesson.id && l.kind !== "review")),
      seen,
    );
    const fill = shuffle(worldPool, rand).slice(0, Math.max(0, total - own.length - past.length));
    refs = shuffle([...own, ...fill, ...past], rand);
  }
  return refs
    .map((r) => prepareQuestion(r.lessonId, r.qIndex, rand))
    .filter((q): q is PreparedQuestion => q !== null);
}

/**
 * A skip test ("Jump here"): mostly this world's questions, plus a couple from
 * earlier worlds, since passing it also credits those worlds.
 */
export function prepareSkipTest(world: World, rand: () => number = Math.random) {
  const wi = WORLDS.findIndex((w) => w.id === world.id);
  const seen = new Set<string>();
  const here = unique(refsOf(world.lessons.filter((l) => l.kind !== "review")), seen);
  const before = unique(refsOf(WORLDS.slice(0, Math.max(0, wi)).flatMap((w) => w.lessons)), seen);
  const pastCount = before.length ? 2 : 0;
  const picked = [
    ...shuffle(here, rand).slice(0, SKIP_TEST_SIZE - pastCount),
    ...shuffle(before, rand).slice(0, pastCount),
  ];
  return shuffle(picked, rand)
    .map((r) => prepareQuestion(r.lessonId, r.qIndex, rand))
    .filter((q): q is PreparedQuestion => q !== null);
}

/** Where a lesson starts: its teaching cards if it has any. Bosses go straight to the battle, which tells the story itself. */
export function lessonPath(world: World, lesson: Lesson) {
  return lesson.cards.length && lesson.kind !== "boss" ? `/lesson/${world.id}/${lesson.id}` : `/quiz/${world.id}/${lesson.id}`;
}

export function isWorldComplete(world: World, p: KidProgress) {
  return world.lessons.every((l) => isPassed(p, l.id));
}

/**
 * Worlds really finished. Lessons skipped with a test-out only count once they're
 * practised, the same as for chests.
 */
export const finishedWorlds = (p: KidProgress) => WORLDS.filter((w) => w.lessons.every((l) => isPassed(p, l.id) && !p.lessons[l.id].testedOut));

export interface AnswerResult {
  key: string;
  lessonId: string;
  qIndex: number;
  correct: boolean;
}

/* ============================================================
 * Streaks
 * ========================================================== */

const FROZEN_KEPT = 14;

/** Record activity on `today`. Freezes cover missed days automatically. */
export function updateStreak(s: StreakState, today: string): StreakState {
  if (s.lastDate === today) return s;
  let { count, freezes, frozen } = s;
  if (!s.lastDate) {
    count = 1;
  } else {
    const missed = daysBetween(s.lastDate, today) - 1;
    if (missed <= 0) count += 1;
    else if (freezes >= missed) {
      freezes -= missed;
      const days = Array.from({ length: missed }, (_, i) => addDays(s.lastDate!, i + 1));
      frozen = [...(frozen ?? []), ...days].slice(-FROZEN_KEPT);
      count += 1;
    } else count = 1;
  }
  return { ...s, count, freezes, ...(frozen && { frozen }), lastDate: today, best: Math.max(s.best, count) };
}

/** Streak heroes join the team as soon as the best streak gets there, and stay for good. */
function addStreakHeroes(p: KidProgress): KidProgress {
  const earned = STREAK_HEROES.filter((c) => p.streak.best >= c.unlock!.streak! && !p.ownedCharacters.includes(c.id));
  return earned.length ? { ...p, ownedCharacters: [...p.ownedCharacters, ...earned.map((c) => c.id)] } : p;
}

/** Whole days missed since the last pass. */
const missedDays = (s: StreakState, today: string) => (s.lastDate ? Math.max(0, daysBetween(s.lastDate, today) - 1) : 0);

/** The streak to show right now (0 if it has already been broken). */
export function displayStreak(s: StreakState, today: string) {
  return s.lastDate && missedDays(s, today) <= s.freezes ? s.count : 0;
}

/**
 * The freezes on screen. A freeze only leaves `freezes` on the next pass (updateStreak), so
 * until then the ones covering a missed day are `active`, and `ready` counts the rest.
 * `slots` is every place to show, in order.
 */
export function freezeStatus(s: StreakState, today: string) {
  const missed = missedDays(s, today);
  const active = missed <= s.freezes ? missed : 0;
  const ready = s.freezes - active;
  const slots = Array.from({ length: Math.max(MAX_FREEZES, s.freezes) }, (_, i) => (i < active ? "active" : i < s.freezes ? "ready" : "empty") as "active" | "ready" | "empty");
  return { active, ready, slots };
}

/* ============================================================
 * Badges and achievements
 * ========================================================== */

const totalPhishCorrect = (p: KidProgress) =>
  p.activity.reduce((n, a) => n + a.phishCorrect, 0);

const worldById = (id: string) => WORLDS.find((w) => w.id === id)!;

export const BADGE_RULES: Record<string, (p: KidProgress) => boolean> = {
  b1: (p) => Object.values(p.lessons).some((l) => l.passed),
  b2: (p) => isPassed(p, "t3") && isPassed(p, "t4"),
  b3: (p) => totalPhishCorrect(p) >= 5,
  b4: (p) => p.streak.best >= 3,
  b5: (p) => Object.values(p.lessons).some((l) => l.perfect),
  b6: (p) => isWorldUnlocked(worldById("spy-hq"), p),
  b7: (p) => isPassed(p, "x1"),
  b8: (p) => isWorldUnlocked(worldById("cyber-core"), p),
  b9: (p) => p.collectibles.length >= 4,
  b10: (p) => isPassed(p, "hb"),
  b11: (p) => isPassed(p, "gb"),
  b12: (p) => isPassed(p, "mb"),
  b13: (p) => isPassed(p, "nb"),
  b14: (p) => isPassed(p, "kb"),
  b15: (p) => isPassed(p, "wb"),
  b16: (p) => isPassed(p, "ab"),
  b17: (p) => isPassed(p, "fb"),
  b18: (p) => Object.values(p.lessons).some((l) => l.testedOut),
  b19: (p) =>
    WORLDS.flatMap((w) => w.lessons).filter((l) => l.kind === "review" && p.lessons[l.id]?.passed && !p.lessons[l.id]?.testedOut)
      .length >= 3,
};

/** Adds any badges whose rules are now met. Badges are never taken away. */
export function syncBadges(p: KidProgress): { progress: KidProgress; newBadges: string[] } {
  const newBadges = BADGES.map((b) => b.id).filter(
    (id) => !p.badges.includes(id) && BADGE_RULES[id]?.(p),
  );
  if (!newBadges.length) return { progress: p, newBadges };
  return { progress: { ...p, badges: [...p.badges, ...newBadges] }, newBadges };
}

const pct = (n: number, goal: number) => Math.min(100, Math.round((n / goal) * 100));

export function achievementProgress(p: KidProgress): Record<string, number> {
  const passed = Object.values(p.lessons).filter((l) => l.passed).length;
  const unlocked = WORLDS.filter((w) => isWorldUnlocked(w, p)).length;
  return {
    a1: pct(passed, 10),
    a2: pct(p.streak.best, 7),
    a3: pct(p.xp, 1000),
    a4: pct(unlocked, WORLDS.length),
  };
}

/* ============================================================
 * Activity log helpers
 * ========================================================== */

/** Add one run's answers to the per-question right/wrong counts. */
function tallyQuestions(p: KidProgress, answers: AnswerResult[], today: string): KidProgress {
  const questions = { ...(p.questions ?? {}) };
  for (const a of answers) {
    const prev = questions[a.key] ?? { right: 0, wrong: 0 };
    questions[a.key] = a.correct ? { ...prev, right: prev.right + 1, last: today } : { ...prev, wrong: prev.wrong + 1, last: today };
  }
  return { ...p, questions };
}

/** Save (or replace) the kid's rating for a lesson. */
export function recordFeedback(p: KidProgress, lessonId: string, rating: FeedbackRating, today: string): KidProgress {
  const rest = (p.feedback ?? []).filter((f) => f.lessonId !== lessonId);
  return { ...p, feedback: [...rest, { lessonId, rating, date: today }] };
}

function logActivity(p: KidProgress, entry: ActivityEntry): KidProgress {
  const cutoff = addDays(entry.date, -ACTIVITY_DAYS_KEPT);
  return { ...p, activity: [...p.activity.filter((a) => a.date >= cutoff), entry] };
}

/** The end of every run of questions: count each answer, log the run and hand out badges. */
export function finishRun(
  p: KidProgress,
  answers: AnswerResult[],
  run: Pick<ActivityEntry, "date" | "kind" | "lessonId" | "passed" | "xp" | "seconds">,
): { progress: KidProgress; newBadges: string[] } {
  const correct = answers.filter((a) => a.correct);
  // Anything passed counts as playing today.
  const played = run.passed ? addStreakHeroes({ ...p, streak: updateStreak(p.streak, run.date) }) : p;
  return syncBadges(
    logActivity(tallyQuestions(played, answers, run.date), {
      ...run,
      correct: correct.length,
      total: answers.length,
      perfect: run.passed && correct.length === answers.length,
      phishCorrect: correct.filter((a) => PHISHING_LESSONS.includes(a.lessonId)).length,
    }),
  );
}

export function weeklyXp(p: KidProgress, wk: string) {
  return p.activity.filter((a) => weekKey(a.date) === wk).reduce((n, a) => n + a.xp, 0);
}

/* ============================================================
 * Finishing a lesson quiz
 * ========================================================== */

export interface LessonOutcome {
  correct: number;
  total: number;
  passMark: number;
  passed: boolean;
  perfect: boolean;
  firstPass: boolean;
  practice: boolean; // passed a lesson that was already passed before
  /** Already doubled if `boosted`, and includes `vipXp`. */
  xp: number;
  /** The V.I.P XP for right answers. */
  vipXp: number;
  /** An XP booster was running. */
  boosted: boolean;
  keys: number;
  collectible?: string;
  newBadges: string[];
}

export function applyLessonResult(
  p: KidProgress,
  /**
   * `won` decides a boss battle; other lessons are passed by reaching the pass mark.
   * `perRight` is extra XP for each right answer (V.I.P), paid even if the lesson isn't passed.
   */
  input: { lesson: Lesson; answers: AnswerResult[]; seconds: number; today: string; won?: boolean; boosted?: boolean; perRight?: number },
): { progress: KidProgress; outcome: LessonOutcome } {
  const { lesson, answers, seconds, today, won, boosted = false, perRight = 0 } = input;
  const total = answers.length;
  const correct = answers.filter((a) => a.correct).length;
  const mark = passMark(total);
  const passed = won ?? correct >= mark;
  const perfect = passed && total > 0 && correct === total;

  const prev = p.lessons[lesson.id];
  const firstPass = passed && !prev?.passed;
  const baseXp = firstPass ? lesson.xp : passed ? Math.max(2, Math.round(lesson.xp * PRACTICE_XP_SHARE)) : 0;
  const vipXp = correct * perRight;
  const xp = baseXp * (boosted ? BOOST_TIMES : 1) + vipXp;
  const keys = (firstPass ? FIRST_PASS_KEYS : 0) + (perfect && !prev?.perfect ? PERFECT_BONUS_KEYS : 0);

  const bossPrize = BOSS_COLLECTIBLES[lesson.id];
  const collectible = firstPass && bossPrize && !p.collectibles.includes(bossPrize) ? bossPrize : undefined;

  // Battles vary in length, so the best score is the best share of right answers.
  const best =
    !prev?.total || correct / total >= prev.bestCorrect / prev.total
      ? { bestCorrect: correct, total }
      : { bestCorrect: prev.bestCorrect, total: prev.total };

  // Wrong answers go to the review list; right answers clear them from it.
  const fixed = new Set(answers.filter((a) => a.correct).map((a) => a.key));
  const kept = p.mistakes.filter((m) => !fixed.has(`${m.lessonId}:${m.qIndex}`));
  const keptKeys = new Set(kept.map((m) => `${m.lessonId}:${m.qIndex}`));
  const added = answers
    .filter((a) => !a.correct && !keptKeys.has(a.key))
    .map((a) => ({ lessonId: a.lessonId, qIndex: a.qIndex, addedOn: today }));

  const next: KidProgress = {
    ...p,
    xp: p.xp + xp,
    keys: p.keys + keys,
    collectibles: collectible ? [...p.collectibles, collectible] : p.collectibles,
    mistakes: [...kept, ...added],
    lessons: {
      ...p.lessons,
      [lesson.id]: {
        attempts: (prev?.attempts ?? 0) + 1,
        passed: passed || !!prev?.passed,
        ...best,
        perfect: perfect || !!prev?.perfect,
        firstPassedOn: prev?.firstPassedOn ?? (passed ? today : undefined),
      },
    },
  };
  const synced = finishRun(next, answers, { date: today, kind: "lesson", lessonId: lesson.id, passed, xp, seconds });
  return {
    progress: synced.progress,
    outcome: {
      correct,
      total,
      passMark: mark,
      passed,
      perfect,
      firstPass,
      practice: passed && !firstPass,
      xp,
      vipXp,
      boosted: boosted && passed,
      keys,
      collectible,
      newBadges: synced.newBadges,
    },
  };
}

/* ============================================================
 * Review (practising past mistakes)
 * ========================================================== */

export function reviewQuestions(p: KidProgress, rand: () => number = Math.random, limit = 6) {
  return shuffle(p.mistakes, rand)
    .slice(0, limit)
    .map((m) => prepareQuestion(m.lessonId, m.qIndex, rand))
    .filter((q): q is PreparedQuestion => q !== null);
}

export function applyReviewResult(
  p: KidProgress,
  input: { answers: AnswerResult[]; seconds: number; today: string; boosted?: boolean; perRight?: number },
): { progress: KidProgress; xp: number; fixed: number; newBadges: string[] } {
  const { answers, seconds, today, boosted, perRight = 0 } = input;
  const fixedKeys = new Set(answers.filter((a) => a.correct).map((a) => a.key));
  const fixed = fixedKeys.size;
  const xp = fixed * (REVIEW_XP_PER_FIX * (boosted ? BOOST_TIMES : 1) + perRight);
  const next: KidProgress = {
    ...p,
    xp: p.xp + xp,
    mistakes: p.mistakes.filter((m) => !fixedKeys.has(`${m.lessonId}:${m.qIndex}`)),
  };
  const synced = finishRun(next, answers, { date: today, kind: "review", passed: fixed > 0, xp, seconds });
  return { progress: synced.progress, xp, fixed, newBadges: synced.newBadges };
}

/* ============================================================
 * Skip tests ("Jump here")
 * ========================================================== */

export interface SkipOutcome {
  passed: boolean;
  correct: number;
  total: number;
  mistakes: number;
  /** Lessons newly marked as passed. */
  credited: number;
  xp: number;
  keys: number;
  collectibles: string[];
  newBadges: string[];
}

/**
 * Finish a skip test for `world`. Passing (all questions answered, at most
 * SKIP_MAX_MISTAKES wrong) marks every lesson in this world and every earlier world
 * as passed, so the next world opens. Wrong answers go to Review either way.
 */
export function applySkipResult(
  p: KidProgress,
  input: { world: World; answers: AnswerResult[]; total: number; seconds: number; today: string },
): { progress: KidProgress; outcome: SkipOutcome } {
  const { world, answers, total, seconds, today } = input;
  const correct = answers.filter((a) => a.correct).length;
  const mistakes = answers.length - correct;
  const passed = answers.length >= total && mistakes <= SKIP_MAX_MISTAKES;

  const fixed = new Set(answers.filter((a) => a.correct).map((a) => a.key));
  const kept = p.mistakes.filter((m) => !fixed.has(`${m.lessonId}:${m.qIndex}`));
  const keptKeys = new Set(kept.map((m) => `${m.lessonId}:${m.qIndex}`));
  const added = answers
    .filter((a) => !a.correct && !keptKeys.has(a.key))
    .map((a) => ({ lessonId: a.lessonId, qIndex: a.qIndex, addedOn: today }));

  let lessons = p.lessons;
  let credited = 0;
  const collectibles: string[] = [];
  if (passed) {
    lessons = { ...p.lessons };
    const wi = WORLDS.findIndex((w) => w.id === world.id);
    for (const w of WORLDS.slice(0, wi + 1)) {
      for (const l of w.lessons) {
        const prev = lessons[l.id];
        if (prev?.passed) continue;
        credited++;
        lessons[l.id] = {
          attempts: prev?.attempts ?? 0,
          passed: true,
          bestCorrect: prev?.bestCorrect ?? 0,
          total: prev?.total ?? l.quiz.length,
          perfect: prev?.perfect ?? false,
          firstPassedOn: today,
          testedOut: true,
        };
        const prize = BOSS_COLLECTIBLES[l.id];
        if (prize && !p.collectibles.includes(prize)) collectibles.push(prize);
      }
    }
  }
  const xp = passed ? credited * SKIP_XP_PER_LESSON : 0;
  const keys = passed && credited ? SKIP_KEYS : 0;

  const next: KidProgress = {
    ...p,
    xp: p.xp + xp,
    keys: p.keys + keys,
    lessons,
    collectibles: [...p.collectibles, ...collectibles],
    mistakes: [...kept, ...added],
  };
  const synced = finishRun(next, answers, { date: today, kind: "skip", passed, xp, seconds });
  return {
    progress: synced.progress,
    outcome: { passed, correct, total, mistakes, credited, xp, keys, collectibles, newBadges: synced.newBadges },
  };
}

/* ============================================================
 * Missions
 * ========================================================== */

export interface MissionDef {
  id: string;
  title: string;
  desc: string;
  tag: "Daily" | "Weekly" | "Special";
  period: "daily" | "weekly" | "once";
  goal: number;
  color: string;
  reward: { xp?: number; keys?: number; collectible?: string };
  rewardLabel: string;
  progress: (p: KidProgress, today: string) => number;
}

const lessonRunsOn = (p: KidProgress, day: string) =>
  p.activity.filter((a) => a.kind === "lesson" && a.date === day);
const thisWeek = (p: KidProgress, today: string) =>
  p.activity.filter((a) => weekKey(a.date) === weekKey(today));

export const MISSIONS: MissionDef[] = [
  {
    id: "daily-drill",
    title: "Daily Drill",
    desc: "Pass 1 lesson today",
    tag: "Daily",
    period: "daily",
    goal: 1,
    color: "#17b8c9",
    reward: { xp: 20, keys: 10, collectible: "col2" },
    rewardLabel: "+20 XP",
    progress: (p, today) => lessonRunsOn(p, today).filter((a) => a.passed).length,
  },
  {
    id: "perfect-day",
    title: "Perfect Practice",
    desc: "Get a perfect score today",
    tag: "Daily",
    period: "daily",
    goal: 1,
    color: "#9bd42b",
    reward: { keys: 15 },
    rewardLabel: "+15 Keys",
    progress: (p, today) => lessonRunsOn(p, today).filter((a) => a.perfect).length,
  },
  {
    id: "phish-hunter",
    title: "Phish Hunter",
    desc: "Answer 5 phishing questions right this week",
    tag: "Weekly",
    period: "weekly",
    goal: 5,
    color: "#ff7a59",
    reward: { xp: 50 },
    rewardLabel: "+50 XP",
    progress: (p, today) => thisWeek(p, today).reduce((n, a) => n + a.phishCorrect, 0),
  },
  {
    id: "weekly-xp",
    title: "Weekly Grind",
    desc: "Earn 100 XP from lessons this week",
    tag: "Weekly",
    period: "weekly",
    goal: 100,
    color: "#ffc93c",
    reward: { keys: 25 },
    rewardLabel: "+25 Keys",
    progress: (p, today) =>
      thisWeek(p, today).filter((a) => a.kind !== "mission").reduce((n, a) => n + a.xp, 0),
  },
  {
    id: "streak-keeper",
    title: "Streak Keeper",
    desc: "Reach a 3-day streak",
    tag: "Special",
    period: "once",
    goal: 3,
    color: "#ff5a5f",
    reward: { keys: 30 },
    rewardLabel: "+30 Keys",
    progress: (p) => p.streak.best,
  },
  {
    id: "level-five",
    title: "Secret Mission",
    desc: "Reach Level 5",
    tag: "Special",
    period: "once",
    goal: 5,
    color: "#2a4474",
    reward: { keys: 50 },
    rewardLabel: "🎁 50 Keys",
    progress: (p) => levelFromXp(p.xp).level,
  },
];

export function missionPeriodKey(m: MissionDef, today: string) {
  return m.period === "daily" ? today : m.period === "weekly" ? weekKey(today) : "once";
}

export function missionStatus(m: MissionDef, p: KidProgress, today: string) {
  const progress = Math.min(m.goal, m.progress(p, today));
  const claimed = p.claimedMissions.includes(`${m.id}@${missionPeriodKey(m, today)}`);
  return { progress, done: progress >= m.goal, claimed };
}

export function claimMission(
  p: KidProgress,
  missionId: string,
  today: string,
): { ok: boolean; progress: KidProgress; xp: number; keys: number; collectible?: string; newBadges: string[] } {
  const m = MISSIONS.find((x) => x.id === missionId);
  const fail = { ok: false, progress: p, xp: 0, keys: 0, newBadges: [] };
  if (!m) return fail;
  const status = missionStatus(m, p, today);
  if (!status.done || status.claimed) return fail;

  const xp = m.reward.xp ?? 0;
  const keys = m.reward.keys ?? 0;
  const prize = m.reward.collectible;
  const collectible = prize && !p.collectibles.includes(prize) ? prize : undefined;
  let next: KidProgress = {
    ...p,
    xp: p.xp + xp,
    keys: p.keys + keys,
    collectibles: collectible ? [...p.collectibles, collectible] : p.collectibles,
    claimedMissions: [...p.claimedMissions, `${m.id}@${missionPeriodKey(m, today)}`],
  };
  if (xp) {
    next = logActivity(next, {
      date: today, kind: "mission", correct: 0, total: 0, passed: true, perfect: false,
      xp, seconds: 0, phishCorrect: 0,
    });
  }
  const synced = syncBadges(next);
  return { ok: true, progress: synced.progress, xp, keys, collectible, newBadges: synced.newBadges };
}

/* ============================================================
 * Shop: characters and streak freezes
 * ========================================================== */

export interface HeroRequirement {
  kind: "keys" | "level" | "badges" | "streak" | "collectible";
  /** Collectible id, for that kind. */
  id?: string;
  /** e.g. "Level 10" or "Data Gem". */
  label: string;
  have: number;
  need: number;
  met: boolean;
  /** How to get there, in a few words. */
  howTo: string;
}

/** Everything a hero asks for, and how far along this player is. */
export function heroRequirements(p: KidProgress, c: Character): HeroRequirement[] {
  const u = c.unlock ?? {};
  const out: Omit<HeroRequirement, "met">[] = [];
  if (u.level) out.push({ kind: "level", label: `Level ${u.level}`, have: levelFromXp(p.xp).level, need: u.level, howTo: "Earn XP from lessons and missions" });
  if (u.badges) out.push({ kind: "badges", label: `${u.badges} badges`, have: p.badges.length, need: u.badges, howTo: "See them all on the Badges tab" });
  if (u.streak) out.push({ kind: "streak", label: `${u.streak}-day streak`, have: p.streak.best, need: u.streak, howTo: "Pass a lesson every day" });
  for (const id of u.collectibles ?? []) {
    const item = COLLECTIBLES.find((x) => x.id === id);
    if (item) out.push({ kind: "collectible", id, label: item.name, have: p.collectibles.includes(id) ? 1 : 0, need: 1, howTo: item.howTo });
  }
  if (u.keys) out.push({ kind: "keys", label: `${u.keys.toLocaleString("en-US")} Cyber Keys`, have: p.keys, need: u.keys, howTo: "Win keys from lessons and missions" });
  return out.map((r) => ({ ...r, have: Math.min(r.have, r.need), met: r.have >= r.need }));
}

/** Get a hero and equip it. Keys are spent; levels, badges, streaks and collectibles are only checked. */
export function unlockCharacter(
  p: KidProgress,
  id: string,
  now = Date.now(),
): { ok: boolean; reason?: string; progress: KidProgress } {
  const char = CHARACTERS.find((c) => c.id === id);
  if (!char) return { ok: false, reason: "Not found", progress: p };
  if (p.ownedCharacters.includes(id)) return { ok: true, progress: { ...p, selectedCharacter: id } };
  if (char.vip) return { ok: false, reason: `${char.name} comes with V.I.P.`, progress: p };
  if (char.kit) return { ok: false, reason: `${char.name} comes in the ${KITS.find((k) => k.id === char.kit)?.name}.`, progress: p };
  if (!isAvailable(char, now)) return { ok: false, reason: `${char.name} isn't in the shop right now.`, progress: p };
  const missing = heroRequirements(p, char).find((r) => !r.met);
  if (missing) {
    const reason =
      missing.kind === "keys"
        ? `You need ${(missing.need - missing.have).toLocaleString("en-US")} more Cyber Keys!`
        : missing.kind === "collectible"
          ? `You need the ${missing.label}. ${missing.howTo}!`
          : `You need ${missing.kind === "level" ? "to reach " : missing.kind === "streak" ? "a " : ""}${missing.label}!`;
    return { ok: false, reason, progress: p };
  }
  return {
    ok: true,
    progress: { ...p, keys: p.keys - (char.unlock?.keys ?? 0), ownedCharacters: [...p.ownedCharacters, id], selectedCharacter: id },
  };
}

export function buyFreeze(p: KidProgress, today: string): { ok: boolean; reason?: string; progress: KidProgress } {
  if (freezeStatus(p.streak, today).ready >= MAX_FREEZES)
    return { ok: false, reason: `You can hold up to ${MAX_FREEZES} freezes.`, progress: p };
  if (p.keys < FREEZE_COST)
    return { ok: false, reason: `You need ${FREEZE_COST - p.keys} more Cyber Keys!`, progress: p };
  return { ok: true, progress: { ...p, keys: p.keys - FREEZE_COST, streak: addFreeze(p.streak, today) } };
}

/** One more freeze. It has to be there before the missed day, so it can't bring back a streak that has ended. */
export function addFreeze(s: StreakState, today: string): StreakState {
  const ended = missedDays(s, today) > s.freezes;
  return { ...s, freezes: s.freezes + 1, ...(ended && { count: 0, lastDate: null }) };
}

/* ============================================================
 * Shield Leagues
 * ========================================================== */

export interface LeagueRanker {
  rank: number;
  name: string;
  xp: number;
  avatar: string;
  isMe?: boolean;
  isBot?: boolean;
  isFamily?: boolean;
  /** What the player shows off: their banner (banners.ts) and the ring around their hero (heroRing.ts). */
  banner?: Banner;
  ring?: HeroRing;
}

type LeaguePlayer = Pick<LeagueRanker, "name" | "avatar" | "xp" | "banner" | "ring">;

export function hashString(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Small deterministic random generator, so a league's bots are the same all week. */
export function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** The XP each practice bot finishes the week with. Higher leagues are tougher. */
export function botWeeklyXp(leagueIndex: number, wk: string, count: number) {
  const rand = seededRandom(hashString(`${wk}#${leagueIndex}`));
  const base = 20 + leagueIndex * 35;
  const spread = 120 + leagueIndex * 25;
  return Array.from({ length: count }, (_, i) => Math.round(base + rand() * spread + (count - 1 - i) * 4));
}

export function buildLeagueBoard(opts: {
  leagueIndex: number;
  weekKey: string;
  fraction: number; // how far through the week; bots earn their XP gradually
  /** Left out when looking at a league the player isn't in. */
  me?: LeaguePlayer;
  family?: LeaguePlayer[];
}): LeagueRanker[] {
  // A big class doesn't fit, so the ones in the lead are kept.
  const family = [...(opts.family ?? [])].sort((a, b) => b.xp - a.xp).slice(0, LEAGUE_SIZE - 6);
  const botCount = LEAGUE_SIZE - (opts.me ? 1 : 0) - family.length;
  const offset = hashString(opts.weekKey) % BOT_NAMES.length;
  const bots: LeagueRanker[] = botWeeklyXp(opts.leagueIndex, opts.weekKey, botCount).map((xp, i) => ({
    rank: 0,
    name: BOT_NAMES[(offset + i) % BOT_NAMES.length],
    avatar: BOT_AVATARS[(offset + i) % BOT_AVATARS.length],
    xp: Math.round(xp * opts.fraction),
    isBot: true,
  }));
  const everyone: LeagueRanker[] = [
    ...bots,
    ...family.map((f) => ({ rank: 0, ...f, isFamily: true })),
    ...(opts.me ? [{ rank: 0, ...opts.me, isMe: true }] : []),
  ];
  return everyone
    .sort((a, b) => b.xp - a.xp || Number(!!b.isMe) - Number(!!a.isMe))
    .map((e, i) => ({ ...e, rank: i + 1 }));
}

/** Which week in a row this is in the player's league, counting from 1. */
export function leagueWeeks(p: KidProgress, today: string) {
  const { lastChange, weekKey: wk } = p.league;
  // Someone who has never moved has been here since they started.
  const started = [wk, ...p.activity.map((a) => a.date), ...Object.values(p.lessons).flatMap((l) => l.firstPassedOn ?? [])].reduce((a, b) => (b < a ? b : a));
  return Math.max(0, Math.round(daysBetween(lastChange?.weekKey ?? weekKey(started), weekKey(today)) / 7)) + 1;
}

/** The league a player was in during a week. Another player's app may have moved them on from it already. */
const leagueDuring = ({ league }: KidProgress, wk: string) => (league.lastChange && league.lastChange.weekKey > wk && league.weekKey > wk ? league.lastChange.from : league.index);

/** Where a player finished a week, on the same board the Leagues page shows. */
function finalRank(p: KidProgress, wk: string, others: KidProgress[]) {
  const family = others.filter((o) => leagueDuring(o, wk) === p.league.index).map((o) => ({ name: "family", avatar: "", xp: weeklyXp(o, wk) }));
  const board = buildLeagueBoard({ leagueIndex: p.league.index, weekKey: wk, fraction: 1, me: { name: "me", avatar: "", xp: weeklyXp(p, wk) }, family });
  return board.find((e) => e.isMe)!.rank;
}

/**
 * At the start of a new week, settle last week's league: top 5 promote, bottom 5 demote
 * (never below Bronze). Missing a whole week counts as 0 XP for that week.
 * `others` are the other players on this device. `won` means first place in the top league,
 * in the last week they played there, even if they missed some weeks since. That same week
 * counts as a top 3 finish if they were 1st, 2nd or 3rd.
 */
export function settleLeague(p: KidProgress, today: string, others: KidProgress[] = []): { progress: KidProgress; changed: boolean; won: boolean } {
  const current = weekKey(today);
  if (p.league.weekKey >= current) return { progress: p, changed: false, won: false };
  const top = LEAGUES.length - 1;
  const rank = finalRank(p, addDays(current, -7), others);
  let to = p.league.index;
  if (rank <= PROMOTE_COUNT) to = Math.min(top, to + 1);
  else if (rank > LEAGUE_SIZE - DEMOTE_COUNT) to = Math.max(0, to - 1);
  const lastChange = to !== p.league.index ? { weekKey: current, from: p.league.index, to } : p.league.lastChange;
  const placed = finalRank(p, p.league.weekKey, others);
  const podiums = placed <= 3 ? ((p.league.podiums ?? [0, 0, 0]).map((n, i) => n + (i === placed - 1 ? 1 : 0)) as Podiums) : p.league.podiums;
  const league = { index: to, weekKey: current, lastChange, ...(podiums && { podiums }) };
  return { progress: { ...p, league }, changed: true, won: p.league.index === top && placed === 1 };
}

/* ============================================================
 * Home and parent dashboard helpers
 * ========================================================== */

export function tipForDay(today: string) {
  const n = daysBetween("2026-01-01", today);
  return DAILY_TIPS[((n % DAILY_TIPS.length) + DAILY_TIPS.length) % DAILY_TIPS.length];
}

/** Minutes of learning on each day of the current week, Monday first. */
export function weekMinutes(p: KidProgress, today: string) {
  const monday = weekKey(today);
  return ["M", "T", "W", "T", "F", "S", "S"].map((label, i) => {
    const day = addDays(monday, i);
    const seconds = p.activity.filter((a) => a.date === day).reduce((n, a) => n + a.seconds, 0);
    return { label, day, minutes: Math.round(seconds / 60) };
  });
}

/** Lessons the kid found hardest: open review questions first, then failed attempts. */
export function weakAreas(p: KidProgress) {
  const counts = new Map<string, number>();
  for (const m of p.mistakes) counts.set(m.lessonId, (counts.get(m.lessonId) ?? 0) + 1);
  for (const [id, rec] of Object.entries(p.lessons)) {
    if (!rec.passed && rec.attempts > 0 && !counts.has(id)) counts.set(id, 0);
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([lessonId, openQuestions]) => ({ ...findLesson(lessonId)!, openQuestions }))
    .filter((x) => x.lesson);
}
