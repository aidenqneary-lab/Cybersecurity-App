/**
 * XP boosters: a countdown while one is running, or a potion to tap when some are
 * saved up. Nothing at all otherwise. `wide` is the full-width strip on Home.
 */
import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { toast } from "sonner";
import { ChunkyButton } from "@/components/cyber/UI";
import { usePlayer } from "@/contexts/GameContext";
import { BOOST_MINUTES, boostLeft, clock } from "@/lib/chests";
import { ASSETS } from "@/lib/gameData";
import { cn } from "@/lib/utils";
import { ChestArt } from "./ChestArt";

export function BoosterPill({ wide = false }: { wide?: boolean }) {
  const { progress, startBoost } = usePlayer();
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const saved = progress.boosts ?? 0;
  const left = boostLeft(progress, now);
  const running = left > 0;

  useEffect(() => {
    setNow(Date.now());
    if (!progress.boostUntil || progress.boostUntil <= Date.now()) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [progress.boostUntil]);

  if (!running && !saved) return null;

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        aria-label={running ? `Double XP is on, ${clock(left)} left` : `${saved} XP booster${saved === 1 ? "" : "s"} saved`}
        className={cn(
          "flex items-center border-2 font-extrabold tabular-nums active:translate-y-[2px]",
          wide ? "w-full gap-2.5 rounded-2xl px-3 py-2 text-left text-[15px]" : "gap-1 rounded-full py-1.5 pl-2 pr-2.5 text-sm",
          running
            ? "border-[#ffc93c] bg-[#fff4cf] text-[#8a5a00] shadow-[0_2px_0_#eec04a]"
            : "border-[#dce7ea] bg-white text-[#0e7fb0] shadow-[0_2px_0_#dce7ea]",
        )}
      >
        <img src={ASSETS.xpPotion} alt="" className={cn("-my-1 object-contain", wide ? "h-9 w-7" : "h-6 w-5")} />
        {!wide ? (
          running ? clock(left) : saved
        ) : (
          <>
            <span className="flex-1">
              {running ? "Double XP is on!" : saved === 1 ? "XP booster ready" : `${saved} XP boosters ready`}
            </span>
            <span className={cn("rounded-full px-3 py-1 text-[14px]", running ? "bg-[#ffc93c] text-[#15294d]" : "bg-[#e0f4fd]")}>
              {running ? clock(left) : "Use"}
            </span>
          </>
        )}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#0a1734]/70 animate-shop-fade" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-1/2 z-50 max-h-[94dvh] w-[calc(100%-2.5rem)] max-w-[360px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[2rem] bg-white p-6 text-center text-[#15294d] outline-none"
        >
          <div className="mx-auto aspect-[440/600] h-[min(210px,34dvh)]">
            <ChestArt art="Potion" />
          </div>
          <Dialog.Title className="mt-2 font-display text-2xl font-extrabold leading-tight">
            {running ? "Double XP is on!" : "XP booster"}
          </Dialog.Title>
          <p className="mt-1 text-[15px] font-bold leading-snug text-[#5b6b85]">
            {running
              ? `${clock(left)} left. Lessons you start before it runs out still count.`
              : `Double XP on every lesson for ${BOOST_MINUTES} minutes. It starts right away, even if you leave the app.`}
          </p>
          {saved > 0 && (
            <ChunkyButton
              color="sun"
              className="mt-5 w-full"
              onClick={() => {
                startBoost();
                if (!running) toast.success(`Double XP is on for ${BOOST_MINUTES} minutes. Go, go, go!`);
                setOpen(false);
              }}
            >
              {running ? `Add ${BOOST_MINUTES} more minutes` : "Start double XP"}
            </ChunkyButton>
          )}
          <p className="mt-3 text-[13px] font-bold text-[#5b6b85]">
            {saved > 0 ? `You have ${saved} saved.` : "Find more in treasure chests."}
          </p>
          <ChunkyButton color="white" className="mt-3 w-full" onClick={() => setOpen(false)}>
            {running ? "Close" : "Not now"}
          </ChunkyButton>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
