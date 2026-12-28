import { describe, expect, it } from "vitest";
import { newClassroom, taskStatus, type Assignment } from "./classroom";
import { WORLDS } from "./gameData";
import { applyLessonResult, newProgress } from "./gameRules";
import {
  admit, adoptDoc, applyStudentState, classDoc, cleanCode, goOffline, mergeClass, readProgress, showCode, snapshotOf,
  type ClassState, type OnlineClass,
} from "./online";
import type { Family, KidProfile } from "./storage";

const TODAY = "2026-12-28";
const t1 = WORLDS[0].lessons[0];

const kid = (id: string, over: Partial<KidProfile> = {}): KidProfile => ({
  id, username: "SwiftFalcon42", displayName: id, createdAt: TODAY, progress: newProgress("bolt", TODAY), ...over,
});
const task = (id: string, kidIds: string[] | null, over: Partial<Assignment> = {}): Assignment => ({
  id, lessonId: "t1", assignedOn: TODAY, dueOn: null, note: "", kidIds, results: {}, ...over,
});
const online = (over: Partial<OnlineClass> = {}): OnlineClass => ({
  id: "c", code: "BCDFGH", key: "k", open: true, rev: 0, sent: "", waiting: [], queue: [], ...over,
});
const family = (kids: KidProfile[], assignments: Assignment[] = [], over: Partial<OnlineClass> = {}): Family => ({
  version: 1, pinHash: "x", pinSalt: "x", consentAt: null, role: "teacher", kids, classroom: { ...newClassroom(), assignments }, online: online(over),
});
const state = (students: ClassState["students"]): ClassState => ({ id: "c", code: "BCDFGH", open: true, rev: 0, now: 0, students });
const played = (k: KidProfile): KidProfile => ({
  ...k,
  progress: applyLessonResult(k.progress, {
    lesson: t1, answers: t1.quiz.map((_, i) => ({ key: `t1:${i}`, lessonId: "t1", qIndex: i, correct: true })), seconds: 90, today: TODAY,
  }).progress,
});

describe("sending the class", () => {
  it("never includes a name the teacher typed", () => {
    const f = family([kid("Maya Robinson", { remote: "r1" }), kid("Leo")], [task("a", null), task("b", ["Maya Robinson"]), task("c", ["Leo"])]);
    const doc = classDoc(f);
    expect(JSON.stringify(doc)).not.toMatch(/Maya|Leo/);
    // Leo plays on the teacher's device, so his own task isn't sent.
    expect(doc.assignments.map((a) => [a.id, a.kidIds])).toEqual([["a", null], ["b", ["r1"]]]);
  });

  it("another device's changes come back without losing results or local-only tasks", () => {
    const result = { attempts: 1, passed: true, firstPct: 100, bestPct: 100, seconds: 9, lastOn: TODAY };
    const f = family([kid("m", { remote: "r1" }), kid("leo")], [task("a", ["m", "leo"], { results: { m: result } }), task("c", ["leo"]), task("gone", null)]);
    const doc = { ...classDoc(f), name: "Room 12", modules: { [WORLDS[1].id]: "closed" }, assignments: [{ ...task("a", ["r1"]), note: "Hi" }] };
    const next = adoptDoc(f, JSON.parse(JSON.stringify(doc)));
    expect(next.classroom).toMatchObject({ name: "Room 12", modules: { [WORLDS[1].id]: "closed" } });
    expect(next.classroom!.assignments.map((a) => [a.id, a.kidIds, a.note])).toEqual([["a", ["m", "leo"], "Hi"], ["c", ["leo"], ""]]);
    expect(next.classroom!.assignments[0].results.m).toEqual(result);
  });
});

describe("letting students in", () => {
  const asking = { waiting: [{ id: "r1", agent: "BraveOtter11" }] };

  it("adds a new student under the name the teacher types", () => {
    const next = admit(family([], [], asking), "r1", " Maya ", TODAY) as Family;
    expect(next.kids[0]).toMatchObject({ remote: "r1", displayName: "Maya", username: "BraveOtter11" });
    expect(next.online).toMatchObject({ waiting: [], queue: [{ id: "r1", action: "approve" }] });
  });

  it("matches a name already on the list, unless that student has played here or joined", () => {
    const listed = admit(family([kid("Maya")], [], asking), "r1", "maya", TODAY) as Family;
    expect(listed.kids).toHaveLength(1);
    expect(listed.kids[0]).toMatchObject({ id: "Maya", remote: "r1", username: "BraveOtter11" });
    expect(admit(family([played(kid("Maya"))], [], asking), "r1", "Maya", TODAY)).toHaveProperty("error");
    expect(admit(family([kid("Maya", { remote: "r9" })], [], asking), "r1", "Maya", TODAY)).toHaveProperty("error");
  });
});

