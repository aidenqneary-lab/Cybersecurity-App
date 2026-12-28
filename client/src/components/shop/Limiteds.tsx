/**
 * The Limiteds tab: heroes that are only here for a while, each with a live
 * countdown. The dates are `limited` on the hero in gameData.ts.
 */
import { useEffect, useRef, useState } from "react";
import { CalendarDays, Check, Clock } from "lucide-react";
import { ASSETS, type Character } from "@/lib/gameData";
import { cn } from "@/lib/utils";
import { lookVars, RarityBadge } from "./HeroCard";
import { HeroOnStage, useNearScreen, type ShopArtHandle } from "./ShopArt";

const DAY = 86_400_000;

/** The time now, updated every second. */
function useNow() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

/** "Sunday, February 28 at 11:59 PM" */
const leavesOn = (until: string) => {
  const d = new Date(until);
  const day = d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  return `${day} at ${d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
};

/** Days, hours, minutes and seconds until a limited hero leaves, and the date they go. */
export function TimeLeft({ until, className }: { until: string; className?: string }) {
  const ms = Math.max(0, Date.parse(until) - useNow());
  const s = Math.floor(ms / 1000);
  const parts = [
    { n: Math.floor(s / 86400), label: "days" },
    { n: Math.floor(s / 3600) % 24, label: "hours" },
    { n: Math.floor(s / 60) % 60, label: "mins" },
    { n: s % 60, label: "secs" },
  ];
  return (
    <div className={cn("rounded-2xl bg-[var(--soft)] px-3 py-2.5 text-[#15294d]", className)}>
      <p className="flex items-center justify-center gap-1.5 text-[14px] font-extrabold text-[var(--ink)]">
        <Clock size={15} strokeWidth={3} /> {ms > 0 && ms < DAY ? "Last day! Leaving in" : "Leaving in"}
      </p>
      <div role="timer" aria-label={`${parts[0].n} days, ${parts[1].n} hours and ${parts[2].n} minutes left`} className="mt-1.5 grid grid-cols-4 gap-1.5">
        {parts.map(({ n, label }) => (
          <span key={label} aria-hidden className="rounded-xl bg-white py-1.5 text-center">
            <span className="block font-display text-[22px] font-extrabold leading-none tabular-nums">{String(n).padStart(2, "0")}</span>
            <span className="block text-[12px] font-bold text-[#5b6b85]">{label}</span>
          </span>
        ))}
      </div>
      <p className="mt-2 text-balance text-center text-[13px] font-bold leading-snug">
        <CalendarDays size={14} strokeWidth={2.6} className="mr-1.5 inline-block align-[-2px]" />
        Here until {leavesOn(until)}
      </p>
    </div>
  );
}

export function Limiteds({
  heroes,
  isOwned,
  equippedId,
  onOpen,
}: {
  heroes: Character[];
  isOwned: (c: Character) => boolean;
  equippedId: string;
  onOpen: (c: Character) => void;
}) {
  return (
    <>
      <p className="text-balance text-center text-[15px] font-bold leading-snug text-[#5b6b85]">
        These heroes are only visiting! Get one before the time runs out and it's yours to keep.
      </p>
      <div className="mt-4 space-y-4">
        {heroes.map((c, i) => (
          <LimitedCard key={c.id} hero={c} owned={isOwned(c)} equipped={equippedId === c.id} delay={i * 80} onOpen={() => onOpen(c)} />
        ))}
      </div>
    </>
  );
}

function LimitedCard({ hero, owned, equipped, delay, onOpen }: { hero: Character; owned: boolean; equipped: boolean; delay: number; onOpen: () => void }) {
  const [box, near] = useNearScreen<HTMLElement>();
  const art = useRef<ShopArtHandle>(null);
  const price = hero.unlock?.keys;
  return (
    <article
      ref={box}
      onPointerEnter={() => art.current?.fire("poke")}
      data-rarity={hero.rarity}
      data-live={near}
      style={{ ...lookVars(hero.rarity), animationDelay: `${delay}ms` }}
      className="mystery-card relative animate-rise-in rounded-3xl p-1.5 text-[#15294d]"
    >
      <div className="flex items-center">
        <div className="w-[46%] shrink-0 overflow-hidden rounded-[1.15rem]">
          <HeroOnStage hero={hero} live={near} artRef={art} />
        </div>
        <div className="min-w-0 flex-1 px-3 py-2">
          <RarityBadge rarity={hero.rarity} />
          <h2 className="mt-1 font-display text-[21px] font-extrabold leading-tight">{hero.name}</h2>
          <p className="mt-1 text-[13px] font-bold leading-snug text-[#5b6b85]">{hero.desc}</p>
          {owned ? (
            <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl bg-[#eef8df] px-3.5 py-2 text-[15px] font-extrabold text-[#4f7a0c]">
              <Check size={16} strokeWidth={4} /> {equipped ? "Equipped" : "Yours"}
            </p>
          ) : (
            <p className="hero-card-cta mt-2.5 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[16px] font-extrabold tabular-nums">
              {price ? (
                <>
                  <img src={ASSETS.colKey} alt="Cyber Keys" className="size-5 object-contain" /> {price.toLocaleString("en-US")}
                </>
              ) : (
                "Free!"
              )}
            </p>
          )}
        </div>
      </div>
      <TimeLeft until={hero.limited!.until} className="mt-1.5 rounded-[1.15rem]" />
      <button onClick={onOpen} aria-label={`See ${hero.name}`} className="hero-card-open" />
    </article>
  );
}
