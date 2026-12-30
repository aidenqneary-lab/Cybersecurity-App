/**
 * The Shadow Shield Society's page, for any player: the sealed vault, scanning in with a
 * V.I.P pass, the codename, and the inside. pages/ShadowSociety.tsx shows the real player;
 * the test page (/#/shadow) shows a made-up one.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { ChevronLeft, Crown, ScanLine } from "lucide-react";
import { LeagueRow } from "@/components/cyber/LeagueRow";
import { ChunkyButton } from "@/components/cyber/UI";
import { VipBadge } from "@/components/vip/VipBadge";
import { bannersOf, ownsBanner } from "@/lib/banners";
import { WORLDS } from "@/lib/gameData";
import { finishedWorlds, isPassed, type KidProgress } from "@/lib/gameRules";
import { prefersReducedMotion } from "@/lib/rive";
import { heroRing, isInside, messageCracked, shadowPerkState, SHADOW_PERKS, type ShadowPerk } from "@/lib/shadowSociety";
import { cn } from "@/lib/utils";
import { BannerPicker } from "./BannerPicker";
import { MemberCard } from "./MemberCard";
import { SecretMessage } from "./SecretMessage";
import { ShadowPath } from "./ShadowPath";
import { VaultDoor } from "./VaultDoor";

const BANNER = bannersOf("shadow")[0];
const BANNER_PERK = SHADOW_PERKS.find((p) => p.bannerId === BANNER.id)!;
/** How long the scan and the vault take (index.css, .vault and .pass-slot). */
const OPEN_MS = 3000;

export interface ShadowPlayer {
  progress: KidProgress;
  vip: boolean;
  today: string;
  name: string;
  avatar: string;
  onJoin: () => void;
  /** Open a gift or unveil the banner. Says whether it worked. */
  onOpen: (perk: ShadowPerk) => boolean;
  onCrack: (dial: number) => boolean;
  onWear: (bannerId: string | null) => void;
}

export function ShadowSocietyView({ onBack, ...player }: ShadowPlayer & { onBack: () => void }) {
  const { progress, vip } = player;
  const [step, setStep] = useState<"opening" | "welcome" | "banner" | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const scan = () => {
    player.onJoin();
    setStep("opening");
    timer.current = setTimeout(() => setStep("welcome"), prefersReducedMotion() ? 0 : OPEN_MS);
  };
  const open = (perk: ShadowPerk) => {
    const ok = player.onOpen(perk);
    if (ok && perk.bannerId) setStep("banner");
    return ok;
  };

  return (
    <div className="shadow-room flex min-h-full flex-col text-white">
      {!isInside(progress, vip) || step === "opening" ? (
        <Outside {...player} opening={step === "opening"} onScan={scan} onBack={onBack} />
      ) : step === "welcome" ? (
        <Welcome {...player} onDone={() => setStep(null)} />
      ) : step === "banner" ? (
        <Unveiled {...player} onDone={() => setStep(null)} />
      ) : (
        <Inside {...player} onOpen={open} onBack={onBack} />
      )}
    </div>
  );
}

function TopBar({ onBack }: { onBack: () => void }) {
  return (
    <div className="flex items-center gap-2">
      <button onClick={onBack} aria-label="Back to Societies" className="grid size-11 shrink-0 place-items-center rounded-full bg-white/12 text-white">
        <ChevronLeft size={24} strokeWidth={3} />
      </button>
      <h1 className="min-w-0 flex-1 pr-11 text-center font-display text-[21px] font-extrabold leading-none">Shadow Shield Society</h1>
    </div>
  );
}

/* ----- Outside the vault ----- */

