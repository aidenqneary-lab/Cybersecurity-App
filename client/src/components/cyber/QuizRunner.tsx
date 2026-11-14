/**
 * Runs a list of questions: answer → Check → explanation → Continue.
 * Supports multiple choice (optionally with an example chat message) and
 * two-bin sorting. Shared by lesson quizzes, boss battles and Review.
 */
import { useState } from "react";
import { ASSETS } from "@/lib/gameData";
import type { AnswerResult, PreparedQuestion } from "@/lib/gameRules";
import { ChatBubble, ChunkyButton } from "@/components/cyber/UI";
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
  // Choice: index of the picked option. Sort: chosen bin per item (null = not placed yet).
  const [selected, setSelected] = useState<number | null>(null);
  const [placed, setPlaced] = useState<(0 | 1 | null)[]>(() => initialPlacement(questions[0]));
  const [checked, setChecked] = useState(false);
  const [answers, setAnswers] = useState<AnswerResult[]>([]);

  const q = questions[qi];
  const total = questions.length;
  const ready = q.type === "choice" ? selected !== null : placed.every((b) => b !== null);
  const isCorrect = q.type === "choice" ? selected === q.answer : q.items.every((it, i) => placed[i] === it.bin);

  const handleCheck = () => {
    if (!ready) return;
    setChecked(true);
    setAnswers((a) => [...a, { key: q.key, lessonId: q.lessonId, qIndex: q.qIndex, correct: isCorrect }]);
  };

  const handleNext = () => {
    if (qi < total - 1) {
      setQi(qi + 1);
      setSelected(null);
      setPlaced(initialPlacement(questions[qi + 1]));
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
      <div className="flex-1 px-5 pt-5 pb-3 overflow-y-auto app-scroll">
        <div className="flex items-end gap-2 mb-4">
          <img src={ASSETS.mascotThink} alt="" className="w-16 h-16 shrink-0" />
          <div className="card-chunky px-4 py-3 mb-2 flex-1">
            <p className="font-display font-extrabold text-[#15294d] text-[16px]">{q.q}</p>
          </div>
        </div>
        {q.chat && (
          <div className="mb-4">
            <ChatBubble from={q.chat.from} text={q.chat.text} />
          </div>
        )}

        {q.type === "choice" ? (
          <div className="space-y-3" role="radiogroup" aria-label="Answers">
            {q.options.map((opt, i) => {
              const chosen = selected === i;
              let state: "idle" | "correct" | "wrong" | "dim" = "idle";
              if (checked) state = i === q.answer ? "correct" : chosen ? "wrong" : "dim";
              return (
                <button
                  key={`${q.key}-${i}`}
                  role="radio"
                  aria-checked={chosen}
                  disabled={checked}
                  onClick={() => setSelected(i)}
                  className={cn(
                    "w-full text-left rounded-2xl border-2 px-4 py-3.5 font-bold text-[16px] flex items-center justify-between gap-2 transition-all duration-150",
                    !checked && chosen && "border-[#17b8c9] bg-[#eaf7f9] shadow-[0_4px_0_#bfe7ec]",
                    !checked && !chosen && "border-[#dce7ea] bg-white shadow-[0_4px_0_#dce7ea]",
                    state === "correct" && "border-[#9bd42b] bg-[#eefbe0] text-[#4a6d10] shadow-[0_4px_0_#cdeaa3]",
                    state === "wrong" && "border-[#ff5a5f] bg-[#ffecec] text-[#c0262c] shadow-[0_4px_0_#f6c4c4] animate-shake",
                    state === "dim" && "border-[#e4eef0] bg-white text-[#8794a8] opacity-80",
                  )}
                >
                  <span>{opt}</span>
                  {state === "correct" && <Check size={20} strokeWidth={3} className="shrink-0" />}
                  {state === "wrong" && <XCircle size={20} strokeWidth={2.5} className="shrink-0" />}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="space-y-2.5">
            <p className="text-[13px] font-bold text-[#5b6b85]">Tap a button under each one to sort it.</p>
            {q.items.map((item, i) => {
              const right = checked && placed[i] === item.bin;
              const wrong = checked && placed[i] !== item.bin;
              return (
                <div
                  key={`${q.key}-${item.text}`}
                  className={cn(
                    "rounded-2xl border-2 bg-white p-3 transition-colors",
                    !checked && "border-[#dce7ea]",
                    right && "border-[#9bd42b] bg-[#f4fbe8]",
                    wrong && "border-[#ff5a5f] bg-[#fff4f4]",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-extrabold text-[15px] text-[#15294d]">{item.text}</p>
                    {right && <Check size={18} strokeWidth={3} className="text-[#5f8a14] shrink-0" />}
                    {wrong && <XCircle size={18} strokeWidth={2.5} className="text-[#c0262c] shrink-0" />}
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2" role="radiogroup" aria-label={`Sort: ${item.text}`}>
                    {q.bins.map((bin, b) => {
                      const on = placed[i] === b;
                      return (
                        <button
                          key={bin}
                          role="radio"
                          aria-checked={on}
                          disabled={checked}
                          onClick={() => setPlaced((p) => p.map((v, j) => (j === i ? (b as 0 | 1) : v)))}
                          className={cn(
                            "rounded-xl border-2 px-2 py-2 text-[13px] font-extrabold transition-colors",
                            on
                              ? b === 0
                                ? "bg-[#e6f8ea] border-[#9bd42b] text-[#3f5e0c]"
                                : "bg-[#fff1ec] border-[#ff9b80] text-[#a8411f]"
                              : "bg-[#f4fafb] border-[#dce7ea] text-[#5b6b85]",
                            checked && !on && "opacity-50",
                          )}
                        >
                          {bin}
                        </button>
                      );
                    })}
                  </div>
                  {wrong && (
                    <p className="mt-2 text-[13px] font-bold text-[#a8302d]">
                      This one goes in "{q.bins[item.bin]}". {item.why}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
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
              <p className={cn("font-display font-extrabold", isCorrect ? "text-[#4a6d10]" : "text-[#c0262c]")}>
                {isCorrect ? "Correct! Nice work, Agent." : q.type === "sort" ? "Almost! Check the red ones." : "Not quite. Here's why:"}
              </p>
              <p className="text-[14px] font-semibold text-[#3c4a63] mt-0.5">{q.explain}</p>
            </div>
          </div>
        )}

        {!checked ? (
          <ChunkyButton color={ready ? "teal" : "white"} disabled={!ready} className="w-full py-4 text-lg" onClick={handleCheck}>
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

function initialPlacement(q: PreparedQuestion | undefined): (0 | 1 | null)[] {
  return q?.type === "sort" ? q.items.map(() => null) : [];
}
