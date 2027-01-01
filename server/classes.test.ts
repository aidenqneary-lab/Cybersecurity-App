import { beforeEach, describe, expect, it } from "vitest";
import { CODE_LENGTH, KEEP_DAYS, KEY_LENGTH, MAX_IN_CLASS, handleApi, type ApiEnv, type Db } from "./classes";
import { sqliteDb } from "./node";

let db: Db;
let env: ApiEnv;
let ip = 0; // a fresh address per test, so the guess limits don't mix

const call = async (method: string, path: string, opts: { as?: string; body?: unknown; now?: number } = {}) => {
  const res = await handleApi(
    new Request(`http://x/api/${path}`, {
      method,
      headers: opts.as ? { authorization: `Bearer ${opts.as}` } : {},
      body: opts.body === undefined ? undefined : typeof opts.body === "string" ? opts.body : JSON.stringify(opts.body),
    }),
    env,
    `10.0.0.${ip}`,
    opts.now,
  );
  return { status: res.status, ...(await res.json()) };
};
const makeClass = (name = "Room 12") => call("POST", "classes", { body: { name } });
const join = (code: string, agent = "SwiftFalcon42") => call("POST", "join", { body: { code, agent } });
const letIn = (key: string, id: string) => call("POST", `class/students/${id}`, { as: key, body: { action: "approve" } });

beforeEach(() => {
  db = sqliteDb(":memory:");
  env = { db };
  ip++;
});

describe("classmates", () => {
  const card = { xp: 5 };
  const send = (token: string, xp = 5, epoch = 0) => call("PUT", "me", { as: token, body: { epoch, snapshot: {}, card: { xp } } });
  const names = (r: { players: { agent: string }[] }) => r.players.map((p) => p.agent);
  /** A class of students, let in and with a profile. */
  const room = async (...agents: string[]) => {
    const c = await makeClass();
    const students = [];
    for (const agent of agents) {
      const s = await join(c.code, agent);
      await letIn(c.key, s.id);
      await send(s.token);
      students.push(s as { id: string; token: string });
    }
    return { c, students };
  };

  it("see and follow each other", async () => {
    const { students: [a, b] } = await room("SwiftFalcon42", "BraveOtter10");
    expect(await call("GET", "classmates", { as: a.token })).toMatchObject({ players: [{ agent: "BraveOtter10", card, following: false, followsMe: false }] });
    expect(await call("PUT", "classmates/BraveOtter10/follow", { as: a.token })).toMatchObject({ status: 200, following: true, followsMe: false });
    expect(await call("GET", "classmates/SwiftFalcon42", { as: b.token })).toMatchObject({ following: false, followsMe: true });
    expect(await call("PUT", "classmates/SwiftFalcon42/follow", { as: b.token })).toMatchObject({ following: true, followsMe: true });
    expect(await call("DELETE", "classmates/BraveOtter10/follow", { as: a.token })).toMatchObject({ following: false, followsMe: true });
  });

  it("never reach another class, themselves or the Friends players", async () => {
    const { students: [a] } = await room("SwiftFalcon42");
    await room("BraveOtter10");
    await call("POST", "players", { body: { agent: "FrostyFox20", card } });
    expect(names(await call("GET", "classmates", { as: a.token }))).toEqual([]);
    for (const other of ["BraveOtter10", "FrostyFox20", "SwiftFalcon42"]) {
      expect(await call("GET", `classmates/${other}`, { as: a.token })).toMatchObject({ status: 404, error: "no-classmate" });
      expect((await call("PUT", `classmates/${other}/follow`, { as: a.token })).status).toBe(404);
    }
    // A student's key isn't a Friends account, and the other way round.
    expect((await call("GET", "players?q=fox", { as: a.token })).status).toBe(401);
  });

  it("have to be let in by the teacher first", async () => {
    const { c, students: [a] } = await room("SwiftFalcon42");
    const b = await join(c.code, "BraveOtter10");
    await send(b.token);
    expect(await call("GET", "classmates", { as: b.token })).toMatchObject({ status: 403, error: "waiting" });
    expect((await call("PUT", "classmates/SwiftFalcon42/follow", { as: b.token })).status).toBe(403);
    expect(names(await call("GET", "classmates", { as: a.token }))).toEqual([]);
    expect((await call("GET", "classmates")).status).toBe(401);
  });

  it("disappear when they leave, are removed or are reset", async () => {
    const { c, students: [a, b, d, e] } = await room("SwiftFalcon42", "BraveOtter10", "FrostyFox20", "LuckyOwl33");
    for (const n of ["BraveOtter10", "FrostyFox20", "LuckyOwl33"]) await call("PUT", `classmates/${n}/follow`, { as: a.token });
    await call("DELETE", "me", { as: b.token });
    await call("DELETE", `class/students/${d.id}`, { as: c.key });
    await call("POST", `class/students/${e.id}`, { as: c.key, body: { action: "reset" } });
    expect(names(await call("GET", "classmates", { as: a.token }))).toEqual([]);
    await send(e.token); // from before the reset: dropped
    expect(names(await call("GET", "classmates", { as: a.token }))).toEqual([]);
    await send(e.token, 1, 1);
    expect(await call("GET", "classmates", { as: a.token })).toMatchObject({ players: [{ agent: "LuckyOwl33", card: { xp: 1 }, following: true }] });
    await call("DELETE", "class", { as: c.key });
    for (const t of ["students", "class_cards", "class_follows"]) expect(await db.prepare(`SELECT COUNT(*) AS n FROM ${t}`).first()).toEqual({ n: 0 });
  });

  it("only join under names the app makes", async () => {
    const { code } = await makeClass();
    expect((await join(code, "JohnSmith12")).status).toBe(400);
  });
});

