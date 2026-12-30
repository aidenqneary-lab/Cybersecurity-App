/**
 * A test page for the day streak, at /#/streaks: play the screen for any day, including
 * day 100, day 365 and the day after a freeze. It uses a made-up player, so nothing here reaches anyone's progress.
 */
import { useState } from "react";
import { AppLayout } from "@/components/cyber/AppLayout";
import { ChunkyButton } from "@/components/cyber/UI";
import { StreakSocietyView } from "@/components/society/StreakSocietyView";
import { StreakScene } from "@/components/streak/StreakScene";
import { newPerk, streakCelebration, streakMessage, streakWeek, thawMessage } from "@/lib/dayStreak";
import { wearBanner } from "@/lib/banners";
import { CHARACTERS } from "@/lib/gameData";
import { JOIN_STREAK, joinSociety, openGift, warmUp } from "@/lib/streakSociety";
import { addDays, dateKey, finishRun, newProgress, type KidProgress } from "@/lib/gameRules";

/** A player who has just passed something on the last day of a `count`-day streak, after `frozen` missed days. */
function playerOn(count: number, frozen: number, today: string): KidProgress {
  const p = newProgress("bolt", today);
  const run = (date: string) => ({ date, kind: "lesson" as const, passed: true, xp: 0, seconds: 0 });
  const past = Array.from({ length: Math.min(count - 1, 6) }, (_, i) => addDays(today, -i - 1 - frozen));
  const before = past.reduceRight<KidProgress>((q, date) => finishRun(q, [], run(date)).progress, p);
  const streak = { ...before.streak, count: count - 1, best: count - 1, freezes: frozen };
  return finishRun({ ...before, streak }, [], run(today)).progress;
}

export default function StreakTest() {
  const [count, setCount] = useState(7);
  const [shown, setShown] = useState<KidProgress | null>(null);
  const today = dateKey();
  const play = (n: number, frozen = 0) => {
    setCount(n);
    setShown(playerOn(n, frozen, today));
  };
  const [guest, setGuest] = useState<KidProgress | null>(null);
  const moment = shown && streakCelebration(shown.streak, today);

  if (guest)
    return (
      <AppLayout bg="#fff6ec" noTabs>
        <StreakSocietyView
          progress={guest}
          today={today}
          name="SwiftFalcon42"
          avatar={CHARACTERS[0].img}
          vip={false}
          onBack={() => setGuest(null)}
          onJoin={() => setGuest(joinSociety(guest, today))}
          onGift={(perk) => setGuest(openGift(guest, perk.id, today).progress)}
          onWarmUp={() => setGuest(warmUp(guest, today).progress)}
          onWear={(id) => setGuest(wearBanner(guest, id, false))}
        />
      </AppLayout>
    );

  return (
    <AppLayout bg="#ffffff" noTabs>
      <div className="px-5 pb-6 pt-6 text-[#15294d]">
        <h1 className="font-display text-2xl font-extrabold">Streak test page</h1>
        <p className="mt-1 text-[15px] font-bold text-[#5b6b85]">Play the screen for any day. It doesn't change anyone's streak.</p>
        <div className="mt-5 grid grid-cols-3 gap-2">
          {[1, 2, 10, 50, 100, 365].map((n) => (
            <button key={n} onClick={() => play(n)} className="min-h-12 rounded-xl border-2 border-[#dce7ea] text-[16px] font-extrabold">
              Day {n}
            </button>
          ))}
        </div>
        <h2 className="mt-5 text-[15px] font-extrabold">The day after a streak freeze</h2>
        <div className="mt-1 grid grid-cols-3 gap-2">
          {[
            [12, 1],
            [30, 2],
            [100, 1],
          ].map(([n, frozen]) => (
            <button key={n} onClick={() => play(n, frozen)} className="min-h-12 rounded-xl border-2 border-[#bfe0ef] bg-[#eef8fb] px-1 text-[15px] font-extrabold leading-tight text-[#1f5f86]">
              Day {n}, {frozen === 1 ? "1 freeze" : `${frozen} freezes`}
            </button>
          ))}
        </div>
        <h2 className="mt-5 text-[15px] font-extrabold">Streak Society, on day</h2>
        <div className="mt-1 grid grid-cols-4 gap-2">
          {[4, 10, 25, 50, 100, 200, 275, 365].map((n) => (
            <button
              key={n}
              onClick={() => {
                const p = playerOn(n, 0, today);
                // Day 10 waits outside the open doors. After that the player is already in.
                setGuest(n > JOIN_STREAK ? joinSociety(p, today) : p);
              }}
              className="min-h-12 rounded-xl border-2 border-[#ffcf9b] bg-[#fff6ec] text-[16px] font-extrabold text-[#a33b00]"
            >
              {n}
            </button>
          ))}
        </div>
        <form
          className="mt-5 flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            play(count);
          }}
        >
          <label className="flex-1 text-[15px] font-extrabold">
            Any day
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={9999}
              required
              value={count || ""}
              onChange={(e) => setCount(Math.floor(Number(e.target.value)))}
              className="mt-1 block h-12 w-full rounded-xl border-2 border-[#dce7ea] px-3 text-[17px] font-extrabold"
            />
          </label>
          <ChunkyButton type="submit" color="lime">
            Play
          </ChunkyButton>
        </form>
      </div>
      {shown && moment && (
        <StreakScene
          moment={moment}
          days={streakWeek(shown, today)}
          message={moment.frozen ? thawMessage(shown, moment.frozen, today) : streakMessage(shown, today)}
          onSociety={newPerk(shown) && (() => setShown(null))}
          onRestock={() => setShown(null)}
          onEquip={moment.hero && (() => setShown(null))}
          onClose={() => setShown(null)}
        />
      )}
    </AppLayout>
  );
}
