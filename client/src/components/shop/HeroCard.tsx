/**
 * A hero as a trading card. The rarer the hero, the wilder the card: the frame,
 * shine and idle move all come from `.hero-card[data-rarity]` in index.css, and
 * the stage behind the hero is a Rive artboard (ShopArt).
 */
import { useRef, type PointerEvent } from "react";
import { Award, Check, Crown, Flame, Gem, Star } from "lucide-react";
import { ASSETS, COLLECTIBLES, RARITY, type Character } from "@/lib/gameData";
import type { HeroRequirement } from "@/lib/gameRules";
import { cn } from "@/lib/utils";
import { HeroOnStage, RARITY_LOOK, useNearScreen, type ShopArtHandle } from "./ShopArt";

/** The rarity's colours for index.css: --tint is bright, --soft pale, --ink dark enough for text on white. */
export const lookVars = (rarity: Character["rarity"]) => {
  const { bg, color } = RARITY[rarity];
  return { "--tint": RARITY_LOOK[rarity].tint, "--soft": bg, "--ink": color } as React.CSSProperties;
};

/** The hero's rarity in a pill. Limited gets its own shiny green one, V.I.P a gold one. */
export function RarityBadge({ rarity, className }: { rarity: Character["rarity"]; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide",
        rarity === "limited" ? "limited-badge" : rarity === "vip" ? "vip-badge" : "bg-white/95 text-[var(--ink)]",
        className,
      )}
    >
      {rarity === "limited" && <Gem size="1.15em" strokeWidth={2.8} aria-hidden />}
      {rarity === "vip" && <Crown size="1.15em" strokeWidth={2.8} aria-hidden />}
      {RARITY[rarity].label}
    </span>
  );
}

export function ReqIcon({ req, size }: { req: HeroRequirement; size: number }) {
  if (req.kind === "level") return <Star size={size} className="fill-[#76a716] text-[#76a716]" />;
  if (req.kind === "badges") return <Award size={size} className="text-[#b07700]" />;
  if (req.kind === "streak") return <Flame size={size} className="fill-[#ff7a59] text-[#ff7a59]" />;
  const img = req.kind === "keys" ? ASSETS.colKey : COLLECTIBLES.find((c) => c.id === req.id)?.img;
  return <img src={img} alt="" style={{ width: size + 2, height: size + 2 }} className="object-contain" />;
}

const SHORT: Record<HeroRequirement["kind"], (r: HeroRequirement) => string> = {
  keys: (r) => `${r.need}`,
  level: (r) => `Lv ${r.need}`,
  badges: (r) => `${r.need}`,
  streak: (r) => `${r.need} days`,
  collectible: () => "",
};

export function HeroCard({
  hero,
  requirements,
  owned,
  equipped,
  delay = 0,
  onOpen,
  onEquip,
}: {
  hero: Character;
  requirements: HeroRequirement[];
  owned: boolean;
  equipped: boolean;
  delay?: number;
  onOpen: () => void;
  onEquip: () => void;
}) {
  const [card, near] = useNearScreen<HTMLElement>();
  const art = useRef<ShopArtHandle>(null);
  const ready = !owned && requirements.every((r) => r.met);

  // With a mouse, the card leans toward the pointer.
  const lean = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--lean-y", `${((e.clientX - box.left) / box.width - 0.5) * 16}deg`);
    e.currentTarget.style.setProperty("--lean-x", `${(0.5 - (e.clientY - box.top) / box.height) * 12}deg`);
  };
  const rest = (e: PointerEvent<HTMLElement>) => {
    e.currentTarget.style.removeProperty("--lean-y");
    e.currentTarget.style.removeProperty("--lean-x");
  };

  return (
    <article
      ref={card}
      data-rarity={hero.rarity}
      data-live={near}
      onPointerEnter={() => art.current?.fire("poke")}
      onPointerMove={lean}
      onPointerLeave={rest}
      className="hero-card animate-rise-in"
      style={{ ...lookVars(hero.rarity), animationDelay: `${delay}ms` }}
    >
      <div className="hero-card-lean">
        <span aria-hidden className="hero-card-frame" />
        <div className="hero-card-face">
          <HeroOnStage hero={hero} live={near} artRef={art} />
          <span aria-hidden className="hero-card-shine" />

          <span className="absolute left-2 top-2 flex">
            <RarityBadge rarity={hero.rarity} />
          </span>
          {hero.isNew && !owned && (
            <span className="absolute right-2 top-2 rounded-full bg-[#ff4d6d] px-2 py-0.5 text-[11px] font-extrabold uppercase text-white">New</span>
          )}
          {equipped && (
            <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-[#9bd42b] text-[#15294d]">
              <Check size={15} strokeWidth={4} />
            </span>
          )}

          <div className="relative flex flex-1 flex-col px-2.5 pb-2.5 pt-2 text-center">
            <h3 className="flex-1 font-display text-[15px] font-extrabold leading-tight text-[#15294d]">{hero.name}</h3>

            {owned ? (
              <div
                className={cn(
                  "mt-2 rounded-xl py-2 text-[13px] font-extrabold",
                  equipped ? "bg-[#eef8df] text-[#4f7a0c]" : "relative z-20",
                )}
              >
                {equipped ? (
                  "Equipped"
                ) : (
                  <button onClick={onEquip} className="hero-card-cta absolute inset-0 rounded-xl" aria-label={`Equip ${hero.name}`}>
                    Equip
                  </button>
                )}
                {!equipped && <span aria-hidden>&nbsp;</span>}
              </div>
            ) : ready ? (
              <div className="hero-card-cta mt-2 flex items-center justify-center gap-1.5 rounded-xl py-2 text-[13px] font-extrabold">
                Unlock
                {requirements
                  .filter((r) => r.kind === "keys")
                  .map((r) => (
                    <span key="keys" className="flex items-center gap-0.5">
                      <ReqIcon req={r} size={14} /> {r.need}
                    </span>
                  ))}
              </div>
            ) : (
              <ul className="mt-2 flex min-h-9 flex-wrap items-center justify-center gap-1" aria-label="What you need">
                {requirements.map((r) => (
                  <li
                    key={r.label}
                    aria-label={`${r.label}${r.met ? ", done" : ""}`}
                    className={cn(
                      "flex h-7 items-center gap-1 rounded-lg px-1.5 text-[12px] font-extrabold",
                      r.met ? "bg-[#eef8df] text-[#4f7a0c]" : "bg-[#eef3f5] text-[#15294d]",
                    )}
                  >
                    <ReqIcon req={r} size={14} />
                    {SHORT[r.kind](r)}
                    {r.met && <Check size={12} strokeWidth={4} />}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
      <button onClick={onOpen} aria-label={`See ${hero.name}`} className="hero-card-open" />
    </article>
  );
}
