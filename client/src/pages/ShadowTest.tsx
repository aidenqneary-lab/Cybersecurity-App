/**
 * A test page for the Shadow Shield Society, at /#/shadow: see it with or without V.I.P, after
 * any number of worlds. It uses a made-up player, so nothing here reaches anyone's progress.
 */
import { useState } from "react";
import { AppLayout } from "@/components/cyber/AppLayout";
import { ShadowSocietyView } from "@/components/society/ShadowSocietyView";
import { wearBanner } from "@/lib/banners";
import { CHARACTERS, WORLDS } from "@/lib/gameData";
import { dateKey, newProgress, type KidProgress } from "@/lib/gameRules";
import { crackMessage, joinShadow, openShadowGift } from "@/lib/shadowSociety";

/** A player who has finished the first `n` worlds. */
function playerWith(n: number, today: string): KidProgress {
  const lessons = WORLDS.slice(0, n).flatMap((w) => w.lessons.map((l) => [l.id, { attempts: 1, passed: true, bestCorrect: l.quiz.length, total: l.quiz.length, perfect: true, firstPassedOn: today }]));
  return { ...newProgress("bolt", today), lessons: Object.fromEntries(lessons) };
}

export default function ShadowTest() {
  const today = dateKey();
  const [guest, setGuest] = useState<{ progress: KidProgress; vip: boolean } | null>(null);
  if (guest) {
    const { progress, vip } = guest;
    const put = (r: { ok: boolean; progress: KidProgress }) => {
      setGuest({ vip, progress: r.progress });
      return r.ok;
    };
    return (
      <AppLayout bg="#060b1c" noTabs>
        <ShadowSocietyView
          progress={progress}
          vip={vip}
          today={today}
          name="SwiftFalcon42"
          avatar={CHARACTERS[0].img}
          onBack={() => setGuest(null)}
          onJoin={() => put({ ok: true, progress: joinShadow(progress, vip, today) })}
          onOpen={(perk) => put(openShadowGift(progress, vip, perk.id, today))}
          onCrack={(dial) => put(crackMessage(progress, vip, dial, today))}
          onWear={(id) => put({ ok: true, progress: wearBanner(progress, id, vip) })}
        />
      </AppLayout>
    );
  }
  const button = "min-h-12 rounded-xl border-2 border-[#dce7ea] px-2 text-[16px] font-extrabold";
  return (
    <AppLayout bg="#ffffff" noTabs>
      <div className="px-5 pb-6 pt-6 text-[#15294d]">
        <h1 className="font-display text-2xl font-extrabold">Shadow Shield Society test page</h1>
        <p className="mt-1 text-[15px] font-bold text-[#5b6b85]">See the vault as a made-up player. It doesn't change anyone's progress.</p>
        <h2 className="mt-5 text-[15px] font-extrabold">Outside</h2>
        <div className="mt-1 grid grid-cols-2 gap-2">
          <button className={button} onClick={() => setGuest({ vip: false, progress: playerWith(2, today) })}>
            Without V.I.P
          </button>
          <button className={button} onClick={() => setGuest({ vip: true, progress: playerWith(0, today) })}>
            With V.I.P
          </button>
        </div>
        <h2 className="mt-5 text-[15px] font-extrabold">Already a member, with this many worlds finished</h2>
        <div className="mt-1 grid grid-cols-4 gap-2">
          {[0, 1, 2, 3, 4, 5, 7, 12].map((n) => (
            <button key={n} className={button} onClick={() => setGuest({ vip: true, progress: joinShadow(playerWith(n, today), true, today) })}>
              {n}
            </button>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
