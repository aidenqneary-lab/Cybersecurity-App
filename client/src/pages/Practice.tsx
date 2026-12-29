/**
 * Smart Practice (V.I.P): shows which questions were picked and why, runs them, then
 * shows how each topic moved. What gets picked is decided in smartPractice.ts.
 */
import { useMemo, useState } from "react";
import { useLocation, useParams } from "wouter";
import { Clock, RotateCcw, Target, type LucideIcon } from "lucide-react";
import { QuizRunner } from "@/components/cyber/QuizRunner";
import { ChunkyButton, Confetti, PhoneShell } from "@/components/cyber/UI";
import { VipGate, VipPage } from "@/components/vip/VipGate";
import { usePlayer } from "@/contexts/GameContext";
import { ASSETS } from "@/lib/gameData";
import { findLesson } from "@/lib/gameRules";
import { PRACTICE_DAILY_XP, canPractise, pickPractice, topicStrength, type PracticeOutcome, type SmartQuestion, type Why } from "@/lib/smartPractice";
import { VIP_HERO, VIP_XP } from "@/lib/vip";
import { cn } from "@/lib/utils";

const WHY: Record<Why, { icon: LucideIcon; plan: string; note: string }> = {
  missed: { icon: RotateCcw, plan: "you missed before", note: "You missed this one before" },
  weak: { icon: Target, plan: "from topics you're working on", note: "From a topic you're working on" },
  fresh: { icon: Clock, plan: "from a while ago, so you don't forget", note: "Still remember this one?" },
};

