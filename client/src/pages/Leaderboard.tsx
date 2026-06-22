import { useLocation } from "wouter";
import { AppLayout } from "@/components/cyber/AppLayout";
import { LEADERBOARD } from "@/lib/gameData";
import { Trophy, ChevronLeft, Star } from "lucide-react";
import { cn } from "@/lib/utils";

const MEDAL = ["🥇", "🥈", "🥉"];

export default function Leaderboard() {
  const [, navigate] = useLocation();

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

        {/* unified barred rows for all ranks */}
        <div className="px-5 mt-5 space-y-2 pb-4">
          {LEADERBOARD.map((e) => {
            const isTop3 = e.rank <= 3;
            return (
              <div
                key={e.rank}
                className={cn(
                  "card-chunky px-4 py-3 flex items-center gap-3",
                  e.isMe && "ring-4 ring-[#9bd42b] border-[#9bd42b]",
                )}
              >
                <span className="w-7 flex items-center justify-center font-display font-extrabold text-[#5b6b85] text-lg">
                  {isTop3 ? MEDAL[e.rank - 1] : e.rank}
                </span>
                <span className="text-2xl">{e.avatar}</span>
                <span className="flex-1 font-extrabold text-[#15294d]">
                  {e.name} {e.isMe && <span className="text-[10px] text-[#76a716]">(You)</span>}
                </span>
                <span className="flex items-center gap-1 font-display font-extrabold text-[#17b8c9]">
                  <Star size={14} className="fill-[#ffc93c] text-[#ffc93c]" />
                  {e.xp}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}
