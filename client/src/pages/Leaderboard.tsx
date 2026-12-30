/**
 * Leaderboard — CyberShield Academy · Shield Leagues
 *
 * Design contract:
 * - 10 ranked leagues (Bronze → Ultimate). The HEADER shows the current
 *   league's logo, name, tagline and a 7-day reset countdown.
 * - Each league has its own cyber-themed ANIMATED BACKDROP (LeagueBackground).
 *   The leaderboard rows keep the STANDARD app design on a light card panel.
 *   A player can put a banner behind their row (LeagueRow, banners.ts).
 * - PROMOTION ZONE (green, top 5) and DEMOTION ZONE (red, bottom 5) are marked
 *   with labelled dividers. The middle is the safe zone.
 * - Weekly reset: top players promote up a league, bottom players demote down,
 *   then the board resets (countdown shown).
 * - PREVIEW: left/right arrows + dots let you browse every league, each with
 *   its own logo, backdrop and roster.
 * - Until online accounts exist, the other players are practice bots (labelled
 *   "Bot") plus any family profiles on this device. No real strangers.
 */
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { AppLayout } from "@/components/cyber/AppLayout";
import { LeagueBackground } from "@/components/cyber/LeagueBackground";
import { LeagueRow } from "@/components/cyber/LeagueRow";
import { BannerFrame } from "@/components/cyber/LeagueRow";
import { bannersOf, ownsBanner, wornBanner } from "@/lib/banners";
import { heroRing } from "@/lib/heroRing";
import { isVip } from "@/lib/vip";
import { CHARACTERS, LEAGUES, PROMOTE_COUNT, DEMOTE_COUNT } from "@/lib/gameData";
import { buildLeagueBoard, msUntilWeeklyReset, weekFraction, weekKey, weeklyXp } from "@/lib/gameRules";
import { usePlayer } from "@/contexts/GameContext";
import { ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Clock, Bot } from "lucide-react";
import { cn } from "@/lib/utils";

/** The prize for finishing first in the top league. */
const TOP_PRIZE = bannersOf("league")[0];

