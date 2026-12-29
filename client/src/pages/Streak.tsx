/** The day streak: the flame, the last 7 days, freezes, and the heroes a long streak earns. */
import { useState } from "react";
import { Link } from "wouter";
import { Check, ChevronRight, Lock } from "lucide-react";
import { toast } from "sonner";
import { AppLayout } from "@/components/cyber/AppLayout";
import { ChunkyButton } from "@/components/cyber/UI";
import { Campfire } from "@/components/society/Campfire";
import { FreezeRow } from "@/components/streak/FreezeRow";
import { StreakFlame, StreakHero, StreakIce } from "@/components/streak/StreakArt";
import { StreakLine, StreakWeek } from "@/components/streak/StreakWeek";
import { usePlayer } from "@/contexts/GameContext";
import { nextStreakHero, playedToday, streakMessage, streakWeek } from "@/lib/dayStreak";
import { STREAK_HEROES, type Character } from "@/lib/gameData";
import { freezeStatus } from "@/lib/gameRules";
import { JOIN_STREAK, doorsOpen, isMember } from "@/lib/streakSociety";

export default function Streak() {
  const { progress, streak, today, selectCharacter } = usePlayer();
  const played = playedToday(progress.streak, today);
  const next = nextStreakHero(progress, today);
  const frozen = freezeStatus(progress.streak, today).active;
  const message = played
    ? streakMessage(progress, today)
    : frozen
      ? `A freeze saved your streak ${frozen === 1 ? "*yesterday*" : `for *${frozen} days*`}. Pass a lesson to break the ice!`
    : streak
      ? "Pass a lesson *today* to keep your fire burning!"
      : "Pass a lesson *today* to light your flame!";

  return (
    <AppLayout bg="#ffffff">
      <div className="px-5 pb-6 pt-6 text-center text-[#15294d]">
        <h1 className="font-display text-2xl font-extrabold">My streak</h1>
        {frozen ? (
          <StreakIce count={streak} label={`${streak}-day streak, frozen`} className="mx-auto mt-1 w-[min(100%,300px)]" />
        ) : (
          <StreakFlame count={streak} lit={played} className="mx-auto mt-1 w-[min(100%,300px)]" />
        )}
        <p className={`font-display text-[28px] font-extrabold leading-none ${played ? "text-[#e86a00]" : frozen ? "text-[#1f78c0]" : "text-[#5b6b85]"}`}>{frozen ? "day streak, frozen" : "day streak"}</p>

        <section aria-label="This week" className="mt-5 rounded-3xl border-2 border-[#e4eef0] px-4 pb-4 pt-3">
          <StreakWeek days={streakWeek(progress, today)} />
          <StreakLine text={message} className="mt-4 border-t-2 border-[#e4eef0] pt-3.5" />
          {!played && (
            <Link href="/learn" className="btn-chunky mt-3 block w-full px-5 py-3.5 text-base text-[#15294d]" style={{ "--btn": "#9bd42b", "--btn-d": "#76a716" } as React.CSSProperties}>
              Play a lesson
            </Link>
          )}
        </section>
        <div className="mt-3 text-left">
          <FreezeRow />
        </div>
        {progress.streak.best > streak && (
          <p className="mt-3 text-[15px] font-bold text-[#5b6b85]">
            Your best streak: <strong className="font-extrabold text-[#15294d]">{progress.streak.best} {progress.streak.best === 1 ? "day" : "days"}</strong>
          </p>
        )}

        <Link
          href="/societies/streak"
          className="society-night mt-6 flex items-center gap-3 rounded-3xl px-4 py-3.5 text-left text-white outline-none focus-visible:ring-4 focus-visible:ring-[#ff8a00]"
        >
          <Campfire lit={isMember(progress) ? streak >= JOIN_STREAK : doorsOpen(progress)} className="w-16 shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="block font-display text-[19px] font-extrabold leading-tight">Streak Society</span>
            <span className="block text-[14px] font-bold leading-snug text-[#ffdcc2]">
              {isMember(progress) ? "Banners, gifts and your campfire" : doorsOpen(progress) ? "The doors are open for you!" : `Opens at a ${JOIN_STREAK}-day streak`}
            </span>
          </span>
          <ChevronRight size={22} strokeWidth={3} className="shrink-0" />
        </Link>

        <h2 className="mt-8 font-display text-xl font-extrabold">Streak heroes</h2>
        <p className="text-[15px] font-bold text-[#5b6b85]">Keys can't buy them. Only a long streak can!</p>
        <div className="mt-3 space-y-4">
          {STREAK_HEROES.map((hero) => (
            <HeroGoal
              key={hero.id}
              hero={hero}
              have={streak}
              owned={progress.ownedCharacters.includes(hero.id)}
              equipped={progress.selectedCharacter === hero.id}
              next={next?.hero.id === hero.id}
              onEquip={() => {
                selectCharacter(hero.id);
                toast.success(`${hero.name} equipped!`, { description: hero.catchphrase });
              }}
            />
          ))}
        </div>
      </div>
    </AppLayout>
  );
}

function HeroGoal({ hero, have, owned, equipped, next, onEquip }: { hero: Character; have: number; owned: boolean; equipped: boolean; next: boolean; onEquip: () => void }) {
  const need = hero.unlock!.streak!;
  // Tapping the hero makes them leap in again.
  const [leap, setLeap] = useState(0);
  return (
    <article className="streak-goal overflow-hidden rounded-3xl">
      <button
        onClick={() => setLeap(leap + 1)}
        aria-label={`Make ${hero.name} jump`}
        className="block w-full outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#ff8a00]"
      >
        <StreakHero key={leap} id={hero.id} label={hero.name} className="mx-auto w-[min(76%,250px)]" />
      </button>
      <div className="bg-white px-4 pb-4 pt-3">
        <h3 className="font-display text-[20px] font-extrabold leading-tight">{hero.name}</h3>
        <p className="mt-0.5 text-[15px] font-bold leading-snug text-[#5b6b85]">{hero.desc}</p>
        {equipped ? (
          <p className="mt-3 flex items-center justify-center gap-2 rounded-2xl bg-[#eef8df] py-3 font-extrabold text-[#4f7a0c]">
            <Check size={18} strokeWidth={4} /> Equipped
          </p>
        ) : owned ? (
          <ChunkyButton color="lime" className="mt-3 w-full" onClick={onEquip}>
            Play as {hero.name.split(" ")[0]}
          </ChunkyButton>
        ) : (
          <>
            <div className="mt-3 flex items-center justify-between text-[15px] font-extrabold">
              <span className="flex items-center gap-1.5">
                <Lock size={15} strokeWidth={3} className="text-[#c24e00]" /> {need}-day streak
              </span>
              <span className="tabular-nums text-[#5b6b85]">
                {have}/{need}
              </span>
            </div>
            <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-[#ffe7d1]">
              <div className="h-full rounded-full bg-[#ff8a00]" style={{ width: `${have ? Math.max(3, (have / need) * 100) : 0}%` }} />
            </div>
            {next && have > 0 && <p className="mt-2 text-[14px] font-bold text-[#5b6b85]">{need - have === 1 ? "Just 1 more day!" : `${need - have} more days to go`}</p>}
          </>
        )}
      </div>
    </article>
  );
}
