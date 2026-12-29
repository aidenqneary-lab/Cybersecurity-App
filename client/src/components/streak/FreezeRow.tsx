/** How many streak freezes the player holds, and the button to get another. */
import { Snowflake } from "lucide-react";
import { toast } from "sonner";
import { usePlayer } from "@/contexts/GameContext";
import { ASSETS } from "@/lib/gameData";
import { FREEZE_COST, MAX_FREEZES } from "@/lib/gameRules";

export function FreezeRow() {
  const { progress, buyFreeze } = usePlayer();
  const { freezes } = progress.streak;
  return (
    <div className="flex items-center gap-2 rounded-2xl bg-[#eef8fb] px-3 py-2">
      <Snowflake size={18} className="shrink-0 text-[#3aa0d6]" />
      <p className="flex-1 text-[13px] font-bold leading-snug text-[#3c4a63]">
        Streak freezes:{" "}
        <strong>
          {freezes}/{MAX_FREEZES}
        </strong>
        . A freeze saves your streak if you miss a day.
      </p>
      <button
        disabled={freezes >= MAX_FREEZES}
        onClick={() => {
          const r = buyFreeze();
          if (r.ok) toast.success("Streak freeze ready! ❄️");
          else toast.error("Not yet, Agent!", { description: r.reason });
        }}
        aria-label={`Get a streak freeze for ${FREEZE_COST} Cyber Keys`}
        className="inline-flex shrink-0 items-center gap-1 rounded-full border-2 border-[#bfe0ef] bg-white px-2.5 py-1 text-[13px] font-extrabold text-[#1f5f86] disabled:opacity-50"
      >
        <img src={ASSETS.colKey} alt="" className="h-4 w-4" /> {FREEZE_COST}
      </button>
    </div>
  );
}
