import { useLocation } from "wouter";
import { AppLayout } from "@/components/cyber/AppLayout";
import { LEADERBOARD } from "@/lib/gameData";
import { Trophy, ChevronLeft, Star } from "lucide-react";
import { cn } from "@/lib/utils";

const MEDAL = ["🥇", "🥈", "🥉"];

export default function Leaderboard() {
  const [, navigate] = useLocation();
  const top3 = LEADERBOARD.slice(0, 3);
  const rest = LEADERBOARD.slice(3);

  return (
    <AppLayout bg="#15294d">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#15294d_0%,#1c3766_40%,#f4fafb_40%)]" />
      <div className="relative">
        <div className="px-5 pt-5 flex items-center gap-3 text-white">
          <button onClick={() => navigate("/profile")} aria-label="Back">
            <ChevronLeft size={26} />
          </button>
          <div className="flex items-center gap-2">
            <Trophy className="text-[#ffc93c]" />
            <h1 className="font-display font-extrabold text-xl">Leaderboard</h1>
          </div>
        </div>
        <p className="px-5 text-xs font-bold text-white/70 mt-1">Cyber League • This week</p>

        {/* podium */}
        <div className="px-5 mt-4 grid grid-cols-3 gap-2 items-end">
          {[top3[1], top3[0], top3[2]].map((e, i) => {
            const heights = ["h-20", "h-28", "h-16"];
            const order = [1, 0, 2][i];
            return (
              <div key={e.rank} className="flex flex-col items-center">
                <div className="text-3xl mb-1">{e.avatar}</div>
                <p className="text-white font-extrabold text-xs truncate max-w-full">{e.name}</p>
                <p className="text-[#9bd42b] font-display font-extrabold text-sm">{e.xp}</p>
                <div
                  className={cn(
                    "w-full rounded-t-xl mt-1 flex items-start justify-center pt-1 font-display font-extrabold text-2xl",
                    heights[i],
                  )}
                  style={{
                    background:
                      order === 0
                        ? "linear-gradient(180deg,#ffc93c,#e0a800)"
                        : "linear-gradient(180deg,#bcd0e6,#8aa4c4)",
                  }}
                >
                  {MEDAL[order]}
                </div>
              </div>
            );
          })}
        </div>

        {/* rest list */}
        <div className="px-5 mt-4 space-y-2 pb-4">
          {rest.map((e) => (
            <div
              key={e.rank}
              className={cn(
                "card-chunky px-4 py-3 flex items-center gap-3",
                e.isMe && "ring-4 ring-[#9bd42b] border-[#9bd42b]",
              )}
            >
              <span className="w-6 text-center font-display font-extrabold text-[#5b6b85]">{e.rank}</span>
              <span className="text-2xl">{e.avatar}</span>
              <span className="flex-1 font-extrabold text-[#15294d]">
                {e.name} {e.isMe && <span className="text-[10px] text-[#76a716]">(You)</span>}
              </span>
              <span className="flex items-center gap-1 font-display font-extrabold text-[#17b8c9]">
                <Star size={14} className="fill-[#ffc93c] text-[#ffc93c]" />
                {e.xp}
              </span>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