describe("class codes", () => {
  it("makes a class with a code to share and a separate recovery code", async () => {
    const c = await makeClass();
    expect(c.status).toBe(201);
    expect(c.code).toMatch(new RegExp(`^[B-Z2-9]{${CODE_LENGTH}}$`));
    expect(c.key).toHaveLength(KEY_LENGTH);
    expect(await call("GET", `join/${c.code}`)).toEqual({ status: 200, name: "Room 12" });
  });

  it("reads a code however it's typed, and refuses wrong ones", async () => {
    const { code } = await makeClass();
    expect((await call("GET", `join/${code.slice(0, 3).toLowerCase()}-${code.slice(3)}`)).status).toBe(200);
    expect(await call("GET", "join/ZZZZZZ")).toMatchObject({ status: 404, error: "no-class" });
  });

  it("a new code replaces the old one, and joining can be switched off", async () => {
    const { code, key } = await makeClass();
    const next = await call("PUT", "class", { as: key, body: { newCode: true } });
    expect(next.code).not.toBe(code);
    expect((await join(code)).status).toBe(404);
    await call("PUT", "class", { as: key, body: { open: false } });
    expect(await join(next.code)).toMatchObject({ status: 403, error: "closed" });
  });

  it("slows down guessing", async () => {
    const { code } = await makeClass();
    for (let i = 0; i < 120; i++) expect((await call("GET", "join/ZZZZZZ")).status).toBe(404);
    // Even a right guess is refused by then, until the wait is over.
    expect((await call("GET", `join/${code}`)).status).toBe(429);
    expect((await call("GET", `join/${code}`, { now: Date.now() + 11 * 60_000 })).status).toBe(200);
  });

  it("can require an invite to put a class online", async () => {
    env.invite = "club";
    expect(await makeClass()).toMatchObject({ status: 403, error: "invite" });
    expect((await call("POST", "classes", { body: { name: "A", invite: "club" } })).status).toBe(201);
  });
});

