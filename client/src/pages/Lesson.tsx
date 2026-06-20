import { useState } from "react";
import { useLocation, useRoute } from "wouter";
import { WORLDS, WORLD_THEMES, ASSETS } from "@/lib/gameData";
import { PhoneShell, ChunkyButton } from "@/components/cyber/UI";
import { X, ArrowRight, ArrowLeft } from "lucide-react";

export default function Lesson() {
  const [, navigate] = useLocation();
  const [, params] = useRoute("/lesson/:worldId/:lessonId");
  const world = WORLDS.find((w) => w.id === params?.worldId);
  const lesson = world?.lessons.find((l) => l.id === params?.lessonId);
  const [step, setStep] = useState(0);

  if (!world || !lesson) {
    navigate("/learn");
    return null;
  }
  const theme = WORLD_THEMES[world.theme];
  const total = lesson.cards.length;
  const card = lesson.cards[step];
  const last = step === total - 1;

  return (
    <PhoneShell>
      <div className="absolute inset-0 bg-[#f4fafb]" />
      <div className="relative h-full flex flex-col">
        {/* progress header */}
        <div className="px-5 pt-5 flex items-center gap-3">
          <button
            onClick={() => navigate(`/learn/${world.id}`)}
            className="text-[#9aa9bd] hover:text-[#15294d]"
            aria-label="Close lesson"
          >
            <X size={26} strokeWidth={2.6} />
          </button>
          <div className="flex-1 h-3.5 rounded-full bg-[#e4eef0] overflow-hidden">
            <div
              className="h-full rounded-full transition-[width] duration-300"
              style={{
                width: `${((step + 1) / total) * 100}%`,
                background: `linear-gradient(90deg,${theme.accent},${theme.accentDark})`,
              }}
            />
          </div>
        </div>

        {/* lesson title */}
        <div className="px-5 pt-4">
          <span
            className="inline-block text-[10px] font-extrabold uppercase tracking-wider rounded-full px-2.5 py-1 text-white"
            style={{ background: theme.accentDark }}
          >
            {world.icon} {world.name}
          </span>
          <h1 className="font-display font-extrabold text-2xl text-[#15294d] mt-2">
            {lesson.title}
          </h1>
        </div>

        {/* card content */}
        <div className="flex-1 px-5 pt-4 overflow-y-auto app-scroll">
          <div key={step} className="animate-pop-in">
            <div className="card-chunky p-6">
              <div className="text-5xl mb-3">{card.emoji}</div>
              <h2 className="font-display font-extrabold text-xl text-[#15294d]">
                {card.heading}
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed font-semibold text-[#3c4a63]">
                {card.body}
              </p>
            </div>

            <div className="mt-4 flex items-end gap-2">
              <img src={ASSETS.mascotThink} alt="" className="w-16 h-16 animate-float-y" />
              <div className="card-chunky px-3 py-2 text-xs font-bold text-[#5b6b85] mb-2">
                Tip: this is placeholder text — swap in your real lesson later!
              </div>
            </div>
          </div>
        </div>

        {/* footer nav */}
        <div className="px-5 py-4 border-t-2 border-[#e4eef0] bg-white flex items-center gap-3">
          {step > 0 ? (
            <ChunkyButton color="white" onClick={() => setStep((s) => s - 1)}>
              <ArrowLeft size={18} />
            </ChunkyButton>
          ) : (
            <div className="w-[58px]" />
          )}
          {!last ? (
            <ChunkyButton color="teal" className="flex-1 py-4" onClick={() => setStep((s) => s + 1)}>
              Next <ArrowRight size={18} />
            </ChunkyButton>
          ) : (
            <ChunkyButton
              color="lime"
              className="flex-1 py-4 text-lg"
              onClick={() => navigate(`/quiz/${world.id}/${lesson.id}`)}
            >
              Start Quiz 🚀
            </ChunkyButton>
          )}
        </div>
      </div>
    </PhoneShell>
  );
}
