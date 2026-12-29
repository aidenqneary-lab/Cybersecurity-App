/** The Freezes section: get a streak freeze, see the ones you hold, and how they work. */
import { Snowflake } from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";
import { ChunkyButton } from "@/components/cyber/UI";
import { StreakIce } from "@/components/streak/StreakArt";
import { usePlayer } from "@/contexts/GameContext";
import { ASSETS } from "@/lib/gameData";
import { FIRST_PASS_KEYS, FREEZE_COST, MAX_FREEZES, freezeStatus } from "@/lib/gameRules";
import { cn } from "@/lib/utils";

const SLOT = { active: "In use", ready: "Ready", empty: "Empty" };

const STEPS = [
  { title: "Get a freeze", text: `Swap ${FREEZE_COST} Cyber Keys for one. You can hold ${MAX_FREEZES}.` },
  { title: "Miss a day? It works by itself", text: "There's nothing to press. Your streak freezes instead of ending." },
  { title: "Break the ice", text: "Pass a lesson the next day to set your flame free!" },
];

export function Freezes() {
  const { progress, streak, today, keys, buyFreeze } = usePlayer();
  const { active, ready, slots } = freezeStatus(progress.streak, today);
  const short = FREEZE_COST - keys;
  return (
    <div className="text-[#15294d]">
      <section aria-label="Streak freeze" className="freeze-card overflow-hidden rounded-3xl text-center">
        <StreakIce label="A flame frozen safely in ice" className="mx-auto w-[min(46%,170px)]" />
        <div className="bg-white px-4 pb-4 pt-3">
          <h2 className="font-display text-2xl font-extrabold leading-tight">Streak freeze</h2>
          <p className="mt-0.5 text-balance text-[15px] font-bold leading-snug text-[#5b6b85]">Missed a day? A freeze keeps your streak alive.</p>

          {active > 0 && (
            <p className="mt-3 rounded-2xl bg-[#e3f3fc] px-3 py-2.5 text-[15px] font-extrabold leading-snug text-[#1f5f86]">
              A freeze is saving your {streak}-day streak right now. Pass a lesson to break the ice!
            </p>
          )}

          <ul className="mt-3 grid grid-cols-2 gap-3" aria-label="Your freezes">
            {slots.map((slot, i) => (
              <li
                key={`${i}-${slot}`}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-2xl py-3 text-[16px] font-extrabold",
                  slot !== "empty" ? "freeze-cube freeze-pop text-white" : "border-2 border-dashed border-[#a9cfe0] text-[#5b6b85]",
                )}
              >
                <Snowflake size={20} strokeWidth={3} aria-hidden className={slot === "active" ? "freeze-active" : undefined} /> {SLOT[slot]}
              </li>
            ))}
          </ul>

          {ready >= MAX_FREEZES ? (
            <p className="mt-3 rounded-2xl bg-[#eef8df] py-3 text-[16px] font-extrabold text-[#4f7a0c]">You're all set! Your streak is protected.</p>
          ) : short > 0 ? (
            <>
              <p className="mt-3 text-[15px] font-bold leading-snug text-[#5b6b85]">
                A freeze is {FREEZE_COST} keys. You need <strong className="font-extrabold text-[#15294d]">{short} more</strong>. Every new lesson gives you {FIRST_PASS_KEYS} or more!
              </p>
              <Link href="/learn" className="btn-chunky mt-3 block w-full px-5 py-3.5 text-base text-[#15294d]" style={{ "--btn": "#9bd42b", "--btn-d": "#76a716" } as React.CSSProperties}>
                Earn keys in a lesson
              </Link>
            </>
          ) : (
            <ChunkyButton
              color="lime"
              className="mt-3 w-full text-[17px]"
              onClick={() => {
                const r = buyFreeze();
                if (r.ok) toast.success("Streak freeze ready!", { description: "It works by itself if you miss a day." });
                else toast.error("Not yet, Agent!", { description: r.reason });
              }}
            >
              <span className="flex items-center justify-center gap-2">
                Get a freeze <img src={ASSETS.colKey} alt="for" className="size-6" /> {FREEZE_COST}
                <span className="sr-only">Cyber Keys</span>
              </span>
            </ChunkyButton>
          )}
        </div>
      </section>

      <h2 className="mt-7 font-display text-xl font-extrabold">How it works</h2>
      <ol className="mt-3 space-y-3">
        {STEPS.map(({ title, text }, i) => (
          <li key={title} className="flex items-start gap-3 rounded-2xl bg-[#eef8fb] p-3.5">
            <span className="freeze-cube grid size-9 shrink-0 place-items-center rounded-full font-display text-[18px] font-extrabold text-white">{i + 1}</span>
            <span>
              <span className="block text-[16px] font-extrabold leading-snug">{title}</span>
              <span className="block text-[15px] font-bold leading-snug text-[#5b6b85]">{text}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
