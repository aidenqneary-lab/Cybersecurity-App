/**
 * Teacher portal rules: tasks a teacher assigns, which modules (worlds) students
 * can open, and the numbers on the teacher's pages.
 *
 * Pure functions over saved data (no React, no storage), covered by classroom.test.ts.
 */
import { WORLDS, type Lesson, type World } from "./gameData";
import { RECHARGE_QUESTION_COUNT, addDays, dateKey, daysBetween, findLesson, isLessonUnlocked, isWorldUnlocked, nextLesson, type KidProgress } from "./gameRules";
import { agentSummary, csvCell, questionInsights } from "./insights";
import type { Family, KidProfile } from "./storage";

export const TEACHER_PIN_LENGTH = 5;
export const MAX_STUDENTS = 60;
export const MAX_NAME_LENGTH = 30;

/** PINs a class would guess first: one digit repeated, or digits in a row. */
export const isEasyPin = (pin: string) => /^(\d)\1+$/.test(pin) || "0123456789".includes(pin) || "9876543210".includes(pin);

/* ============================================================
 * Types
 * ========================================================== */

/**
 * Who can open a module.
 * auto: the game's own rule (beat the previous boss).  open: right away.  closed: never.
 */
export type ModuleMode = "auto" | "open" | "closed";
export type ModuleModes = Record<string, ModuleMode>;

/** One student's work on one task. Scores are percentages, 0 to 100. */
export interface TaskResult {
  attempts: number;
  passed: boolean;
  firstPct: number;
  bestPct: number;
  seconds: number;
  lastOn: string;
  completedOn?: string;
}

export interface Assignment {
  id: string;
  lessonId: string;
  assignedOn: string;
  dueOn: string | null;
  note: string;
  /** null = the whole class, including students added later. */
  kidIds: string[] | null;
  results: Record<string, TaskResult>;
}

export interface Classroom {
  name: string;
  assignments: Assignment[];
  /** Class-wide rule for each module; missing = auto. Students can have their own (KidProfile.modules). */
  modules: ModuleModes;
  /** Whether students may use "Test out" and "Jump here". */
  allowSkip: boolean;
}

export const newClassroom = (): Classroom => ({ name: "My class", assignments: [], modules: {}, allowSkip: true });

/** The class whose tasks and rules apply when this kid plays: the teacher's on this device, or one they joined. */
export const classFor = (family: Family | null, kid: KidProfile): Classroom | null =>
  family?.role === "teacher" ? classroomOf(family) : kid.joined?.approved ? kid.joined.classroom : null;

export const classroomOf = (family: Family | null): Classroom => family?.classroom ?? newClassroom();

/** The name a teacher sees: the one they typed, or the agent name. */
export const studentName = (k: KidProfile) => k.displayName || k.username;

export const byName = (a: KidProfile, b: KidProfile) =>
  studentName(a).localeCompare(studentName(b), undefined, { sensitivity: "base", numeric: true });

/* ============================================================
 * What a student can open
 * ========================================================== */

export interface Access {
  modes: ModuleModes;
  /** Lessons the teacher has assigned. These always open, even in a closed module. */
  tasks: ReadonlySet<string>;
  allowSkip: boolean;
}

const NO_LIMITS: Access = { modes: {}, tasks: new Set(), allowSkip: true };

export function accessFor(family: Family | null, kid: KidProfile): Access {
  const c = classFor(family, kid);
  if (!c) return NO_LIMITS;
  return {
    modes: { ...c.modules, ...kid.modules },
    tasks: new Set(tasksFor(c, kid.id).map((a) => a.lessonId)),
    allowSkip: c.allowSkip,
  };
}

export const moduleMode = (a: Access, worldId: string): ModuleMode => a.modes[worldId] ?? "auto";

export function canOpenWorld(world: World, p: KidProgress, a: Access) {
  const mode = moduleMode(a, world.id);
  return mode === "auto" ? isWorldUnlocked(world, p) : mode === "open";
}

export function canOpenLesson(world: World, index: number, p: KidProgress, a: Access) {
  const lesson = world.lessons[index];
  if (!lesson) return false;
  return a.tasks.has(lesson.id) || isLessonUnlocked(world, index, p, canOpenWorld(world, p, a));
}

