/**
 * Online classes: how a class on the teacher's device and a student's own device
 * stay in step through the class API (server/classes.ts).
 *
 * The teacher's device owns the class (tasks, module rules) and each student's device
 * owns that student's progress. Both sides swap whole copies, so sending something
 * twice, or late, does no harm.
 *
 * Names a teacher types never leave the teacher's device: the server only knows agent
 * names. Functions here are pure except `api`; covered by online.test.ts.
 */
import {
  MAX_STUDENTS, cleanName, classroomOf, newClassroom, studentName, type Assignment, type Classroom, type ModuleMode, type ModuleModes,
  type TaskResult,
} from "./classroom";
import { BADGES, CHARACTERS, WORLDS } from "./gameData";
import { addDays, findLesson, newProgress, weekKey, type ActivityEntry, type KidProgress, type LessonRecord } from "./gameRules";
import { newId, type Family, type KidProfile } from "./storage";

/* ============================================================
 * Types
 * ========================================================== */

/** Kept on the teacher's device once the class has a code. */
export interface OnlineClass {
  id: string;
  /** What students type to join. */
  code: string;
  /** The recovery code: opens this class from another device. Secret. */
  key: string;
  open: boolean;
  /** Version of the class on the server, and the copy last sent or received (to spot changes). */
  rev: number;
  sent: string;
  waiting: { id: string; agent: string }[];
  /** Changes to students still to be sent. */
  queue: { id: string; action: "approve" | "reset" | "remove" }[];
}

/** Kept on a student's own device, on their profile. */
export interface JoinedClass {
  id: string;
  token: string;
  approved: boolean;
  epoch: number;
  /** The teacher's tasks and module rules for this student. */
  classroom: Classroom;
}

/** The teacher's class as the server stores it. Student ids are the server's. */
interface ClassDoc {
  name: string;
  allowSkip: boolean;
  modules: ModuleModes;
  studentModules: Record<string, ModuleModes>;
  assignments: (Omit<Assignment, "results">)[];
}

export interface ClassState {
  id: string;
  code: string;
  open: boolean;
  rev: number;
  doc?: unknown;
  now: number;
  students: { id: string; agent: string; approved: boolean; snapshot?: unknown }[];
}

export interface StudentState {
  approved: boolean;
  epoch: number;
  name: string;
  doc?: unknown;
}

/* ============================================================
 * Talking to the server
 * ========================================================== */

const MESSAGES: Record<string, string> = {
  "no-class": "No class has that code. Check it with your teacher.",
  closed: "This class isn't taking new students right now. Ask your teacher.",
  full: "This class is full. Ask your teacher.",
  "agent-taken": "Someone in that class already has this agent name. Pick another one.",
  "slow-down": "Too many tries. Wait a few minutes, then try again.",
  invite: "That invite code isn't right.",
  "signed-out": "No class has that recovery code.",
  offline: "Can't connect right now. Check your internet connection and try again.",
  missing: "Playing online isn't set up on this site yet.",
  "name-taken": "Another player already has that agent name. Roll a new one.",
  "no-account": "Friends is switched off for this agent.",
  "no-player": "No agent has that name. They may have switched Friends off.",
  "no-classmate": "Nobody in your class has that agent name.",
  waiting: "Your teacher hasn't let you in yet.",
  "follow-limit": "You're following as many agents as you can. Unfollow someone first.",
};

export class OnlineError extends Error {
  constructor(readonly code: string) {
    super(MESSAGES[code] ?? "Something went wrong. Please try again.");
  }
}

export async function api<T>(method: string, path: string, opts: { as?: string; body?: unknown; keepalive?: boolean } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/${path}`, {
      method,
      headers: { ...(opts.as && { authorization: `Bearer ${opts.as}` }), ...(opts.body !== undefined && { "content-type": "application/json" }) },
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
      keepalive: opts.keepalive,
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new OnlineError("offline");
  }
  // A plain static host has no API: it answers with a page, or an error page.
  if (!res.headers.get("content-type")?.includes("json")) throw new OnlineError(res.status >= 500 ? "offline" : "missing");
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new OnlineError(String(data.error ?? "server"));
  return data as T;
}

/* ============================================================
 * Codes
 * ========================================================== */

export const CODE_LENGTH = 6;
export const KEY_LENGTH = 24;
export const cleanCode = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");
export const showCode = (code: string) => `${code.slice(0, 3)}-${code.slice(3)}`;
export const joinLink = (code: string) => `${location.origin}${location.pathname}#/join/${code}`;

/* ============================================================
 * Reading data from other devices. A student could send anything, so nothing is
 * trusted: every field is rebuilt with the right type, or left out.
 * ========================================================== */

type Raw = Record<string, unknown>;
const obj = (v: unknown): Raw => (typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Raw) : {});
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const num = (v: unknown, max = 1e6) => (typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(0, Math.round(v))) : 0);
const isDay = (v: unknown): v is string => typeof v === "string" && /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v);
const isId = (v: unknown): v is string => typeof v === "string" && /^[\w-]{1,64}$/.test(v);

