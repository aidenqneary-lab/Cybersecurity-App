/**
 * Friends: search for other agents, and everyone this one follows or is followed by.
 * Student accounts can't use it, and it's off for everyone else until a grown-up agrees.
 */
import { useCallback, useEffect, useState } from "react";
import { Link } from "wouter";
import { toast } from "sonner";
import { GraduationCap, Search, UserRound, X } from "lucide-react";
import { AppLayout } from "@/components/cyber/AppLayout";
import { ChunkyButton } from "@/components/cyber/UI";
import { PlayerRow } from "@/components/friends/PlayerRow";
import { TurnOnFriends } from "@/components/friends/TurnOnFriends";
import { usePlayer } from "@/contexts/GameContext";
import { api } from "@/lib/online";
import { isStudent, readPlayers, type SeenPlayer } from "@/lib/playerCard";
import { cn } from "@/lib/utils";

const MIN_SEARCH = 3;
const why = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong. Please try again.");

export default function Friends() {
  const { kid, family } = usePlayer();
  const student = isStudent(family, kid);
  return (
    <AppLayout>
      <div className="px-5 pb-6 pt-6">
        <h1 className="font-display text-2xl font-extrabold text-[#15294d]">Friends</h1>
        <div className="mt-4">{student ? <StudentNote /> : kid.account ? <FriendLists key={kid.id} token={kid.account.token} /> : <TurnOnFriends key={kid.id} />}</div>
      </div>
    </AppLayout>
  );
}

