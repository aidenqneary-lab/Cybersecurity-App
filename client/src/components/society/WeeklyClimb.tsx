/** The High Rankers' weekly climb: three steps of XP, with keys on each. It starts again every Monday. */
import { Check, KeyRound } from "lucide-react";
import { Link } from "wouter";
import { ChunkyButton } from "@/components/cyber/UI";
import type { KidProgress } from "@/lib/gameRules";
import { weeklyClimb } from "@/lib/rankSociety";

export function WeeklyClimb({ progress, today, onClaim }: { progress: KidProgress; today: string; onClaim: () => void }) {
  const { xp, steps, readyKeys } = weeklyClimb(progress, today);
  const next = steps.find((s) => s.state === "ahead");
  return (
    <section className="rank-panel rounded-3xl p-4 text-white">
      <h2 className="font-display text-[22px] font-extrabold leading-tight">This week's climb</h2>
      <p className="mt-1 text-[15px] font-bold leading-snug text-[#b7dcec]">
        {next ? `${next.xp - xp} more XP to the next step. You've earned ${xp} this week.` : `You made it to the top with ${xp} XP. A new climb starts on Monday.`}
      </p>
      <ol className="mt-4 flex items-end gap-2">
        {steps.map((s, i) => {
          const from = i ? steps[i - 1].xp : 0;
          const fill = Math.min(1, Math.max(0, (xp - from) / (s.xp - from)));
          return (
            <li key={s.xp} className="climb-step" data-state={s.state} style={{ height: 78 + i * 30 }}>
              <span aria-hidden className="climb-fill" style={{ height: `${fill * 100}%` }} />
              <span className="relative flex items-center gap-1 font-display text-[19px] font-extrabold leading-none">
                {s.state === "claimed" ? <Check size={20} strokeWidth={4} aria-label="Collected" /> : <KeyRound size={17} strokeWidth={3} aria-label="Cyber Keys" />}
                {s.keys}
              </span>
              <span className="relative mt-1 text-[13px] font-extrabold leading-none">{s.xp} XP</span>
            </li>
          );
        })}
      </ol>
      {readyKeys > 0 ? (
        <ChunkyButton color="sun" className="mt-4 w-full py-3.5 text-[17px]" onClick={onClaim}>
          <KeyRound size={19} strokeWidth={3} /> Collect {readyKeys} keys
        </ChunkyButton>
      ) : (
        next && (
          <Link href="/learn" className="btn-chunky mt-4 flex w-full px-5 py-3.5 text-[17px] text-[#04293c]" style={{ "--btn": "#12ecfb", "--btn-d": "#0b8fa8" } as React.CSSProperties}>
            Earn XP
          </Link>
        )
      )}
    </section>
  );
}
