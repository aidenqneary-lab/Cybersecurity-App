import { beforeEach, describe, expect, it } from "vitest";
import { handleApi, type ApiEnv } from "./classes";
import { sqliteDb } from "./node";
import { MAX_FOLLOWING } from "./players";
import { KEEP_DAYS } from "./shared";

let env: ApiEnv;
let ip = 0; // a fresh address per test, so the limits don't mix

const call = async (method: string, path: string, opts: { as?: string; body?: unknown; now?: number; from?: string } = {}) => {
  const res = await handleApi(
    new Request(`http://x/api/${path}`, {
      method,
      headers: opts.as ? { authorization: `Bearer ${opts.as}` } : {},
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    }),
    env,
    opts.from ?? `10.1.0.${ip}`,
    opts.now,
  );
  return { status: res.status, ...(await res.json()) };
};
const add = async (agent: string, now?: number, from?: string): Promise<string> => (await call("POST", "players", { body: { agent, card: { xp: 5 } }, now, from })).token;
const names = (r: { players: { agent: string }[] }) => r.players.map((p) => p.agent);

beforeEach(() => {
  env = { db: sqliteDb(":memory:") };
  ip++;
});

describe("accounts", () => {
  it("gives a secret key, once per agent name", async () => {
    expect(await add("SwiftFalcon42")).toMatch(/^[0-9a-f]{64}$/);
    expect(await call("POST", "players", { body: { agent: "SwiftFalcon42", card: {} } })).toMatchObject({ status: 409, error: "name-taken" });
  });

  it("only takes names the app makes, never a real one", async () => {
    for (const agent of ["JohnSmith12", "swiftfalcon42", "SwiftFalcon", "SwiftFalcon07", "<b>", ""])
      expect((await call("POST", "players", { body: { agent, card: {} } })).status).toBe(400);
  });

  it("refuses a card that is missing or too big", async () => {
    expect((await call("POST", "players", { body: { agent: "SwiftFalcon42" } })).status).toBe(400);
    expect((await call("POST", "players", { body: { agent: "SwiftFalcon42", card: { x: "x".repeat(5000) } } })).status).toBe(413);
  });

  it("shows nothing to anyone without an account", async () => {
    await add("SwiftFalcon42");
    for (const path of ["player", "players?q=swift", "players/SwiftFalcon42"]) {
      expect(await call("GET", path)).toMatchObject({ status: 401, error: "no-account" });
      expect((await call("GET", path, { as: "f".repeat(64) })).status).toBe(401);
    }
  });

  it("deletes the account and every follow with it", async () => {
    const [a, b] = [await add("SwiftFalcon42"), await add("BraveOtter10")];
    await call("PUT", "players/BraveOtter10/follow", { as: a });
    await call("PUT", "players/SwiftFalcon42/follow", { as: b });
    await call("DELETE", "player", { as: a });
    expect((await call("GET", "player", { as: a })).status).toBe(401);
    expect(await call("GET", "player", { as: b })).toMatchObject({ following: [], followers: [] });
    expect((await call("GET", "players/SwiftFalcon42", { as: b })).status).toBe(404);
  });

  it("clears out accounts nobody has used for a year", async () => {
    await add("SwiftFalcon42", 0);
    const late = (KEEP_DAYS + 1) * 86_400_000;
    const b = await add("BraveOtter10", late);
    expect((await call("GET", "players/SwiftFalcon42", { as: b, now: late })).status).toBe(404);
  });
});

describe("finding people", () => {
  it("matches any part of a name in any case, best matches first, and leaves out yourself", async () => {
    const me = await add("SwiftFalcon42");
    for (const n of ["BraveFalcon11", "FrostyFox20", "SwiftFox33"]) await add(n);
    expect(names(await call("GET", "players?q=fox", { as: me }))).toEqual(["FrostyFox20", "SwiftFox33"]);
    expect(names(await call("GET", "players?q=SWIFT", { as: me }))).toEqual(["SwiftFox33"]);
    expect(names(await call("GET", "players?q=falcon11", { as: me }))).toEqual(["BraveFalcon11"]);
  });

  it("needs three letters, and wildcards do nothing", async () => {
    const me = await add("SwiftFalcon42");
    await add("BraveOtter10");
    for (const q of ["", "br", "%25%25%25", "___", "'%20OR%201=1"]) expect(names(await call("GET", `players?q=${q}`, { as: me }))).toEqual([]);
  });

  it("slows down someone copying the list", async () => {
    const me = await add("SwiftFalcon42", 0);
    for (let i = 0; i < 120; i++) expect((await call("GET", "players?q=fox", { as: me, now: 0 })).status).toBe(200);
    expect((await call("GET", "players?q=fox", { as: me, now: 0 })).status).toBe(429);
    expect((await call("GET", "players?q=fox", { as: me, now: 61_000 })).status).toBe(200);
  });

  it("shows the newest card", async () => {
    const [a, b] = [await add("SwiftFalcon42"), await add("BraveOtter10")];
    await call("PUT", "player", { as: a, body: { card: { xp: 900 } } });
    expect(await call("GET", "players/SwiftFalcon42", { as: b })).toMatchObject({ agent: "SwiftFalcon42", card: { xp: 900 }, following: false, followsMe: false });
  });
});

describe("following", () => {
  it("works one way until both do it, and can be undone", async () => {
    const [a, b] = [await add("SwiftFalcon42"), await add("BraveOtter10")];
    expect(await call("PUT", "players/BraveOtter10/follow", { as: a })).toMatchObject({ following: true, followsMe: false });
    await call("PUT", "players/BraveOtter10/follow", { as: a }); // twice does no harm
    const seen = await call("GET", "player", { as: b });
    expect(seen.followers).toMatchObject([{ agent: "SwiftFalcon42", following: false, followsMe: true }]);
    expect(seen.following).toEqual([]);
    expect(await call("PUT", "players/SwiftFalcon42/follow", { as: b })).toMatchObject({ following: true, followsMe: true });
    expect(await call("DELETE", "players/BraveOtter10/follow", { as: a })).toMatchObject({ following: false, followsMe: true });
    expect(await call("GET", "player", { as: a })).toMatchObject({ following: [], followers: [{ agent: "BraveOtter10" }] });
  });

  it("isn't possible with yourself or someone who isn't there", async () => {
    const a = await add("SwiftFalcon42");
    expect((await call("PUT", "players/SwiftFalcon42/follow", { as: a })).status).toBe(404);
    expect(await call("PUT", "players/BraveOtter10/follow", { as: a })).toMatchObject({ status: 404, error: "no-player" });
  });

  it("stops at the limit", async () => {
    const a = await add("SwiftFalcon42");
    for (let i = 0; i <= MAX_FOLLOWING; i++) {
      const agent = `${["Brave", "Clever", "Mighty"][Math.floor(i / 90)]}Fox${10 + (i % 90)}`;
      await add(agent, i, `10.2.${ip}.${i}`);
      const r = await call("PUT", `players/${agent}/follow`, { as: a, now: i * 1000 });
      expect(r.status).toBe(i < MAX_FOLLOWING ? 200 : 403);
    }
  });
});
