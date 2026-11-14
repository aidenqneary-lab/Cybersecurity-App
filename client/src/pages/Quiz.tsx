import { useState } from "react";
import { Redirect, useLocation, useRoute } from "wouter";
import { ASSETS, COLLECTIBLES, WORLDS } from "@/lib/gameData";
import { isLessonUnlocked, prepareQuiz, type FeedbackRating, type LessonOutcome } from "@/lib/gameRules";
import { lessonSeconds } from "@/lib/lessonClock";
import { PhoneShell, ChunkyButton, Confetti } from "@/components/cyber/UI";
import { QuizRunner } from "@/components/cyber/QuizRunner";
import { usePlayer } from "@/contexts/GameContext";
import type { World, Lesson } from "@/lib/gameData";

const RATINGS: { id: FeedbackRating; emoji: string; label: string }[] = [
  { id: "fun", emoji: "😀", label: "Fun" },
  { id: "ok", emoji: "😐", label: "OK" },
  { id: "confusing", emoji: "😕", label: "Confusing" },
];

export default function Quiz() {
  const [, params] = useRoute("/quiz/:worldId/:lessonId");
  const { progress } = usePlayer();
  const world = WORLDS.find((w) => w.id === params?.worldId);
  const lessonIndex = world?.lessons.findIndex((l) => l.id === params?.lessonId) ?? -1;
  const lesson = world?.lessons[lessonIndex];
  // Bump to reshuffle and restart after a failed attempt.
  const [attempt, setAttempt] = useState(0);

  if (!world || !lesson || !isLessonUnlocked(world, lessonIndex, progress)) return <Redirect to="/learn" />;
  return <QuizAttempt key={`${lesson.id}-${attempt}`} world={world} lesson={lesson} onRetry={() => setAttempt((a) => a + 1)} />;
}

function QuizAttempt({ world, lesson, onRetry }: { world: World; lesson: Lesson; onRetry: () => void }) {
  const [, navigate] = useLocation();
  const { finishLesson, rateLesson } = usePlayer();
  const [rating, setRating] = useState<FeedbackRating | null>(null);
  const [questions] = useState(() => prepareQuiz(world, lesson));
  const [startedAt] = useState(() => Date.now());
  const [outcome, setOutcome] = useState<LessonOutcome | null>(null);

  if (!outcome) {
    return (
      <PhoneShell>
        <div className="absolute inset-0 bg-[#f4fafb]" />
        <QuizRunner
          questions={questions}
          onExit={() => navigate(`/learn/${world.id}`)}
          onFinish={(answers) => setOutcome(finishLesson(lesson, answers, lessonSeconds(lesson.id, startedAt)))}
        />
      </PhoneShell>
    );
  }

  const { passed, perfect, practice, correct, total, xp, keys } = outcome;
  const collectible = COLLECTIBLES.find((c) => c.id === outcome.collectible);
  const missed = total - correct;

  return (
    <PhoneShell>
      <div
        className="absolute inset-0"
        style={{
          background: passed ? "linear-gradient(160deg,#17b8c9,#0e8a98)" : "linear-gradient(160deg,#2a4474,#15294d)",
        }}
      />
      {passed && !practice && <Confetti />}
      <div className="relative h-full flex flex-col items-center justify-center px-8 text-center text-white overflow-y-auto app-scroll">
        <img src={passed ? ASSETS.mascotCheer : ASSETS.mascotSad} alt="" className="w-36 h-36 animate-pop-in" />
        <h1 className="font-display font-extrabold text-3xl mt-2">
          {!passed ? "So close, Agent!" : practice ? "Practice complete!" : perfect ? "Flawless Mission! 🎉" : "Mission Complete! 🎉"}
        </h1>
        <p className="font-bold text-white/85 mt-1 text-[15px]">
          {!passed
            ? `You need ${outcome.passMark} of ${total} right to pass. Give it another go!`
            : practice
              ? "Great practice! You already collected this lesson's full reward."
              : perfect
                ? "Perfect score, no mistakes!"
                : "Great job, keep training!"}
        </p>

        <div className="mt-6 grid grid-cols-3 gap-3 w-full max-w-xs">
          <div className="bg-white/15 rounded-2xl py-3">
            <p className="text-2xl font-display font-extrabold">+{xp}</p>
            <p className="text-[13px] font-bold text-white/80">XP</p>
          </div>
          <div className="bg-white/15 rounded-2xl py-3">
            <p className="text-2xl font-display font-extrabold">
              {correct}/{total}
            </p>
            <p className="text-[13px] font-bold text-white/80">Correct</p>
          </div>
          <div className="bg-white/15 rounded-2xl py-3">
            <p className="text-2xl font-display font-extrabold">+{keys}</p>
            <p className="text-[13px] font-bold text-white/80">🔑 Keys</p>
          </div>
        </div>

        {collectible && (
          <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white/15 px-4 py-3 animate-pop-in">
            <img src={collectible.img} alt="" className="w-12 h-12" />
            <p className="text-left font-extrabold">
              New collectible!
              <br />
              <span className="font-display text-lg">{collectible.name}</span>
            </p>
          </div>
        )}

        {missed > 0 && (
          <p className="mt-4 text-[14px] font-bold text-white/80">
            {missed === 1 ? "The question you missed is" : `The ${missed} questions you missed are`} saved in Review
            so you can practise later.
          </p>
        )}

        <div className="mt-6 w-full max-w-xs rounded-2xl bg-white/15 px-3 py-3">
          <p className="text-[14px] font-extrabold">{rating ? "Thanks for telling us! 💬" : "How was this lesson?"}</p>
          <div className="mt-2 grid grid-cols-3 gap-2" role="radiogroup" aria-label="Rate this lesson">
            {RATINGS.map((r) => (
              <button
                key={r.id}
                role="radio"
                aria-checked={rating === r.id}
                onClick={() => {
                  setRating(r.id);
                  rateLesson(lesson.id, r.id);
                }}
                className={`rounded-xl py-2 text-[13px] font-extrabold transition-colors ${
                  rating === r.id ? "bg-white text-[#15294d]" : "bg-white/10 text-white"
                }`}
              >
                <span className="block text-2xl leading-none mb-1">{r.emoji}</span>
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 w-full max-w-xs space-y-3 pb-6">
          {!passed && (
            <ChunkyButton color="lime" className="w-full py-4 text-lg" onClick={onRetry}>
              Try Again
            </ChunkyButton>
          )}
          <ChunkyButton
            color={passed ? "lime" : "white"}
            className="w-full py-4 text-lg"
            onClick={() => navigate(`/learn/${world.id}`)}
          >
            Back to Path
          </ChunkyButton>
          {passed && (
            <ChunkyButton color="white" className="w-full py-3.5" onClick={() => navigate("/home")}>
              Home
            </ChunkyButton>
          )}
        </div>
      </div>
    </PhoneShell>
  );
}