function Outside({ progress, vip, name, avatar, opening, onScan, onBack }: ShadowPlayer & { opening: boolean; onScan: () => void; onBack: () => void }) {
  const wasMember = !!progress.shadowSociety && !opening;
  return (
    <div className="relative flex-1 overflow-hidden px-5 pb-8 pt-5">
      <TopBar onBack={onBack} />
      <VaultDoor state={opening ? "opening" : vip ? "ready" : "sealed"} className="mx-auto mt-5 w-[min(76%,290px)]" />

      <div className={cn("text-center transition-opacity duration-300", opening && "opacity-0")}>
        <h2 className="mt-4 font-display text-[27px] font-extrabold leading-tight">{vip ? "We've been expecting you" : wasMember ? "The vault has closed" : "V.I.P agents only"}</h2>
        <p className="mx-auto mt-1 max-w-[310px] text-balance text-[16px] font-bold leading-snug text-[#c3cce6]">
          {vip
            ? "Your pass opens this door. Once you're in, you get a codename that only you can see."
            : wasMember
              ? "It only opens for a V.I.P pass. Your codename, banner and gifts are safe inside until you come back."
              : "This vault opens for a V.I.P pass and nothing else."}
        </p>
      </div>

      <div className="pass-slot mx-auto mt-5" data-opening={opening}>
        <div className="pass-reader">
          <span className="pass-light" data-on={vip} />
          <span role="status">{opening ? "Access granted" : vip ? "Ready to scan" : "No pass found"}</span>
        </div>
        <div className="overflow-hidden px-4 pb-1">
          {vip ? (
            <div className="vip-pass">
              <img src={avatar} alt="" className="size-14 object-contain" />
              <span className="min-w-0 flex-1 text-left leading-tight">
                <span className="flex items-center gap-1 font-display text-[18px] font-extrabold">
                  <Crown size={18} strokeWidth={3} aria-hidden /> V.I.P pass
                </span>
                <span className="block truncate text-[15px] font-extrabold">{name}</span>
              </span>
            </div>
          ) : (
            <div className="grid h-[4.75rem] place-items-center rounded-b-2xl border-2 border-t-0 border-dashed border-[#46527e] text-[15px] font-extrabold text-[#c3cce6]">Your pass goes here</div>
          )}
        </div>
      </div>

      {vip ? (
        <ChunkyButton color="sun" className={cn("mx-auto mt-4 flex w-full max-w-[330px] py-4 text-lg", opening && "invisible")} disabled={opening} onClick={onScan}>
          <ScanLine size={22} strokeWidth={3} /> Scan my pass
        </ChunkyButton>
      ) : (
        <Link
          href="/shop/subscriptions"
          className="btn-chunky mx-auto mt-4 flex w-full max-w-[330px] px-5 py-4 text-lg text-[#15294d]"
          style={{ "--btn": "#ffc93c", "--btn-d": "#c98a00" } as React.CSSProperties}
        >
          See what V.I.P gives you
        </Link>
      )}

      {!opening && (
        <section className="mt-10">
          <h2 className="font-display text-[22px] font-extrabold">Inside the vault</h2>
          <p className="mb-4 text-[15px] font-bold leading-snug text-[#c3cce6]">Members finish worlds to unlock these, and crack a new secret message every day.</p>
          <ShadowPath progress={progress} vip={vip} avatar={avatar} />
        </section>
      )}
    </div>
  );
}

/* ----- Big moments ----- */

function Moment({ children, button, onDone }: { children: ReactNode; button: string; onDone: () => void }) {
  return (
    <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-5 py-8 text-center">
      <span aria-hidden className="society-rays opacity-40" />
      <div className="relative w-full">
        {children}
        <ChunkyButton color="sun" className="mx-auto mt-8 w-full max-w-[330px] py-4 text-lg" onClick={onDone}>
          {button}
        </ChunkyButton>
      </div>
    </div>
  );
}

/** Words that start as noise and settle letter by letter. */
function Decoded({ text, className }: { text: string; className?: string }) {
  const [settled, setSettled] = useState(() => (prefersReducedMotion() ? text.length : -4));
  useEffect(() => {
    if (settled >= text.length) return;
    const t = setTimeout(() => setSettled((n) => n + 0.5), 55);
    return () => clearTimeout(t);
  }, [settled, text.length]);
  return (
    <span className={className} role="img" aria-label={text}>
      {text.split("").map((c, i) => (i < settled || c === " " ? c : String.fromCharCode(65 + Math.floor(Math.random() * 26)))).join("")}
    </span>
  );
}

function Welcome({ progress, name, avatar, onDone }: ShadowPlayer & { onDone: () => void }) {
  return (
    <Moment button="Step inside" onDone={onDone}>
      <p className="text-balance text-[18px] font-extrabold leading-snug text-[#ffe7a3]">Welcome, {name}. In here, you're known as</p>
      <Decoded text={progress.shadowSociety!.codename} className="mt-1 block whitespace-nowrap font-display text-[clamp(28px,9vw,38px)] font-extrabold leading-tight text-[#ffd13d]" />
      <MemberCard progress={progress} name={name} avatar={avatar} className="society-gift mx-auto mt-5 max-w-[350px]" />
      <p className="mx-auto mt-6 max-w-[300px] text-balance text-[16px] font-bold leading-snug">This is your member card. Finish more worlds to raise your rank.</p>
    </Moment>
  );
}

