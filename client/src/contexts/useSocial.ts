/**
 * Who the active player can find and follow, and how:
 *  - "friends": anyone with Friends on, through the server.
 *  - "class": a student who joined with a class code. Classmates only, through the class server.
 *  - "shared": a student on the teacher's device. Classmates on the same device, kept here.
 *  - "waiting" (for the teacher to let them in) and "off": nobody.
 */
import { useMemo, useRef } from "react";
import { usePlayer } from "./GameContext";
import { api, OnlineError } from "@/lib/online";
import { localClassmates, readPlayer, readPlayers, type SeenPlayer } from "@/lib/playerCard";

export type SocialKind = "friends" | "class" | "shared" | "waiting" | "off";

export interface Social {
  kind: SocialKind;
  /** Everyone followed or following, or for a student every classmate. */
  people: () => Promise<SeenPlayer[]>;
  search: (term: string) => Promise<SeenPlayer[]>;
  look: (agent: string) => Promise<SeenPlayer>;
  follow: (agent: string, on: boolean) => Promise<SeenPlayer>;
}

const named = (list: SeenPlayer[], term: string) => list.filter((p) => p.agent.toLowerCase().includes(term.toLowerCase()));

export function useSocial(): Social {
  const game = usePlayer();
  const latest = useRef(game);
  latest.current = game;
  const { family, kid } = game;
  const kind: SocialKind =
    family?.role === "teacher" ? "shared" : kid.joined ? (kid.joined.approved ? "class" : "waiting") : kid.account ? "friends" : "off";
  const token = kind === "class" ? kid.joined!.token : kid.account?.token;

  return useMemo((): Social => {
    if (kind === "shared") {
      const mates = () => localClassmates(latest.current.family, latest.current.kid, latest.current.today);
      const look = async (agent: string) => {
        const p = mates().find((m) => m.agent === agent);
        if (!p) throw new OnlineError("no-classmate");
        return p;
      };
      return {
        kind,
        people: async () => mates(),
        search: async (term) => named(mates(), term),
        look,
        follow: async (agent, on) => {
          const p = await look(agent);
          const { family: fam, kid: me, friends } = latest.current;
          friends.followLocal(me.id, fam!.kids.find((k) => k.username === agent)!.id, on);
          return { ...p, following: on };
        },
      };
    }
    const area = kind === "class" ? "classmates" : "players";
    const one = async (method: string, agent: string, sub = "") => readPlayer(await api(method, `${area}/${encodeURIComponent(agent)}${sub}`, { as: token }));
    const list = async (path: string) => readPlayers((await api<{ players: unknown }>("GET", path, { as: token })).players);
    const off = async () => [];
    const people = {
      class: () => list("classmates"),
      friends: async () => {
        const me = await api<{ following: unknown; followers: unknown }>("GET", "player", { as: token });
        const following = readPlayers(me.following);
        return [...following, ...readPlayers(me.followers).filter((p) => !p.following)];
      },
      waiting: off,
      off,
    }[kind];
    return {
      kind,
      people,
      search: kind === "friends" ? (term) => list(`players?q=${encodeURIComponent(term)}`) : async (term) => named(await people(), term),
      look: (agent) => one("GET", agent),
      follow: (agent, on) => one(on ? "PUT" : "DELETE", agent, "/follow"),
    };
    // A different player has a different key, or is on a shared device, where `latest` has them.
  }, [kind, token, kid.id]);
}
