/**
 * The High Rankers Society's page, for any player: the lift that opens at level 50, the
 * ride up, and the tower. pages/RankSociety.tsx shows the real player; the test page
 * (/#/rank) shows a made-up one.
 */
import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { Check, ChevronsUp } from "lucide-react";
import { LeagueRow } from "@/components/cyber/LeagueRow";
import { ChunkyButton } from "@/components/cyber/UI";
import { UnlockScene } from "@/components/shop/UnlockScene";
import { bannersOf } from "@/lib/banners";
import { levelFromXp } from "@/lib/gameData";
import type { KidProgress } from "@/lib/gameRules";
import { heroRing } from "@/lib/heroRing";
import { prefersReducedMotion } from "@/lib/rive";
import { JOIN_LEVEL, RANK_HERO, TITLES, agentTitle, canPickTitle, isRanker, liftOpen, type RankPerk } from "@/lib/rankSociety";
import { cn } from "@/lib/utils";
import { BannerPicker } from "./BannerPicker";
import { TopBar } from "./TopBar";
import { Tower } from "./Tower";
import { TowerLift } from "./TowerLift";
import { WeeklyClimb } from "./WeeklyClimb";

const BANNER = bannersOf("rank")[0];
/** The ride: the display counts up, then the doors open (index.css, .lift). */
const COUNT_MS = 1700;
const DOORS_MS = 1500;

export interface RankPlayer {
  progress: KidProgress;
  vip: boolean;
  today: string;
  name: string;
  avatar: string;
  onJoin: () => void;
  onGift: (perk: RankPerk) => void;
  /** Add Zenith to the team. Says whether it worked. */
  onHero: () => boolean;
  onClaim: () => void;
  onTitle: (title: string | null) => void;
  onWear: (bannerId: string | null) => void;
}

export function RankSocietyView({ onBack, ...player }: RankPlayer & { onBack: () => void }) {
  const { progress } = player;
  const [step, setStep] = useState<"riding" | "welcome" | null>(null);
  const [meeting, setMeeting] = useState(false);
  return (
    <div className="rank-room flex min-h-full flex-col text-white">
      {!isRanker(progress) || step === "riding" ? (
        <Outside
          {...player}
          riding={step === "riding"}
          onRide={() => {
            player.onJoin();
            setStep(prefersReducedMotion() ? "welcome" : "riding");
          }}
          onArrive={() => setStep("welcome")}
          onBack={onBack}
        />
      ) : step === "welcome" ? (
        <Welcome {...player} onDone={() => setStep(null)} />
      ) : (
        <Inside {...player} onMeet={() => player.onHero() && setMeeting(true)} onBack={onBack} />
      )}
      {meeting && <UnlockScene hero={RANK_HERO} onClose={() => setMeeting(false)} />}
    </div>
  );
}

/* ----- At the lift ----- */

