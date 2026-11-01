import { useState } from "react";
import { AppLayout } from "@/components/cyber/AppLayout";
import { BADGES, ACHIEVEMENTS, COLLECTIBLES } from "@/lib/gameData";
import { achievementProgress } from "@/lib/gameRules";
import { usePlayer } from "@/contexts/GameContext";
import { Award, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

type Tab = "badges" | "achievements" | "items";

export default function Badges() {
  const [tab, setTab] = useState<Tab>("badges");
  const { progress } = usePlayer();
  const has = (id: string) => progress.badges.includes(id);
  const earned = progress.badges.length;
  const achievements = achievementProgress(progress);

  return (
    <AppLayout>
      <div className="px-5 pt-6">
        <div className="flex items-center gap-2">
          <Award className="text-[#ffc93c]" />
          <h1 className="font-display font-extrabold text-2xl text-[#15294d]">Collection</h1>
        </div>
        <p className="text-sm font-bold text-[#5b6b85] mt-1">
          You've earned {earned} of {BADGES.length} badges. Keep going!
        </p>

        {/* tabs */}
        <div className="mt-4 grid grid-cols-3 gap-2 bg-[#eef3f5] p-1.5 rounded-2xl">
          {([
            ["badges", "Badges"],
            ["achievements", "Achievements"],
            ["items", "Items"],
          ] as [Tab, string][]).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={cn(
                "py-2 rounded-xl text-sm font-extrabold transition-all duration-150",
                tab === key ? "bg-white text-[#15294d] shadow-[0_2px_0_#dce7ea]" : "text-[#7c8aa0]",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {/* content */}
        <div className="mt-4 pb-4">
          {tab === "badges" && (
            <div className="grid grid-cols-3 gap-3">
              {BADGES.map((b, i) => { const isEarned = has(b.id); return (
                <div
                  key={b.id}
                  className={cn(
                    "card-chunky p-3 text-center animate-pop-in",
                    !isEarned && "opacity-70",
                  )}
                  style={{ animationDelay: `${i * 30}ms` }}
                >
                  {isEarned && b.img ? (
                    <div className="w-16 h-16 mx-auto flex items-center justify-center">
                      <img src={b.img} alt={b.name} className="w-full h-full object-contain drop-shadow-[0_2px_3px_rgba(0,0,0,0.12)]" />
                    </div>
                  ) : (
                    <div
                      className={cn(
                        "w-14 h-14 mx-auto rounded-full flex items-center justify-center text-2xl",
                        isEarned ? "bg-[#fff4d6]" : "bg-[#eef3f5]",
                      )}
                    >
                      {isEarned ? b.icon : <Lock className="text-[#8a98ab]" size={20} />}
                    </div>
                  )}
                  <p className="mt-1.5 font-display font-extrabold text-[13px] text-[#15294d] leading-tight">
                    {b.name}
                  </p>
                  <p className="text-[12px] font-bold text-[#5b6b85] leading-tight mt-0.5">{b.desc}</p>
                </div>
              ); })}
            </div>
          )}

          {tab === "achievements" && (
            <div className="space-y-3">
              {ACHIEVEMENTS.map((a, i) => (
                <div key={a.id} className="card-chunky p-4 animate-rise-in" style={{ animationDelay: `${i * 40}ms` }}>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-[#eaf7f9] flex items-center justify-center text-2xl">
                      {a.icon}
                    </div>
                    <div className="flex-1">
                      <p className="font-display font-extrabold text-[#15294d] leading-tight">{a.name}</p>
                      <p className="text-[12px] font-bold text-[#5b6b85]">{a.desc}</p>
                    </div>
                    <span className="text-[13px] font-extrabold text-[#0e8a98]">{achievements[a.id]}%</span>
                  </div>
                  <div className="mt-2 h-2.5 rounded-full bg-[#eef3f5] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#17b8c9] to-[#0e8a98]"
                      style={{ width: `${achievements[a.id]}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "items" && (
            <div className="grid grid-cols-2 gap-3">
              {COLLECTIBLES.map((c, i) => { const owned = progress.collectibles.includes(c.id); return (
                <div
                  key={c.id}
                  className={cn("card-chunky p-4 text-center animate-pop-in", !owned && "opacity-80")}
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <div className="relative">
                    <img
                      src={c.img}
                      alt={c.name}
                      className={cn("w-20 h-20 mx-auto", !owned && "grayscale opacity-40")}
                    />
                    {!owned && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Lock className="text-[#aab6c7]" />
                      </div>
                    )}
                  </div>
                  <p className="font-display font-extrabold text-sm text-[#15294d] mt-1">{c.name}</p>
                  <p className="text-[13px] font-bold text-[#5b6b85]">
                    {owned ? "Collected!" : c.howTo}
                  </p>
                </div>
              ); })}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