export default function Practice() {
  const { topic } = useParams<{ topic?: string }>();
  const [, navigate] = useLocation();
  const { progress, vip, today, finishPractice } = usePlayer();
  const only = topic ? findLesson(topic)?.lesson : undefined;
  const [round, setRound] = useState(0);
  // Picked again for each round, but not while playing one.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const picked = useMemo<SmartQuestion[]>(() => pickPractice(progress, only?.id), [only?.id, round]);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [result, setResult] = useState<PracticeOutcome | null>(null);

  if (!vip) return <VipGate title="Smart Practice" text="Ten questions picked just for you: ones you missed, your weak spots and ones you might forget." />;

  if (!canPractise(progress) || !picked.length)
    return (
      <VipPage>
        <div className="flex flex-[1_0_auto] flex-col items-center justify-center text-center">
          <img src={ASSETS.mascotThink} alt="" className="size-36" />
          <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight">Nothing to practise yet</h1>
          <p className="mt-2 max-w-[290px] text-balance text-[16px] font-bold text-white/85">
            Play a lesson or two first. Then I'll know what to pick for you.
          </p>
        </div>
        <ChunkyButton color="sun" className="w-full shrink-0 py-4 text-lg" onClick={() => navigate("/learn")}>
          Go to lessons
        </ChunkyButton>
      </VipPage>
    );

  if (result)
    return (
      <Results
        result={result}
        onAgain={() => {
          setResult(null);
          setStartedAt(null);
          setRound((r) => r + 1);
        }}
      />
    );

  if (startedAt !== null)
    return (
      <PhoneShell>
        <div className="absolute inset-0 bg-[#f4fafb]" />
        <QuizRunner
          questions={picked.map((s) => s.question)}
          notes={Object.fromEntries(picked.map((s) => [s.question.key, WHY[s.why].note]))}
          perRight={VIP_XP}
          rematch
          onExit={() => setStartedAt(null)}
          onFinish={(answers) => setResult(finishPractice(answers, Math.min(1800, Math.round((Date.now() - startedAt) / 1000))))}
        />
      </PhoneShell>
    );

  const topics = topicStrength(progress).slice(0, 4);
  return (
    <VipPage>
      <div className="flex flex-[1_0_auto] flex-col items-center text-center">
        <img src={VIP_HERO.img} alt="" className="h-[min(12rem,24dvh)] shrink-0 object-contain animate-bob" />
        <h1 className="mt-2 font-display text-3xl font-extrabold leading-tight">Smart Practice</h1>
        <p className="mt-1 text-[16px] font-bold text-white/85">
          {picked.length} question{picked.length === 1 ? "" : "s"} {only ? `on ${only.topic}` : "picked for you"}
        </p>

        <ul className="mt-4 w-full max-w-sm space-y-2 text-left">
          {(Object.keys(WHY) as Why[]).map((why) => {
            const { icon: Icon, plan } = WHY[why];
            const n = picked.filter((s) => s.why === why).length;
            return (
              n > 0 && (
                <li key={why} className="flex items-center gap-3 rounded-2xl bg-white/12 px-4 py-2.5 text-[15px] font-bold leading-snug">
                  <Icon size={21} strokeWidth={2.8} className="shrink-0 text-[#ffd45e]" />
                  <span>
                    <strong className="font-extrabold">{n}</strong> {plan}
                  </span>
                </li>
              )
            );
          })}
        </ul>

        {topics.length > 1 && (
          <nav aria-label="What to practise" className="mt-5 w-full max-w-sm">
            <p className="text-[15px] font-extrabold">Or pick a topic</p>
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              {[{ id: "", label: "Mix it up" }, ...topics.map((t) => ({ id: t.lesson.id, label: t.lesson.topic }))].map(({ id, label }) => {
                const on = id === (only?.id ?? "");
                return (
                  <button
                    key={id}
                    aria-pressed={on}
                    onClick={() => navigate(id ? `/practice/${id}` : "/practice", { replace: true })}
                    className={cn("min-h-11 rounded-full px-4 text-[14px] font-extrabold", on ? "bg-[#ffc93c] text-[#3a2000]" : "bg-white/12 text-white")}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </div>

      <p className="mb-3 mt-5 shrink-0 text-center text-[15px] font-bold leading-snug text-white/85">
        Questions you miss come back at the end.
        <br />
        {progress.practisedOn === today ? `+${VIP_XP} XP for every right answer` : `+${PRACTICE_DAILY_XP} XP today, and +${VIP_XP} for every right answer`}
      </p>
      <ChunkyButton color="sun" className="w-full shrink-0 py-4 text-lg" onClick={() => setStartedAt(Date.now())}>
        Start
      </ChunkyButton>
    </VipPage>
  );
}

function Results({ result, onAgain }: { result: PracticeOutcome; onAgain: () => void }) {
  const [, navigate] = useLocation();
  const { correct, total, xp, boosted, fixed, comebacks, topics } = result;
  const extras = [
    fixed > 0 && `${fixed} cleared from Review`,
    comebacks > 0 && `${comebacks} right on the second try`,
    boosted && "Daily XP doubled",
  ].filter(Boolean);
  return (
    <VipPage onBack={() => navigate("/home")}>
      {correct > 0 && <Confetti />}
      <div className="flex flex-[1_0_auto] flex-col items-center text-center">
        <img src={correct * 2 >= total ? VIP_HERO.img : ASSETS.mascotThink} alt="" className="h-[min(11rem,22dvh)] shrink-0 object-contain animate-pop-in" />
        <h1 className="mt-2 font-display text-3xl font-extrabold leading-tight">Practice done!</h1>
        <div className="mt-4 grid w-full max-w-sm grid-cols-2 gap-3">
          <Score value={`${correct}/${total}`} label="right first time" />
          <Score value={`+${xp}`} label="XP" />
        </div>
        {extras.length > 0 && <p className="mt-3 text-[15px] font-bold text-white/85">{extras.join(" · ")}</p>}

        <section className="mt-5 w-full max-w-sm rounded-3xl bg-white p-4 text-left text-[#15294d]">
          <h2 className="font-display text-[17px] font-extrabold">How your topics moved</h2>
          <ul className="mt-2 space-y-3">
            {topics.slice(0, 5).map(({ lesson, before, after }) => (
              <li key={lesson.id}>
                <span className="flex items-baseline justify-between gap-2 text-[15px] font-extrabold">
                  {lesson.topic}
                  <span className="shrink-0 tabular-nums">
                    {before !== null && before !== after && <span className="font-bold text-[#5b6b85]">{before}% to </span>}
                    {after}%
                  </span>
                </span>
                <span className="mt-1 block h-2.5 overflow-hidden rounded-full bg-[#e4eef0]">
                  <span className="block h-full rounded-full bg-[#0099ad]" style={{ width: `${after}%` }} />
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div className="mt-5 grid shrink-0 grid-cols-2 gap-3">
        <ChunkyButton color="white" className="px-2 py-4" onClick={() => navigate("/stats")}>
          My live stats
        </ChunkyButton>
        <ChunkyButton color="sun" className="px-2 py-4" onClick={onAgain}>
          Go again
        </ChunkyButton>
      </div>
    </VipPage>
  );
}

function Score({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl bg-white/12 py-3">
      <p className="font-display text-3xl font-extrabold leading-none">{value}</p>
      <p className="mt-1 text-[14px] font-bold text-white/85">{label}</p>
    </div>
  );
}
