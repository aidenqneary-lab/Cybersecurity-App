/**
 * The full-screen streak moment. A normal day is white: the flame catches fire and the
 * number goes up. The day a streak hero is earned is orange, with the hero leaping in.
 * Everything is already saved by the time it plays, so closing it early loses nothing.
 */
import * as Dialog from "@radix-ui/react-dialog";
import { ChunkyButton, Confetti } from "@/components/cyber/UI";
import type { Celebration, StreakDay } from "@/lib/dayStreak";
import { prefersReducedMotion } from "@/lib/rive";
import { StreakFlame, StreakHero } from "./StreakArt";
import { StreakLine, StreakWeek } from "./StreakWeek";

const START_MS = 500;

export function StreakScene({
  moment: { count, hero, firstTime },
  days,
  message,
  onEquip,
  onClose,
}: {
  moment: Celebration;
  days: StreakDay[];
  message: string;
  /** Left out when the hero is already being used. */
  onEquip?: () => void;
  onClose: () => void;
}) {
  const first = hero?.name.split(" ")[0];
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          // Focus the screen itself, so its title is read out before the buttons.
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            (e.currentTarget as HTMLElement).focus();
          }}
          className={`streak-scene fixed inset-0 z-50 overflow-y-auto text-center outline-none animate-shop-fade ${hero ? "streak-scene-hero text-white" : "bg-white text-[#15294d]"}`}
        >
          {hero && !prefersReducedMotion() && <Confetti />}
          <div className="relative mx-auto flex min-h-full max-w-[440px] flex-col items-center px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4">
            {hero ? (
              <>
                <div className="flex w-full flex-1 flex-col items-center justify-center">
                  <StreakHero id={hero.id} label={hero.name} className="w-[min(100%,46dvh)]" />
                  <Dialog.Title className="-mt-3 font-display font-extrabold leading-none">
                    <span className="streak-number block text-[clamp(6rem,34vw,9.5rem)] leading-[0.8] tabular-nums">{count}</span>{" "}
                    <span className="streak-rise mt-1 block text-[34px]">day streak</span>
                  </Dialog.Title>
                  <p className="streak-rise mt-4 text-[19px] font-extrabold leading-snug" style={{ animationDelay: "1.35s" }}>
                    {firstTime ? `${hero.name} just joined your team!` : `You did it again! ${first} is so proud of you.`}
                  </p>
                </div>
                <div className="streak-rise mt-6 w-full space-y-3" style={{ animationDelay: "1.6s" }}>
                  {onEquip && (
                    <ChunkyButton color="white" className="w-full text-[17px]" onClick={onEquip}>
                      Play as {first}
                    </ChunkyButton>
                  )}
                  <button
                    onClick={onClose}
                    className="min-h-12 w-full rounded-2xl text-[17px] font-extrabold text-white outline-none focus-visible:ring-4 focus-visible:ring-white"
                  >
                    {onEquip ? "Maybe later" : "Let's go!"}
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex w-full flex-1 flex-col items-center justify-center">
                  <StreakFlame count={count} from={count - 1} igniteAfter={START_MS} className="w-[min(100%,50dvh)]" />
                  <Dialog.Title className="mt-1 font-display text-[36px] font-extrabold leading-none text-[#e86a00]">
                    <span className="sr-only">{count} </span>day streak!
                  </Dialog.Title>
                  <div className="streak-rise mt-6 w-full rounded-3xl border-2 border-[#e4eef0] px-4 pb-4 pt-3">
                    <StreakWeek days={days} />
                    <StreakLine text={message} className="mt-4 border-t-2 border-[#e4eef0] pt-3.5" />
                  </div>
                </div>
                <ChunkyButton color="lime" className="mt-6 w-full text-[17px]" onClick={onClose}>
                  Keep it going!
                </ChunkyButton>
              </>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