function fmtCountdown(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${d}d ${h}h ${m}m`;
}

export default function Leaderboard() {
  const [, navigate] = useLocation();
  const { name, characterImg, progress, today, family, kid, vip } = usePlayer();
  const myLeagueIndex = progress.league.index;
  const wk = weekKey(today);
  const myWeekXp = weeklyXp(progress, wk);

  // The league currently being viewed (starts at the player's league).
  const [viewIndex, setViewIndex] = useState(myLeagueIndex);
  useEffect(() => setViewIndex(myLeagueIndex), [myLeagueIndex]);

  const league = LEAGUES[viewIndex];
  const isCurrent = viewIndex === myLeagueIndex;

  // Live countdown to weekly reset.
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);
  const resetMs = msUntilWeeklyReset(now);

  // Other agents on this device who are in the league being viewed.
  const familyRows = (family?.kids ?? [])
    .filter((k) => k.id !== kid.id && k.progress.league.index === viewIndex)
    .map((k) => ({
      name: k.username,
      avatar: (CHARACTERS.find((c) => c.id === k.progress.selectedCharacter) ?? CHARACTERS[0]).img,
      xp: weeklyXp(k.progress, wk),
      banner: wornBanner(k.progress, isVip(family, k.id)),
      ring: heroRing(k.progress, isVip(family, k.id)),
    }));

  const familyKey = familyRows.map((f) => `${f.name}:${f.xp}:${f.banner?.id}:${f.ring}`).join("|");
  const myBanner = wornBanner(progress, vip);
  const myRing = heroRing(progress, vip);
  const board = useMemo(
    () =>
      buildLeagueBoard({
        leagueIndex: viewIndex,
        weekKey: wk,
        fraction: weekFraction(now),
        me: { name, avatar: characterImg, xp: myWeekXp, banner: myBanner, ring: myRing },
        family: familyRows,
      }),
    [viewIndex, wk, now, name, characterImg, myWeekXp, myBanner, myRing, familyKey],
  );

  const total = board.length;
  const demoteStart = total - DEMOTE_COUNT + 1; // first rank in demotion zone

  const canPrev = viewIndex > 0;
  const canNext = viewIndex < LEAGUES.length - 1;

  return (
    <AppLayout bg={league.bgFrom}>
      {/* Themed animated backdrop (changes per league) */}
      <LeagueBackground league={league} />

      <div className="relative">
        {/* Top bar */}
        <div className="px-5 pt-5 flex items-center gap-3 text-white">
          <button onClick={() => navigate("/profile")} aria-label="Back" className="shrink-0">
            <ChevronLeft size={26} />
          </button>
          <h1 className="font-display font-extrabold text-xl tracking-wide">Shield Leagues</h1>
        </div>

        {/* League header: logo + name + tagline + preview nav */}
        <div className="px-5 mt-3">
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={() => canPrev && setViewIndex((i) => i - 1)}
              disabled={!canPrev}
              aria-label="Previous league"
              className={cn(
                "shrink-0 w-9 h-9 rounded-full grid place-items-center border-2 transition-transform active:scale-95",
                canPrev ? "text-white" : "opacity-30 text-white",
              )}
              style={{ borderColor: league.color, background: "rgba(255,255,255,0.06)" }}
            >
              <ChevronLeft size={20} />
            </button>

            <div className="flex flex-col items-center text-center flex-1 min-w-0">
              <img
                src={league.logo}
                alt={league.name}
                className="w-28 h-28 object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)] animate-feature-fade"
                key={league.id}
                style={{ filter: `drop-shadow(0 0 16px ${league.glow}55)` }}
              />
              <h2
                className="font-display font-extrabold text-2xl leading-tight mt-1"
                style={{ color: league.glow }}
              >
                {league.name}
              </h2>
              <p className="text-[13px] font-bold text-white/80 mt-0.5 px-2">{league.tagline}</p>
            </div>

            <button
              onClick={() => canNext && setViewIndex((i) => i + 1)}
              disabled={!canNext}
              aria-label="Next league"
              className={cn(
                "shrink-0 w-9 h-9 rounded-full grid place-items-center border-2 transition-transform active:scale-95",
                canNext ? "text-white" : "opacity-30 text-white",
              )}
              style={{ borderColor: league.color, background: "rgba(255,255,255,0.06)" }}
            >
              <ChevronRight size={20} />
            </button>
          </div>

          {/* League dots */}
          <div className="flex items-center justify-center gap-1.5 mt-3">
            {LEAGUES.map((l, i) => (
              <button
                key={l.id}
                aria-label={l.name}
                onClick={() => setViewIndex(i)}
                className="h-2 rounded-full transition-all"
                style={{
                  width: i === viewIndex ? 18 : 8,
                  background: i === viewIndex ? l.color : "rgba(255,255,255,0.28)",
                }}
              />
            ))}
          </div>

          {/* Status row: your-league chip + reset countdown */}
          <div className="flex items-center justify-between mt-3 text-white">
            <span
              className="text-[12px] font-extrabold px-2.5 py-1 rounded-full border"
              style={{
                borderColor: isCurrent ? "#9bd42b" : "rgba(255,255,255,0.3)",
                background: isCurrent ? "rgba(155,212,43,0.18)" : "rgba(255,255,255,0.06)",
                color: isCurrent ? "#cdf06a" : "rgba(255,255,255,0.8)",
              }}
            >
              {isCurrent ? "YOUR LEAGUE" : "PREVIEW"}
            </span>
            <span className="flex items-center gap-1 text-[12px] font-bold text-white/85">
              <Clock size={13} />
              Resets in {fmtCountdown(resetMs)}
            </span>
          </div>
        </div>

        {/* Standard-design board on a light panel */}
        <div className="mt-4 mx-3 mb-4 rounded-t-3xl bg-[#f4fafb] pt-3 pb-5 px-3 min-h-[60vh] shadow-[0_-6px_20px_rgba(0,0,0,0.25)]">
          <div className="mb-2 flex items-start gap-2 rounded-2xl bg-[#eaf7f9] border-2 border-[#cdeef2] px-3 py-2 text-[13px] font-bold text-[#0e6b78]">
            <Bot size={18} className="shrink-0 mt-0.5" />
            <span>
              Practice league: you're racing training bots (marked with a robot)
              {familyRows.length ? (family?.role === "teacher" ? " and your classmates" : " and your family") : ""}.
            </span>
          </div>
          {!canNext && (
            <BannerFrame banner={TOP_PRIZE} className="mb-3">
              <p className="py-1 text-[15px] font-extrabold leading-snug text-white">
                <span className="block font-display text-[18px] leading-tight text-[#ffdc50]">{ownsBanner(progress, TOP_PRIZE, vip) ? `You won the ${TOP_PRIZE.name}!` : `Win the ${TOP_PRIZE.name}`}</span>
                {ownsBanner(progress, TOP_PRIZE, vip) ? "It's yours to keep." : "Finish a week here in 1st place."}
              </p>
            </BannerFrame>
          )}
          {/* Promotion zone label */}
          <ZoneLabel
            kind="promote"
            text={`Promotion Zone · Top ${PROMOTE_COUNT} advance`}
          />

          <div className="space-y-2 mt-2">
            {board.map((e, i) => {
              const inPromote = e.rank <= PROMOTE_COUNT;
              const inDemote = e.rank >= demoteStart;
              const showDemoteLabel = e.rank === demoteStart;

              return (
                <div key={`${e.name}-${e.rank}`}>
                  {showDemoteLabel && (
                    <ZoneLabel
                      kind="demote"
                      text={`Demotion Zone · Bottom ${DEMOTE_COUNT} drop`}
                    />
                  )}
                  <LeagueRow player={e} zone={inPromote ? "promote" : inDemote ? "demote" : undefined} delay={i * 45} />
                </div>
              );
            })}
          </div>

          {/* How it works */}
          <div className="mt-5 rounded-2xl bg-white border-2 border-[#e4edf2] px-4 py-3 text-[14px] text-[#46586f] leading-relaxed">
            <p className="font-extrabold text-[#15294d] mb-1">How leagues work</p>
            Earn XP from lessons, reviews and missions this week to climb the ranks. When the week ends, finish in the
            <span className="text-[#2e9e4c] font-bold"> top {PROMOTE_COUNT}</span> to move up a league, or in the
            <span className="text-[#d2403d] font-bold"> bottom {DEMOTE_COUNT}</span> to drop down one. Then everyone starts the new week at 0 XP.
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function ZoneLabel({ kind, text }: { kind: "promote" | "demote"; text: string }) {
  const promote = kind === "promote";
  return (
    <div className="flex items-center gap-2 px-1 py-1">
      <span
        className="text-[12px] font-extrabold px-2.5 py-1 rounded-full flex items-center gap-1"
        style={{
          color: promote ? "#1f7a3a" : "#a8302d",
          background: promote ? "rgba(63,191,95,0.16)" : "rgba(239,83,80,0.14)",
          border: `1.5px solid ${promote ? "#9be0ad" : "#f3b0ae"}`,
        }}
      >
        {promote ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        {text}
      </span>
      <span
        className="flex-1 h-px"
        style={{ background: promote ? "#bfe9cb" : "#f4c6c4" }}
      />
    </div>
  );
}
