/** The banners, shown behind the player's own name, with buttons to wear the ones they have. */
import { Check, Flame, Lock } from "lucide-react";
import { ChunkyButton } from "@/components/cyber/UI";
import { LeagueRow } from "@/components/cyber/LeagueRow";
import { VipBadge } from "@/components/vip/VipBadge";
import { BANNERS, bannerProgress, ownsBanner, wornBanner, type Banner } from "@/lib/banners";
import type { KidProgress } from "@/lib/gameRules";
import { heroRing } from "@/lib/heroRing";
import { ASSETS } from "@/lib/gameData";

interface Props {
  progress: KidProgress;
  vip: boolean;
  name: string;
  avatar: string;
  onWear: (id: string | null) => void;
  /** Buy a banner that costs keys. Only the shop shows those. */
  onBuy?: (banner: Banner) => void;
  /** Only this society's banners. Leave it out for every banner. */
  society?: Banner["source"];
}

/** What a banner still needs, in a few words. */
function howToGet({ source, need }: Banner, reached: boolean, vip: boolean) {
  if (source === "shop") return `${need} Cyber Keys`;
  if (source === "league") return reached ? "Now finish a week in 1st place" : "Finish 1st in the Ultimate League";
  if (source === "streak") return reached ? "Join the Streak Society to get it" : `${need}-day streak`;
  if (source === "rank") return reached ? "Join the High Rankers Society to get it" : `Level ${need}`;
  if (!vip) return "V.I.P agents only";
  return reached ? "Unveil it in the Shadow Shield Society" : `Finish ${need} worlds`;
}

export function BannerPicker({ progress, vip, name, avatar, onWear, onBuy, society }: Props) {
  const worn = wornBanner(progress, vip);
  return (
    <ul className="space-y-4">
      {BANNERS.filter((b) => !society || b.source === society).map((b) => {
        const have = bannerProgress(progress, b);
        const reached = have >= b.need;
        const shadow = b.source === "shadow";
        return (
          <li key={b.id} className="rounded-3xl border-2 border-[#f3dccb] bg-white p-2 pb-3 text-[#15294d]">
            <LeagueRow player={{ rank: 1, name, avatar, xp: 120, isMe: true, banner: b, ring: heroRing(progress, vip) }} />
            <h3 className="mt-3 flex items-center gap-2 px-1 font-display text-[19px] font-extrabold leading-tight">
              {b.name} {shadow && <VipBadge />}
            </h3>
            <p className="px-1 text-[15px] font-bold leading-snug text-[#5b6b85]">{b.desc}</p>
            {worn?.id === b.id ? (
              <div className="mt-3 flex gap-2">
                <p className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#eef8df] py-3 font-extrabold text-[#4f7a0c]">
                  <Check size={18} strokeWidth={4} /> Wearing it
                </p>
                <button onClick={() => onWear(null)} className="min-h-12 rounded-2xl bg-[#eef3f5] px-4 text-[15px] font-extrabold text-[#3c4a63]">
                  Take off
                </button>
              </div>
            ) : ownsBanner(progress, b, vip) ? (
              <ChunkyButton color="lime" className="mt-3 w-full" onClick={() => onWear(b.id)}>
                Wear it
              </ChunkyButton>
            ) : b.source === "shop" && reached && onBuy ? (
              <ChunkyButton color="lime" className="mt-3 w-full" onClick={() => onBuy(b)}>
                Get it <img src={ASSETS.colKey} alt="for" className="size-6" /> {b.need}
                <span className="sr-only">Cyber Keys</span>
              </ChunkyButton>
            ) : (
              <>
                <p className="mt-2 flex items-center justify-between gap-2 px-1 text-[15px] font-extrabold">
                  <span className="flex items-center gap-1.5">
                    {reached && b.source === "streak" ? <Flame size={16} className="shrink-0 fill-[#ff8a00] text-[#ff8a00]" /> : <Lock size={15} strokeWidth={3} className="shrink-0 text-[#a85a00]" />}
                    {howToGet(b, reached, vip)}
                  </span>
                  {!reached && (
                    <span className="shrink-0 tabular-nums text-[#5b6b85]">
                      {b.source === "league" && "League "}
                      {have}/{b.need}
                    </span>
                  )}
                </p>
                <div className="mx-1 mt-1.5 h-3 overflow-hidden rounded-full bg-[#ffe7d1]">
                  <div className="h-full rounded-full bg-[#ff8a00]" style={{ width: `${Math.min(100, have ? Math.max(3, (have / b.need) * 100) : 0)}%` }} />
                </div>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}
