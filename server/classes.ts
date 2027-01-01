/**
 * The online class API: teachers get a class code, students join with it from any
 * device, and lesson results reach the teacher portal.
 *
 * Plain Request in, Response out, so the same code runs on Cloudflare (worker.ts)
 * and in Node (node.ts: the dev server and `pnpm start`).
 *
 * Who can do what:
 *  - A teacher holds a long random recovery code; a student's device holds a long
 *    random token. Both go in the Authorization header, and only hashes are stored.
 *  - A class code alone only lets someone ask to join. They see nothing but the class
 *    name, and send no results, until the teacher lets them in.
 *  - Students the teacher has let in see classmates' profiles and follow them (classmates.ts).
 *  - Friends, for everyone else, is separate (players.ts).
 */
import { isAgentName } from "../client/src/lib/agentNames";
import { classmatesApi, dropStudents } from "./classmates";
import { playersApi } from "./players";
import {
  ApiError, DAY, KEEP_DAYS, MAX_CARD, MAX_DOC, MAX_SNAPSHOT, asText, checkLimit, count, hash, isObject, json, randomHex, readBody, secretHash, type Body, type Db,
} from "./shared";

export { KEEP_DAYS, type Db, type Statement } from "./shared";

export interface ApiEnv {
  db: Db;
  /** If set, only teachers who know it can put a class online. */
  invite?: string;
}

/** No vowels or look-alikes (0/O, 1/I/L, U/V), so codes are easy to copy and don't spell words. */
const CODE_CHARS = "BCDFGHJKMNPQRSTVWXZ23456789";
export const CODE_LENGTH = 6;
export const KEY_LENGTH = 24;
/** Students plus people waiting to be let in. */
export const MAX_IN_CLASS = 90;

interface ClassRow { id: string; code: string; name: string; doc: string; rev: number; open: number; touched_at: number }
interface StudentRow {
  id: string; class_id: string; agent: string; approved: number; epoch: number; snapshot: string | null; joined_at: number; updated_at: number;
}

function randomCode(length: number) {
  let out = "";
  // Skip bytes past the last whole multiple, so every character is equally likely.
  const limit = 256 - (256 % CODE_CHARS.length);
  while (out.length < length) {
    for (const b of Array.from(crypto.getRandomValues(new Uint8Array(length)))) {
      if (b < limit && out.length < length) out += CODE_CHARS[b % CODE_CHARS.length];
    }
  }
  return out;
}