function Unveiled({ progress, vip, name, avatar, onDone }: ShadowPlayer & { onDone: () => void }) {
  return (
    <Moment button="Back to the vault" onDone={onDone}>
      <p className="text-balance font-display text-[34px] font-extrabold leading-tight text-[#ffd13d]">The {BANNER.name} is yours</p>
      <div className="society-gift mt-8">
        <LeagueRow player={{ rank: 1, name, avatar, xp: 120, isMe: true, banner: BANNER, ring: heroRing(progress, vip) }} />
      </div>
      <p className="mx-auto mt-7 max-w-[300px] text-balance text-[17px] font-bold leading-snug">You're wearing it in the Shield Leagues now. Only members can have one.</p>
    </Moment>
  );
}

/* ----- Inside ----- */

function Inside({ progress, vip, today, name, avatar, onOpen, onCrack, onWear, onBack }: ShadowPlayer & { onBack: () => void }) {
  const done = finishedWorlds(progress).length;
  const skipped = WORLDS.filter((w) => w.lessons.every((l) => isPassed(progress, l.id))).length - done;
  const banner = shadowPerkState(progress, vip, BANNER_PERK);
  return (
    <div className="space-y-9 px-4 pb-8 pt-5">
      <div>
        <TopBar onBack={onBack} />
        <MemberCard progress={progress} name={name} avatar={avatar} className="mx-auto mt-5 max-w-[360px] animate-rise-in" />
      </div>

      <SecretMessage today={today} cracked={messageCracked(progress, today)} onTry={onCrack} />

      <section>
        <h2 className="flex items-center gap-2 px-1 font-display text-[22px] font-extrabold">
          {ownsBanner(progress, BANNER, vip) ? (
            "Your banner"
          ) : (
            <>
              {BANNER.name} <VipBadge />
            </>
          )}
        </h2>
        {ownsBanner(progress, BANNER, vip) ? (
          <div className="mt-3">
            <BannerPicker society="shadow" vip={vip} progress={progress} name={name} avatar={avatar} onWear={onWear} />
          </div>
        ) : (
          <>
            <p className="mb-3 px-1 text-[15px] font-bold leading-snug text-[#c3cce6]">
              {banner === "waiting" ? `You finished ${BANNER.need} worlds. Time to see it with your name on it.` : `Finish ${BANNER.need} worlds and this goes behind your name in the Shield Leagues.`}
            </p>
            <LeagueRow player={{ rank: 1, name, avatar, xp: 120, isMe: true, banner: BANNER, ring: heroRing(progress, vip) }} />
            <div className="mt-3.5 flex items-center gap-1.5 px-1" role="img" aria-label={`${Math.min(done, BANNER.need)} of ${BANNER.need} worlds finished`}>
              {Array.from({ length: BANNER.need }, (_, i) => (
                <span key={i} className="world-cell" data-on={i < done} />
              ))}
              <span className="ml-1.5 font-display text-[17px] font-extrabold tabular-nums text-[#ffd45e]">
                {Math.min(done, BANNER.need)}/{BANNER.need}
              </span>
            </div>
            {banner === "waiting" ? (
              <ChunkyButton color="sun" className="mt-4 w-full py-4 text-lg" onClick={() => onOpen(BANNER_PERK)}>
                Unveil my banner
              </ChunkyButton>
            ) : (
              <Link href="/learn" className="btn-chunky mt-4 flex w-full px-5 py-4 text-lg text-[#15294d]" style={{ "--btn": "#ffc93c", "--btn-d": "#c98a00" } as React.CSSProperties}>
                Go to my worlds
              </Link>
            )}
          </>
        )}
      </section>

      <section>
        <h2 className="px-1 font-display text-[22px] font-extrabold">Your way up</h2>
        <p className="mb-4 px-1 text-[15px] font-bold leading-snug text-[#c3cce6]">
          You've finished {done} of {WORLDS.length} worlds.
          {skipped > 0 && ` ${skipped === 1 ? "1 more you tested out of counts" : `${skipped} more you tested out of count`} once you play the lessons.`}
        </p>
        <ShadowPath progress={progress} vip={vip} avatar={avatar} onOpen={onOpen} />
      </section>
    </div>
  );
}