export const canSkipTo = (world: World, a: Access) => a.allowSkip && moduleMode(a, world.id) !== "closed";

export const nextOpenLesson = (p: KidProgress, a: Access) => nextLesson(p, (w) => canOpenWorld(w, p, a));

/* ============================================================
 * Tasks
 * ========================================================== */

export const isAssignedTo = (a: Assignment, kidId: string) => a.kidIds === null || a.kidIds.includes(kidId);

export const tasksFor = (c: Classroom, kidId: string) => c.assignments.filter((a) => isAssignedTo(a, kidId));

export type TaskStatus = "done" | "late" | "overdue" | "started" | "todo";

export function taskStatus(a: Assignment, kidId: string, today: string): TaskStatus {
  const r = a.results[kidId];
  if (r?.passed) return a.dueOn && r.completedOn && r.completedOn > a.dueOn ? "late" : "done";
  if (a.dueOn && a.dueOn < today) return "overdue";
  return r ? "started" : "todo";
}

export const isFinished = (s: TaskStatus) => s === "done" || s === "late";

/** A student's unfinished tasks, soonest due first. */
export function openTasks(c: Classroom, kidId: string, today: string) {
  return tasksFor(c, kidId)
    .map((assignment) => ({ assignment, status: taskStatus(assignment, kidId, today), found: findLesson(assignment.lessonId)! }))
    .filter((t) => t.found && !isFinished(t.status))
    .sort((a, b) => (a.assignment.dueOn ?? "9999").localeCompare(b.assignment.dueOn ?? "9999"));
}

/** "4 Nov" in the reader's own format; adds the weekday when asked. */
export function formatDay(day: string, weekday = false) {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: weekday ? "short" : undefined, day: "numeric", month: "short" });
}

export function dueLabel(dueOn: string | null, today: string) {
  if (!dueOn) return "No due date";
  const days = daysBetween(today, dueOn);
  if (days < 0) return `Was due ${formatDay(dueOn, true)}`;
  return days === 0 ? "Due today" : days === 1 ? "Due tomorrow" : `Due ${formatDay(dueOn, true)}`;
}

const pct = (n: number, of: number) => (of > 0 ? Math.round((n / of) * 100) : 0);
const mean = (list: number[]) => (list.length ? Math.round(list.reduce((n, v) => n + v, 0) / list.length) : null);

/** Save one run of a lesson to every task it counts for. */
export function recordTaskRun(
  c: Classroom,
  kidId: string,
  run: { lessonId: string; correct: number; total: number; passed: boolean; seconds: number; today: string },
): { classroom: Classroom; finished: number } {
  let finished = 0;
  const score = pct(run.correct, run.total);
  const assignments = c.assignments.map((a) => {
    if (a.lessonId !== run.lessonId || !isAssignedTo(a, kidId)) return a;
    const prev = a.results[kidId];
    if (run.passed && !prev?.passed) finished++;
    const result: TaskResult = {
      attempts: (prev?.attempts ?? 0) + 1,
      passed: run.passed || !!prev?.passed,
      firstPct: prev?.firstPct ?? score,
      bestPct: Math.max(prev?.bestPct ?? 0, score),
      seconds: (prev?.seconds ?? 0) + run.seconds,
      lastOn: run.today,
      completedOn: prev?.completedOn ?? (run.passed ? run.today : undefined),
    };
    return { ...a, results: { ...a.results, [kidId]: result } };
  });
  return { classroom: { ...c, assignments }, finished };
}

/** Forget a student's task results (after a reset), or the student altogether (after removing them). */
export function forgetStudent(c: Classroom, kidId: string, removed: boolean): Classroom {
  const assignments = c.assignments.map((a) => {
    const { [kidId]: _gone, ...results } = a.results;
    return { ...a, results, kidIds: removed && a.kidIds ? a.kidIds.filter((id) => id !== kidId) : a.kidIds };
  });
  // A task that was only for a removed student has nobody left to do it.
  return { ...c, assignments: assignments.filter((a) => a.kidIds === null || a.kidIds.length > 0) };
}

