/** The High Rankers tower, roof first: a perk on each floor, and the player standing on their own level. */
import { Check, Gift as GiftIcon, IdCard, KeyRound, Lock, Snowflake, Zap } from "lucide-react";
import { ChunkyButton } from "@/components/cyber/UI";
import { BANNERS } from "@/lib/banners";
import { levelFromXp } from "@/lib/gameData";
import type { KidProgress } from "@/lib/gameRules";
import type { HeroRing } from "@/lib/heroRing";
import { RANK_HERO, RANK_PERKS, rankPerkState, type RankPerk } from "@/lib/rankSociety";
import { cn } from "@/lib/utils";
import { HeroPhoto } from "./HeroPhoto";

const FLOORS = [...RANK_PERKS].reverse();

function PerkArt({ perk, avatar }: { perk: RankPerk; avatar: string }) {
  const box = "grid size-14 place-items-center rounded-xl";
  if (perk.bannerId) {
    const banner = BANNERS.find((b) => b.id === perk.bannerId)!;
    return <span className={cn(box, "border-2 border-[#12ecfb] bg-cover bg-[position:68%_50%]")} style={{ backgroundImage: `url(${banner.img})` }} />;
  }
  if (perk.id === "ring") return <HeroPhoto src={avatar} size={42} ring="neon" className="m-[7px]" />;
  const Icon = perk.id === "title" ? IdCard : perk.gift?.freezes ? Snowflake : perk.gift?.keys ? KeyRound : Zap;
  return (
    <span className={cn(box, "bg-[#0b4a68] text-[#8ff4ff]")}>
      <Icon size={28} strokeWidth={2.6} />
    </span>
  );
}

interface Props {
  progress: KidProgress;
  avatar: string;
  ring?: HeroRing;
  /** Open a gift, or meet the hero on the roof. */
  onOpen?: (perk: RankPerk) => void;
}

export function Tower({ progress, avatar, ring, onOpen }: Props) {
  const { level } = levelFromXp(progress.xp);
  const next = RANK_PERKS.find((p) => level < p.level);
  // The player's place is just above the highest floor they have reached.
  const below = FLOORS.findIndex((p) => p.level <= level);
  const me = (
    <li key="me" className="relative flex items-center gap-3 pb-4">
      <span aria-hidden className="tower-shaft" data-lit={below >= 0} />
      <span className="grid w-[52px] shrink-0 place-items-center">
        <HeroPhoto src={avatar} size={48} edge="#12ecfb" ring={ring} />
      </span>
      <p className="tower-me">
        You're on level {level}
        {next && <span className="block text-[14px] font-bold leading-snug">{next.level - level === 1 ? "1 more level" : `${next.level - level} more levels`} to the next prize</span>}
      </p>
    </li>
  );
  return (
    <ol>
      {FLOORS.map((perk, i) => {
        const state = rankPerkState(progress, perk);
        const reached = state !== "locked";
        const roof = i === 0;
        const last = i === FLOORS.length - 1;
        const floor = (
          <li key={perk.id} className={cn("relative flex gap-3", (!last || below < 0) && "pb-4")}>
            {(!last || below < 0) && <span aria-hidden className="tower-shaft" data-lit={level >= perk.level} />}
            <span className="tower-floor" data-reached={level >= perk.level}>
              {perk.level}
              <span className="sr-only"> is the level for</span>
            </span>
            <div className="tower-room" data-state={state} data-roof={roof}>
              {roof && <img src={RANK_HERO.img} alt="" className={cn("tower-hero", !reached && "brightness-[0.35] saturate-50")} />}
              <div className={cn("min-w-0 flex-1", roof && "pr-[39%]")}>
                <h3 className="font-display text-[17px] font-extrabold leading-tight text-white">{perk.title}</h3>
                <p className="mt-0.5 text-[14px] font-bold leading-snug text-[#b7dcec]">{perk.text}</p>
                {state === "waiting" && onOpen && (
                  <ChunkyButton color="sun" className="mt-2.5 px-5 py-2.5 text-[15px]" onClick={() => onOpen(perk)} aria-label={perk.heroId ? `Meet ${perk.title}` : `Open: ${perk.title}`}>
                    <GiftIcon size={17} strokeWidth={3} /> {perk.heroId ? "Meet Zenith" : "Open"}
                  </ChunkyButton>
                )}
              </div>
              {!roof && (
                <span className="relative shrink-0">
                  <PerkArt perk={perk} avatar={avatar} />
                  {state !== "waiting" && <Mark reached={reached} />}
                </span>
              )}
              {roof && state !== "waiting" && (
                <span className="absolute right-4 top-9">
                  <Mark reached={reached} />
                </span>
              )}
            </div>
          </li>
        );
        return i === below ? [me, floor] : floor;
      })}
      {below < 0 && me}
    </ol>
  );
}

function Mark({ reached }: { reached: boolean }) {
  return (
    <span
      className={cn(
        "absolute -bottom-1.5 -right-1.5 grid size-6 place-items-center rounded-full border-2 border-[#04293c]",
        reached ? "bg-[#9bd42b] text-[#15294d]" : "bg-[#4a7590] text-white",
      )}
    >
      {reached ? <Check size={14} strokeWidth={4.5} aria-label="Earned" /> : <Lock size={12} strokeWidth={3.5} aria-label="Locked" />}
    </span>
  );
}
