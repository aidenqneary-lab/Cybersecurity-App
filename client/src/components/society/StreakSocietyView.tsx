/**
 * The Streak Society's page, for any player: the closed doors, the walk in, and the inside
 * with its campfire, banners and path of perks. pages/StreakSociety.tsx shows the real
 * player; the test page (/#/streaks) shows a made-up one.
 */
import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { Check, ChevronLeft, Gift as GiftIcon, KeyRound, Lock, Snowflake, Zap } from "lucide-react";
import { LeagueRow } from "@/components/cyber/LeagueRow";
import { ChunkyButton } from "@/components/cyber/UI";
import { bannersOf } from "@/lib/banners";
import { CHARACTERS } from "@/lib/gameData";
import { displayStreak, type KidProgress } from "@/lib/gameRules";
import { prefersReducedMotion } from "@/lib/rive";
import { CAMPFIRE_KEYS, JOIN_STREAK, PERKS, campfireState, doorsOpen, isMember, perkState, type Perk, type PerkState } from "@/lib/streakSociety";
import { heroRing } from "@/lib/shadowSociety";
import { cn } from "@/lib/utils";
import { BannerPicker } from "./BannerPicker";
import { Campfire } from "./Campfire";
import { Embers } from "./Embers";
import { HeroPhoto } from "./HeroPhoto";
import { SocietyDoors } from "./SocietyDoors";

const BANNERS = bannersOf("streak");

/** How long the doors take to swing open (index.css, .society-doors). */
const OPEN_MS = 2100;

export interface SocietyPlayer {
  progress: KidProgress;
  today: string;
  name: string;
  avatar: string;
  vip: boolean;
  onJoin: () => void;
  onGift: (perk: Perk) => void;
  onWarmUp: () => void;
  onWear: (bannerId: string | null) => void;
}

export function StreakSocietyView({ onBack, ...player }: SocietyPlayer & { onBack: () => void }) {
  const { progress, onJoin } = player;
  // "opening" plays the doors; "welcome" greets a new member once.
  const [step, setStep] = useState<"opening" | "welcome" | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const enter = () => {
    onJoin();
    setStep("opening");
    timer.current = setTimeout(() => setStep("welcome"), prefersReducedMotion() ? 0 : OPEN_MS);
  };

  const outside = !isMember(progress) || step === "opening";
  return (
    <div className="flex min-h-full flex-col text-[#15294d]">
      {outside ? (
        <Outside {...player} opening={step === "opening"} onEnter={enter} onBack={onBack} />
      ) : step === "welcome" ? (
        <Welcome {...player} onDone={() => setStep(null)} />
      ) : (
        <Inside {...player} onBack={onBack} />
      )}
    </div>
  );
}

function Back({ onBack }: { onBack: () => void }) {
  return (
    <button onClick={onBack} aria-label="Back to Societies" className="grid size-11 shrink-0 place-items-center rounded-full bg-white/15 text-white">
      <ChevronLeft size={24} strokeWidth={3} />
    </button>
  );
}

/* ----- Before joining ----- */

function Outside({ progress, today, opening, onEnter, onBack }: SocietyPlayer & { opening: boolean; onEnter: () => void; onBack: () => void }) {
  const open = doorsOpen(progress);
  const streak = displayStreak(progress.streak, today);
  const left = JOIN_STREAK - streak;
  return (
    <div className="society-night relative flex-1 overflow-hidden px-5 pb-8 pt-5 text-white">
      <Back onBack={onBack} />
      <div className="text-center">
        <h1 className="-mt-9 px-12 font-display text-[28px] font-extrabold leading-none">Streak Society</h1>
        <SocietyDoors days={open ? JOIN_STREAK : streak} opening={opening} className="mx-auto mt-6 w-[min(78%,310px)]" />
        <div className={cn("transition-opacity duration-300", opening && "opacity-0")}>
          <h2 className="mt-6 font-display text-[26px] font-extrabold leading-tight">
            {open ? "The doors are open!" : left === 1 ? "Just 1 more day!" : `${left} more days`}
          </h2>
          <p className="mx-auto mt-1 max-w-[310px] text-balance text-[16px] font-bold leading-snug text-[#ffdcc2]">
            {open
              ? `You kept your fire burning for ${JOIN_STREAK} days. Come in, there's a banner with your name on it.`
              : `Only agents with a ${JOIN_STREAK}-day streak can get in. Every day you play lights another flame.`}
          </p>
          {open ? (
            <ChunkyButton color="sun" className="mt-5 w-full max-w-[330px] py-4 text-lg" disabled={opening} onClick={onEnter}>
              Enter the society
            </ChunkyButton>
          ) : (
            <Link
              href={progress.streak.lastDate === today ? "/streak" : "/learn"}
              className="btn-chunky mt-5 inline-flex w-full max-w-[330px] px-5 py-4 text-lg text-[#15294d]"
              style={{ "--btn": "#ffc93c", "--btn-d": "#c98a00" } as React.CSSProperties}
            >
              {progress.streak.lastDate === today ? "See my streak" : streak ? "Light today's flame" : "Light the first flame"}
            </Link>
          )}
        </div>
      </div>
      {!opening && (
        <section className="mt-9">
          <h2 className="mb-3 text-center font-display text-[21px] font-extrabold">What's behind the doors</h2>
          <div className="rounded-3xl bg-[#fff6ec] px-4 py-5 text-[#15294d]">
            <PerkPath progress={progress} />
          </div>
        </section>
      )}
    </div>
  );
}