export function assignmentStats(a: Assignment, kids: KidProfile[], today: string) {
  const rows = kids
    .filter((k) => isAssignedTo(a, k.id))
    .map((kid) => ({ kid, status: taskStatus(a, kid.id, today), result: a.results[kid.id] as TaskResult | undefined }));
  const tried = rows.flatMap((r) => (r.result ? [r.result] : []));
  const done = rows.filter((r) => isFinished(r.status)).length;
  return {
    rows,
    done,
    trying: rows.filter((r) => r.result && !isFinished(r.status)).length,
    overdue: rows.filter((r) => r.status === "overdue").length,
    donePct: pct(done, rows.length),
    avgBest: mean(tried.map((r) => r.bestPct)),
    avgFirst: mean(tried.map((r) => r.firstPct)),
    avgMinutes: tried.length ? Math.max(1, Math.round(tried.reduce((n, r) => n + r.seconds, 0) / tried.length / 60)) : null,
  };
}

/* ============================================================
 * Students and class
 * ========================================================== */

/** Share of answers that were right, 0 to 100, or null before any answers. */
function accuracyOf(p: KidProgress, lessonIds?: Set<string>) {
  let right = 0;
  let wrong = 0;
  for (const [key, s] of Object.entries(p.questions ?? {})) {
    if (lessonIds && !lessonIds.has(key.split(":")[0])) continue;
    right += s.right;
    wrong += s.wrong;
  }
  return right + wrong ? pct(right, right + wrong) : null;
}

const WORLD_LESSONS = new Map(WORLDS.map((w) => [w.id, new Set(w.lessons.map((l) => l.id))]));

export function moduleStats(k: KidProfile, world: World) {
  return {
    passed: world.lessons.filter((l) => k.progress.lessons[l.id]?.passed).length,
    total: world.lessons.length,
    accuracy: accuracyOf(k.progress, WORLD_LESSONS.get(world.id)),
  };
}

export function studentStats(k: KidProfile, c: Classroom, today: string) {
  const tasks = tasksFor(c, k.id);
  const statuses = tasks.map((a) => taskStatus(a, k.id, today));
  const results = tasks.flatMap((a) => (a.results[k.id] ? [a.results[k.id]] : []));
  const summary = agentSummary(k, today);
  return {
    ...summary,
    accuracy: accuracyOf(k.progress),
    totalMinutes: Math.round(k.progress.activity.reduce((n, a) => n + a.seconds, 0) / 60),
    daysAway: summary.lastActive ? daysBetween(summary.lastActive, today) : null,
    tasks: tasks.length,
    tasksDone: statuses.filter(isFinished).length,
    tasksOverdue: statuses.filter((s) => s === "overdue").length,
    taskScore: mean(results.map((r) => r.bestPct)),
  };
}

export function classStats(kids: KidProfile[], c: Classroom, today: string) {
  const all = kids.map((k) => studentStats(k, c, today));
  const sum = (f: (s: (typeof all)[number]) => number) => all.reduce((n, s) => n + f(s), 0);
  const tasks = sum((s) => s.tasks);
  return {
    students: kids.length,
    active: all.filter((s) => s.weekMinutes > 0 || s.weekXp > 0).length,
    accuracy: mean(all.flatMap((s) => (s.accuracy === null ? [] : [s.accuracy]))),
    minutes: sum((s) => s.weekMinutes),
    tasks,
    tasksDonePct: tasks ? pct(sum((s) => s.tasksDone), tasks) : null,
  };
}

/** Days without practice before a student is flagged. */
export const AWAY_DAYS = 7;
export const LOW_ACCURACY = 60;

/** Students who may need a nudge, most reasons first. */
export function needsAttention(kids: KidProfile[], c: Classroom, today: string) {
  return kids
    .map((kid) => {
      const s = studentStats(kid, c, today);
      const reasons: string[] = [];
      if (s.tasksOverdue) reasons.push(`${s.tasksOverdue} overdue task${s.tasksOverdue === 1 ? "" : "s"}`);
      if (s.accuracy !== null && s.accuracy < LOW_ACCURACY) reasons.push(`${s.accuracy}% of answers right`);
      if (s.daysAway === null) {
        if (daysBetween(kid.createdAt, today) >= AWAY_DAYS) reasons.push("Hasn't started");
      } else if (s.daysAway >= AWAY_DAYS) reasons.push(`Away ${s.daysAway} days`);
      return { kid, reasons };
    })
    .filter((r) => r.reasons.length)
    .sort((a, b) => b.reasons.length - a.reasons.length || byName(a.kid, b.kid));
}

