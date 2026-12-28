import { Link, useLocation } from "wouter";
import { AppLayout } from "@/components/cyber/AppLayout";
import { ChunkyButton, MascotBubble } from "@/components/cyber/UI";
import { ASSETS } from "@/lib/gameData";
import { MISSIONS, missionStatus } from "@/lib/gameRules";
import { usePlayer } from "@/contexts/GameContext";
import { Calendar, Check, ChevronLeft, Flame, Gift, Target, Zap, type LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  "daily-drill": Zap,
  "perfect-day": Check,
  "phish-hunter": Target,
  "weekly-xp": Calendar,
  "streak-keeper": Flame,
  "level-five": Gift,
};

export default function Missions() {
  const [, navigate] = useLocation();
  const { progress, today, claimMission } = usePlayer();

  return (
    <AppLayout>
      <div className="px-5 pt-6">
        <div className="flex items-center gap-2">
          <Link
            href="/other"
            aria-label="Back to Other"
            className="-ml-2 grid size-10 place-items-center rounded-full text-[#15294d] outline-none focus-visible:ring-4 focus-visible:ring-[#17b8c9]/50"
          >
            <ChevronLeft size={26} strokeWidth={3} />
          </Link>
          <Target className="text-[#17b8c9]" />
          <h1 className="font-display font-extrabold text-2xl text-[#15294d]">Missions</h1>
        </div>
        <p className="text-sm font-bold text-[#5b6b85] mt-1">Complete missions to earn XP and Cyber Keys!</p>

        <div className="mt-4">
          <MascotBubble
            src={ASSETS.mascotWave}
            size={66}
            text="Daily missions reset at midnight. Weekly ones reset on Monday!"
          />
        </div>

        <div className="mt-2 space-y-3 pb-4">
          {MISSIONS.map((m, idx) => {
            const Icon = ICONS[m.id] ?? Target;
            const { progress: value, done, claimed } = missionStatus(m, progress, today);
            return (
              <div key={m.id} className="card-chunky p-4 animate-rise-in" style={{ animationDelay: `${idx * 40}ms` }}>
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
                    style={{ background: `${m.color}22`, color: m.color }}
                  >
                    <Icon size={24} strokeWidth={2.6} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-display font-extrabold text-[#15294d] leading-tight">{m.title}</p>
                      <span
                        className="text-[11px] font-extrabold uppercase tracking-wider rounded-full px-2 py-0.5"
                        style={{ background: `${m.color}22`, color: "#15294d" }}
                      >
                        {m.tag}
                      </span>
                    </div>
                    <p className="text-[13px] font-bold text-[#5b6b85]">{m.desc}</p>
                  </div>
                  <span className="text-[13px] font-extrabold text-[#5f8a14] shrink-0">{m.rewardLabel}</span>
                </div>

                <div className="mt-3 flex items-center gap-3">
                  <div className="flex-1 h-2.5 rounded-full bg-[#eef3f5] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${Math.min(100, (value / m.goal) * 100)}%`, background: m.color }}
                    />
                  </div>
                  <span className="text-[13px] font-extrabold text-[#5b6b85]">
                    {value}/{m.goal}
                  </span>
                </div>

                {claimed ? (
                  <div className="mt-3 w-full py-2.5 rounded-xl bg-[#eef8df] text-[#5f8a14] font-extrabold text-sm text-center">
                    Reward claimed ✓
                  </div>
                ) : (
                  <ChunkyButton
                    color={done ? "lime" : "teal"}
                    className="mt-3 w-full py-2.5 text-sm"
                    onClick={() => (done ? claimMission(m.id) : navigate("/learn"))}
                  >
                    {done ? "Claim Reward 🎁" : "Go to Mission"}
                  </ChunkyButton>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}
