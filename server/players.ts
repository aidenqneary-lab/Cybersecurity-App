/**
 * The friends API: players find each other by agent name, see each other's profiles and follow
 * each other. Two players who follow each other are friends. There are no messages of any kind.
 *
 * Only players who turned Friends on are here. Students in a class never are: the app doesn't
 * offer it to them, and deletes the account of anyone who joins a class (useFriends.ts).
 *
 * A player's device holds a long random token, sent in the Authorization header. Only its hash
 * is stored. Nobody can search or open a profile without an account of their own.
 */
import { isAgentName } from "../client/src/lib/agentNames";
import { ApiError, DAY, KEEP_DAYS, asText, checkLimit, count, hash, json, randomHex, readBody, secretHash, type Db } from "./shared";

interface PlayerRow { id: string; agent: string; card: string; seen_at: number }
/** A player as `me` sees them. */
interface SeenRow extends PlayerRow { following: number; follows_me: number }

export const MAX_FOLLOWING = 200;
export const MIN_SEARCH = 3;
const MAX_FOUND = 20;
const MAX_CARD = 4_000;

/** Players with how they and `me` stand. Bind my id twice, then whatever `where` needs. */
const SEEN = `SELECT p.id, p.agent, p.card, p.seen_at,
  EXISTS (SELECT 1 FROM follows WHERE follower = ? AND followee = p.id) AS following,
  EXISTS (SELECT 1 FROM follows WHERE follower = p.id AND followee = ?) AS follows_me
  FROM players p`;

const show = (r: SeenRow) => ({ agent: r.agent, card: JSON.parse(r.card), following: !!r.following, followsMe: !!r.follows_me });

export async function playersApi(req: Request, db: Db, url: URL, ip: string, now: number): Promise<Response> {
  const [, , area, name, sub] = url.pathname.split("/"); // "/api/players/name/follow"

  if (area === "players" && req.method === "POST" && !name) {
    checkLimit(`player:${ip}`, 30, now);
    const body = await readBody(req);
    const agent = String(body.agent ?? "");
    // Only names the app makes, so nobody can be found under a real one.
    if (!isAgentName(agent)) throw new ApiError(400, "bad-request");
    const card = asText(body.card, MAX_CARD);
    count(`player:${ip}`, 3_600_000, now);
    const old = now - KEEP_DAYS * DAY;
    await db.batch([
      db.prepare("DELETE FROM follows WHERE follower IN (SELECT id FROM players WHERE seen_at < ?) OR followee IN (SELECT id FROM players WHERE seen_at < ?)").bind(old, old),
      db.prepare("DELETE FROM players WHERE seen_at < ?").bind(old),
    ]);
    const token = randomHex(32);
    const { meta } = await db
      .prepare("INSERT OR IGNORE INTO players (id, token_hash, agent, card, seen_at) VALUES (?, ?, ?, ?, ?)")
      .bind(randomHex(12), await hash(token), agent, card, now)
      .run();
    if (!meta.changes) throw new ApiError(409, "name-taken");
    return json({ token }, 201);
  }

  const me = await db.prepare("SELECT * FROM players WHERE token_hash = ?").bind(await secretHash(req, "no-account")).first<PlayerRow>();
  if (!me) throw new ApiError(401, "no-account");

  /* ----- my own account ----- */

  if (area === "player" && !name) {
    if (req.method === "GET") {
      const list = async (where: string) =>
        (await db.prepare(`${SEEN} JOIN follows f ON ${where} ORDER BY f.at DESC LIMIT ${MAX_FOLLOWING}`).bind(me.id, me.id, me.id).all<SeenRow>()).results.map(show);
      const [following, followers] = await Promise.all([list("f.followee = p.id AND f.follower = ?"), list("f.follower = p.id AND f.followee = ?")]);
      return json({ agent: me.agent, following, followers });
    }
    if (req.method === "PUT") {
      const card = asText((await readBody(req)).card, MAX_CARD);
      await db.prepare("UPDATE players SET card = ?, seen_at = ? WHERE id = ?").bind(card, now, me.id).run();
      return json({ ok: true });
    }
    if (req.method === "DELETE") {
      await db.batch([
        db.prepare("DELETE FROM follows WHERE follower = ? OR followee = ?").bind(me.id, me.id),
        db.prepare("DELETE FROM players WHERE id = ?").bind(me.id),
      ]);
      return json({ ok: true });
    }
  }

  /* ----- other players ----- */

  if (area === "players") {
    // Plenty for a person typing, too few to copy the whole list quickly.
    checkLimit(`look:${me.id}`, 120, now);
    count(`look:${me.id}`, 60_000, now);

    if (req.method === "GET" && !name) {
      // Letters and digits only, so nothing typed can act as a LIKE wildcard.
      const q = (url.searchParams.get("q") ?? "").replace(/[^a-z0-9]/gi, "").slice(0, 30);
      if (q.length < MIN_SEARCH) return json({ players: [] });
      const { results } = await db
        .prepare(`${SEEN} WHERE p.agent LIKE ? AND p.id <> ? ORDER BY p.agent LIKE ? DESC, p.agent LIMIT ${MAX_FOUND}`)
        .bind(me.id, me.id, `%${q}%`, me.id, `${q}%`)
        .all<SeenRow>();
      return json({ players: results.map(show) });
    }

    const them = name && (await db.prepare(`${SEEN} WHERE p.agent = ?`).bind(me.id, me.id, name).first<SeenRow>());
    if (!them) throw new ApiError(404, "no-player");
    if (req.method === "GET" && !sub) return json(show(them));
    if (sub === "follow" && them.id !== me.id) {
      if (req.method === "PUT") {
        const mine = await db.prepare("SELECT COUNT(*) AS n FROM follows WHERE follower = ?").bind(me.id).first<{ n: number }>();
        if (!them.following && (mine?.n ?? 0) >= MAX_FOLLOWING) throw new ApiError(403, "follow-limit");
        await db.prepare("INSERT OR IGNORE INTO follows (follower, followee, at) VALUES (?, ?, ?)").bind(me.id, them.id, now).run();
        return json(show({ ...them, following: 1 }));
      }
      if (req.method === "DELETE") {
        await db.prepare("DELETE FROM follows WHERE follower = ? AND followee = ?").bind(me.id, them.id).run();
        return json(show({ ...them, following: 0 }));
      }
    }
  }

  throw new ApiError(404, "not-found");
}
