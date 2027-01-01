/**
 * The climb on a screen of its own, after the results of a lesson: the league, the rows with the
 * player passing everyone they beat, and a button to go on.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLocation } from "wouter";
import { LeagueBackground } from "@/components/cyber/LeagueBackground";
import { LeagueBoard, type ClimbNews } from "@/components/cyber/LeagueBoard";
import { ChunkyButton, PhoneShell } from "@/components/cyber/UI";
import { usePlayer } from "@/contexts/GameContext";
import { LEAGUES, type League } from "@/lib/gameData";
import type { LeagueRanker } from "@/lib/gameRules";
import { climbNow } from "@/lib/leagueBoard";

export function LeagueClimb({
  league,
  players,
  seenXp,
  classmates,
  onSeen,
  onDone,
}: {
  league: League;
  players: LeagueRanker[];
  seenXp: number;
  classmates?: boolean;
  onSeen?: (xp: number) => void;
  onDone: () => void;
}) {
  const [news, setNews] = useState<ClimbNews | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  // The button that led here is gone, so start reading from the title.
  useEffect(() => title.current?.focus({ preventScroll: true }), []);
  return (
    <PhoneShell>
      <div className="absolute inset-0" style={{ background: league.bgFrom }} />
      <LeagueBackground league={league} />
      <div className="relative flex h-full flex-col px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5 text-center">
        <img src={league.logo} alt="" className="mx-auto h-[min(6.5rem,13dvh)] shrink-0 object-contain" style={{ filter: `drop-shadow(0 0 16px ${league.glow}55)` }} />
        {/* Room for two lines, so nothing jumps when the news comes in. */}
        <h1 ref={title} tabIndex={-1} role="status" className="mt-2 grid min-h-[3.75rem] shrink-0 place-items-center font-display text-[24px] font-extrabold leading-tight text-white outline-none">
          <span key={news?.text} className={news ? "animate-pop-in text-balance" : undefined} style={news ? undefined : { color: league.glow }}>
            {news?.text ?? league.name}
          </span>
        </h1>
        <div className="app-scroll mt-3 min-h-0 flex-1 overflow-y-auto rounded-3xl bg-[#f4fafb] px-3 pb-4 pt-3 text-left">
          <LeagueBoard players={players} leagueName={league.name} seenXp={seenXp} classmates={classmates} onSeen={onSeen} onNews={setNews} />
        </div>
        <ChunkyButton color="lime" className="mt-4 w-full shrink-0 py-4 text-lg" onClick={onDone}>
          Continue
        </ChunkyButton>
      </div>
    </PhoneShell>
  );
}

/**
 * For a results page. `leave` goes to a page, by way of the climb if the player has passed someone.
 * While `climb` is set, show it in place of the results.
 */
export function useClimbOnLeave(): { leave: (path: string) => void; climb: ReactNode } {
  const [, navigate] = useLocation();
  const { family, kid, today, progress, seeLeague } = usePlayer();
  const [showing, setShowing] = useState<(NonNullable<ReturnType<typeof climbNow>> & { league: League; path: string }) | null>(null);
  return {
    leave: (path) => {
      const climb = climbNow(family, kid, today, new Date());
      if (climb) setShowing({ ...climb, league: LEAGUES[progress.league.index], path });
      else navigate(path);
    },
    climb: showing && (
      <LeagueClimb
        league={showing.league}
        players={showing.players}
        seenXp={showing.seenXp}
        classmates={family?.role === "teacher"}
        onSeen={seeLeague}
        onDone={() => navigate(showing.path)}
      />
    ),
  };
}
