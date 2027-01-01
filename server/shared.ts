/** What both halves of the API share: classes.ts (class codes) and players.ts (friends). */

/** The part of Cloudflare D1's API used here. node.ts provides the same over SQLite. */
export interface Statement {
  bind(...values: (string | number | null)[]): Statement;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<{ meta: { changes: number } }>;
}
export interface Db {
  prepare(sql: string): Statement;
  batch(statements: Statement[]): Promise<unknown>;
}

export const MAX_DOC = 100_000;
export const MAX_SNAPSHOT = 100_000;
/** A profile (playerCard.ts). */
export const MAX_CARD = 4_000;
export const DAY = 86_400_000;
/** Classes and player accounts nobody has used for this long are deleted. */
export const KEEP_DAYS = 365;

export class ApiError extends Error {
  constructor(readonly status: number, readonly code: string) {
    super(code);
  }
}

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

const hex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
export const randomHex = (bytes: number) => hex(crypto.getRandomValues(new Uint8Array(bytes)));

export const hash = async (secret: string) => hex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret))));

/* ----- slowing down guessing: kept in memory only, so no IP address is ever stored ----- */

const tries = new Map<string, { n: number; until: number }>();

/** Refuse once `key` has been counted `max` times, until its window ends. */
export function checkLimit(key: string, max: number, now: number) {
  const t = tries.get(key);
  if (t && t.until >= now && t.n >= max) throw new ApiError(429, "slow-down");
}

export function count(key: string, windowMs: number, now: number) {
  if (tries.size > 5000) tries.forEach((t, k) => t.until < now && tries.delete(k));
  const t = tries.get(key);
  if (!t || t.until < now) tries.set(key, { n: 1, until: now + windowMs });
  else t.n++;
}

/* ----- requests ----- */

export type Body = Record<string, unknown>;

export async function readBody(req: Request): Promise<Body> {
  const max = MAX_DOC + MAX_SNAPSHOT;
  if (Number(req.headers.get("content-length") ?? 0) > max) throw new ApiError(413, "too-big");
  const text = await req.text();
  if (text.length > max) throw new ApiError(413, "too-big");
  try {
    const body = JSON.parse(text || "{}");
    if (isObject(body)) return body;
  } catch {
    // not JSON
  }
  throw new ApiError(400, "bad-request");
}

export const isObject = (v: unknown): v is Body => typeof v === "object" && v !== null && !Array.isArray(v);

/** A JSON object to store as text, within a size limit. */
export function asText(v: unknown, max: number) {
  if (!isObject(v)) throw new ApiError(400, "bad-request");
  const text = JSON.stringify(v);
  if (text.length > max) throw new ApiError(413, "too-big");
  return text;
}

export async function secretHash(req: Request, otherwise = "signed-out") {
  const secret = /^Bearer (\S{20,100})$/.exec(req.headers.get("authorization") ?? "")?.[1];
  if (!secret) throw new ApiError(401, otherwise);
  return hash(secret);
}
