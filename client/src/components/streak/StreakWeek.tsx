/** The last 7 days as a row of ticks, and the line of text that goes with it. */
import { Check, Snowflake } from "lucide-react";
import { dayName, type StreakDay } from "@/lib/dayStreak";
import { cn } from "@/lib/utils";

const STATE: Record<StreakDay["state"], { label: string; dot: string }> = {
  done: { label: "played", dot: "bg-[#ff8a00] text-white" },
  frozen: { label: "saved by a freeze", dot: "freeze-cube text-white" },
  missed: { label: "not played", dot: "bg-[#e6edf0]" },
  open: { label: "not played yet today", dot: "border-[3px] border-dashed border-[#ffb27a] bg-white" },
};

export function StreakWeek({ days, className }: { days: StreakDay[]; className?: string }) {
  return (
    <ol className={cn("flex justify-between", className)} aria-label="Your last 7 days">
      {days.map(({ date, state }, i) => {
        const today = i === days.length - 1;
        return (
          <li key={date} className="flex flex-col items-center gap-1.5">
            <span className={cn("text-[15px] font-extrabold", today ? "text-[#c24e00]" : "text-[#5b6b85]")}>{dayName(date)}</span>
            <span className={cn("grid size-[min(2.25rem,10vw)] place-items-center rounded-full", STATE[state].dot, today && state === "done" && "streak-tick", state === "frozen" && "streak-frost")}>
              {state === "done" && <Check size={21} strokeWidth={4.5} aria-hidden />}
              {state === "frozen" && <Snowflake size={20} strokeWidth={3} aria-hidden />}
              <span className="sr-only">{STATE[state].label}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Colours the words between *stars*. */
export function StreakLine({ text, className }: { text: string; className?: string }) {
  return (
    <p className={cn("text-[17px] font-bold leading-snug text-[#5b6b85]", className)}>
      {text.split("*").map((part, i) =>
        i % 2 ? (
          <strong key={i} className="font-extrabold text-[#c24e00]">
            {part}
          </strong>
        ) : (
          part
        ),
      )}
    </p>
  );
}
