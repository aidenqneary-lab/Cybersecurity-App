/**
 * A test page for the High Rankers Society, at /#/rank: see it on any level. It uses a
 * made-up player, so nothing here reaches anyone's progress.
 */
import { useState } from "react";
import { AppLayout } from "@/components/cyber/AppLayout";
import { RankSocietyView } from "@/components/society/RankSocietyView";
import { wearBanner } from "@/lib/banners";
import { CHARACTERS } from "@/lib/gameData";
import { dateKey, finishRun, newProgress, unlockCharacter, type KidProgress } from "@/lib/gameRules";
import { RANK_HERO, claimClimb, joinRankers, openRankGift, pickTitle } from "@/lib/rankSociety";

/** A player on this level who earned 120 XP today. */
function playerOn(level: number, today: string): KidProgress {
  const p = finishRun(newProgress("bolt", today), [], { date: today, kind: "lesson", passed: true, xp: 120, seconds: 60 }).progress;
  return { ...p, xp: (level - 1) * 100 + 40 };
}

export default function RankTest() {
  const today = dateKey();
  const [guest, setGuest] = useState<KidProgress | null>(null);
  if (guest)
    return (
      <AppLayout bg="#001326" noTabs>
        <RankSocietyView
          progress={guest}
          vip={false}
          today={today}
          name="SwiftFalcon42"
          avatar={CHARACTERS.find((c) => c.id === guest.selectedCharacter)!.img}
          onBack={() => setGuest(null)}
          onJoin={() => setGuest(joinRankers(guest, today))}
          onGift={(perk) => setGuest(openRankGift(guest, perk.id, today).progress)}
          onHero={() => {
            const r = unlockCharacter(guest, RANK_HERO.id);
            setGuest(r.progress);
            return r.ok;
          }}
          onClaim={() => setGuest(claimClimb(guest, today).progress)}
          onTitle={(title) => setGuest(pickTitle(guest, title))}
          onWear={(id) => setGuest(wearBanner(guest, id, false))}
        />
      </AppLayout>
    );
  const button = "min-h-12 rounded-xl border-2 border-[#dce7ea] px-2 text-[16px] font-extrabold";
  return (
    <AppLayout bg="#ffffff" noTabs>
      <div className="px-5 pb-6 pt-6 text-[#15294d]">
        <h1 className="font-display text-2xl font-extrabold">High Rankers Society test page</h1>
        <p className="mt-1 text-[15px] font-bold text-[#5b6b85]">See the tower as a made-up player. It doesn't change anyone's progress.</p>
        <h2 className="mt-5 text-[15px] font-extrabold">At the lift, on level</h2>
        <div className="mt-1 grid grid-cols-4 gap-2">
          {[1, 32, 49, 50].map((n) => (
            <button key={n} className={button} onClick={() => setGuest(playerOn(n, today))}>
              {n}
            </button>
          ))}
        </div>
        <h2 className="mt-5 text-[15px] font-extrabold">Already a member, on level</h2>
        <div className="mt-1 grid grid-cols-4 gap-2">
          {[50, 55, 60, 65, 74, 80, 99, 100].map((n) => (
            <button key={n} className={button} onClick={() => setGuest(joinRankers(playerOn(n, today), today))}>
              {n}
            </button>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
