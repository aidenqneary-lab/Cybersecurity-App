import { describe, expect, it } from "vitest";
import {
  accessFor, assignmentStats, buildGradebookCsv, canOpenLesson, canOpenWorld, canSkipTo, classStats, dailyMinutes, forgetStudent,
  hardestLessons, isEasyPin, needsAttention, newClassroom, nextOpenLesson, openTasks, parseNames, recordTaskRun, studentStats, taskStatus,
  type Assignment, type Classroom,
} from "./classroom";
import { WORLDS } from "./gameData";
import { applyLessonResult, newProgress, type AnswerResult } from "./gameRules";
import type { Family, KidProfile } from "./storage";

const TODAY = "2026-11-04";
const [town, spy] = WORLDS;
const t1 = town.lessons[0];

const kid = (id: string, over: Partial<KidProfile> = {}): KidProfile => ({
  id, username: `Agent${id}`, displayName: id, createdAt: TODAY, progress: newProgress("bolt", TODAY), ...over,
});
const task = (over: Partial<Assignment> = {}): Assignment => ({
  id: "a1", lessonId: "t1", assignedOn: "2026-11-01", dueOn: null, note: "", kidIds: null, results: {}, ...over,
});
const room = (over: Partial<Classroom> = {}): Classroom => ({ ...newClassroom(), ...over });
const family = (classroom: Classroom, kids: KidProfile[], role: Family["role"] = "teacher"): Family => ({
  version: 1, pinHash: "x", pinSalt: "x", consentAt: null, role, kids, classroom,
});
const run = (over = {}) => ({ lessonId: "t1", correct: 2, total: 4, passed: false, seconds: 60, today: TODAY, ...over });
const played = (k: KidProfile, right: number, day = TODAY): KidProfile => {
  const answers: AnswerResult[] = t1.quiz.map((_, i) => ({ key: `t1:${i}`, lessonId: "t1", qIndex: i, correct: i < right }));
  return { ...k, progress: applyLessonResult(k.progress, { lesson: t1, answers, seconds: 120, today: day }).progress };
};

describe("module access", () => {
  const k = kid("Maya");

  it("follows the game's own unlock rules until the teacher changes something", () => {
    const a = accessFor(family(room(), [k]), k);
    expect(canOpenWorld(town, k.progress, a)).toBe(true);
    expect(canOpenWorld(spy, k.progress, a)).toBe(false);
    expect(nextOpenLesson(k.progress, a)?.lesson.id).toBe("t1");
  });

  it("closes and opens modules for the class, and a student's own rule wins", () => {
    const c = room({ modules: { [town.id]: "closed", [spy.id]: "open" } });
    const a = accessFor(family(c, [k]), k);
    expect(canOpenWorld(town, k.progress, a)).toBe(false);
    expect(canOpenLesson(town, 0, k.progress, a)).toBe(false);
    expect(canSkipTo(town, a)).toBe(false);
    expect(canOpenLesson(spy, 0, k.progress, a)).toBe(true);
    expect(canOpenLesson(spy, 1, k.progress, a)).toBe(false); // lessons still go in order
    expect(nextOpenLesson(k.progress, a)?.world.id).toBe(spy.id);
    const own = kid("Leo", { modules: { [town.id]: "auto" } });
    expect(canOpenWorld(town, own.progress, accessFor(family(c, [own]), own))).toBe(true);
  });

  it("always opens an assigned lesson, but nothing else in a closed module", () => {
    const c = room({ modules: { [spy.id]: "closed" }, assignments: [task({ lessonId: spy.lessons[2].id })] });
    const a = accessFor(family(c, [k]), k);
    expect(canOpenLesson(spy, 2, k.progress, a)).toBe(true);
    expect(canOpenLesson(spy, 1, k.progress, a)).toBe(false);
  });

  it("can turn test-outs off, and never limits a family", () => {
    const c = room({ allowSkip: false, modules: { [town.id]: "closed" } });
    expect(canSkipTo(spy, accessFor(family(c, [k]), k))).toBe(false);
    const home = accessFor(family(c, [k], "parent"), k);
    expect(canSkipTo(spy, home) && canOpenWorld(town, k.progress, home)).toBe(true);
  });
});

