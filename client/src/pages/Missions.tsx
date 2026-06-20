import { useLocation } from "wouter";
import { AppLayout } from "@/components/cyber/AppLayout";
import { ChunkyButton, SectionTitle, MascotBubble } from "@/components/cyber/UI";
import { ASSETS } from "@/lib/gameData";
import { Target, Clock, Zap, Calendar, Gift } from "lucide-react";

interface Mission {
  id: string;
  title: string;
  desc: string;
  reward: string;
  progress: number;
  total: number;
  icon: typeof Target;
  color: string;
  tag: string;
}

const MISSIONS: Mission[] = [
  { id: "m1", title: "Daily Drill", desc: "Complete 1 lesson today", reward: "+20 XP", progress: 0, total: 1, icon: Zap, color: "#17b8c9", tag: "Daily" },
  { id: "m2", title: "Streak Keeper", desc: "Log in 3 days in a row", reward: "🔥 Badge", progress: 3, total: 3, icon: Clock, color: "#ff7a59", tag: "Daily" },
  { id: "m3", title: "Phish Hunter", desc: "Spot 5 phishing tricks", reward: "+50 XP", progress: 2, total: 5, icon: Target, color: "#9bd42b", tag: "Weekly" },
  { id: "m4", title: "Weekend Op", desc: "Earn 100 XP this weekend", reward: "💎 Data Gem", progress: 40, total: 100, icon: Calendar, color: "#ffc93c", tag: "Weekly" },
  { id: "m5", title: "Secret Mission", desc: "Unlock by reaching Level 5", reward: "🎁 Mystery Box", progress: 0, total: 1, icon: Gift, color: "#2a4474", tag: "Special" },
];

export default function Missions() {
  const [, navigate] = useLocation();
  return (
    <AppLayout>
      <div className="px-5 pt-6">
        <div className="flex items-center gap-2">
          <Target className="text-[#17b8c9]" />
          <h1 className="font-display font-extrabold text-2xl text-[#15294d]">Missions</h1>
        </div>
        <p className="text-sm font-bold text-[#5b6b85] mt-1">
          Complete missions to earn XP, gems and badges!
        </p>

        <div className="mt-4">
          <MascotBubble
            src={ASSETS.mascotWave}
            size={66}
            text="Pick a mission, Agent. Daily ones reset every day!"
          />
        </div>

        <div className="mt-2 space-y-3 pb-4">
          {MISSIONS.map((m, idx) => {
            const Icon = m.icon;
            const done = m.progress >= m.total;
            return (
              <div
                key={m.id}
                className="card-chunky p-4 animate-rise-in"
                style={{ animationDelay: `${idx * 40}ms` }}
              >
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
                        className="text-[9px] font-extrabold uppercase tracking-wider rounded-full px-2 py-0.5"
                        style={{ background: `${m.color}22`, color: m.color }}
                      >
                        {m.tag}
                      </span>
                    </div>
                    <p className="text-[12px] font-bold text-[#5b6b85]">{m.desc}</p>
                  </div>
                  <span className="text-xs font-extrabold text-[#76a716] shrink-0">{m.reward}</span>
                </div>

                <div className="mt-3 flex items-center gap-3">
                  <div className="flex-1 h-2.5 rounded-full bg-[#eef3f5] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.min(100, (m.progress / m.total) * 100)}%`,
                        background: m.color,
                      }}
                    />
                  </div>
                  <span className="text-[11px] font-extrabold text-[#5b6b85]">
                    {m.progress}/{m.total}
                  </span>
                </div>

                <ChunkyButton
                  color={done ? "lime" : "teal"}
                  className="mt-3 w-full py-2.5 text-sm"
                  onClick={() => (done ? null : navigate("/learn"))}
                >
                  {done ? "Claim Reward 🎁" : "Go to Mission"}
                </ChunkyButton>
              </div>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}
