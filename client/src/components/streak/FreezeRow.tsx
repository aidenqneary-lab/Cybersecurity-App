/** One line on the player's streak freezes. It opens the freeze shop. */
import { ChevronRight, Snowflake } from "lucide-react";
import { Link } from "wouter";
import { usePlayer } from "@/contexts/GameContext";
import { FREEZE_COST, MAX_FREEZES, freezeStatus } from "@/lib/gameRules";
import { cn } from "@/lib/utils";

export function FreezeRow() {
  const { progress, today } = usePlayer();
  const { active, ready, slots } = freezeStatus(progress.streak, today);
  const full = ready >= MAX_FREEZES;
  return (
    <Link
      href="/shop/freezes"
      aria-label={full ? "Streak freezes: how they work" : `Get a streak freeze for ${FREEZE_COST} Cyber Keys`}
      className="flex items-center gap-2.5 rounded-2xl bg-[#eef8fb] px-3 py-2.5 outline-none focus-visible:ring-4 focus-visible:ring-[#3aa0d6]"
    >
      <span className="flex shrink-0 gap-1">
        {slots.map((slot, i) => (
          <span key={i} className={cn("grid size-8 place-items-center rounded-lg", slot !== "empty" ? "freeze-cube text-white" : "border-2 border-dashed border-[#a9cfe0] text-[#a9cfe0]", slot === "active" && "freeze-active")}>
            <Snowflake size={18} strokeWidth={3} aria-hidden />
          </span>
        ))}
      </span>
      <span className="flex-1 text-[14px] font-bold leading-snug text-[#3c4a63]">
        {active ? (
          "A freeze is saving your streak right now!"
        ) : ready ? (
          <>
            <strong className="font-extrabold text-[#1f5f86]">{ready === 1 ? "1 freeze" : `${ready} freezes`} ready</strong> to save your streak if you miss a day.
          </>
        ) : (
          "Get a streak freeze, so missing a day won't end your streak."
        )}
      </span>
      {full ? (
        <ChevronRight size={20} strokeWidth={3} className="shrink-0 text-[#1f5f86]" aria-hidden />
      ) : (
        <span className="shrink-0 rounded-full bg-[#1f78c0] px-3.5 py-2 text-[14px] font-extrabold text-white">Get one</span>
      )}
    </Link>
  );
}
