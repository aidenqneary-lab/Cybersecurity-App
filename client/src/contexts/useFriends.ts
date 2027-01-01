/**
 * Friends: an agent's account on the server (server/players.ts), which lets other players find
 * them, see their profile (lib/playerCard.ts) and follow them. Off until a grown-up agrees.
 *
 * While it's on, the active agent's profile is sent after each change. Students never have an
 * account (they follow classmates instead: useSocial.ts), so one is deleted as soon as its agent joins a class.
 */
import { useCallback, useEffect, useRef, type RefObject } from "react";
import { toast } from "sonner";
import { dateKey } from "@/lib/gameRules";
import { OnlineError, api } from "@/lib/online";
import { cardOf, isStudent } from "@/lib/playerCard";
import type { Family, KidProfile } from "@/lib/storage";
import { isVip } from "@/lib/vip";
import { useEvery, useSerial } from "./useOnlineClass";

const RETRY_EVERY = 30_000;
const isGone = (e: unknown) => e instanceof OnlineError && e.code === "no-account";

/** Delete an account without waiting: its agent is being deleted from this device. */
export const closeQuietly = (token: string) => void api("DELETE", "player", { as: token, keepalive: true }).catch(() => {});

export function useFriends({
  family,
  familyRef,
  commit,
  kidId,
}: {
  family: Family | null;
  familyRef: RefObject<Family | null>;
  commit: (next: Family | null) => void;
  kidId: string | null;
}) {
  const patchKid = useCallback(
    (id: string, change: Partial<KidProfile>) => {
      const fam = familyRef.current;
      if (fam) commit({ ...fam, kids: fam.kids.map((k) => (k.id === id ? { ...k, ...change } : k)) });
    },
    [commit, familyRef],
  );

  const lastSent = useRef("");
  const sync = useSerial(async () => {
    const fam = familyRef.current;
    for (const k of fam?.kids ?? []) {
      if (!k.account) continue;
      const { token } = k.account;
      const stillOn = () => familyRef.current?.kids.find((x) => x.id === k.id)?.account?.token === token;
      try {
        if (isStudent(fam, k)) {
          await api("DELETE", "player", { as: token });
          if (stillOn()) patchKid(k.id, { account: undefined });
        } else if (k.id === kidId) {
          const card = cardOf(k.progress, isVip(fam, k.id), dateKey());
          const text = token + JSON.stringify(card);
          if (text === lastSent.current) continue;
          await api("PUT", "player", { as: token, body: { card } });
          lastSent.current = text;
        }
      } catch (e) {
        if (isGone(e) && stillOn()) {
          patchKid(k.id, { account: undefined });
          if (!isStudent(familyRef.current, k)) toast("Friends was switched off for this agent.", { description: "You can turn it on again on the Friends page." });
        }
        // Anything else: try again at the next check.
      }
    }
  });

  const anyOn = !!family?.kids.some((k) => k.account);
  useEvery(anyOn ? RETRY_EVERY : null, sync);
  useEffect(() => {
    if (!anyOn) return;
    const t = setTimeout(sync, 800);
    return () => clearTimeout(t);
  }, [anyOn, family, kidId, sync]);

  /** Make an account, under a new agent name if theirs is taken. Throws an OnlineError if it didn't work. */
  const turnOn = useCallback(
    async (id: string, agent: string) => {
      const fam = familyRef.current;
      const k = fam?.kids.find((x) => x.id === id);
      if (!fam || !k || k.account || isStudent(fam, k)) return;
      const account = await api<{ token: string }>("POST", "players", { body: { agent, card: cardOf(k.progress, isVip(fam, id), dateKey()) } });
      // The agent could have been deleted while waiting.
      if (!familyRef.current?.kids.some((x) => x.id === id)) return closeQuietly(account.token);
      patchKid(id, { account: { token: account.token }, username: agent });
    },
    [familyRef, patchKid],
  );

  /** Delete the account, with everyone they follow and who follows them. */
  const turnOff = useCallback(
    async (id: string) => {
      const token = familyRef.current?.kids.find((k) => k.id === id)?.account?.token;
      if (!token) return;
      await api("DELETE", "player", { as: token }).catch((e) => {
        if (!isGone(e)) throw e; // already gone
      });
      patchKid(id, { account: undefined });
    },
    [familyRef, patchKid],
  );

  /** In a class that shares one device, follows are kept here. */
  const followLocal = useCallback(
    (id: string, otherId: string, on: boolean) => {
      const others = (familyRef.current?.kids.find((k) => k.id === id)?.following ?? []).filter((x) => x !== otherId);
      patchKid(id, { following: on ? [...others, otherId] : others });
    },
    [familyRef, patchKid],
  );

  return { turnOn, turnOff, followLocal };
}

export type FriendActions = ReturnType<typeof useFriends>;