/* ----- The first moment inside ----- */

function Welcome({ name, avatar, progress, vip, onDone }: SocietyPlayer & { onDone: () => void }) {
  return (
    <div className="society-welcome relative flex flex-1 flex-col items-center justify-center overflow-hidden px-5 py-8 text-center text-white">
      <span aria-hidden className="society-rays" />
      <Embers count={18} />
      <div className="relative w-full">
        <p className="streak-ink animate-pop-in font-display text-[38px] font-extrabold leading-none">You're in!</p>
        <p className="streak-ink mt-2 text-[18px] font-extrabold">Welcome to the Streak Society, {name}.</p>
        <div className="society-gift mt-9">
          <LeagueRow player={{ rank: 1, name, avatar, xp: 120, isMe: true, banner: BANNERS[0], ring: heroRing(progress, vip) }} />
        </div>
        <p className="streak-ink mt-7 font-display text-[24px] font-extrabold leading-tight">The {BANNERS[0].name} is yours</p>
        <p className="streak-ink mx-auto mt-1 max-w-[300px] text-[16px] font-extrabold leading-snug">You're already wearing it in the Shield Leagues.</p>
        <ChunkyButton color="white" className="mt-8 w-full max-w-[330px] py-4 text-lg" onClick={onDone}>
          Look around
        </ChunkyButton>
      </div>
    </div>
  );
}

/* ----- Inside ----- */

const FIRE_TEXT = {
  out: { title: "Your fire went out", text: `Get back to a ${JOIN_STREAK}-day streak to light it again. Everything you earned is still yours.` },
  play: { title: "Come and get warm", text: `Pass a lesson today, then come back for ${CAMPFIRE_KEYS} Cyber Keys.` },
  ready: { title: "The fire is ready for you", text: "You played today, so grab a seat." },
  done: { title: "Nice and toasty!", text: `Play again tomorrow for ${CAMPFIRE_KEYS} more keys.` },
};

function Inside({ progress, today, name, avatar, vip, onGift, onWarmUp, onWear, onBack }: SocietyPlayer & { onBack: () => void }) {
  const fire = campfireState(progress, today);
  const streak = displayStreak(progress.streak, today);
  return (
    <>
      <header className="society-night relative overflow-hidden px-5 pb-6 pt-5 text-center text-white">
        {fire !== "out" && <Embers />}
        <div className="relative">
          <div className="text-left">
            <Back onBack={onBack} />
          </div>
          <h1 className="-mt-9 px-12 font-display text-[28px] font-extrabold leading-none">Streak Society</h1>
          <Campfire lit={fire !== "out"} className="mx-auto mt-5 w-[min(58%,215px)]" />
          <p className="mt-4 font-display text-[19px] font-extrabold leading-none text-[#ffc861]">{streak}-day streak</p>
          <h2 className="mt-1.5 font-display text-[25px] font-extrabold leading-tight">{FIRE_TEXT[fire].title}</h2>
          <p className="mx-auto mt-0.5 max-w-[310px] text-balance text-[16px] font-bold leading-snug text-[#ffdcc2]">{FIRE_TEXT[fire].text}</p>
          {fire === "ready" && (
            <ChunkyButton color="sun" className="mt-4 w-full max-w-[330px] py-4 text-lg" onClick={onWarmUp}>
              Warm up for {CAMPFIRE_KEYS} keys
            </ChunkyButton>
          )}
          {(fire === "play" || fire === "out") && progress.streak.lastDate !== today && (
            <Link href="/learn" className="btn-chunky mt-4 inline-flex w-full max-w-[330px] px-5 py-4 text-lg text-[#15294d]" style={{ "--btn": "#ffc93c", "--btn-d": "#c98a00" } as React.CSSProperties}>
              Play a lesson
            </Link>
          )}
        </div>
      </header>

      <div className="flex-1 space-y-9 bg-[#fff6ec] px-4 pb-8 pt-6">
        <section>
          <h2 className="px-1 font-display text-[22px] font-extrabold">Your path</h2>
          <p className="mb-4 px-1 text-[15px] font-bold leading-snug text-[#5b6b85]">
            Your best streak is {progress.streak.best} days. What you earn here is yours to keep.
          </p>
          <PerkPath progress={progress} avatar={avatar} onGift={onGift} />
        </section>
        <section>
          <h2 className="px-1 font-display text-[22px] font-extrabold">Your banners</h2>
          <p className="mb-3 px-1 text-[15px] font-bold leading-snug text-[#5b6b85]">They light up your row in the Shield Leagues.</p>
          <BannerPicker society="streak" vip={vip} progress={progress} name={name} avatar={avatar} onWear={onWear} />
        </section>
      </div>
    </>
  );
}

