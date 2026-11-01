/**
 * Runs a list of multiple-choice questions: pick → Check → explanation → Continue.
 * Shared by lesson quizzes, boss battles and Review. Reports every answer at the end.
 */
import { useEffect, useState } from "react";
import { ASSETS } from "@/lib/gameData";
import type { AnswerResult, PreparedQuestion } from "@/lib/gameRules";
import { ChunkyButton, ReadAloud, stopReading } from "@/components/cyber/UI";
import { Check, X, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function QuizRunner({
  questions,
  onExit,
  onFinish,
}: {
  questions: PreparedQuestion[];
  onExit: () => void;
  onFinish: (answers: AnswerResult[]) => void;
}) {
  const [qi, setQi] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [answers, setAnswers] = useState<AnswerResult[]>([]);

  useEffect(stopReading, [qi]);
  useEffect(() => stopReading, []);

  const q = questions[qi];
  const total = questions.length;
  const isCorrect = selected === q.answer;

  const handleCheck = () => {
    if (selected === null) return;
    setChecked(true);
    setAnswers((a) => [...a, { key: q.key, lessonId: q.lessonId, qIndex: q.qIndex, correct: selected === q.answer }]);
  };

  const handleNext = () => {
    if (qi < total - 1) {
      setQi((i) => i + 1);
      setSelected(null);
      setChecked(false);
    } else onFinish(answers);
  };

  return (
    <div className="relative h-full flex flex-col">
      {/* header */}
      <div className="px-5 pt-5 flex items-center gap-3">
        <button onClick={onExit} className="text-[#6b7a90] hover:text-[#15294d]" aria-label="Quit">
          <X size={26} strokeWidth={2.6} />
        </button>
        <div className="flex-1 h-3.5 rounded-full bg-[#e4eef0] overflow-hidden">
          <div
            className="h-full rounded-full transition-[width] duration-300"
            style={{
              width: `${((qi + (checked ? 1 : 0)) / total) * 100}%`,
              background: "linear-gradient(90deg,#9bd42b,#76a716)",
            }}
          />
        </div>
        <span className="text-[14px] font-extrabold text-[#5b6b85]">
          {qi + 1}/{total}
        </span>
      </div>

      {/* question */}
      <div className="flex-1 px-5 pt-5 overflow-y-auto app-scroll">
        <div className="flex items-end gap-2 mb-4">
          <img src={ASSETS.mascotThink} alt="" className="w-16 h-16 shrink-0" />
          <div className="card-chunky px-4 py-3 mb-2 flex-1 flex items-start gap-2">
            <p className="flex-1 font-display font-extrabold text-[#15294d] text-[16px]">{q.q}</p>
            <ReadAloud text={`${q.q} ${q.options.map((o, i) => `Option ${i + 1}: ${o}.`).join(" ")}`} className="w-9 h-9" />
          </div>
        </div>

        <div className="space-y-3" role="radiogroup" aria-label="Answers">
          {q.options.map((opt, i) => {
            const chosen = selected === i;
            let state: "idle" | "correct" | "wrong" | "dim" = "idle";
            if (checked) {
              if (i === q.answer) state = "correct";
              else if (chosen) state = "wrong";
              else state = "dim";
            }
            return (
              <button
                key={`${q.key}-${i}`}
                role="radio"
                aria-checked={chosen}
                disabled={checked}
                onClick={() => setSelected(i)}
                className={cn(
                  "w-full text-left rounded-2xl border-2 px-4 py-3.5 font-bold text-[16px] flex items-center justify-between transition-all duration-150",
                  !checked && chosen && "border-[#17b8c9] bg-[#eaf7f9] shadow-[0_4px_0_#bfe7ec]",
                  !checked && !chosen && "border-[#dce7ea] bg-white shadow-[0_4px_0_#dce7ea]",
                  state === "correct" && "border-[#9bd42b] bg-[#eefbe0] text-[#5f8a14] shadow-[0_4px_0_#cdeaa3]",
                  state === "wrong" && "border-[#ff5a5f] bg-[#ffecec] text-[#d23a3f] shadow-[0_4px_0_#f6c4c4] animate-shake",
                  state === "dim" && "border-[#e4eef0] bg-white text-[#8794a8] opacity-80",
                )}
              >
                <span>{opt}</span>
                {state === "correct" && <Check size={20} strokeWidth={3} />}
                {state === "wrong" && <XCircle size={20} strokeWidth={2.5} />}
              </button>
            );
          })}
        </div>
      </div>

      {/* feedback + footer */}
      <div
        className={cn(
          "px-5 py-4 border-t-2 transition-colors",
          checked && isCorrect && "bg-[#eefbe0] border-[#cdeaa3]",
          checked && !isCorrect && "bg-[#ffecec] border-[#f6c4c4]",
          !checked && "bg-white border-[#e4eef0]",
        )}
      >
        {checked && (
          <div className="flex items-start gap-2 mb-3 animate-rise-in" aria-live="polite">
            <img src={isCorrect ? ASSETS.mascotCheer : ASSETS.mascotSad} alt="" className="w-12 h-12 shrink-0" />
            <div>
              <p className={cn("font-display font-extrabold", isCorrect ? "text-[#5f8a14]" : "text-[#d23a3f]")}>
                {isCorrect ? "Correct! Nice work, Agent." : "Not quite. Here's why:"}
              </p>
              <p className="text-[14px] font-semibold text-[#3c4a63] mt-0.5">{q.explain}</p>
            </div>
          </div>
        )}

        {!checked ? (
          <ChunkyButton
            color={selected === null ? "white" : "teal"}
            disabled={selected === null}
            className="w-full py-4 text-lg"
            onClick={handleCheck}
          >
            Check
          </ChunkyButton>
        ) : (
          <ChunkyButton color={isCorrect ? "lime" : "coral"} className="w-full py-4 text-lg" onClick={handleNext}>
            {qi < total - 1 ? "Continue" : "Finish"}
          </ChunkyButton>
        )}
      </div>
    </div>
  );
}
