import { useState } from "react";
import { useLocation, useRoute } from "wouter";
import { WORLDS, WORLD_THEMES, ASSETS } from "@/lib/gameData";
import { PhoneShell, ChunkyButton, Confetti } from "@/components/cyber/UI";
import { useGame } from "@/contexts/GameContext";
import { X, Check, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Quiz() {
  const [, navigate] = useLocation();
  const [, params] = useRoute("/quiz/:worldId/:lessonId");
  const { completeLesson } = useGame();
  const world = WORLDS.find((w) => w.id === params?.worldId);
  const lesson = world?.lessons.find((l) => l.id === params?.lessonId);

  const [qi, setQi] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [finished, setFinished] = useState(false);

  if (!world || !lesson) {
    navigate("/learn");
    return null;
  }
  const theme = WORLD_THEMES[world.theme];
  const q = lesson.quiz[qi];
  const total = lesson.quiz.length;
  const isCorrect = selected === q.answer;

  const handleCheck = () => {
    if (selected === null) return;
    setChecked(true);
    if (selected === q.answer) setCorrectCount((c) => c + 1);
    else setWrongCount((w) => w + 1);
  };

  const handleNext = () => {
    if (qi < total - 1) {
      setQi((i) => i + 1);
      setSelected(null);
      setChecked(false);
    } else {
      completeLesson(lesson.id, lesson.xp);
      setFinished(true);
    }
  };

  if (finished) {
    const perfect = wrongCount === 0;
    return (
      <PhoneShell>
        <div className="absolute inset-0 bg-[linear-gradient(160deg,#17b8c9,#0e8a98)]" />
        <Confetti />
        <div className="relative h-full flex flex-col items-center justify-center px-8 text-center text-white">
          <img src={ASSETS.mascotCheer} alt="" className="w-40 h-40 animate-pop-in" />
          <h1 className="font-display font-extrabold text-3xl mt-2">
            {perfect ? "Flawless Mission! 🎉" : "Mission Complete! 🎉"}
          </h1>
          <p className="font-bold text-white/85 mt-1">
            {perfect ? "Perfect score — no mistakes!" : "Great job, keep training!"}
          </p>

          <div className="mt-6 grid grid-cols-3 gap-3 w-full max-w-xs">
            <div className="bg-white/15 rounded-2xl py-3">
              <p className="text-2xl font-display font-extrabold">+{lesson.xp}</p>
              <p className="text-[11px] font-bold text-white/80">XP</p>
            </div>
            <div className="bg-white/15 rounded-2xl py-3">
              <p className="text-2xl font-display font-extrabold">{correctCount}/{total}</p>
              <p className="text-[11px] font-bold text-white/80">Correct</p>
            </div>
            <div className="bg-white/15 rounded-2xl py-3">
              <p className="text-2xl font-display font-extrabold">+5</p>
              <p className="text-[11px] font-bold text-white/80">💎 Gems</p>
            </div>
          </div>

          <div className="mt-8 w-full max-w-xs space-y-3">
            <ChunkyButton color="lime" className="w-full py-4 text-lg" onClick={() => navigate(`/learn/${world.id}`)}>
              Back to Path
            </ChunkyButton>
            <ChunkyButton color="white" className="w-full py-3.5" onClick={() => navigate("/home")}>
              Home
            </ChunkyButton>
          </div>
        </div>
      </PhoneShell>
    );
  }

  return (
    <PhoneShell>
      <div className="absolute inset-0 bg-[#f4fafb]" />
      <div className="relative h-full flex flex-col">
        {/* header */}
        <div className="px-5 pt-5 flex items-center gap-3">
          <button onClick={() => navigate(`/learn/${world.id}`)} className="text-[#9aa9bd]" aria-label="Quit quiz">
            <X size={26} strokeWidth={2.6} />
          </button>
          <div className="flex-1 h-3.5 rounded-full bg-[#e4eef0] overflow-hidden">
            <div
              className="h-full rounded-full transition-[width] duration-300"
              style={{ width: `${((qi + (checked ? 1 : 0)) / total) * 100}%`, background: "linear-gradient(90deg,#9bd42b,#76a716)" }}
            />
          </div>
          <span className="text-xs font-extrabold text-[#5b6b85]">{qi + 1}/{total}</span>
        </div>

        {/* question */}
        <div className="flex-1 px-5 pt-5 overflow-y-auto app-scroll">
          <div className="flex items-end gap-2 mb-4">
            <img src={ASSETS.mascotThink} alt="" className="w-16 h-16" />
            <div className="card-chunky px-4 py-3 mb-2">
              <p className="font-display font-extrabold text-[#15294d] text-[15px]">{q.q}</p>
            </div>
          </div>

          <div className="space-y-3">
            {q.options.map((opt, i) => {
              const chosen = selected === i;
              let state: "idle" | "correct" | "wrong" | "dim" = "idle";
              if (checked) {
                if (i === q.answer) state = "correct";
                else if (chosen) state = "wrong";
                else state = "dim";
              } else if (chosen) state = "idle";

              return (
                <button
                  key={i}
                  disabled={checked}
                  onClick={() => setSelected(i)}
                  className={cn(
                    "w-full text-left rounded-2xl border-2 px-4 py-3.5 font-bold text-[15px] flex items-center justify-between transition-all duration-150",
                    !checked && chosen && "border-[#17b8c9] bg-[#eaf7f9] shadow-[0_4px_0_#bfe7ec]",
                    !checked && !chosen && "border-[#dce7ea] bg-white shadow-[0_4px_0_#dce7ea]",
                    state === "correct" && "border-[#9bd42b] bg-[#eefbe0] text-[#5f8a14] shadow-[0_4px_0_#cdeaa3]",
                    state === "wrong" && "border-[#ff5a5f] bg-[#ffecec] text-[#d23a3f] shadow-[0_4px_0_#f6c4c4] animate-shake",
                    state === "dim" && "border-[#e4eef0] bg-white text-[#9aa9bd] opacity-70",
                  )}
                >
                  <span>{opt.replace(" (correct)", "")}</span>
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
            <div className="flex items-start gap-2 mb-3 animate-rise-in">
              <img
                src={isCorrect ? ASSETS.mascotCheer : ASSETS.mascotSad}
                alt=""
                className="w-12 h-12 shrink-0"
              />
              <div>
                <p className={cn("font-display font-extrabold", isCorrect ? "text-[#5f8a14]" : "text-[#d23a3f]")}>
                  {isCorrect ? "Correct! Nice work, Agent." : "Not quite — here's why:"}
                </p>
                <p className="text-[13px] font-semibold text-[#3c4a63] mt-0.5">{q.explain}</p>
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
            <ChunkyButton
              color={isCorrect ? "lime" : "coral"}
              className="w-full py-4 text-lg"
              onClick={handleNext}
            >
              {qi < total - 1 ? "Continue" : "Finish"}
            </ChunkyButton>
          )}
        </div>
      </div>
    </PhoneShell>
  );
}
