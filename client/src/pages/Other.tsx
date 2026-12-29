/** Other: everything that isn't in the tab bar. Add a page by adding it to `links`. */
import type { ReactNode } from "react";
import { Link } from "wouter";
import { BarChart3, ChevronRight, Crosshair, Flame, Gift, RotateCcw, Target, Trophy, VenetianMask } from "lucide-react";
import { AppLayout } from "@/components/cyber/AppLayout";
import { VipBadge } from "@/components/vip/VipBadge";
import { usePlayer } from "@/contexts/GameContext";
import { LEAGUES } from "@/lib/gameData";
import { MISSIONS, missionStatus } from "@/lib/gameRules";

export default function Other() {
  const { progress, today, streak } = usePlayer();
  const missions = MISSIONS.map((m) => missionStatus(m, progress, today));
  const toClaim = missions.filter((m) => m.done && !m.claimed).length;
  const done = missions.filter((m) => m.done).length;
  const mistakes = progress.mistakes.length;

  const links: { to: string; title: string; sub: string; icon: ReactNode; bg: string; vip?: boolean }[] = [
    {
      to: "/leaderboard",
      title: "Shield Leagues",
      sub: `You're in the ${LEAGUES[progress.league.index].name}`,
      icon: <Trophy size={24} strokeWidth={2.6} className="text-[#b07700]" />,
      bg: "#fff4d6",
    },
    {
      to: "/streak",
      title: "My streak",
      sub: streak ? `${streak} day${streak === 1 ? "" : "s"} in a row` : "Play every day to grow it",
      icon: <Flame size={24} strokeWidth={2.6} className="fill-[#ff8a00] text-[#ff8a00]" />,
      bg: "#ffeedd",
    },
    // Review has nothing to show until a question has been missed.
    ...(mistakes
      ? [
          {
            to: "/review",
            title: "Review",
            sub: `${mistakes} tricky question${mistakes === 1 ? "" : "s"} to practise`,
            icon: <RotateCcw size={24} strokeWidth={2.6} className="text-[#6a3ad6]" />,
            bg: "#efe6ff",
          },
        ]
      : []),
    {
      to: "/practice",
      title: "Smart Practice",
      sub: "Questions picked just for you",
      icon: <Crosshair size={24} strokeWidth={2.6} className="text-[#6a3ad6]" />,
      bg: "#efe6ff",
      vip: true,
    },
    {
      to: "/stats",
      title: "Live stats",
      sub: "See how you're doing",
      icon: <BarChart3 size={24} strokeWidth={2.6} className="text-[#0e8a98]" />,
      bg: "#dff6f9",
      vip: true,
    },
    {
      to: "/society",
      title: "Shadow Shields Society",
      sub: "A secret club, opening soon",
      icon: <VenetianMask size={24} strokeWidth={2.6} className="text-[#ffd45e]" />,
      bg: "#0b1022",
      vip: true,
    },
  ];

  return (
    <AppLayout>
      <div className="px-5 pt-6 pb-4">
        <h1 className="font-display font-extrabold text-2xl text-[#15294d]">Other</h1>

        <Link
          href="/missions"
          className="mt-4 block rounded-3xl p-5 text-white animate-rise-in active:translate-y-[2px] transition-transform outline-none focus-visible:ring-4 focus-visible:ring-[#17b8c9]/50"
          style={{ background: "linear-gradient(135deg,#12909f,#0b6f7c)", boxShadow: "0 5px 0 #07535d" }}
        >
          <span className="flex items-center gap-3">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/20">
              <Target size={30} strokeWidth={2.6} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display font-extrabold text-[22px] leading-tight">Missions</span>
              <span className="block text-[14px] font-bold text-white/90">Finish them for XP and Cyber Keys</span>
            </span>
            <ChevronRight size={24} strokeWidth={3} className="shrink-0" />
          </span>
          <span className="mt-4 flex items-center gap-3">
            <span className="h-3 flex-1 overflow-hidden rounded-full bg-black/25">
              <span className="block h-full rounded-full bg-[#9bd42b]" style={{ width: `${(done / missions.length) * 100}%` }} />
            </span>
            <span className="text-[14px] font-extrabold tabular-nums">
              {done}/{missions.length} done
            </span>
          </span>
          {toClaim > 0 && (
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#ffc93c] px-3 py-1.5 text-[14px] font-extrabold text-[#15294d]">
              <Gift size={16} /> {toClaim} reward{toClaim === 1 ? "" : "s"} to claim
            </span>
          )}
        </Link>

        <ul className="mt-5 space-y-3">
          {links.map((l, i) => (
            <li key={l.to} className="animate-rise-in" style={{ animationDelay: `${(i + 1) * 50}ms` }}>
              <Link
                href={l.to}
                className="card-chunky flex items-center gap-3 p-4 active:translate-y-[2px] transition-transform outline-none focus-visible:ring-4 focus-visible:ring-[#17b8c9]/50"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl" style={{ background: l.bg }}>
                  {l.icon}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-display font-extrabold text-[17px] leading-tight text-[#15294d]">
                    {l.title} {l.vip && <VipBadge />}
                  </span>
                  <span className="block text-[14px] font-bold text-[#5b6b85]">{l.sub}</span>
                </span>
                <ChevronRight size={22} strokeWidth={3} className="shrink-0 text-[#8a98ab]" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </AppLayout>
  );
}
