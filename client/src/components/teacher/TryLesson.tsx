/** Play a lesson exactly as a student would. Nothing is saved. */
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { Eye } from "lucide-react";
import { ASSETS, type Lesson, type World } from "@/lib/gameData";
import { passMark, prepareQuiz } from "@/lib/gameRules";
import { BossBattle } from "@/components/cyber/BossBattle";
import { QuizRunner } from "@/components/cyber/QuizRunner";
import { ChunkyButton, PhoneShell } from "@/components/cyber/UI";
import { LessonCards } from "@/pages/Lesson";
import { AssignTask } from "./AssignTask";

export function TryLesson({ world, lesson }: { world: World; lesson: Lesson }) {
  const [, navigate] = useLocation();
  const [round, setRound] = useState(0);
  const [stage, setStage] = useState<"cards" | "quiz">(lesson.kind !== "boss" && lesson.cards.length ? "cards" : "quiz");
  const [result, setResult] = useState<{ correct: number; total: number; passed: boolean } | null>(null);
  const [assigning, setAssigning] = useState(false);

  // Phones have no free space for the label below, so say it once instead.
  useEffect(() => {
    if (window.innerWidth < 640) toast("Trying it out. Nothing is saved.", { id: "try-lesson", duration: 2500 });
  }, []);

  const exit = () => navigate(`/teacher/library/${lesson.id}`);

  return (
    <>
      <p className="hidden sm:inline-flex fixed z-40 left-1/2 -translate-x-1/2 top-0 pointer-events-none whitespace-nowrap rounded-b-xl bg-[#ffc93c] px-3 py-1 text-[12px] font-extrabold text-[#15294d] items-center gap-1.5">
        <Eye size={14} /> Trying it out. Nothing is saved.
      </p>
      {result ? (
        <PhoneShell>
          <div className="absolute inset-0 bg-[#f4fafb]" />
          <div className="relative h-full px-7 flex flex-col items-center justify-center text-center">
            <img src={result.passed ? ASSETS.mascotCheer : ASSETS.mascotThink} alt="" className="w-32 h-32" />
            <h1 className="mt-2 font-display font-extrabold text-3xl text-[#15294d]">
              {result.correct} of {result.total} right
            </h1>
            <p className="mt-1 text-[16px] font-bold text-[#3c4a63]">
              {lesson.kind === "boss"
                ? result.passed ? "You beat the boss, so a student would pass." : "The boss won, so a student would need another go."
                : `A student ${result.passed ? "would pass" : "would need another go"}: the pass mark is ${passMark(result.total)} of ${result.total}.`}
            </p>
            <div className="mt-8 w-full max-w-xs space-y-3">
              <ChunkyButton color="lime" className="w-full py-3.5" onClick={() => setAssigning(true)}>Set as task</ChunkyButton>
              <ChunkyButton
                color="white"
                className="w-full py-3.5"
                onClick={() => {
                  setResult(null);
                  setRound(round + 1);
                }}
              >
                Play the questions again
              </ChunkyButton>
              <ChunkyButton color="white" className="w-full py-3.5" onClick={exit}>Back to the lesson</ChunkyButton>
            </div>
          </div>
        </PhoneShell>
      ) : stage === "cards" ? (
        <LessonCards world={world} lesson={lesson} onExit={exit} onDone={() => setStage("quiz")} />
      ) : (
        <TryQuiz key={round} world={world} lesson={lesson} rematch={round > 0} onExit={exit} onDone={setResult} />
      )}
      <AssignTask
        what={assigning ? { lessonIds: [lesson.id] } : null}
        onClose={(saved) => {
          setAssigning(false);
          if (saved) navigate("/teacher/tasks");
        }}
      />
    </>
  );
}

function TryQuiz({
  world,
  lesson,
  rematch,
  onExit,
  onDone,
}: {
  world: World;
  lesson: Lesson;
  rematch: boolean;
  onExit: () => void;
  onDone: (r: { correct: number; total: number; passed: boolean }) => void;
}) {
  const [questions] = useState(() => prepareQuiz(world, lesson));
  const finish = (answers: { correct: boolean }[], won?: boolean) => {
    const correct = answers.filter((a) => a.correct).length;
    onDone({ correct, total: answers.length, passed: won ?? correct >= passMark(answers.length) });
  };
  return (
    <PhoneShell>
      {lesson.kind === "boss" ? (
        <BossBattle world={world} lesson={lesson} questions={questions} skipIntro={rematch} onExit={onExit} onFinish={finish} />
      ) : (
        <>
          <div className="absolute inset-0 bg-[#f4fafb]" />
          <QuizRunner questions={questions} onExit={onExit} onFinish={(answers) => finish(answers)} />
        </>
      )}
    </PhoneShell>
  );
}
