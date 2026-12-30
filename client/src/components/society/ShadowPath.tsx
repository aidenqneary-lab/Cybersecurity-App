/** The Shadow Shield Society's perks, wired together like a circuit that lights up world by world. */
import { Check, Gift as GiftIcon, KeyRound, Lock, Snowflake, Zap } from "lucide-react";
import { ChunkyButton } from "@/components/cyber/UI";
import { BANNERS } from "@/lib/banners";
import { finishedWorlds, type KidProgress } from "@/lib/gameRules";
import { SHADOW_PERKS, isInside, shadowPerkState, type ShadowPerk } from "@/lib/shadowSociety";
import { cn } from "@/lib/utils";
import { HeroPhoto } from "./HeroPhoto";

function PerkArt({ perk, avatar }: { perk: ShadowPerk; avatar: string }) {
  const box = "grid size-14 place-items-center rounded-2xl";
  if (perk.bannerId) {
    const banner = BANNERS.find((b) => b.id === perk.bannerId)!;
    return (
      <span className={cn(box, "border-2 border-[#ffb20a] bg-cover bg-left")} style={{ backgroundImage: `url(${banner.img})` }}>
        <img src={banner.emblem} alt="" className="w-11" />
      </span>
    );
  }
  if (perk.id === "ring") return <HeroPhoto src={avatar} size={42} ring="shadow" className="m-[7px]" />;
  if (perk.id === "gold") return <span className="member-card-gold block h-9 w-14 rounded-lg my-[10px]" />;
  const Icon = perk.gift?.freezes ? Snowflake : perk.gift?.boosts ? Zap : KeyRound;
  return (
    <span className={cn(box, "bg-[#26325f] text-[#ffd45e]")}>
      <Icon size={28} strokeWidth={2.6} />
    </span>
  );
}

export function ShadowPath({ progress, vip, avatar, onOpen }: { progress: KidProgress; vip: boolean; avatar: string; onOpen?: (perk: ShadowPerk) => void }) {
  const inside = isInside(progress, vip);
  const done = inside ? finishedWorlds(progress).length : 0;
  const next = SHADOW_PERKS.find((p) => done < p.worlds);
  return (
    <ol>
      {SHADOW_PERKS.map((perk, i) => {
        const state = shadowPerkState(progress, vip, perk);
        const reached = state !== "locked";
        const to = SHADOW_PERKS[i + 1]?.worlds;
        const fill = to ? Math.min(1, Math.max(0, (done - perk.worlds) / (to - perk.worlds))) : 0;
        const left = perk.worlds - done;
        return (
          <li key={perk.id} className={cn("relative flex gap-3", to && "pb-4")}>
            {to && (
              <span aria-hidden className="absolute bottom-0 left-[23px] top-12 w-1.5 bg-[#26325f]">
                <span className="block w-full bg-[#ffb20a] shadow-[0_0_10px_#ffb20a]" style={{ height: `${fill * 100}%` }} />
              </span>
            )}
            <span className="shadow-node" data-reached={reached}>
              <span>{perk.worlds}</span>
              <span className="sr-only"> {perk.worlds === 1 ? "world" : "worlds"} finished</span>
            </span>
            <div className={cn("flex min-w-0 flex-1 items-start gap-3 rounded-3xl border-2 bg-[#111a38] p-3", state === "waiting" ? "border-[#ffb20a] shadow-[0_0_18px_rgb(255_178_10/0.35)]" : "border-[#26325f]")}>
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-[17px] font-extrabold leading-tight text-white">{perk.title}</h3>
                <p className="mt-0.5 text-[14px] font-bold leading-snug text-[#c3cce6]">{perk.text}</p>
                {state === "waiting" && onOpen && (
                  <ChunkyButton color="sun" className="mt-2.5 px-5 py-2.5 text-[15px]" onClick={() => onOpen(perk)} aria-label={`${perk.bannerId ? "Unveil" : "Open"}: ${perk.title}`}>
                    <GiftIcon size={17} strokeWidth={3} /> {perk.bannerId ? "Unveil" : "Open"}
                  </ChunkyButton>
                )}
                {inside && perk === next && <p className="mt-1.5 text-[14px] font-extrabold text-[#ffd45e]">{left === 1 ? "Just 1 more world!" : `${left} more worlds to go`}</p>}
              </div>
              <span className="relative shrink-0">
                <PerkArt perk={perk} avatar={avatar} />
                {state !== "waiting" && (
                  <span
                    className={cn(
                      "absolute -bottom-1.5 -right-1.5 grid size-6 place-items-center rounded-full border-2 border-[#111a38]",
                      reached ? "bg-[#9bd42b] text-[#15294d]" : "bg-[#56628c] text-white",
                    )}
                  >
                    {reached ? <Check size={14} strokeWidth={4.5} aria-label="Earned" /> : <Lock size={12} strokeWidth={3.5} aria-label="Locked" />}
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