describe("students", () => {
  it("shows a waiting student nothing, and keeps none of their results", async () => {
    const { code, key } = await makeClass();
    await call("PUT", "class", { as: key, body: { rev: 0, doc: { name: "Room 12", assignments: [{ id: "a", kidIds: null }] } } });
    const s = await join(code);
    const me = await call("PUT", "me", { as: s.token, body: { epoch: 0, snapshot: { xp: 5 } } });
    expect(me).toEqual({ status: 200, approved: false, epoch: 0, name: "Room 12" });
    expect((await call("GET", "class", { as: key })).students[0]).toMatchObject({ approved: false, agent: "SwiftFalcon42" });
    expect((await call("GET", "class", { as: key })).students[0].snapshot).toBeUndefined();
  });

  it("sends results to the teacher once let in", async () => {
    const { code, key } = await makeClass();
    const s = await join(code);
    await letIn(key, s.id);
    await call("PUT", "me", { as: s.token, body: { epoch: 0, snapshot: { xp: 5 } }, now: 5000 });
    expect((await call("GET", "class", { as: key })).students[0].snapshot).toEqual({ xp: 5 });
    // Only what's new since last time.
    expect((await call("GET", "class?since=5001", { as: key })).students[0].snapshot).toBeUndefined();
  });

  it("only sees their own tasks and module rules, not classmates'", async () => {
    const { code, key } = await makeClass();
    const a = await join(code);
    const b = await join(code, "BraveOtter11");
    await letIn(key, a.id);
    const doc = {
      name: "Room 12", modules: { one: "closed" }, studentModules: { [a.id]: { two: "open" }, [b.id]: { three: "open" } },
      assignments: [{ id: "all", kidIds: null }, { id: "mine", kidIds: [a.id] }, { id: "theirs", kidIds: [b.id] }],
    };
    await call("PUT", "class", { as: key, body: { rev: 0, doc } });
    const me = await call("PUT", "me", { as: a.token, body: {} });
    expect(me.doc).toEqual({ allowSkip: true, modules: { one: "closed", two: "open" }, assignments: [{ id: "all" }, { id: "mine" }] });
    expect(JSON.stringify(me)).not.toContain(b.id);
  });

  it("ignores results from before a reset", async () => {
    const { code, key } = await makeClass();
    const s = await join(code);
    await letIn(key, s.id);
    await call("PUT", "me", { as: s.token, body: { epoch: 0, snapshot: { xp: 5 } } });
    await call("POST", `class/students/${s.id}`, { as: key, body: { action: "reset" } });
    expect((await call("PUT", "me", { as: s.token, body: { epoch: 0, snapshot: { xp: 9 } } })).epoch).toBe(1);
    expect((await call("GET", "class", { as: key })).students[0].snapshot).toBeUndefined();
  });

  it("signs out a removed student's device, and lets a student leave", async () => {
    const { code, key } = await makeClass();
    const a = await join(code);
    const b = await join(code, "BraveOtter11");
    await call("DELETE", `class/students/${a.id}`, { as: key });
    expect((await call("PUT", "me", { as: a.token, body: {} })).status).toBe(401);
    await call("DELETE", "me", { as: b.token });
    expect((await call("GET", "class", { as: key })).students).toEqual([]);
  });

  it("refuses typed names, repeated agents and a full class", async () => {
    const { code } = await makeClass();
    expect((await join(code, "Maya Robinson")).status).toBe(400);
    await join(code);
    expect(await join(code)).toMatchObject({ status: 409, error: "agent-taken" });
    for (let i = 1; i < MAX_IN_CLASS; i++) await join(code, `Brave${i < 45 ? "Otter" : "Panda"}${10 + (i % 45)}`);
    expect(await join(code, "LuckyOwl10")).toMatchObject({ status: 403, error: "full" });
  });
});

describe("keeping classes apart", () => {
  it("needs the right key, and can't touch another class's students", async () => {
    const one = await makeClass();
    const two = await makeClass("Room 13");
    const s = await join(one.code);
    expect((await call("GET", "class")).status).toBe(401);
    expect((await call("GET", "class", { as: s.token })).status).toBe(401);
    expect((await call("PUT", "me", { as: one.key, body: {} })).status).toBe(401);
    expect((await letIn(two.key, s.id)).status).toBe(404);
    await call("DELETE", `class/students/${s.id}`, { as: two.key });
    expect((await call("GET", "class", { as: one.key })).students).toHaveLength(1);
  });

  it("won't overwrite a change made on another device", async () => {
    const { key } = await makeClass();
    expect((await call("PUT", "class", { as: key, body: { rev: 0, doc: { name: "New" } } })).rev).toBe(1);
    expect((await call("PUT", "class", { as: key, body: { rev: 0, doc: { name: "Old" } } })).status).toBe(409);
    expect((await call("GET", "class?rev=0", { as: key })).doc.name).toBe("New");
    expect((await call("GET", "class?rev=1", { as: key })).doc).toBeUndefined();
  });

  it("deletes everything with the class, and classes unused for a year", async () => {
    const start = Date.now();
    const one = await makeClass();
    const s = await join(one.code);
    await call("DELETE", "class", { as: one.key });
    expect((await call("PUT", "me", { as: s.token, body: {} })).status).toBe(401);
    const two = await makeClass();
    await call("POST", "classes", { body: { name: "Later" }, now: start + (KEEP_DAYS + 1) * 86_400_000 });
    expect((await call("GET", "class", { as: two.key })).status).toBe(401);
  });

  it("refuses junk and oversized data", async () => {
    const { key } = await makeClass();
    expect((await call("PUT", "class", { as: key, body: "not json" })).status).toBe(400);
    expect((await call("PUT", "class", { as: key, body: { rev: 0, doc: [] } })).status).toBe(400);
    expect((await call("PUT", "class", { as: key, body: { rev: 0, doc: { x: "x".repeat(150_000) } } })).status).toBe(413);
    expect((await call("GET", "nope")).status).toBe(404);
  });
});
