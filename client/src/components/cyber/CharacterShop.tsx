/**
 * CharacterShop — CyberShield Academy
 * A fun bottom-sheet "shield character" shop that opens when the kid taps their
 * profile picture. Shows rarity, a short fun description, unlock cost
 * (Cyber Keys, or Badges for rare characters), and Owned / Select / Locked states.
 *
 * Brand: teal #17b8c9, lime #9bd42b, navy #15294d, sun #ffc93c. Display font: Baloo 2.
 */
import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { CHARACTERS, RARITY, RARITY_ORDER, ASSETS, type Character, type Rarity } from "@/lib/gameData";
import { usePlayer } from "@/contexts/GameContext";
import { ChunkyButton, Confetti } from "@/components/cyber/UI";
import { Lock, Check, Award, Sparkles, Star, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function CharacterShop({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const { keys, badgeCount, progress, selectCharacter, unlockCharacter } = usePlayer();
  const { selectedCharacter, ownedCharacters } = progress;
  const [burst, setBurst] = useState(false);

  // Group characters by rarity, ordered common -> mythical
  const sections: { rarity: Rarity; title: string; sub: string; items: Character[] }[] =
    RARITY_ORDER.map((rarity) => ({
      rarity,
      title: rarity === "common" ? "Starter Heroes" : `${RARITY[rarity].label} Heroes`,
      sub:
        rarity === "common"
          ? "Free for every agent"
          : rarity === "angelic"
            ? "The rarest heroes of all — only true legends earn these!"
            : rarity === "mythical"
              ? "Incredibly rare — for the most dedicated agents!"
              : "Earn Keys & Badges to claim these",
      items: CHARACTERS.filter((c) => c.rarity === rarity),
    })).filter((s) => s.items.length > 0);

  const handlePrimary = (c: Character) => {
    const isOwned = ownedCharacters.includes(c.id);
    const isSelected = selectedCharacter === c.id;
    if (isSelected) return;

    if (isOwned) {
      selectCharacter(c.id);
      toast.success(`${c.name} equipped!`, { description: "Looking sharp, Agent." });
      return;
    }
    // Try to unlock
    const res = unlockCharacter(c.id);
    if (res.ok) {
      setBurst(true);
      setTimeout(() => setBurst(false), 1600);
      toast.success(`Unlocked ${c.name}! 🎉`, { description: "New character equipped." });
    } else {
      toast.error("Not yet, Agent!", { description: res.reason });
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="shop-sheet rounded-t-[1.8rem] border-t-4 border-[#15294d] bg-[#f4fafb] p-0 max-h-[88dvh] overflow-hidden sm:max-w-[460px] sm:mx-auto"
      >
        {burst && <Confetti />}
        {/* Clear white close button */}
        <button
          onClick={() => onOpenChange(false)}
          aria-label="Close shop"
          className="absolute right-3 top-3 z-30 w-9 h-9 rounded-full bg-black/30 hover:bg-black/45 text-white flex items-center justify-center backdrop-blur-sm active:scale-95 transition"
        >
          <X size={20} strokeWidth={3} />
        </button>
        {/* Header — fixed brand theme */}
        <div
          className="relative px-5 pt-5 pb-4 text-white overflow-hidden"
          style={{ background: "linear-gradient(135deg,#15294d,#0e8a98)" }}
        >
          <SheetHeader className="space-y-1 text-left">
            <div className="flex items-center justify-between gap-3 pr-12">
              <SheetTitle className="font-display font-extrabold text-2xl text-white flex items-center gap-2">
                <Sparkles className="text-[#ffc93c]" size={22} /> Character Shop
              </SheetTitle>
              {/* Wallet — Cyber Keys & Badges, on the title row for clear visibility */}
              <div className="flex gap-2 shrink-0">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 font-extrabold text-sm border border-white/25 shadow-sm">
                  <img src={ASSETS.colKey} alt="Cyber Keys" className="w-4 h-4" />
                  {keys}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 font-extrabold text-sm border border-white/25 shadow-sm">
                  <Award size={15} className="text-[#ffc93c]" aria-label="Badges" />
                  {badgeCount}
                </span>
              </div>
            </div>
            <SheetDescription className="text-white/70 font-bold text-sm">
              Unlock new shield heroes with your Cyber Keys & Badges!
            </SheetDescription>
          </SheetHeader>
        </div>

        {/* Character sections grouped by rarity */}
        <div className="px-4 py-4 overflow-y-auto app-scroll" style={{ maxHeight: "calc(88dvh - 150px)" }}>
          {sections.map((s, i) => (
            <div key={s.rarity} className={i > 0 ? "mt-5" : undefined}>
              <SectionLabel
                icon={
                  s.rarity === "common" ? (
                    <Star size={13} className="text-[#9bd42b] fill-[#9bd42b]" />
                  ) : s.rarity === "angelic" ? (
                    <Sparkles size={13} className="text-[#e0a800] fill-[#ffd24d]" />
                  ) : s.rarity === "mythical" ? (
                    <Sparkles size={13} className="text-[#a01ad6]" />
                  ) : (
                    <Sparkles size={13} className="text-[#ffc93c]" />
                  )
                }
                title={s.title}
                sub={s.sub}
                accent={RARITY[s.rarity].color}
              />
              <div className="grid grid-cols-2 gap-3">
                {s.items.map((c) => (
                  <CharacterCard key={c.id} c={c} onPrimary={handlePrimary} />
                ))}
              </div>
            </div>
          ))}

          <p className="text-center text-[13px] font-bold text-[#6b7a90] mt-5 pb-2">
            More heroes coming soon — keep learning to earn Cyber Keys! 🔑
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );

  // --- inner components (share shop state) ---
  function CharacterCard({
    c,
    onPrimary,
  }: {
    c: Character;
    onPrimary: (c: Character) => void;
  }) {
    const r = RARITY[c.rarity];
    const isOwned = ownedCharacters.includes(c.id);
    const isSelected = selectedCharacter === c.id;
    const isFree = c.cost === 0;
    const isMythical = c.rarity === "mythical";
    const isAngelic = c.rarity === "angelic";
    const isPremium = isMythical || isAngelic;
    const affordable = c.currency === "keys" ? keys >= c.cost : badgeCount >= c.cost;

    return (
      <div
        className={cn(
          "relative rounded-2xl p-3 flex flex-col items-center text-center border-2 transition-transform overflow-hidden",
          isSelected
            ? "border-[#9bd42b]"
            : isAngelic
              ? "border-[#ffcf3a]"
              : isMythical
                ? "border-[#e08bff]"
                : "border-[#e4edf0]",
          isAngelic ? "char-angelic" : isMythical ? "char-mythic" : "bg-white",
        )}
        style={{
          boxShadow: isSelected
            ? "0 4px 0 #76a716"
            : isAngelic
              ? "0 4px 0 #e0a800"
              : isMythical
                ? "0 4px 0 #c46be0"
                : "0 4px 0 #dce7ea",
        }}
      >
        {isPremium && <span className="char-mythic-shine" aria-hidden />}
        <span
          className="absolute left-2 top-2 text-[11px] font-extrabold uppercase tracking-wide px-1.5 py-0.5 rounded-full border"
          style={{ color: r.color, background: r.bg, borderColor: r.border }}
        >
          {r.label}
        </span>

        {isSelected && (
          <span className="absolute right-2 top-2 bg-[#9bd42b] text-[#15294d] rounded-full p-1 shadow">
            <Check size={12} strokeWidth={3.5} />
          </span>
        )}

        <div
          className="mt-4 w-24 h-24 rounded-2xl flex items-center justify-center relative"
          style={{ background: r.bg }}
        >
          <img
            src={c.img}
            alt={c.name}
            className={cn(
              "w-20 h-20 object-contain drop-shadow-[0_4px_5px_rgba(21,41,77,0.18)] transition",
              !isOwned && "grayscale opacity-50",
            )}
          />
          {!isOwned && (
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="bg-[#15294d]/80 text-white rounded-full p-2">
                <Lock size={18} />
              </span>
            </span>
          )}
        </div>

        <h3 className="font-display font-extrabold text-[#15294d] text-sm mt-2 leading-tight">
          {c.name}
        </h3>
        <p className="text-[12px] font-bold text-[#5b6b85] leading-snug mt-1 min-h-[48px]">
          {c.desc}
        </p>

        {isSelected ? (
          <div className="mt-1 w-full py-2 rounded-xl bg-[#eef8df] text-[#5f8a14] font-extrabold text-xs">
            Equipped
          </div>
        ) : isOwned ? (
          <ChunkyButton color="teal" className="mt-1 w-full py-2 text-xs" onClick={() => onPrimary(c)}>
            Select
          </ChunkyButton>
        ) : (
          <ChunkyButton
            color={affordable ? "lime" : "white"}
            className={cn("mt-1 w-full py-2 text-xs", !affordable && "opacity-90")}
            onClick={() => onPrimary(c)}
          >
            {isFree ? (
              <>Free</>
            ) : c.currency === "keys" ? (
              <>
                <img src={ASSETS.colKey} alt="" className="w-4 h-4" /> {c.cost}
              </>
            ) : (
              <>
                <Award size={13} className="text-[#b07700]" /> {c.cost} badges
              </>
            )}
          </ChunkyButton>
        )}
      </div>
    );
  }
}

function SectionLabel({
  icon,
  title,
  sub,
  className,
  accent,
}: {
  icon: React.ReactNode;
  title: string;
  sub: string;
  className?: string;
  accent?: string;
}) {
  return (
    <div className={cn("mb-2 flex items-center gap-2", className)}>
      <span
        className="inline-flex items-center justify-center w-6 h-6 rounded-lg border"
        style={{ background: accent ? `${accent}1a` : "#eef3f5", borderColor: accent ? `${accent}44` : "#dce7ea" }}
      >
        {icon}
      </span>
      <div className="leading-tight">
        <h4 className="font-display font-extrabold text-[#15294d] text-sm">{title}</h4>
        <p className="text-[12px] font-bold text-[#6b7a90] -mt-0.5">{sub}</p>
      </div>
    </div>
  );
}
