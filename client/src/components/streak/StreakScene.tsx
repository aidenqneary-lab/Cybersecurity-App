/**
 * The full-screen streak moment, in up to three steps:
 *  1. ice: only when a freeze saved the day before. A tap breaks the flame out of the ice.
 *  2. build: only on the day a streak hero is earned. The days count up, then it all explodes.
 *  3. show: a normal day is white, with the flame, the number and the week. A hero's day has
 *     the hero leaping out of the fire.
 * Everything is already saved by the time it plays, so closing it early loses nothing.
 */
import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ChunkyButton } from "@/components/cyber/UI";
import type { Celebration, StreakDay } from "@/lib/dayStreak";
import { JOIN_STREAK } from "@/lib/streakSociety";
import { cn } from "@/lib/utils";
import { BigDayBackdrop, StreakFlame, StreakHero, ThawBackdrop } from "./StreakArt";
import { StreakLine, StreakWeek } from "./StreakWeek";

const START_MS = 500;

export function StreakScene({
  moment: { count, hero, firstTime, frozen },
  days,
  message,
  onEquip,
  onRestock,
  onSociety,
  onClose,
}: {
  moment: Celebration;
  days: StreakDay[];
  message: string;
  /** Left out when the hero is already being used. */
  onEquip?: () => void;
  /** Go and get another freeze. */
  onRestock: () => void;
  /** Set on a day that earns something in the Streak Society: go and see it. */
  onSociety?: () => void;
  onClose: () => void;
}) {
  const [step, setStep] = useState<"ice" | "build" | "show">(frozen ? "ice" : hero ? "build" : "show");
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
          className={cn(
            "streak-scene fixed inset-0 z-50 overflow-y-auto text-center outline-none animate-shop-fade",
            step === "ice" ? "bg-[#2456c4] text-white" : hero ? "bg-[#a32c00] text-white" : "bg-white text-[#15294d]",
          )}
        >
          <Dialog.Title className="sr-only">{count}-day streak!</Dialog.Title>
          {step === "ice" && <Ice count={count - 1} frozen={frozen} onBroken={() => setStep(hero ? "build" : "show")} />}
          {step !== "ice" && hero && <BigDayBackdrop id={hero.id} count={count} onBlast={() => setStep("show")} />}
          {step === "show" && (
            <div
              className={cn(
                "relative mx-auto flex min-h-full max-w-[440px] flex-col items-center px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4",
                hero && "streak-quake",
              )}
            >
              {hero ? (
                <>
                  <div className="flex w-full flex-1 flex-col items-center justify-center">
                    <StreakHero id={hero.id} label={hero.name} className="w-[min(100%,46dvh)]" />
                    <p aria-hidden className="-mt-3 font-display font-extrabold leading-none">
                      <span className="streak-number block text-[clamp(6rem,34vw,9.5rem)] leading-[0.8] tabular-nums">{count}</span>
                      <span className="streak-rise streak-ink mt-1 block text-[34px]">day streak</span>
                    </p>
                    <p className="streak-rise streak-ink mt-4 text-[19px] font-extrabold leading-snug" style={{ animationDelay: "1.35s" }}>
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
                      className="min-h-12 w-full rounded-2xl bg-[#5c1500]/75 text-[17px] font-extrabold text-white outline-none focus-visible:ring-4 focus-visible:ring-white"
                    >
                      {onEquip ? "Maybe later" : "Let's go!"}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className={cn("flex w-full flex-1 flex-col items-center justify-center", frozen > 0 && "streak-thawed")}>
                    {/* Out of the ice, the flame is already burning. */}
                    <StreakFlame count={count} from={count - 1} lit={frozen > 0} igniteAfter={frozen ? undefined : START_MS} className="streak-flame w-[min(100%,50dvh)]" />
                    <p aria-hidden className="mt-1 font-display text-[36px] font-extrabold leading-none text-[#e86a00]">
                      day streak!
                    </p>
                    <div className="streak-rise mt-6 w-full rounded-3xl border-2 border-[#e4eef0] px-4 pb-4 pt-3">
                      <StreakWeek days={days} />
                      <StreakLine text={message} className="mt-4 border-t-2 border-[#e4eef0] pt-3.5" />
                    </div>
                  </div>
                  {onSociety && (
                    <ChunkyButton color="sun" className="mt-6 w-full text-[17px]" onClick={onSociety}>
                      {count === JOIN_STREAK ? "Enter the Streak Society" : "Go to the Streak Society"}
                    </ChunkyButton>
                  )}
                  <ChunkyButton color="lime" className={cn("w-full text-[17px]", onSociety ? "mt-4" : "mt-6")} onClick={onClose}>
                    Keep it going!
                  </ChunkyButton>
                  {frozen > 0 && (
                    <button onClick={onRestock} className="mt-2 min-h-12 w-full rounded-2xl text-[17px] font-extrabold text-[#1f5f86] outline-none focus-visible:ring-4 focus-visible:ring-[#3aa0d6]">
                      Get another freeze
                    </button>
                  )}
                </>
              )}
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** The whole screen is the button, so a tap anywhere breaks the ice. */
function Ice({ count, frozen, onBroken }: { count: number; frozen: number; onBroken: () => void }) {
  const [broken, setBroken] = useState(false);
  return (
    <button
      aria-disabled={broken}
      onClick={() => setBroken(true)}
      className="group absolute inset-0 w-full outline-none"
    >
      <ThawBackdrop count={count} broken={broken} onWhite={onBroken} />
      {/* Above and below the ice, whose size follows ThawBackdrop's 2400x2000 artboard. */}
      <span className={cn("transition-opacity duration-200", broken && "opacity-0")}>
        <span className="absolute inset-x-0 bottom-[calc(50%+max(18.7vw,22.4dvh)+26px)] mx-auto block max-w-[400px] px-6 text-balance text-[18px] font-extrabold leading-snug sm:max-w-[600px]">
          {frozen === 1 ? "You missed yesterday, but a streak freeze" : `You missed ${frozen} days, but your streak freezes`} kept your {count}-day streak safe!
        </span>
        <span className="absolute inset-x-0 top-[calc(50%+max(14.3vw,17.2dvh)+14px)] block">
          <span className="streak-tap inline-block rounded-full bg-white px-7 py-3.5 font-display text-[21px] font-extrabold text-[#1a4aa8] group-focus-visible:ring-4 group-focus-visible:ring-[#ffc53a]">
            Tap to break the ice!
          </span>
        </span>
      </span>
    </button>
  );
}
