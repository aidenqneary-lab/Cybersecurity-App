/** A member's black card. It leans towards a finger or mouse, and turns gold once every world is finished. */
import { useRef } from "react";
import { WORLDS } from "@/lib/gameData";
import { finishedWorlds, type KidProgress } from "@/lib/gameRules";
import { IMAGE_ASSETS } from "@/lib/imageAssets";
import { prefersReducedMotion } from "@/lib/rive";
import { heroRing } from "@/lib/heroRing";
import { GOLD_CARD_WORLDS, shadowRank } from "@/lib/shadowSociety";
import { cn } from "@/lib/utils";
import { HeroPhoto } from "./HeroPhoto";

const month = (key: string) => new Date(`${key}T12:00:00`).toLocaleDateString("en-GB", { month: "short", year: "numeric" });

export function MemberCard({ progress, name, avatar, className }: { progress: KidProgress; name: string; avatar: string; className?: string }) {
  const card = useRef<HTMLDivElement>(null);
  const worlds = finishedWorlds(progress).length;
  const { codename, joined } = progress.shadowSociety!;
  const lean = (e: React.PointerEvent) => {
    if (prefersReducedMotion() || !card.current) return;
    const r = card.current.getBoundingClientRect();
    card.current.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 18}deg`);
    card.current.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - 0.5) * -14}deg`);
  };
  const rest = () => ["--rx", "--ry"].forEach((v) => card.current?.style.removeProperty(v));
  return (
    <div className={cn("w-full [perspective:900px]", className)} onPointerMove={lean} onPointerLeave={rest} onPointerCancel={rest}>
      <div ref={card} className="member-card" data-gold={worlds >= GOLD_CARD_WORLDS}>
        <span aria-hidden className="member-card-art" style={{ backgroundImage: `url(${IMAGE_ASSETS.bannerShadow})` }} />
        <span aria-hidden className="member-card-shine" />
        <div className="relative flex h-full flex-col justify-between p-4 text-left">
          <div className="flex items-start justify-between">
            <span className="font-display text-[15px] font-extrabold leading-tight">
              Shadow Shield
              <br />
              Society
            </span>
            <img src={IMAGE_ASSETS.shadowEmblem} alt="" className="-mr-1 -mt-1 w-[76px]" />
          </div>
          <div className="flex items-center gap-4 pl-1">
            <HeroPhoto src={avatar} size={56} edge="#ffb20a" ring={heroRing(progress, true)} />
            <span className="min-w-0">
              <span className="member-card-name block font-display text-[clamp(20px,6.4vw,26px)] font-extrabold leading-none">{codename}</span>
              <span className="mt-1.5 block truncate text-[14px] font-extrabold leading-none">{name}</span>
            </span>
          </div>
          <div className="flex items-end justify-between whitespace-nowrap text-[clamp(12px,3.4vw,13px)] font-extrabold leading-tight">
            <span>{shadowRank(progress)}</span>
            <span className="tabular-nums">
              {worlds}/{WORLDS.length} worlds
            </span>
            <span>Since {month(joined)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