function Outside({ progress, avatar, riding, onRide, onArrive, onBack }: RankPlayer & { riding: boolean; onRide: () => void; onArrive: () => void; onBack: () => void }) {
  const { level } = levelFromXp(progress.xp);
  const open = liftOpen(progress);
  const left = JOIN_LEVEL - level;
  // While riding, the display counts up from the ground.
  const [floor, setFloor] = useState(1);
  const arrive = useRef(onArrive);
  arrive.current = onArrive;
  useEffect(() => {
    if (!riding) return;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / COUNT_MS);
      setFloor(Math.round(1 + (level - 1) * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const timer = setTimeout(() => arrive.current(), COUNT_MS + DOORS_MS);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [riding, level]);

  return (
    <div className="relative flex-1 overflow-hidden px-5 pb-8 pt-5">
      <TopBar title="High Rankers Society" onBack={onBack} />
      <TowerLift floor={riding ? floor : level} state={riding ? "opening" : open ? "ready" : "closed"} className="mx-auto mt-5 w-[min(78%,300px)]" />
      <div className={cn("text-center transition-opacity duration-300", riding && "opacity-0")}>
        <h2 className="mt-5 font-display text-[27px] font-extrabold leading-tight">{open ? "Your lift is here!" : left === 1 ? "Just 1 more level!" : `${left} more levels`}</h2>
        <p className="mx-auto mt-1 max-w-[320px] text-balance text-[16px] font-bold leading-snug text-[#b7dcec]">
          {open ? `You made it to level ${level}. Hop in and see how high this tower goes.` : `This lift only opens for agents on level ${JOIN_LEVEL} or higher.`}
        </p>
        {open ? (
          <ChunkyButton color="sun" className="mx-auto mt-5 flex w-full max-w-[330px] py-4 text-lg" disabled={riding} onClick={onRide}>
            <ChevronsUp size={24} strokeWidth={3} /> Going up!
          </ChunkyButton>
        ) : (
          <>
            <div className="mx-auto mt-4 max-w-[330px]">
              <div className="h-4 overflow-hidden rounded-full bg-[#0b4a68]">
                <div className="h-full rounded-full bg-[#12ecfb]" style={{ width: `${Math.max(3, (level / JOIN_LEVEL) * 100)}%` }} />
              </div>
              <p className="mt-1.5 text-[15px] font-extrabold tabular-nums">
                Level {level} of {JOIN_LEVEL}
              </p>
            </div>
            <Link
              href="/learn"
              className="btn-chunky mx-auto mt-4 flex w-full max-w-[330px] px-5 py-4 text-lg text-[#15294d]"
              style={{ "--btn": "#ffc93c", "--btn-d": "#c98a00" } as React.CSSProperties}
            >
              Earn XP
            </Link>
          </>
        )}
      </div>
      {!riding && (
        <section className="mt-10">
          <h2 className="font-display text-[22px] font-extrabold">What's up there</h2>
          <p className="mb-4 text-[15px] font-bold leading-snug text-[#b7dcec]">Every level is a floor, with a hero on the roof.</p>
          <Tower progress={progress} avatar={avatar} />
        </section>
      )}
    </div>
  );
}

/* ----- Stepping out ----- */

function Welcome({ progress, vip, name, avatar, onDone }: RankPlayer & { onDone: () => void }) {
  return (
    <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-5 py-8 text-center">
      <span aria-hidden className="society-rays rank-rays" />
      <div className="relative w-full">
        <p className="animate-pop-in font-display text-[38px] font-extrabold leading-none">You made it!</p>
        <p className="mx-auto mt-2 max-w-[310px] text-balance text-[17px] font-extrabold leading-snug text-[#c9f8ff]">Welcome to the High Rankers Society, {name}.</p>
        <div className="society-gift mt-9">
          <LeagueRow player={{ rank: 1, name, avatar, xp: 120, isMe: true, banner: BANNER, ring: heroRing(progress, vip) }} />
        </div>
        <p className="mt-7 font-display text-[24px] font-extrabold leading-tight">The {BANNER.name} is yours</p>
        <p className="mx-auto mt-1 max-w-[300px] text-balance text-[16px] font-bold leading-snug text-[#c9f8ff]">You're already wearing it in the Shield Leagues.</p>
        <ChunkyButton color="sun" className="mx-auto mt-8 w-full max-w-[330px] py-4 text-lg" onClick={onDone}>
          Look around
        </ChunkyButton>
      </div>
    </div>
  );
}

/* ----- Inside ----- */

function Inside({ progress, vip, today, name, avatar, onGift, onMeet, onClaim, onTitle, onWear, onBack }: RankPlayer & { onMeet: () => void; onBack: () => void }) {
  const { level, into, need } = levelFromXp(progress.xp);
  const title = agentTitle(progress);
  return (
    <div className="space-y-9 pb-8">
      <header className="rank-deck relative overflow-hidden px-4 pt-5 text-center">
        <TopBar title="High Rankers Society" onBack={onBack} />
        <p className="mt-5 font-display text-[44px] font-extrabold leading-none">Level {level}</p>
        <p className="mt-1.5 text-[16px] font-extrabold leading-tight text-[#c9f8ff]">
          {name}, {title}
        </p>
        <div className="mx-auto mt-3 h-3 max-w-[220px] overflow-hidden rounded-full bg-[#04293c]" role="img" aria-label={`${need - into} XP to level ${level + 1}`}>
          <div className="h-full rounded-full bg-[#12ecfb]" style={{ width: `${Math.max(4, (into / need) * 100)}%` }} />
        </div>
        <img src={avatar} alt="" className="relative mx-auto mt-3 h-[210px] object-contain" />
        <span aria-hidden className="rank-ledge" />
      </header>

      <div className="space-y-9 px-4">
        <WeeklyClimb progress={progress} today={today} onClaim={onClaim} />

        <section>
          <h2 className="px-1 font-display text-[22px] font-extrabold">Your tower</h2>
          <p className="mb-4 px-1 text-[15px] font-bold leading-snug text-[#b7dcec]">Every level takes you one floor up. What you earn here is yours to keep.</p>
          <Tower progress={progress} avatar={avatar} ring={heroRing(progress, vip)} onOpen={(perk) => (perk.heroId ? onMeet() : onGift(perk))} />
        </section>

        {canPickTitle(progress) && (
          <section>
            <h2 className="px-1 font-display text-[22px] font-extrabold">Your name plate</h2>
            <p className="mb-3 px-1 text-[15px] font-bold leading-snug text-[#b7dcec]">This is what your profile calls you.</p>
            <div className="flex flex-wrap gap-2">
              {["Cyber Agent", ...TITLES].map((t) => (
                <button key={t} aria-pressed={t === title} onClick={() => onTitle(TITLES.includes(t) ? t : null)} className="title-chip">
                  {t === title && <Check size={16} strokeWidth={4} aria-hidden />}
                  {t}
                </button>
              ))}
            </div>
          </section>
        )}

        <section>
          <h2 className="mb-3 px-1 font-display text-[22px] font-extrabold">Your banner</h2>
          <BannerPicker society="rank" vip={vip} progress={progress} name={name} avatar={avatar} onWear={onWear} />
        </section>
      </div>
    </div>
  );
}
