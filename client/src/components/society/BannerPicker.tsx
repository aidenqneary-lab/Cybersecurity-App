/** Every banner, shown behind the player's own name, with buttons to wear the ones they have. */
import { Check, Flame, Lock } from "lucide-react";
import { ChunkyButton } from "@/components/cyber/UI";
import { LeagueRow } from "@/components/cyber/LeagueRow";
import { BANNERS, ownsBanner, wornBanner } from "@/lib/banners";
import type { KidProgress } from "@/lib/gameRules";
import { hasFireRing } from "@/lib/streakSociety";

export function BannerPicker({ progress, name, avatar, onWear }: { progress: KidProgress; name: string; avatar: string; onWear: (id: string | null) => void }) {
  const worn = wornBanner(progress);
  const best = progress.streak.best;
  return (
    <ul className="space-y-4">
      {BANNERS.map((b) => {
        const owned = ownsBanner(progress, b);
        return (
          <li key={b.id} className="rounded-3xl border-2 border-[#f3dccb] bg-white p-2 pb-3 text-[#15294d]">
            <LeagueRow player={{ rank: 1, name, avatar, xp: 120, isMe: true, banner: b, fireRing: hasFireRing(progress) }} />
            <h3 className="mt-3 px-1 font-display text-[19px] font-extrabold leading-tight">{b.name}</h3>
            <p className="px-1 text-[15px] font-bold leading-snug text-[#5b6b85]">{b.desc}</p>
            {worn?.id === b.id ? (
              <div className="mt-3 flex gap-2">
                <p className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#eef8df] py-3 font-extrabold text-[#4f7a0c]">
                  <Check size={18} strokeWidth={4} /> Wearing it
                </p>
                <button onClick={() => onWear(null)} className="min-h-12 rounded-2xl bg-[#eef3f5] px-4 text-[15px] font-extrabold text-[#3c4a63]">
                  Take off
                </button>
              </div>
            ) : owned ? (
              <ChunkyButton color="lime" className="mt-3 w-full" onClick={() => onWear(b.id)}>
                Wear it
              </ChunkyButton>
            ) : (
              <>
                <p className="mt-2 flex items-center justify-between px-1 text-[15px] font-extrabold">
                  <span className="flex items-center gap-1.5">
                    {best >= b.streak ? <Flame size={16} className="fill-[#ff8a00] text-[#ff8a00]" /> : <Lock size={15} strokeWidth={3} className="text-[#c24e00]" />}
                    {best >= b.streak ? "Join the Streak Society to get it" : `${b.streak}-day streak`}
                  </span>
                  {best < b.streak && (
                    <span className="tabular-nums text-[#5b6b85]">
                      {best}/{b.streak}
                    </span>
                  )}
                </p>
                <div className="mx-1 mt-1.5 h-3 overflow-hidden rounded-full bg-[#ffe7d1]">
                  <div className="h-full rounded-full bg-[#ff8a00]" style={{ width: `${Math.min(100, best ? Math.max(3, (best / b.streak) * 100) : 0)}%` }} />
                </div>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}
