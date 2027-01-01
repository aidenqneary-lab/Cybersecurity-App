/**
 * Students see the profiles of their classmates and follow them. Whoever asks is looked up by
 * their own key, and every query stays inside that student's class, so nobody else can be
 * reached. Only students the teacher has let in are here.
 */
import { ApiError, checkLimit, count, json, secretHash, type Db } from "./shared";

interface StudentRow { id: string; class_id: string; approved: number }
interface SeenRow { id: string; agent: string; card: string; following: number; follows_me: number }

/** Bind my id twice, my class, then my id again. */
const SEEN = `SELECT s.id, s.agent, c.card,
  EXISTS (SELECT 1 FROM class_follows WHERE follower = ? AND followee = s.id) AS following,
  EXISTS (SELECT 1 FROM class_follows WHERE follower = s.id AND followee = ?) AS follows_me
  FROM students s JOIN class_cards c ON c.student_id = s.id
  WHERE s.class_id = ? AND s.approved = 1 AND s.id <> ?`;

const show = (r: SeenRow) => ({ agent: r.agent, card: JSON.parse(r.card), following: !!r.following, followsMe: !!r.follows_me });

/** Delete the students that match, with their profiles and everyone they follow or are followed by. */
export function dropStudents(db: Db, where: string, ...values: (string | number)[]) {
  const ids = `(SELECT id FROM students WHERE ${where})`;
  return [
    db.prepare(`DELETE FROM class_follows WHERE follower IN ${ids} OR followee IN ${ids}`).bind(...values, ...values),
    db.prepare(`DELETE FROM class_cards WHERE student_id IN ${ids}`).bind(...values),
    db.prepare(`DELETE FROM students WHERE ${where}`).bind(...values),
  ];
}

export async function classmatesApi(req: Request, db: Db, url: URL, now: number): Promise<Response> {
  const [, , , name, sub] = url.pathname.split("/"); // "/api/classmates/name/follow"
  const me = await db.prepare("SELECT * FROM students WHERE token_hash = ?").bind(await secretHash(req)).first<StudentRow>();
  if (!me) throw new ApiError(401, "signed-out");
  if (!me.approved) throw new ApiError(403, "waiting");
  checkLimit(`mates:${me.id}`, 120, now);
  count(`mates:${me.id}`, 60_000, now);
  const mine = [me.id, me.id, me.class_id, me.id];

  if (req.method === "GET" && !name) {
    const { results } = await db.prepare(`${SEEN} ORDER BY s.agent`).bind(...mine).all<SeenRow>();
    return json({ players: results.map(show) });
  }

  const them = name && (await db.prepare(`${SEEN} AND s.agent = ?`).bind(...mine, name).first<SeenRow>());
  if (!them) throw new ApiError(404, "no-classmate");
  if (req.method === "GET" && !sub) return json(show(them));
  if (sub === "follow" && req.method === "PUT") {
    await db.prepare("INSERT OR IGNORE INTO class_follows (follower, followee, at) VALUES (?, ?, ?)").bind(me.id, them.id, now).run();
    return json(show({ ...them, following: 1 }));
  }
  if (sub === "follow" && req.method === "DELETE") {
    await db.prepare("DELETE FROM class_follows WHERE follower = ? AND followee = ?").bind(me.id, them.id).run();
    return json(show({ ...them, following: 0 }));
  }
  throw new ApiError(404, "not-found");
}