const ACTIVITY_KINDS: ActivityEntry["kind"][] = ["lesson", "review", "mission", "skip"];
const WORLD_IDS = new Set(WORLDS.map((w) => w.id));
const BADGE_IDS = new Set(BADGES.map((b) => b.id));

export function readModes(v: unknown): ModuleModes {
  return Object.fromEntries(
    Object.entries(obj(v)).filter((e): e is [string, ModuleMode] => WORLD_IDS.has(e[0]) && ["auto", "open", "closed"].includes(e[1] as string)),
  );
}

export function readProgress(v: unknown, today: string): KidProgress {
  const p = obj(v);
  const hero = CHARACTERS.find((c) => c.id === p.selectedCharacter)?.id;
  const streak = obj(p.streak);
  const base = newProgress("bolt", today);
  return {
    ...base,
    xp: num(p.xp),
    selectedCharacter: hero ?? base.selectedCharacter,
    badges: list(p.badges).filter((b): b is string => BADGE_IDS.has(b as string)),
    streak: { count: num(streak.count, 9999), best: num(streak.best, 9999), freezes: num(streak.freezes, 9), lastDate: isDay(streak.lastDate) ? streak.lastDate : null },
    league: { index: 0, weekKey: weekKey(today) },
    lessons: Object.fromEntries(
      Object.entries(obj(p.lessons)).flatMap(([id, raw]): [string, LessonRecord][] => {
        if (!findLesson(id)) return [];
        const r = obj(raw);
        return [[id, {
          attempts: num(r.attempts, 9999), passed: r.passed === true, bestCorrect: num(r.bestCorrect, 99), total: num(r.total, 99),
          perfect: r.perfect === true, ...(isDay(r.firstPassedOn) && { firstPassedOn: r.firstPassedOn }), ...(r.testedOut === true && { testedOut: true }),
        }]];
      }),
    ),
    mistakes: list(p.mistakes).slice(0, 500).flatMap((raw) => {
      const m = obj(raw);
      return typeof m.lessonId === "string" && findLesson(m.lessonId) && isDay(m.addedOn) ? [{ lessonId: m.lessonId, qIndex: num(m.qIndex, 99), addedOn: m.addedOn }] : [];
    }),
    activity: list(p.activity).slice(-ACTIVITY_SENT).flatMap((raw): ActivityEntry[] => {
      const a = obj(raw);
      const kind = ACTIVITY_KINDS.find((k) => k === a.kind);
      if (!kind || !isDay(a.date) || a.date > addDays(today, 1)) return [];
      return [{
        date: a.date, kind, ...(typeof a.lessonId === "string" && findLesson(a.lessonId) && { lessonId: a.lessonId }),
        correct: num(a.correct, 99), total: num(a.total, 99), passed: a.passed === true, perfect: a.perfect === true,
        xp: num(a.xp, 9999), seconds: num(a.seconds, 7200), phishCorrect: num(a.phishCorrect, 99),
      }];
    }),
    questions: Object.fromEntries(
      Object.entries(obj(p.questions)).flatMap(([key, raw]) => {
        const [lessonId, index] = key.split(":");
        const lesson = findLesson(lessonId)?.lesson;
        if (!lesson || !/^\d{1,2}$/.test(index ?? "") || Number(index) >= lesson.quiz.length) return [];
        return [[key, { right: num(obj(raw).right, 9999), wrong: num(obj(raw).wrong, 9999) }]];
      }),
    ),
  };
}

function readResult(v: unknown): TaskResult | null {
  const r = obj(v);
  if (!num(r.attempts) || !isDay(r.lastOn)) return null;
  return {
    attempts: num(r.attempts, 9999), passed: r.passed === true, firstPct: num(r.firstPct, 100), bestPct: num(r.bestPct, 100),
    seconds: num(r.seconds, 1e6), lastOn: r.lastOn, ...(isDay(r.completedOn) && { completedOn: r.completedOn }),
  };
}