describe("tasks", () => {
  it("keeps the first score, the best score and the day it was passed", () => {
    let c = room({ assignments: [task()] });
    c = recordTaskRun(c, "Maya", run()).classroom;
    expect(taskStatus(c.assignments[0], "Maya", TODAY)).toBe("started");
    const second = recordTaskRun(c, "Maya", run({ correct: 4, passed: true }));
    expect(second.finished).toBe(1);
    const again = recordTaskRun(second.classroom, "Maya", run({ correct: 1, today: "2026-11-09" }));
    expect(again.finished).toBe(0);
    expect(again.classroom.assignments[0].results.Maya).toMatchObject({
      attempts: 3, passed: true, firstPct: 50, bestPct: 100, seconds: 180, completedOn: TODAY,
    });
  });

  it("ignores other lessons and students the task isn't for", () => {
    const c = room({ assignments: [task({ kidIds: ["Leo"] })] });
    expect(recordTaskRun(c, "Maya", run()).classroom.assignments[0].results).toEqual({});
    expect(recordTaskRun(c, "Leo", run({ lessonId: "t2" })).classroom.assignments[0].results).toEqual({});
  });

  it("knows due today from overdue and late", () => {
    expect(taskStatus(task({ dueOn: TODAY }), "Maya", TODAY)).toBe("todo");
    expect(taskStatus(task({ dueOn: "2026-11-03" }), "Maya", TODAY)).toBe("overdue");
    const late = recordTaskRun(room({ assignments: [task({ dueOn: "2026-11-03" })] }), "Maya", run({ passed: true }));
    expect(taskStatus(late.classroom.assignments[0], "Maya", TODAY)).toBe("late");
  });

  it("lists a student's open tasks soonest first", () => {
    const c = room({ assignments: [task({ id: "none" }), task({ id: "later", dueOn: "2026-12-01" }), task({ id: "soon", dueOn: "2026-11-05" })] });
    expect(openTasks(c, "Maya", TODAY).map((t) => t.assignment.id)).toEqual(["soon", "later", "none"]);
  });

  it("clears results on a reset, and drops solo tasks when a student is removed", () => {
    const c = recordTaskRun(room({ assignments: [task(), task({ id: "solo", kidIds: ["Maya"] })] }), "Maya", run()).classroom;
    expect(forgetStudent(c, "Maya", false).assignments.map((a) => a.results)).toEqual([{}, {}]);
    expect(forgetStudent(c, "Maya", true).assignments.map((a) => a.id)).toEqual(["a1"]);
  });
});

describe("statistics", () => {
  const maya = played(kid("Maya"), t1.quiz.length);
  const leo = played(kid("Leo"), 1, "2026-10-20");
  const zed = kid("Zed", { createdAt: "2026-10-01" });
  const kids = [maya, leo, zed];
  let c = room({ assignments: [task({ dueOn: "2026-11-02" })] });
  c = recordTaskRun(c, "Maya", run({ correct: 4, passed: true, today: "2026-11-02" })).classroom;

  it("sums up a student, a task and the class", () => {
    expect(studentStats(maya, c, TODAY)).toMatchObject({ accuracy: 100, tasks: 1, tasksDone: 1, tasksOverdue: 0, taskScore: 100, totalMinutes: 2 });
    expect(studentStats(zed, c, TODAY)).toMatchObject({ accuracy: null, daysAway: null, taskScore: null, tasksOverdue: 1 });
    expect(assignmentStats(c.assignments[0], kids, TODAY)).toMatchObject({ done: 1, overdue: 2, donePct: 33, avgBest: 100 });
    expect(classStats(kids, c, TODAY)).toMatchObject({ students: 3, active: 1, tasksDonePct: 33 });
  });

  it("flags who needs help and which lessons are hard", () => {
    const flagged = needsAttention(kids, c, TODAY);
    expect(flagged.map((f) => f.kid.id)).toEqual(["Leo", "Zed"]);
    expect(flagged[0].reasons).toContain("Away 15 days");
    expect(flagged[1].reasons).toContain("Hasn't started");
    expect(hardestLessons([leo])[0].found.lesson.id).toBe("t1");
    expect(hardestLessons([maya])).toEqual([]);
  });

  it("adds up minutes by day", () => {
    const days = dailyMinutes(kids, TODAY);
    expect(days).toHaveLength(14);
    expect(days[13]).toEqual({ day: TODAY, minutes: 2 });
  });

  it("spots PINs that are easy to guess", () => {
    expect(["11111", "12345", "98765"].every(isEasyPin)).toBe(true);
    expect(["48213", "11112"].some(isEasyPin)).toBe(false);
  });

  it("splits pasted names and skips repeats", () => {
    expect(parseNames("Ana\n maya \nBen  K, Ana\n\n", kids)).toEqual({ names: ["Ana", "Ben K"], repeats: ["maya", "Ana"] });
  });

  it("exports a gradebook, with formula-like names made safe", () => {
    const csv = buildGradebookCsv([...kids, kid("x", { displayName: "=1+1" })], c, TODAY).split("\n");
    expect(csv).toHaveLength(5);
    expect(csv[0]).toContain("(due 2026-11-02)");
    expect(csv.find((l) => l.startsWith("Maya"))).toMatch(/100%$/);
    expect(csv.find((l) => l.startsWith("Zed"))).toMatch(/overdue$/);
    expect(csv.some((l) => l.startsWith("'=1+1"))).toBe(true);
  });
});
