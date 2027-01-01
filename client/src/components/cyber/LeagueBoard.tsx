/**
 * The ranked rows of a league. When the player has passed someone since they last looked, their
 * row starts back where it was and climbs: the page follows it, everyone it passes slides down to
 * make room and the ranks count as it goes. In the top three it lands on a medal.
 */
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Link } from "wouter";
import { LeagueRow, MEDALS } from "@/components/cyber/LeagueRow";
import { DEMOTE_COUNT, LEAGUE_SIZE, PROMOTE_COUNT } from "@/lib/gameData";
import type { LeagueRanker } from "@/lib/gameRules";
import { climbNews, rankBefore, rankDuring } from "@/lib/leagueClimb";

/** What the page says after a climb, and the rank it ended on. */
export interface ClimbNews {
  text: string;
  rank: number;
}

/** Space between rows (gap-2). */
const GAP = 8;
/** A look at the old places before anything moves. */
const WAIT_MS = 500;
/** How long the row keeps its medal colour. */
const GLOW_MS = 2600;
const climbMs = (passed: number) => Math.min(2200, 800 + 90 * (passed - 1));

/** First rank in the demotion zone. */
const DEMOTE_FROM = LEAGUE_SIZE - DEMOTE_COUNT + 1;
const MEDAL_GLOW = ["gold", "silver", "bronze"];
/** The dots that burst out of the row when it lands: [left %, top %, size, drift x, drift y]. */
const DOTS = [
  [2, 10, 9, -9, -9], [14, 0, 5, -4, -13], [31, 0, 7, -3, -11], [52, 0, 5, 2, -14], [70, 0, 8, 4, -11], [88, 0, 6, 7, -12],
  [98, 20, 10, 10, -7], [99, 78, 7, 11, 6], [82, 100, 6, 5, 12], [60, 100, 8, 2, 11], [40, 100, 5, -2, 13], [20, 100, 7, -5, 11], [1, 82, 8, -10, 7],
];

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const smooth = (t: number) => t * t * (3 - 2 * t);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const keyOf = (e: LeagueRanker) => (e.isMe ? "me" : `${e.isBot ? "bot" : "kid"}:${e.name}`);

/** Where everything stands before and after the climb, in pixels from the top of the list. */
function planClimb(list: HTMLElement, from: number) {
  const after = Array.from(list.children) as HTMLElement[];
  const me = after.find((el) => el.dataset.me)!;
  const line = after.find((el) => el.dataset.line)!;
  const before = after.filter((el) => el !== me && el !== line);
  before.splice(from - 1, 0, me);
  before.splice(DEMOTE_FROM - 1, 0, line);
  const height = new Map(after.map((el) => [el, el.getBoundingClientRect().height]));
  const tops = (order: HTMLElement[]) => {
    let y = 0;
    return new Map(order.map((el) => [el, (y += height.get(el)! + GAP) - height.get(el)! - GAP]));
  };
  const [old, now] = [tops(before), tops(after)];
  const move = (el: HTMLElement) => ({ el, height: height.get(el)!, old: old.get(el)!, now: now.get(el)! });
  return { me: move(me), others: after.filter((el) => el !== me && old.get(el) !== now.get(el)).map(move) };
}

