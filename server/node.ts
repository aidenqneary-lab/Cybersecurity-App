/** Runs the class API in Node, saving to a SQLite file. Used by the dev server, `pnpm preview` and `pnpm start`. */
import { mkdirSync, readFileSync, readdirSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import path from "node:path";
import { handleApi, type Db, type Statement } from "./classes";

/** Cloudflare D1's API over Node's built-in SQLite (Node 22.13 or newer). */
export function sqliteDb(file: string): Db {
  // Loaded this way because bundlers don't all know this built-in module yet.
  const { DatabaseSync } = process.getBuiltinModule("node:sqlite");
  if (file !== ":memory:") mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  const migrations = path.resolve(process.cwd(), "server/migrations");
  for (const f of readdirSync(migrations).sort()) db.exec(readFileSync(path.join(migrations, f), "utf8"));

  const prepare = (sql: string, values: (string | number | null)[] = []): Statement => ({
    bind: (...v) => prepare(sql, v),
    first: async <T>() => (db.prepare(sql).get(...values) as T | undefined) ?? null,
    all: async <T>() => ({ results: db.prepare(sql).all(...values) as T[] }),
    run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...values).changes) } }),
  });
  return {
    prepare: (sql) => prepare(sql),
    batch: async (statements) => {
      for (const s of statements) await s.run();
    },
  };
}

/** Answers /api/ requests; anything else goes on to `next`. */
export function classApi(file = path.resolve(process.cwd(), ".data/classes.sqlite")) {
  let db: Db | undefined;
  return async (req: IncomingMessage & { originalUrl?: string }, res: ServerResponse, next: () => void) => {
    const url = req.originalUrl ?? req.url ?? "/";
    if (!url.startsWith("/api/")) return next();
    try {
      db ??= sqliteDb(file);
      const chunks: Buffer[] = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 400_000) {
          res.writeHead(413).end();
          return;
        }
        chunks.push(chunk);
      }
      const request = new Request(new URL(url, "http://localhost"), {
        method: req.method,
        headers: Object.entries(req.headers).flatMap(([k, v]): [string, string][] => (typeof v === "string" ? [[k, v]] : [])),
        body: chunks.length ? Buffer.concat(chunks) : undefined,
      });
      const reply = await handleApi(request, { db, invite: process.env.TEACHER_INVITE }, req.socket.remoteAddress ?? "");
      res.writeHead(reply.status, Object.fromEntries(reply.headers)).end(await reply.text());
    } catch (e) {
      console.error("Class API error:", e);
      if (!res.headersSent) res.writeHead(500);
      res.end();
    }
  };
}