const cleanCode = (s: unknown) => String(s ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
const cleanName = (s: unknown) => (typeof s === "string" ? s.replace(/\s+/g, " ").trim().slice(0, 30) : "") || "My class";

async function teacherClass(req: Request, db: Db) {
  const row = await db.prepare("SELECT * FROM classes WHERE key_hash = ?").bind(await secretHash(req)).first<ClassRow>();
  if (!row) throw new ApiError(401, "signed-out");
  return row;
}

export async function handleApi(req: Request, env: ApiEnv, ip: string, now = Date.now()): Promise<Response> {
  try {
    return await route(req, env, ip, now);
  } catch (e) {
    if (e instanceof ApiError) return json({ error: e.code }, e.status);
    console.error("Class API error:", e);
    return json({ error: "server" }, 500);
  }
}

async function route(req: Request, env: ApiEnv, ip: string, now: number): Promise<Response> {
  const { db } = env;
  const url = new URL(req.url);
  const [, , area, id, sub] = url.pathname.split("/"); // "/api/area/id/sub"
  const on = (method: string, name: string) => req.method === method && area === name;

  if (on("GET", "health")) return json({ ok: true });

  /* ----- friends ----- */

  if (area === "player" || area === "players") return playersApi(req, db, url, ip, now);
  if (area === "classmates") return classmatesApi(req, db, url, now);

  /* ----- teacher ----- */

  if (on("POST", "classes")) {
    checkLimit(`create:${ip}`, 20, now);
    count(`create:${ip}`, 3_600_000, now);
    const body = await readBody(req);
    if (env.invite && body.invite !== env.invite) throw new ApiError(403, "invite");
    const old = now - KEEP_DAYS * DAY;
    await db.batch([
      ...dropStudents(db, "class_id IN (SELECT id FROM classes WHERE touched_at < ?)", old),
      db.prepare("DELETE FROM classes WHERE touched_at < ?").bind(old),
    ]);
    const made = { id: randomHex(12), code: await freeCode(db), key: randomCode(KEY_LENGTH) };
    await db
      .prepare("INSERT INTO classes (id, code, key_hash, name, touched_at) VALUES (?, ?, ?, ?, ?)")
      .bind(made.id, made.code, await hash(made.key), cleanName(body.name), now)
      .run();
    return json(made, 201);
  }

  if (area === "class") {
    const c = await teacherClass(req, db);

    if (req.method === "GET" && !id) {
      if (now - c.touched_at > DAY) await db.prepare("UPDATE classes SET touched_at = ? WHERE id = ?").bind(now, c.id).run();
      const since = Number(url.searchParams.get("since")) || 0;
      const { results } = await db
        .prepare(
          `SELECT id, agent, approved, epoch, joined_at, updated_at, CASE WHEN updated_at >= ? THEN snapshot END AS snapshot
           FROM students WHERE class_id = ? ORDER BY joined_at`,
        )
        .bind(since, c.id)
        .all<StudentRow>();
      return json({
        id: c.id,
        code: c.code,
        open: !!c.open,
        rev: c.rev,
        doc: Number(url.searchParams.get("rev") ?? -1) === c.rev ? undefined : JSON.parse(c.doc),
        now,
        students: results.map((s) => ({
          id: s.id, agent: s.agent, approved: !!s.approved, epoch: s.epoch, joinedAt: s.joined_at, updatedAt: s.updated_at,
          snapshot: s.snapshot ? JSON.parse(s.snapshot) : undefined,
        })),
      });
    }

    if (req.method === "PUT" && !id) {
      const body = await readBody(req);
      if (body.doc !== undefined) {
        const doc = asText(body.doc, MAX_DOC);
        // `rev` is the version this edit was based on: another device may have changed it since.
        const { meta } = await db
          .prepare("UPDATE classes SET doc = ?, name = ?, rev = rev + 1, touched_at = ? WHERE id = ? AND rev = ?")
          .bind(doc, cleanName((body.doc as Body).name), now, c.id, Number(body.rev) || 0)
          .run();
        if (!meta.changes) throw new ApiError(409, "changed");
        return json({ rev: c.rev + 1 });
      }
      const code = body.newCode ? await freeCode(db) : c.code;
      const open = typeof body.open === "boolean" ? body.open : !!c.open;
      await db.prepare("UPDATE classes SET code = ?, open = ? WHERE id = ?").bind(code, open ? 1 : 0, c.id).run();
      return json({ code, open });
    }

    if (req.method === "DELETE" && !id) {
      await db.batch([
        ...dropStudents(db, "class_id = ?", c.id),
        db.prepare("DELETE FROM classes WHERE id = ?").bind(c.id),
      ]);
      return json({ ok: true });
    }

    if (id === "students" && sub) {
      if (req.method === "DELETE") {
        await db.batch(dropStudents(db, "id = ? AND class_id = ?", sub, c.id));
        return json({ ok: true });
      }
      if (req.method === "POST") {
        const { action } = await readBody(req);
        const sql =
          action === "approve" ? "UPDATE students SET approved = 1 WHERE id = ? AND class_id = ?"
          : action === "reset" ? "UPDATE students SET epoch = epoch + 1, snapshot = NULL WHERE id = ? AND class_id = ?"
          : null;
        if (!sql) throw new ApiError(400, "bad-request");
        const { meta } = await db.prepare(sql).bind(sub, c.id).run();
        if (!meta.changes) throw new ApiError(404, "gone");
        if (action === "reset") await db.prepare("DELETE FROM class_cards WHERE student_id = ?").bind(sub).run();
        return json({ ok: true });
      }
    }
  }

  /* ----- joining ----- */

  if (area === "join") {
    const body: Body = req.method === "POST" ? await readBody(req) : { code: id };
    // Wrong codes per address in 10 minutes. Generous, because a whole school can share one address.
    checkLimit(`code:${ip}`, 120, now);
    const c = await db.prepare("SELECT * FROM classes WHERE code = ?").bind(cleanCode(body.code)).first<ClassRow>();
    if (!c) {
      count(`code:${ip}`, 600_000, now);
      throw new ApiError(404, "no-class");
    }
    if (!c.open) throw new ApiError(403, "closed");
    if (req.method === "GET") return json({ name: c.name });
    if (req.method === "POST") {
      checkLimit(`join:${ip}`, 200, now);
      count(`join:${ip}`, 3_600_000, now);
      const agent = String(body.agent ?? "");
      // Classmates see this name, so only names the app makes.
      if (!isAgentName(agent)) throw new ApiError(400, "bad-request");
      const total = await db.prepare("SELECT COUNT(*) AS n FROM students WHERE class_id = ?").bind(c.id).first<{ n: number }>();
      if ((total?.n ?? 0) >= MAX_IN_CLASS) throw new ApiError(403, "full");
      const student = { id: randomHex(12), token: randomHex(32) };
      const { meta } = await db
        .prepare("INSERT OR IGNORE INTO students (id, class_id, token_hash, agent, joined_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)")
        .bind(student.id, c.id, await hash(student.token), agent, now, now)
        .run();
      if (!meta.changes) throw new ApiError(409, "agent-taken");
      return json({ ...student, className: c.name }, 201);
    }
  }

  /* ----- student ----- */

  if (area === "me") {
    const s = await db.prepare("SELECT * FROM students WHERE token_hash = ?").bind(await secretHash(req)).first<StudentRow>();
    if (!s) throw new ApiError(401, "signed-out");
    if (req.method === "DELETE") {
      await db.batch(dropStudents(db, "id = ?", s.id));
      return json({ ok: true });
    }
    if (req.method === "PUT") {
      const body = await readBody(req);
      // Results from before a reset, or from someone not let in yet, are dropped.
      if (body.snapshot !== undefined && s.approved && body.epoch === s.epoch) {
        await db
          .prepare("UPDATE students SET snapshot = ?, updated_at = ? WHERE id = ? AND epoch = ?")
          .bind(asText(body.snapshot, MAX_SNAPSHOT), now, s.id, s.epoch)
          .run();
        if (body.card !== undefined)
          await db.prepare("INSERT OR REPLACE INTO class_cards (student_id, card) VALUES (?, ?)").bind(s.id, asText(body.card, MAX_CARD)).run();
      }
      const c = await db.prepare("SELECT * FROM classes WHERE id = ?").bind(s.class_id).first<ClassRow>();
      if (!c) throw new ApiError(401, "signed-out");
      return json({ approved: !!s.approved, epoch: s.epoch, name: c.name, doc: s.approved ? docFor(JSON.parse(c.doc), s.id) : undefined });
    }
  }

  throw new ApiError(404, "not-found");
}

async function freeCode(db: Db) {
  for (;;) {
    const code = randomCode(CODE_LENGTH);
    if (!(await db.prepare("SELECT 1 AS x FROM classes WHERE code = ?").bind(code).first())) return code;
  }
}

/** What one student may see: their own tasks and module rules, and nothing about classmates. */
function docFor(doc: Body, studentId: string) {
  const own = isObject(doc.studentModules) ? doc.studentModules[studentId] : undefined;
  const tasks = Array.isArray(doc.assignments) ? doc.assignments.filter(isObject) : [];
  return {
    allowSkip: doc.allowSkip !== false,
    modules: { ...(isObject(doc.modules) ? doc.modules : {}), ...(isObject(own) ? own : {}) },
    assignments: tasks
      .filter((a) => a.kidIds === null || (Array.isArray(a.kidIds) && a.kidIds.includes(studentId)))
      .map(({ kidIds: _others, ...a }) => a),
  };
}