describe("results from a student's device", () => {
  it("carry a finished task all the way to the teacher", () => {
    const teacher = family([kid("m", { remote: "r1" })], [task("a", null)]);
    const joined = { id: "r1", token: "t", approved: false, epoch: 0, classroom: newClassroom() };
    let student = applyStudentState(kid("s", { joined }), { approved: true, epoch: 0, name: "Room 12", doc: { assignments: classDoc(teacher).assignments } }, TODAY);
    expect(student.joined).toMatchObject({ approved: true, classroom: { name: "Room 12", assignments: [{ id: "a" }] } });
    student = played(student);
    student.joined!.classroom.assignments[0].results.s = { attempts: 1, passed: true, firstPct: 100, bestPct: 100, seconds: 90, lastOn: TODAY, completedOn: TODAY };
    const snapshot = JSON.parse(JSON.stringify(snapshotOf(student)));
    const next = mergeClass(teacher, state([{ id: "r1", agent: "SwiftFalcon42", approved: true, snapshot }]), TODAY);
    expect(next.kids[0].progress.lessons.t1.passed).toBe(true);
    expect(next.kids[0].displayName).toBe("m");
    expect(taskStatus(next.classroom!.assignments[0], "m", TODAY)).toBe("done");
  });

  it("can't break the portal, whatever they contain", () => {
    const day = (n: number) => `2026-12-${n}`;
    const p = readProgress(
      {
        xp: "lots", badges: [1, "nope"], streak: "x", selectedCharacter: { a: 1 }, lessons: { t1: null, fake: { passed: true }, __proto__: 1 },
        activity: [null, { kind: "lesson", date: "soon" }, { kind: "lesson", date: "2030-01-01" }, { kind: "lesson", date: day(27), seconds: 1e12, correct: -4 }],
        questions: { "t1:0": { right: NaN }, "t1:99": { right: 1 }, bad: 1 }, mistakes: "no",
      },
      TODAY,
    );
    expect(p).toMatchObject({ xp: 0, badges: [], selectedCharacter: "bolt", mistakes: [], questions: { "t1:0": { right: 0, wrong: 0 } } });
    expect(Object.keys(p.lessons)).toEqual(["t1"]);
    expect(p.activity).toHaveLength(1);
    expect(p.activity[0]).toMatchObject({ seconds: 7200, correct: 0 });
    for (const junk of [null, [], "x", 7, { progress: [] }]) expect(readProgress(junk, TODAY).xp).toBe(0);
  });

  it("waits for a reset or removal to be sent before believing older results", () => {
    const f = (action: "reset" | "remove") => family([kid("m", { remote: "r1" })], [], { queue: [{ id: "r1", action }] });
    const s = state([{ id: "r1", agent: "SwiftFalcon42", approved: true, snapshot: { progress: { xp: 50 } } }]);
    expect(mergeClass(f("reset"), s, TODAY).kids[0].progress.xp).toBe(0);
    expect(mergeClass({ ...f("remove"), kids: [] }, s, TODAY).kids).toEqual([]);
  });

  it("keeps the results of a student who leaves", () => {
    const next = mergeClass(family([played(kid("m", { remote: "r1" }))]), state([]), TODAY);
    expect(next.kids[0]).toMatchObject({ displayName: "m", remote: undefined });
    expect(next.kids[0].progress.xp).toBeGreaterThan(0);
    expect(goOffline(next).online).toBeUndefined();
  });
});

describe("on the student's device", () => {
  const joined = { id: "r1", token: "t", approved: true, epoch: 0, classroom: { ...newClassroom(), name: "Room 12", assignments: [task("a", null)] } };

  it("a reset clears progress, and an unchanged class changes nothing", () => {
    const s = played(kid("s", { joined }));
    const doc = { assignments: [task("a", null)], modules: {}, allowSkip: true };
    expect(applyStudentState(s, { approved: true, epoch: 0, name: "Room 12", doc }, TODAY)).toBe(s);
    expect(applyStudentState(s, { approved: true, epoch: 1, name: "Room 12", doc }, TODAY).progress.xp).toBe(0);
  });
});

it("reads codes typed with dashes, spaces or small letters", () => {
  expect(cleanCode(" bcd-fgh ")).toBe("BCDFGH");
  expect(showCode("BCDFGH")).toBe("BCD-FGH");
});