function readAssignment(v: unknown): Omit<Assignment, "results"> | null {
  const a = obj(v);
  if (!isId(a.id) || typeof a.lessonId !== "string" || !isDay(a.assignedOn)) return null;
  return {
    id: a.id, lessonId: a.lessonId, assignedOn: a.assignedOn, dueOn: isDay(a.dueOn) ? a.dueOn : null,
    note: typeof a.note === "string" ? a.note.slice(0, 500) : "",
    kidIds: Array.isArray(a.kidIds) ? a.kidIds.filter(isId) : null,
  };
}

const readAssignments = (v: unknown) => list(v).flatMap((raw) => readAssignment(raw) ?? []);

/* ============================================================
 * Teacher's device
 * ========================================================== */

/** The class to put online. Tasks only for students of this device are left out. */
export function classDoc(family: Family): ClassDoc {
  const c = classroomOf(family);
  const remoteId = new Map(family.kids.flatMap((k) => (k.remote ? [[k.id, k.remote]] : [])));
  return {
    name: c.name,
    allowSkip: c.allowSkip,
    modules: c.modules,
    studentModules: Object.fromEntries(
      family.kids.flatMap((k) => (k.remote && k.modules && Object.keys(k.modules).length ? [[k.remote, k.modules]] : [])),
    ),
    assignments: c.assignments.flatMap(({ results: _results, ...a }) => {
      const kidIds = a.kidIds && a.kidIds.flatMap((id) => remoteId.get(id) ?? []);
      return kidIds?.length === 0 ? [] : [{ ...a, kidIds }];
    }),
  };
}

/** Take over a class changed on another device, keeping results and anything only this device knows. */
export function adoptDoc(family: Family, raw: unknown): Family {
  const doc = obj(raw);
  if (!Array.isArray(doc.assignments)) return family; // a new class: nothing there yet
  const c = classroomOf(family);
  const localId = new Map(family.kids.flatMap((k) => (k.remote ? [[k.remote, k.id]] : [])));
  const here = new Set(family.kids.filter((k) => !k.remote).map((k) => k.id));
  const theirs = readAssignments(doc.assignments).map((a): Assignment => {
    const mine = c.assignments.find((x) => x.id === a.id);
    const stay = mine?.kidIds?.filter((id) => here.has(id)) ?? [];
    return { ...a, kidIds: a.kidIds && [...a.kidIds.flatMap((id) => localId.get(id) ?? []), ...stay], results: mine?.results ?? {} };
  });
  const onlyHere = c.assignments.filter((a) => a.kidIds?.length && a.kidIds.every((id) => here.has(id)) && !theirs.some((t) => t.id === a.id));
  const own = obj(doc.studentModules);
  return {
    ...family,
    kids: family.kids.map((k) => (k.remote ? { ...k, modules: readModes(own[k.remote]) } : k)),
    classroom: {
      name: (typeof doc.name === "string" && cleanName(doc.name)) || c.name,
      allowSkip: doc.allowSkip !== false,
      modules: readModes(doc.modules),
      assignments: [...theirs, ...onlyHere],
    },
  };
}

/** Bring in what students' devices have sent. */
export function mergeClass(family: Family, state: ClassState, today: string): Family {
  const online = family.online;
  if (!online) return family;
  const queued = (id: string) => online.queue.find((q) => q.id === id)?.action;
  const known = new Map(family.kids.flatMap((k) => (k.remote ? [[k.remote, k]] : [])));
  let kids = family.kids;
  let assignments = classroomOf(family).assignments;

  for (const s of state.students) {
    if (!s.approved || !isId(s.id) || queued(s.id) === "remove") continue;
    let kid = known.get(s.id);
    if (!kid) {
      kid = { id: newId(), remote: s.id, username: String(s.agent).slice(0, 30), createdAt: today, progress: newProgress("bolt", today) };
      kids = [...kids, kid];
    }
    if (!s.snapshot || queued(s.id) === "reset") continue;
    const { id } = kid;
    const sent = obj(s.snapshot);
    const progress = readProgress(sent.progress, today);
    kids = kids.map((k) => (k.id === id ? { ...k, progress } : k));
    const results = obj(sent.results);
    assignments = assignments.map((a) => {
      const r = Object.hasOwn(results, a.id) && (a.kidIds === null || a.kidIds.includes(id)) ? readResult(results[a.id]) : null;
      return r ? { ...a, results: { ...a.results, [id]: r } } : a;
    });
  }

  // A student who left keeps their place and results here, as a student of this device.
  const there = new Set(state.students.map((s) => s.id));
  if (kids.some((k) => k.remote && !there.has(k.remote))) kids = kids.map((k) => (k.remote && !there.has(k.remote) ? { ...k, remote: undefined } : k));

  const waiting = state.students
    .filter((s) => !s.approved && isId(s.id) && !queued(s.id))
    .map((s) => ({ id: s.id, agent: String(s.agent).slice(0, 30) }));
  return {
    ...family,
    kids,
    classroom: { ...classroomOf(family), assignments },
    online: { ...online, code: state.code, open: state.open, waiting },
  };
}

