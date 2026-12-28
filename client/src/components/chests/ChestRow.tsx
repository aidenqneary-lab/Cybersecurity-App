/** A treasure chest between two lessons on the Learn page. */
import { useRef, useState } from "react";
import { Lock } from "lucide-react";
import { useNearScreen } from "@/components/shop/ShopArt";
import { usePlayer } from "@/contexts/GameContext";
import { CHEST_EVERY, chestNeedsPractice, chestProgress, chestState, type ChestReward, type ChestSpot, type ChestState, type OpenedChest } from "@/lib/chests";
import { CHARACTERS, type World } from "@/lib/gameData";
import { cn } from "@/lib/utils";
import { ChestArt, TIER_NUMBER, type ChestArtHandle } from "./ChestArt";
import { ChestScene } from "./ChestScene";

const NAMES = { common: "Common chest", rare: "Rare chest", legendary: "Legendary chest" };
const STATE_NUMBER = { locked: 0, ready: 1, opened: 2 };

function rewardText(reward: ChestReward) {
  if (reward.kind === "keys") return `You got ${reward.keys} Cyber Keys`;
  if (reward.kind === "boost") return "You got an XP booster";
  return `${CHARACTERS.find((c) => c.id === reward.heroId)?.name ?? "A new agent"} joined your team`;
}

/** The row itself, the same size as a lesson's. The test page shows it in every state. */
export function ChestCard({
  state,
  opened,
  done = 0,
  verb = "Pass",
  delay = 0,
  onOpen,
}: {
  state: ChestState;
  opened?: OpenedChest;
  /** How many of its lessons are done. */
  done?: number;
  verb?: "Pass" | "Practise";
  delay?: number;
  onOpen: () => void;
}) {
  const [near, live] = useNearScreen<HTMLButtonElement>();
  const art = useRef<ChestArtHandle>(null);
  const left = CHEST_EVERY - done;

  return (
    <button
      ref={near}
      onPointerEnter={() => state !== "ready" && art.current?.poke()}
      onClick={() => (state === "ready" ? onOpen() : art.current?.poke())}
      style={{ animationDelay: `${delay}ms` }}
      className={cn(
        "chest-row relative flex w-full items-center gap-3 rounded-2xl border-2 p-3 text-left animate-rise-in transition-transform duration-150 active:translate-y-[2px]",
        state === "locked" && "border-[#e3e8ee] bg-[#f4f6f8]",
        state === "ready" && "chest-row-ready border-[#ffc93c]",
        state === "opened" && "border-[#cfe9a3] bg-[#f1fae3]",
      )}
    >
      {/* Takes up the same 44px as a lesson's icon; the chest is drawn a little over the edges. */}
      <span className="relative size-11 shrink-0">
        <span className="absolute left-1/2 top-1/2 aspect-[400/340] w-[70px] -translate-x-1/2 -translate-y-1/2">
          {live && (
            <ChestArt
              ref={art}
              art="PathChest"
              inputs={{ state: STATE_NUMBER[state], tier: opened ? TIER_NUMBER[opened.tier] : 0 }}
            />
          )}
        </span>
      </span>

      <span className="min-w-0 flex-1">
        <span className="block font-display font-extrabold leading-tight text-[#15294d]">
          {state === "opened" && opened ? NAMES[opened.tier] : "Treasure chest"}
        </span>
        <span className="block text-[13px] font-bold text-[#5b6b85]">
          {state === "opened" && opened
            ? rewardText(opened.reward)
            : state === "ready"
              ? "Ready to open!"
              : `${verb} ${left} more to open`}
        </span>
      </span>

      <span
        className={cn(
          "flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-extrabold",
          state === "locked" && "bg-[#dce3ea] text-[#5b6b85]",
          state === "ready" && "bg-[#ffc93c] text-[#15294d]",
          state === "opened" && "bg-[#9bd42b] text-[#15294d]",
        )}
      >
        {state === "locked" ? (
          <>
            <Lock size={11} aria-label="Locked" /> {done}/{CHEST_EVERY}
          </>
        ) : state === "ready" ? (
          "Open"
        ) : (
          "Opened"
        )}
      </span>
    </button>
  );
}

export function ChestRow({ world, spot, delay }: { world: World; spot: ChestSpot; delay: number }) {
  const { progress, openChest, startBoost } = usePlayer();
  const [opening, setOpening] = useState(false);

  return (
    <>
      <ChestCard
        // While the big scene plays, the row behind it stays as it was.
        state={opening ? "ready" : chestState(progress, world, spot)}
        opened={progress.chests?.[spot.id]}
        done={chestProgress(progress, world, spot)}
        verb={chestNeedsPractice(progress, world, spot) ? "Practise" : "Pass"}
        delay={delay}
        onOpen={() => setOpening(true)}
      />
      {opening && (
        <ChestScene openChest={() => openChest(spot.id)} startBoost={startBoost} onClose={() => setOpening(false)} />
      )}
    </>
  );
}