function StudentNote() {
  return (
    <div className="card-chunky p-5 text-center">
      <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-[#efe6ff] text-[#6a3ad6]">
        <GraduationCap size={34} />
      </span>
      <h2 className="mt-3 font-display text-xl font-extrabold text-[#15294d]">Friends is off for students</h2>
      <p className="mt-1 text-[15px] font-bold text-[#5b6b85]">
        You're in a class, so nobody can find or follow you here, and you can't follow anyone. That keeps your class private.
      </p>
    </div>
  );
}

function FriendLists({ token }: { token: string }) {
  const { kid, today, friends } = usePlayer();
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<SeenPlayer[] | null>(null);
  const [lists, setLists] = useState<{ following: SeenPlayer[]; followers: SeenPlayer[] } | null>(null);
  const [tab, setTab] = useState<"following" | "followers">("following");
  const [error, setError] = useState("");
  const [searchError, setSearchError] = useState("");
  const [leaving, setLeaving] = useState(false);

  const load = useCallback(async () => {
    setError("");
    try {
      const me = await api<{ following: unknown; followers: unknown }>("GET", "player", { as: token });
      setLists({ following: readPlayers(me.following), followers: readPlayers(me.followers) });
    } catch (e) {
      setError(why(e));
    }
  }, [token]);
  useEffect(() => void load(), [load]);

  const term = query.replace(/[^a-z0-9]/gi, "");
  useEffect(() => {
    setFound(null);
    setSearchError("");
    if (term.length < MIN_SEARCH) return;
    let current = true;
    const t = setTimeout(async () => {
      try {
        const { players } = await api<{ players: unknown }>("GET", `players?q=${term}`, { as: token });
        if (current) setFound(readPlayers(players));
      } catch (e) {
        if (current) setSearchError(why(e));
      }
    }, 300);
    return () => {
      current = false;
      clearTimeout(t);
    };
  }, [term, token]);

  /** Show a follow or unfollow everywhere at once. Someone unfollowed stays listed until the next visit, in case it was a slip. */
  const update = (p: SeenPlayer) => {
    const swap = (list: SeenPlayer[]) => list.map((x) => (x.agent === p.agent ? p : x));
    setFound((f) => f && swap(f));
    setLists((l) => {
      if (!l) return l;
      const known = l.following.some((x) => x.agent === p.agent);
      return { following: known || !p.following ? swap(l.following) : [p, ...l.following], followers: swap(l.followers) };
    });
  };

  const searching = term.length >= MIN_SEARCH;
  const shown = lists?.[tab] ?? [];
  return (
    <div className="space-y-5">
      <Link href={`/agent/${kid.username}`} className="card-chunky flex items-center gap-3 p-4 outline-none focus-visible:ring-4 focus-visible:ring-[#17b8c9]/50">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#eaf7f9] text-[#0e8a98]">
          <UserRound size={24} strokeWidth={2.6} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block break-words font-display text-[17px] font-extrabold leading-tight text-[#15294d]">{kid.username}</span>
          <span className="block text-[13px] font-bold text-[#5b6b85]">Tell a friend this name so they can find you.</span>
        </span>
      </Link>

      <div>
        <label htmlFor="agent-search" className="font-display text-[18px] font-extrabold text-[#15294d]">Find an agent</label>
        <div className="relative mt-2">
          <Search size={20} strokeWidth={3} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#5b6b85]" />
          <input
            id="agent-search"
            type="text"
            inputMode="search"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            maxLength={30}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="SwiftFalcon42"
            className="w-full rounded-2xl border-2 border-[#cfdde2] bg-white py-3.5 pl-12 pr-12 text-[16px] font-bold text-[#15294d] outline-none placeholder:text-[#8a98ab] focus:border-[#17b8c9]"
          />
          {query && (
            <button onClick={() => setQuery("")} aria-label="Clear the search" className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-[#5b6b85]">
              <X size={20} strokeWidth={3} />
            </button>
          )}
        </div>
        <div aria-live="polite" className="mt-2">
          {!searching ? (
            <p className="text-[14px] font-bold text-[#5b6b85]">
              {term ? `Type at least ${MIN_SEARCH} letters.` : "Only follow people you know in real life. Ask them for their agent name."}
            </p>
          ) : searchError ? (
            <p className="text-[14px] font-extrabold text-[#c42f35]">{searchError}</p>
          ) : !found ? (
            <p className="text-[14px] font-bold text-[#5b6b85]">Searching…</p>
          ) : found.length ? (
            <ul className="space-y-2.5">
              {found.map((p) => <PlayerRow key={p.agent} player={p} today={today} onChange={update} />)}
            </ul>
          ) : (
            <p className="text-[14px] font-bold text-[#5b6b85]">No agent found. Check the spelling, and that your friend has turned Friends on.</p>
          )}
        </div>
      </div>

      {!searching && (
        <div>
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#e6edf0] p-1.5">
            {(["following", "followers"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                aria-pressed={tab === t}
                className={cn("rounded-xl py-2 text-[14px] font-extrabold", tab === t ? "bg-white text-[#15294d] shadow-[0_2px_0_#dce7ea]" : "text-[#5b6b85]")}
              >
                {t === "following" ? "Following" : "Followers"}
                {lists && ` (${lists[t].filter((p) => t === "followers" || p.following).length})`}
              </button>
            ))}
          </div>
          <div className="mt-3">
            {error ? (
              <div className="text-center">
                <p className="text-[14px] font-extrabold text-[#c42f35]">{error}</p>
                <ChunkyButton color="white" className="mt-3 px-5 py-2.5" onClick={load}>Try again</ChunkyButton>
              </div>
            ) : !lists ? (
              <p className="text-center text-[14px] font-bold text-[#5b6b85]">Loading…</p>
            ) : shown.length ? (
              <ul className="space-y-2.5">
                {shown.map((p) => <PlayerRow key={p.agent} player={p} today={today} onChange={update} />)}
              </ul>
            ) : (
              <p className="py-3 text-center text-[15px] font-bold text-[#5b6b85]">
                {tab === "following" ? "You aren't following anyone yet. Search for a friend's agent name above." : "Nobody follows you yet."}
              </p>
            )}
          </div>
        </div>
      )}

      <div className="border-t-2 border-[#e1eaee] pt-4 text-center">
        {leaving ? (
          <div>
            <p className="text-[14px] font-bold text-[#3c4a63]">Turn off Friends? Nobody will be able to find you, and your followers and everyone you follow are deleted. Your training progress stays.</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <ChunkyButton color="white" className="py-2.5" onClick={() => setLeaving(false)}>Keep it on</ChunkyButton>
              <ChunkyButton color="coral" className="py-2.5" onClick={() => friends.turnOff(kid.id).then(() => toast("Friends is off."), (e) => toast.error(why(e)))}>Turn off</ChunkyButton>
            </div>
          </div>
        ) : (
          <button onClick={() => setLeaving(true)} className="min-h-11 px-3 text-[14px] font-extrabold text-[#0b6f7b] underline">Turn off Friends</button>
        )}
      </div>
    </div>
  );
}
