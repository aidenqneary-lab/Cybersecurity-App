/**
 * The list that slides up from the Other tab: every page that has no tab of its own.
 * To add a page, add it to `rows` in useOtherRows.
 */
import { useEffect, useRef, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { BarChart3, Crosshair, Flame, RotateCcw, Target, Trophy, UserPlus, Users } from "lucide-react";
import { VipBadge } from "@/components/vip/VipBadge";
import { usePlayer } from "@/contexts/GameContext";
import { MISSIONS, missionStatus } from "@/lib/gameRules";
import { rankWaiting } from "@/lib/rankSociety";
import { shadowWaiting } from "@/lib/shadowSociety";
import { societyWaiting } from "@/lib/streakSociety";
import { cn } from "@/lib/utils";

export interface OtherRow {
  to: string;
  title: string;
  icon: ReactNode;
  bg: string;
  vip?: boolean;
  /** Rewards waiting on that page. */
  waiting?: number;
}

export function useOtherRows(): OtherRow[] {
  const { progress, today, vip } = usePlayer();
  const missions = MISSIONS.map((m) => missionStatus(m, progress, today));
  return [
    {
      to: "/societies",
      title: "Societies",
      icon: <Users size={23} strokeWidth={2.8} className="fill-white text-white" />,
      bg: "#f2541b",
      waiting: societyWaiting(progress, today) + shadowWaiting(progress, vip, today) + rankWaiting(progress, today),
    },
    {
      to: "/missions",
      title: "Missions",
      icon: <Target size={24} strokeWidth={2.8} className="text-white" />,
      bg: "#12a3b4",
      waiting: missions.filter((m) => m.done && !m.claimed).length,
    },
    { to: "/streak", title: "My Streak", icon: <Flame size={23} strokeWidth={2.6} className="fill-[#ffe25a] text-[#ffe25a]" />, bg: "#ff8a00" },
    { to: "/leaderboard", title: "Shield Leagues", icon: <Trophy size={22} strokeWidth={2.8} className="text-[#5a3a00]" />, bg: "#ffc93c" },
    { to: "/friends", title: "Friends", icon: <UserPlus size={22} strokeWidth={3} className="text-white" />, bg: "#2f7de4" },
    { to: "/stats", title: "V.I.P Stats Review", icon: <BarChart3 size={23} strokeWidth={3} className="text-[#ffd45e]" />, bg: "#1b2140", vip: true },
    { to: "/practice", title: "Smart Practice", icon: <Crosshair size={23} strokeWidth={2.8} className="text-white" />, bg: "#7a4be0", vip: true },
    // Review has nothing to show until a question has been missed.
    ...(progress.mistakes.length ? [{ to: "/review", title: "Review", icon: <RotateCcw size={22} strokeWidth={3} className="text-white" />, bg: "#e8527f" }] : []),
  ];
}

export function OtherMenu({ id, open, rows, onClose }: { id: string; open: boolean; rows: OtherRow[]; onClose: () => void }) {
  const [location] = useLocation();
  const list = useRef<HTMLElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!open) return;
    list.current!.scrollTop = 0;
    list.current!.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close.current();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <nav ref={list} id={id} tabIndex={-1} inert={!open} data-open={open} aria-label="Other pages" className="other-menu app-scroll max-h-[calc(min(100dvh,860px)-150px)] overflow-y-auto bg-white outline-none">
      <ul className="divide-y-2 divide-[#e9eff1]">
        {rows.map((r) => {
          const here = location === r.to || location.startsWith(`${r.to}/`);
          return (
            <li key={r.to}>
              <Link
                href={r.to}
                onClick={onClose}
                aria-current={here ? "page" : undefined}
                className={cn(
                  "flex min-h-16 items-center gap-4 px-5 py-2.5 text-[#15294d] outline-none transition-colors active:bg-[#eef3f5] focus-visible:bg-[#e3f6f8]",
                  here && "bg-[#f1f9e4]",
                )}
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl" style={{ background: r.bg }}>
                  {r.icon}
                </span>
                <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-1 font-display text-[19px] font-extrabold leading-tight">
                  {r.title}
                  {r.vip && <VipBadge />}
                </span>
                {!!r.waiting && (
                  <span className="grid h-7 min-w-7 shrink-0 place-items-center rounded-full bg-[#d92c50] px-2 text-[14px] font-extrabold tabular-nums text-white">
                    {r.waiting}
                    <span className="sr-only"> waiting for you</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