/** Minutes of practice on each of the last `days` days, oldest first. */
export function dailyMinutes(kids: KidProfile[], today: string, days = 14) {
  const seconds = new Map<string, number>();
  for (const k of kids) for (const a of k.progress.activity) seconds.set(a.date, (seconds.get(a.date) ?? 0) + a.seconds);
  return Array.from({ length: days }, (_, i) => {
    const day = addDays(today, i - days + 1);
    return { day, minutes: Math.round((seconds.get(day) ?? 0) / 60) };
  });
}

/** Lessons with the lowest share of right answers, once there are enough answers to judge. */
export function hardestLessons(kids: KidProfile[], minAnswers = 3, below = 75) {
  const totals = new Map<string, { right: number; wrong: number }>();
  for (const q of questionInsights(kids)) {
    const t = totals.get(q.lessonId) ?? { right: 0, wrong: 0 };
    totals.set(q.lessonId, { right: t.right + q.right, wrong: t.wrong + q.wrong });
  }
  return Array.from(totals, ([lessonId, t]) => ({
    found: findLesson(lessonId),
    answers: t.right + t.wrong,
    accuracy: pct(t.right, t.right + t.wrong),
  }))
    .filter((x): x is typeof x & { found: { world: World; lesson: Lesson } } => !!x.found && x.answers >= minAnswers && x.accuracy < below)
    .sort((a, b) => a.accuracy - b.accuracy);
}

/** Rough time to finish a lesson, for planning. */
export const lessonMinutes = (l: Lesson) => {
  const questions = l.kind === "boss" ? 10 : l.kind === "review" ? RECHARGE_QUESTION_COUNT : l.quiz.length;
  return Math.max(3, Math.round((l.cards.length + questions) * 0.6));
};

/* ============================================================
 * Names
 * ========================================================== */

export const cleanName = (s: string) => s.replace(/\s+/g, " ").trim().slice(0, MAX_NAME_LENGTH);

/** Split a pasted list (one name per line, or commas) into new names, leaving out repeats and names already in the class. */
export function parseNames(text: string, kids: KidProfile[]) {
  const taken = new Set(kids.map((k) => studentName(k).toLowerCase()));
  const names: string[] = [];
  const repeats: string[] = [];
  for (const raw of text.split(/[\n,;\t]+/)) {
    const name = cleanName(raw);
    if (!name) continue;
    if (taken.has(name.toLowerCase())) repeats.push(name);
    else {
      taken.add(name.toLowerCase());
      names.push(name);
    }
  }
  return { names, repeats };
}

/* ============================================================
 * Gradebook
 * ========================================================== */

/** Names come from a text box, so stop a spreadsheet reading one as a formula. */
const textCell = (s: string) => csvCell(/^[=+\-@]/.test(s) ? `'${s}` : s);

/** One row per student: overall numbers, then the best score for each task. */
export function buildGradebookCsv(kids: KidProfile[], c: Classroom, today = dateKey()) {
  const tasks = c.assignments.filter((a) => findLesson(a.lessonId));
  const head = [
    "Student", "Agent name", "Level", "XP", "Lessons passed", "Answers right %", "Tasks done", "Tasks assigned",
    "Tasks overdue", "Average task score %", "Minutes this week", "Minutes (90 days)", "Day streak", "Last active",
    ...tasks.map((a) => `${findLesson(a.lessonId)!.lesson.title}${a.dueOn ? ` (due ${a.dueOn})` : ""}`),
  ];
  const rows = [...kids].sort(byName).map((k) => {
    const s = studentStats(k, c, today);
    return [
      textCell(studentName(k)), csvCell(k.username),
      ...[s.level, s.xp, s.passed, s.accuracy, s.tasksDone, s.tasks, s.tasksOverdue, s.taskScore, s.weekMinutes, s.totalMinutes, s.streak, s.lastActive].map(csvCell),
      ...tasks.map((a) => {
        if (!isAssignedTo(a, k.id)) return "";
        const r = a.results[k.id];
        const status = taskStatus(a, k.id, today);
        return r ? `${r.bestPct}%${r.passed ? "" : " (not passed)"}` : status === "overdue" ? "overdue" : "to do";
      }),
    ];
  });
  return [head.map(csvCell), ...rows].map((r) => r.join(",")).join("\n");
}
