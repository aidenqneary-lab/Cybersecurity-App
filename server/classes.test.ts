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