/* ----- The path of perks ----- */

function PerkArt({ perk, state, avatar }: { perk: Perk; state: PerkState; avatar?: string }) {
  const box = "grid size-14 place-items-center rounded-2xl text-white";
  if (perk.bannerId) {
    const banner = BANNERS.find((b) => b.id === perk.bannerId)!;
    return <span className="block size-14 rounded-2xl border-[3px] border-[#ffa51f] bg-cover bg-right" style={{ backgroundImage: `url(${banner.img})` }} />;
  }
  if (perk.heroId) {
    const hero = CHARACTERS.find((c) => c.id === perk.heroId)!;
    return (
      <span className={cn(box, "streak-goal")}>
        <img src={hero.img} alt="" className="size-[52px] object-contain" />
      </span>
    );
  }
  if (perk.id === "ring") return <HeroPhoto src={avatar ?? CHARACTERS[0].img} size={44} ring="fire" className="m-1.5" />;
  if (perk.gift?.freezes)
    return (
      <span className={cn(box, "freeze-cube")}>
        <Snowflake size={30} strokeWidth={3} />
      </span>
    );
  const Icon = state === "waiting" ? GiftIcon : perk.gift?.keys ? KeyRound : Zap;
  return (
    <span className={cn(box, perk.gift?.keys ? "bg-[#12a3b4]" : "bg-[#7a4be0]")}>
      <Icon size={28} strokeWidth={2.8} />
    </span>
  );
}

function PerkPath({ progress, avatar, onGift }: { progress: KidProgress; avatar?: string; onGift?: (perk: Perk) => void }) {
  const next = PERKS.find((p) => progress.streak.best < p.days);
  return (
    <ol className="relative">
      {PERKS.map((perk, i) => {
        const state = perkState(progress, perk);
        const reached = state !== "locked";
        const left = perk.days - progress.streak.best;
        const last = i === PERKS.length - 1;
        // The line down to the next perk fills up a little every day.
        const to = PERKS[i + 1]?.days;
        const fill = to && isMember(progress) ? Math.min(1, Math.max(0, (progress.streak.best - perk.days) / (to - perk.days))) : 0;
        return (
          <li key={perk.id} className={cn("relative flex gap-3", !last && "pb-6")}>
            {!last && (
              <span aria-hidden className="absolute bottom-0 left-[22px] top-11 w-2 overflow-hidden bg-[#f5dcc6]">
                <span className="block w-full bg-[#ff8a00]" style={{ height: `${fill * 100}%` }} />
              </span>
            )}
            <span
              className={cn(
                "relative grid size-[52px] shrink-0 place-items-center rounded-full border-4 font-display text-[17px] font-extrabold leading-none tabular-nums",
                reached ? "border-[#ffc861] bg-[#f2541b] text-white" : "border-[#f5dcc6] bg-white text-[#8a4a1c]",
              )}
            >
              {perk.days}
              <span className="sr-only">-day streak</span>
              {state === "earned" && (
                <span className="absolute -bottom-2.5 -right-2 grid size-6 place-items-center rounded-full border-2 border-[#fff6ec] bg-[#5f8a14] text-white">
                  <Check size={14} strokeWidth={4.5} aria-label="Earned" />
                </span>
              )}
            </span>
            <div className={cn("flex min-w-0 flex-1 items-start gap-3 rounded-3xl border-2 bg-white p-3", state === "waiting" ? "border-[#ffa51f] shadow-[0_4px_0_#ffcf9b]" : "border-[#f3dccb]")}>
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-[17px] font-extrabold leading-tight">{perk.title}</h3>
                <p className="mt-0.5 text-[14px] font-bold leading-snug text-[#5b6b85]">{perk.text}</p>
                {state === "waiting" && onGift && (
                  <ChunkyButton color="sun" className="mt-2.5 px-5 py-2.5 text-[15px]" onClick={() => onGift(perk)} aria-label={`Open your gift: ${perk.title}`}>
                    <GiftIcon size={17} strokeWidth={3} /> Open
                  </ChunkyButton>
                )}
                {perk === next && isMember(progress) && (
                  <p className="mt-1.5 text-[14px] font-extrabold text-[#c24e00]">{left === 1 ? "Just 1 more day!" : `${left} more days to go`}</p>
                )}
              </div>
              <span className="relative shrink-0">
                <PerkArt perk={perk} state={state} avatar={avatar} />
                {!reached && (
                  <span className="absolute -bottom-1.5 -right-1.5 grid size-6 place-items-center rounded-full border-2 border-white bg-[#6d5a55] text-white">
                    <Lock size={12} strokeWidth={3.5} aria-label="Locked" />
                  </span>
                )}
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
