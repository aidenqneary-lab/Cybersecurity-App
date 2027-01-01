import { useState } from "react";
import { Redirect, useLocation, useRoute } from "wouter";
import { COLLECTIBLES, WORLDS } from "@/lib/gameData";
import { canOpenLesson } from "@/lib/classroom";
import { prepareQuiz, type LessonOutcome } from "@/lib/gameRules";
import { lessonSeconds } from "@/lib/lessonClock";
import { PhoneShell, ChunkyButton } from "@/components/cyber/UI";
import { useClimbOnLeave } from "@/components/cyber/LeagueClimb";
import { LessonRewards } from "@/components/cyber/LessonRewards";
import { CelebrateHero, SadHero } from "@/components/cyber/CelebrateHero";
import { QuizRunner } from "@/components/cyber/QuizRunner";
import { BossBattle, bossName } from "@/components/cyber/BossBattle";
import { usePlayer } from "@/contexts/GameContext";
import type { World, Lesson } from "@/lib/gameData";
import { VIP_XP } from "@/lib/vip";
import { VipBadge } from "@/components/vip/VipBadge";

export default function Quiz() {
  const [, params] = useRoute("/quiz/:worldId/:lessonId");
  const { progress, access } = usePlayer();
  const world = WORLDS.find((w) => w.id === params?.worldId);
  const lessonIndex = world?.lessons.findIndex((l) => l.id === params?.lessonId) ?? -1;
  const lesson = world?.lessons[lessonIndex];
  // Bump to reshuffle and restart after a failed attempt.
  const [attempt, setAttempt] = useState(0);

  if (!world || !lesson || !canOpenLesson(world, lessonIndex, progress, access)) return <Redirect to="/learn" />;
  return <QuizAttempt key={`${lesson.id}-${attempt}`} world={world} lesson={lesson} rematch={attempt > 0} onRetry={() => setAttempt((a) => a + 1)} />;
}

function QuizAttempt({ world, lesson, rematch, onRetry }: { world: World; lesson: Lesson; rematch: boolean; onRetry: () => void }) {
  const [, navigate] = useLocation();
  const { finishLesson, progress, vip } = usePlayer();
  const { leave, climb } = useClimbOnLeave();
  const perRight = vip ? VIP_XP : 0;
  const [questions] = useState(() => prepareQuiz(world, lesson));
  const [startedAt] = useState(() => Date.now());
  const [outcome, setOutcome] = useState<LessonOutcome | null>(null);

  const boss = lesson.kind === "boss" ? bossName(lesson) : null;

  if (!outcome && boss) {
    return (
      <PhoneShell>
        <BossBattle
          world={world}
          lesson={lesson}
          questions={questions}
          skipIntro={rematch}
          perRight={perRight}
          onExit={() => navigate(`/learn/${world.id}`)}
          onFinish={(answers, won) => setOutcome(finishLesson(lesson, answers, lessonSeconds(lesson.id, startedAt), won))}
        />
      </PhoneShell>
    );
  }

  if (!outcome) {
    return (
      <PhoneShell>
        <div className="absolute inset-0 bg-[#f4fafb]" />
        <QuizRunner
          questions={questions}
          perRight={perRight}
          onExit={() => navigate(`/learn/${world.id}`)}
          onFinish={(answers) => setOutcome(finishLesson(lesson, answers, lessonSeconds(lesson.id, startedAt)))}
        />
      </PhoneShell>
    );
  }

  if (climb) return climb;

  const { passed, perfect, practice, correct, total, xp, keys } = outcome;
  const collectible = COLLECTIBLES.find((c) => c.id === outcome.collectible);

  return (
    <PhoneShell>
      <div
        className="absolute inset-0"
        style={{
          background: passed ? "linear-gradient(170deg,#0e8ea0,#0a7384 55%,#075b6c)" : "linear-gradient(160deg,#2a4474,#15294d)",
        }}
      />
      <LessonRewards
        passed={passed}
        perfect={perfect}
        correct={correct}
        total={total}
        xp={xp}
        keys={keys}
        boosted={outcome.boosted}
        totalXp={progress.xp}
        totalKeys={progress.keys}
        hero={
          passed ? (
            <CelebrateHero className="h-[min(18rem,32dvh)] aspect-square -mb-2" />
          ) : (
            <SadHero className="h-[min(17rem,30dvh)] aspect-[1000/1080] mb-2" />
          )
        }
        header={
          <h1 className="results-title font-display font-extrabold">
            {!passed
              ? "So close, Agent!"
              : boss
                ? perfect
                  ? "Flawless victory!"
                  : "Boss defeated!"
                : practice
                  ? "Practice complete!"
                  : perfect
                    ? "Flawless mission!"
                    : "Mission complete!"}
          </h1>
        }
      >
        {outcome.vipXp > 0 && (
          <p className="mt-4 flex items-center gap-2 text-[15px] font-extrabold">
            <VipBadge /> +{outcome.vipXp} XP of that is your bonus
          </p>
        )}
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

        <p className="mt-5 max-w-[19rem] text-[17px] leading-snug font-semibold text-white/90 text-balance">
          {!passed
            ? boss
              ? `${boss} is still standing. Practise the ones you missed in Review, then try again!`
              : `You need ${outcome.passMark} of ${total} right to pass. Give it another go!`
            : practice
              ? "You already collected this lesson's full reward."
              : perfect
                ? "You got every answer right."
                : "Great job, keep training!"}
        </p>

        <div className="mt-6 w-full max-w-xs space-y-3 pb-6">
          {!passed && (
            <ChunkyButton color="lime" className="w-full py-4 text-lg" onClick={onRetry}>
              Try Again
            </ChunkyButton>
          )}
          <ChunkyButton
            color={passed ? "lime" : "white"}
            className="w-full py-4 text-lg"
            onClick={() => leave(`/learn/${world.id}`)}
          >
            Back to Path
          </ChunkyButton>
          {passed && (
            <ChunkyButton color="white" className="w-full py-3.5" onClick={() => leave("/home")}>
              Home
            </ChunkyButton>
          )}
        </div>
      </LessonRewards>
    </PhoneShell>
  );
}
