/**
 * Review — replays questions the kid got wrong before. Each one answered correctly
 * leaves the review list and earns a small XP bonus.
 */
import { useState } from "react";
import { Redirect, useLocation } from "wouter";
import { ASSETS } from "@/lib/gameData";
import { REVIEW_XP_PER_FIX, reviewQuestions } from "@/lib/gameRules";
import { PhoneShell, ChunkyButton, Confetti } from "@/components/cyber/UI";
import { QuizRunner } from "@/components/cyber/QuizRunner";
import { VIP_XP } from "@/lib/vip";
import { usePlayer } from "@/contexts/GameContext";

export default function Review() {
  const [, navigate] = useLocation();
  const { progress, finishReview, vip } = usePlayer();
  const perRight = vip ? VIP_XP : 0;
  const [questions] = useState(() => reviewQuestions(progress));
  const [startedAt] = useState(() => Date.now());
  const [result, setResult] = useState<{ xp: number; fixed: number; total: number; boosted: boolean } | null>(null);

  if (!questions.length && !result) return <Redirect to="/home" />;

  if (!result) {
    return (
      <PhoneShell>
        <div className="absolute inset-0 bg-[#f4fafb]" />
        <QuizRunner
          questions={questions}
          perRight={perRight}
          onExit={() => navigate("/home")}
          onFinish={(answers) => {
            const seconds = Math.min(1800, Math.round((Date.now() - startedAt) / 1000));
            setResult({ ...finishReview(answers, seconds), total: answers.length });
          }}
        />
      </PhoneShell>
    );
  }

  const left = progress.mistakes.length;
  return (
    <PhoneShell>
      <div className="absolute inset-0 bg-[linear-gradient(160deg,#6a3ad6,#4521a6)]" />
      {result.fixed > 0 && <Confetti />}
      <div className="relative h-full flex flex-col items-center justify-center px-8 text-center text-white">
        <img src={result.fixed ? ASSETS.mascotCheer : ASSETS.mascotThink} alt="" className="w-36 h-36 animate-pop-in" />
        <h1 className="font-display font-extrabold text-3xl mt-2">Review done!</h1>
        <p className="font-bold text-white/85 mt-1 text-[15px]">
          You fixed {result.fixed} of {result.total} tricky questions. (+{REVIEW_XP_PER_FIX + perRight} XP each)
        </p>
        <div className="mt-6 bg-white/15 rounded-2xl px-6 py-3">
          <p className="text-3xl font-display font-extrabold">+{result.xp}</p>
          <p className="text-[13px] font-bold text-white/80">{result.boosted ? "Double XP!" : "XP"}</p>
        </div>
        <p className="mt-4 text-[14px] font-bold text-white/80">
          {left ? `${left} question${left === 1 ? "" : "s"} left to review.` : "Your review list is empty. Nice!"}
        </p>
        <div className="mt-8 w-full max-w-xs space-y-3">
          <ChunkyButton color="lime" className="w-full py-4 text-lg" onClick={() => navigate("/home")}>
            Home
          </ChunkyButton>
        </div>
      </div>
    </PhoneShell>
  );
}