/**
 * Let a waiting student in, under the name the teacher typed. If that name is already on the
 * list and hasn't played on this device, the two become one student.
 */
export function admit(family: Family, waitingId: string, typed: string, today: string): Family | { error: string } {
  const online = family.online;
  const asking = online?.waiting.find((w) => w.id === waitingId);
  if (!online || !asking) return { error: "They're no longer waiting to join." };
  const name = cleanName(typed);
  const same = family.kids.find((k) => studentName(k).toLowerCase() === (name || asking.agent).toLowerCase());
  const next = {
    ...family,
    online: {
      ...online,
      waiting: online.waiting.filter((w) => w.id !== waitingId),
      queue: [...online.queue, { id: waitingId, action: "approve" as const }],
    },
  };
  if (same) {
    if (same.remote || same.progress.activity.length) return { error: `${studentName(same)} is already in your class. Add an initial to tell them apart.` };
    return { ...next, kids: family.kids.map((k) => (k === same ? { ...k, remote: waitingId, username: asking.agent } : k)) };
  }
  if (family.kids.length >= MAX_STUDENTS) return { error: `A class can have up to ${MAX_STUDENTS} students.` };
  const kid: KidProfile = {
    id: newId(), remote: waitingId, username: asking.agent, ...(name && { displayName: name }), createdAt: today, progress: newProgress("bolt", today),
  };
  return { ...next, kids: [...family.kids, kid] };
}

/** Stop being an online class: students' results so far stay on this device. */
export const goOffline = (family: Family): Family => ({ ...family, online: undefined, kids: family.kids.map((k) => ({ ...k, remote: undefined })) });

/* ============================================================
 * Student's device
 * ========================================================== */

/** Newest practice sessions sent, so a whole class still fits in the teacher's browser. */
const ACTIVITY_SENT = 200;

/** What the teacher needs to see: no keys, shop, collection or lesson ratings. */
export function snapshotOf(kid: KidProfile) {
  const { xp, lessons, streak, badges, selectedCharacter, mistakes, activity, questions } = kid.progress;
  const { count, best, lastDate, freezes } = streak;
  const counts = questions && Object.fromEntries(Object.entries(questions).map(([key, { right, wrong }]) => [key, { right, wrong }]));
  return {
    progress: { xp, lessons, streak: { count, best, lastDate, freezes }, badges, selectedCharacter, mistakes, activity: activity.slice(-ACTIVITY_SENT), questions: counts },
    results: Object.fromEntries((kid.joined?.classroom.assignments ?? []).flatMap((a) => (a.results[kid.id] ? [[a.id, a.results[kid.id]]] : []))),
  };
}

/** Take in the teacher's latest tasks and rules, or a reset. */
export function applyStudentState(kid: KidProfile, state: StudentState, today: string): KidProfile {
  const j = kid.joined;
  if (!j) return kid;
  const wasReset = state.epoch !== j.epoch;
  const doc = obj(state.doc);
  const classroom: Classroom = {
    ...newClassroom(),
    name: cleanName(String(state.name)),
    ...(state.approved && {
      allowSkip: doc.allowSkip !== false,
      modules: readModes(doc.modules),
      assignments: readAssignments(doc.assignments).map((a) => ({
        ...a,
        kidIds: null, // the server only sends this student's own tasks
        results: wasReset ? {} : (j.classroom.assignments.find((x) => x.id === a.id)?.results ?? {}),
      })),
    }),
  };
  const next: KidProfile = { ...kid, joined: { ...j, approved: state.approved === true, epoch: num(state.epoch), classroom } };
  if (wasReset) next.progress = newProgress(kid.progress.selectedCharacter, today);
  return JSON.stringify(next) === JSON.stringify(kid) ? kid : next;
}
