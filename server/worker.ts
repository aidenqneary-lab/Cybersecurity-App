/** Cloudflare Worker: the class API plus the built app, on one address. Settings are in wrangler.jsonc. */
import { handleApi, type Db } from "./classes";

interface Env {
  DB: Db;
  ASSETS: { fetch(req: Request): Promise<Response> };
  /** Optional secret: teachers must type it to put a class online. */
  TEACHER_INVITE?: string;
}

export default {
  fetch(req: Request, env: Env): Promise<Response> {
    if (!new URL(req.url).pathname.startsWith("/api/")) return env.ASSETS.fetch(req);
    return handleApi(req, { db: env.DB, invite: env.TEACHER_INVITE }, req.headers.get("cf-connecting-ip") ?? "");
  },
};