export function LeagueBoard({
  players,
  leagueName,
  seenXp,
  classmates,
  profileOf,
  hold = false,
  onSeen,
  onNews,
}: {
  players: LeagueRanker[];
  leagueName: string;
  /** The player's XP when they last looked at this league. Leave out for a league they aren't in. */
  seenXp?: number;
  /** Where tapping a player goes. Leave out to make the rows plain. */
  profileOf?: (player: LeagueRanker) => string;
  /** The other players on this device are a class, not a family. */
  classmates?: boolean;
  /** Something is covering the page, so wait. */
  hold?: boolean;
  /** The player has now seen this board. */
  onSeen?: (xp: number) => void;
  onNews?: (news: ClimbNews) => void;
}) {
  const list = useRef<HTMLOListElement>(null);
  // The climb is worked out once, so the board can't change under it.
  const [climb] = useState(() => {
    const me = players.find((e) => e.isMe);
    if (!me || seenXp === undefined) return null;
    const from = rankBefore(players, seenXp);
    return from > me.rank ? { from, to: me.rank, xp: me.xp, players } : null;
  });
  const [stage, setStage] = useState<"still" | "climbing" | "landed">(climb ? "climbing" : "still");
  const [mine, setMine] = useState(climb?.from ?? 0);
  const [entering, setEntering] = useState(!climb);
  const climbing = stage === "climbing";
  const rows = climbing && climb ? climb.players : players;

  const report = useRef({ onSeen, onNews });
  report.current = { onSeen, onNews };

  // Nobody passed: this is what they have seen.
  const myXp = players.find((e) => e.isMe)?.xp;
  const looking = seenXp !== undefined && !climb;
  useEffect(() => {
    if (looking && myXp !== undefined) report.current.onSeen?.(myXp);
  }, [looking, myXp]);

  useLayoutEffect(() => {
    if (!climb || !climbing) return;
    const scroller = list.current!.closest<HTMLElement>(".app-scroll");
    let plan = planClimb(list.current!, climb.from);
    let follow = true;
    const draw = (p: number) => {
      const { me, others } = plan;
      const y = me.old + (me.now - me.old) * p;
      let ahead = 0;
      me.el.style.transform = `translateY(${y - me.now}px)`;
      for (const o of others) {
        // Rows start making room just before the player's row gets to them.
        const start = Math.min(me.old, o.old + o.height * 1.8);
        const done = smooth(clamp((start - y) / (start - o.old)));
        o.el.style.transform = `translateY(${(o.old - o.now) * (1 - done)}px)`;
        if (done < 0.5 && !o.el.dataset.line) ahead++;
      }
      setMine(climb.to + ahead);
      if (scroller && follow) {
        const top = list.current!.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
        const view = scroller.clientHeight - parseFloat(getComputedStyle(scroller).paddingBottom);
        scroller.scrollTop = top + y + me.height / 2 - view / 2;
      }
    };
    const land = () => {
      for (const { el } of [plan.me, ...plan.others]) el.style.transform = "";
      setMine(climb.to);
      setStage("landed");
      report.current.onSeen?.(climb.xp);
      const passed = climb.players.slice(climb.to, climb.from).map((e) => e.name);
      report.current.onNews?.({ text: climbNews(climb.from, climb.to, passed, leagueName), rank: climb.to });
    };
    draw(0);
    if (hold) return;
    if (calm()) {
      draw(1);
      land();
      return;
    }
    const lasts = climbMs(climb.from - climb.to);
    let frame = 0;
    let last = 0;
    let t = -WAIT_MS;
    const tick = (now: number) => {
      // A slow frame holds the climb up instead of skipping part of it.
      t += Math.min(50, now - (last || now));
      last = now;
      if (t >= 0) draw(easeInOut(clamp(t / lasts)));
      if (t < lasts) frame = requestAnimationFrame(tick);
      else land();
    };
    frame = requestAnimationFrame(tick);
    // Fonts can change the row heights after the first look.
    void document.fonts?.ready.then(() => list.current && t < 0 && ((plan = planClimb(list.current, climb.from)), draw(0)));
    // The player can take over the scrolling at any time.
    const letGo = () => (follow = false);
    const events = ["wheel", "touchstart", "pointerdown"] as const;
    for (const e of events) scroller?.addEventListener(e, letGo, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      for (const e of events) scroller?.removeEventListener(e, letGo);
    };
  }, [climb, climbing, hold, leagueName]);

  useEffect(() => {
    if (stage !== "landed") return;
    const t = setTimeout(() => setStage("still"), GLOW_MS);
    return () => clearTimeout(t);
  }, [stage]);
  // Rows slide in once. After that they only move when someone is passed.
  useEffect(() => {
    if (!entering) return;
    const t = setTimeout(() => setEntering(false), rows.length * 45 + 600);
    return () => clearTimeout(t);
  }, [entering, rows.length]);

  // Bots earn XP while the page is open: slide the rows to their new places.
  const tops = useRef(new Map<string, number>());
  const order = rows.map(keyOf).join("|");
  useLayoutEffect(() => {
    if (climbing) return;
    for (const el of Array.from(list.current!.children) as HTMLElement[]) {
      const key = el.dataset.key!;
      const was = tops.current.get(key);
      if (was !== undefined && was !== el.offsetTop && !calm())
        el.animate([{ transform: `translateY(${was - el.offsetTop}px)` }, { transform: "none" }], { duration: 500, easing: "cubic-bezier(0.77, 0, 0.175, 1)" });
      tops.current.set(key, el.offsetTop);
    }
  }, [order, climbing]);

  return (
    <>
      <ZoneLabel kind="promote" text={`Promotion Zone · Top ${PROMOTE_COUNT} advance`} />
      <ol ref={list} className="relative mt-2 flex flex-col gap-2">
        {rows.flatMap((e, i) => {
          const rank = climbing && climb ? rankDuring(e.rank, { ...climb, mine }) : e.rank;
          const glow = e.isMe && stage === "landed" ? (MEDAL_GLOW[rank - 1] ?? "lime") : undefined;
          const row = (
            <li key={keyOf(e)} data-key={keyOf(e)} data-me={e.isMe || undefined} data-climb={e.isMe && climbing ? "moving" : glow} className="league-item">
              <LeagueRow
                player={{ ...e, rank }}
                zone={rank <= PROMOTE_COUNT ? "promote" : rank >= DEMOTE_FROM ? "demote" : undefined}
                medal={!(e.isMe && climbing)}
                classmates={classmates}
                enterDelay={entering ? i * 45 : undefined}
              />
              {glow && <Landing />}
              {profileOf && (
                <Link href={profileOf(e)} aria-label={`See ${e.isMe ? "your" : `${e.name}'s`} profile`} className="absolute inset-0 rounded-2xl outline-none focus-visible:ring-4 focus-visible:ring-[#17b8c9]" />
              )}
            </li>
          );
          if (e.rank !== DEMOTE_FROM) return [row];
          return [
            <li key="line" data-key="line" data-line="true">
              <ZoneLabel kind="demote" text={`Demotion Zone · Bottom ${DEMOTE_COUNT} drop`} />
            </li>,
            row,
          ];
        })}
      </ol>
    </>
  );
}

/** The glow, the dots and the passing light on a row that has just landed. */
function Landing() {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0">
      <span className="climb-glow" />
      {DOTS.map(([x, y, size, dx, dy], i) => (
        <span key={i} className="climb-dot" style={{ left: `${x}%`, top: `${y}%`, width: size, "--dx": `${dx}px`, "--dy": `${dy}px`, animationDelay: `${(i % 4) * 40}ms` } as React.CSSProperties} />
      ))}
      <span className="climb-shine" />
    </span>
  );
}

function ZoneLabel({ kind, text }: { kind: "promote" | "demote"; text: ReactNode }) {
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
      <span className="flex-1 h-px" style={{ background: promote ? "#bfe9cb" : "#f4c6c4" }} />
    </div>
  );
}

/** "You moved into the top 3!", dropping in over the top of the page. Put it first in the page. */
export function LeagueNews({ news, logo, onDone }: { news: ClimbNews | null; logo: string; onDone: () => void }) {
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (!news) return;
    const t = setTimeout(() => done.current(), 5000);
    return () => clearTimeout(t);
  }, [news]);
  return (
    <div role="status" className="pointer-events-none sticky top-0 z-30 h-0">
      {news && (
        <p className="league-news absolute inset-x-3 top-3 flex items-center gap-3 rounded-2xl border-2 border-[#ffc93c] bg-white px-3.5 py-2.5 font-display text-[18px] font-extrabold leading-tight text-[#15294d]">
          <img src={MEDALS[news.rank - 1] ?? logo} alt="" className="size-12 shrink-0 object-contain" />
          <span className="text-balance">{news.text}</span>
        </p>
      )}
    </div>
  );
}
