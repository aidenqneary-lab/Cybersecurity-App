import { useEffect, useState } from "react";
import { Redirect, useLocation, useRoute } from "wouter";
import { WORLDS, WORLD_THEMES, ASSETS } from "@/lib/gameData";
import type { Lesson as LessonData, World } from "@/lib/gameData";
import { canOpenLesson } from "@/lib/classroom";
import { startLessonClock } from "@/lib/lessonClock";
import { usePlayer } from "@/contexts/GameContext";
import { PhoneShell, ChunkyButton, ChatBubble, RichText } from "@/components/cyber/UI";
import { PassphraseLab } from "@/components/cyber/PassphraseLab";
import { CaesarWheel, BinaryFlipper } from "@/components/cyber/Activities";
import { VisualView } from "@/components/cyber/Visuals";
import { X, ArrowRight, ArrowLeft, Microscope, ChevronDown } from "lucide-react";

const KIND_LABEL = { lesson: "Lesson", quiz: "Quiz", review: "🔋 Recharge Station" } as const;
const START_LABEL = { lesson: "Start Quiz 🚀", quiz: "Start Quiz 🚀", review: "Start Recharge 🔋" } as const;

export default function Lesson() {
  const [, navigate] = useLocation();
  const [, params] = useRoute("/lesson/:worldId/:lessonId");
  const world = WORLDS.find((w) => w.id === params?.worldId);
  const lesson = world?.lessons.find((l) => l.id === params?.lessonId);
  const { progress, access } = usePlayer();
  const lessonIndex = world?.lessons.findIndex((l) => l.id === lesson?.id) ?? -1;

  useEffect(() => {
    if (lesson) startLessonClock(lesson.id);
  }, [lesson]);

  if (!world || !lesson || !canOpenLesson(world, lessonIndex, progress, access)) return <Redirect to="/learn" />;
  // Bosses and lessons without teaching cards go straight to their questions.
  if (lesson.kind === "boss" || !lesson.cards.length) return <Redirect to={`/quiz/${world.id}/${lesson.id}`} />;
  return (
    // Keyed, so another lesson starts from its first card.
    <LessonCards
      key={lesson.id}
      world={world}
      lesson={lesson}
      onExit={() => navigate(`/learn/${world.id}`)}
      onDone={() => navigate(`/quiz/${world.id}/${lesson.id}`)}
    />
  );
}

/** The teaching cards, then "Start Quiz". Also used by a teacher trying a lesson out. */
export function LessonCards({
  world,
  lesson,
  onExit,
  onDone,
}: {
  world: World;
  lesson: LessonData;
  onExit: () => void;
  onDone: () => void;
}) {
  const [step, setStep] = useState(0);
  const [deeperOpen, setDeeperOpen] = useState(false);
  const theme = WORLD_THEMES[world.theme];
  const total = lesson.cards.length;
  const card = lesson.cards[step];
  const last = step === total - 1;
  const kind = lesson.kind === "boss" ? "quiz" : lesson.kind;

  return (
    <PhoneShell>
      <div className="absolute inset-0 bg-[#f4fafb]" />
      <div className="relative h-full flex flex-col">
        {/* progress header */}
        <div className="px-5 pt-5 flex items-center gap-3">
          <button
            onClick={onExit}
            className="text-[#6b7a90] hover:text-[#15294d]"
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
            className="inline-block text-[12px] font-extrabold uppercase tracking-wider rounded-full px-2.5 py-1 text-white"
            style={{ background: theme.accentDark }}
          >
            {world.icon} {world.name}
          </span>
          {lesson.kind !== "lesson" && (
            <span className="ml-1.5 inline-block text-[12px] font-extrabold uppercase tracking-wider rounded-full px-2.5 py-1 bg-[#15294d] text-white">
              {KIND_LABEL[kind]}
            </span>
          )}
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
              <p className="mt-2 text-[16px] leading-relaxed font-semibold text-[#3c4a63]">
                <RichText text={card.body} />
              </p>
              {card.chat && (
                <div className="mt-3">
                  <ChatBubble from={card.chat.from} text={card.chat.text} />
                </div>
              )}
              {card.visual && (
                <div className="mt-4">
                  <VisualView visual={card.visual} />
                </div>
              )}
              {card.activity === "passphrase" && <PassphraseLab />}
              {card.activity === "caesar" && <CaesarWheel />}
              {card.activity === "binary" && <BinaryFlipper />}
              {card.deeper && (
                <div className="mt-4 rounded-2xl border-2 border-[#d8ccf5] bg-[#f6f2ff]">
                  <button
                    onClick={() => setDeeperOpen((o) => !o)}
                    aria-expanded={deeperOpen}
                    className="w-full flex items-center gap-2 px-3 py-2.5 text-left text-[14px] font-extrabold text-[#5a2bb0]"
                  >
                    <Microscope size={18} /> <span className="flex-1">Go deeper</span>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#8a6cc9]">older agents</span>
                    <ChevronDown size={18} className={deeperOpen ? "rotate-180 transition-transform" : "transition-transform"} />
                  </button>
                  {deeperOpen && (
                    <p className="px-3 pb-3 text-[14px] leading-relaxed font-semibold text-[#3c3463] animate-rise-in">
                      <RichText text={card.deeper} />
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="mt-4 flex items-end gap-2">
              <img src={ASSETS.mascotThink} alt="" className="w-16 h-16" />
              <div className="card-chunky px-3 py-2 text-[13px] font-bold text-[#5b6b85] mb-2">
                {lesson.kind === "review"
                  ? `Key fact ${step + 1} of ${total}. Questions from earlier missions are next!`
                  : `Card ${step + 1} of ${total}. Read carefully, there's a quiz at the end!`}
              </div>
            </div>
          </div>
        </div>

        {/* footer nav */}
        <div className="px-5 py-4 border-t-2 border-[#e4eef0] bg-white flex items-center gap-3">
          {step > 0 ? (
            <ChunkyButton color="white" aria-label="Previous card" onClick={() => { setStep((s) => s - 1); setDeeperOpen(false); }}>
              <ArrowLeft size={18} />
            </ChunkyButton>
          ) : (
            <div className="w-[58px]" />
          )}
          {!last ? (
            <ChunkyButton color="teal" className="flex-1 py-4" onClick={() => { setStep((s) => s + 1); setDeeperOpen(false); }}>
              Next <ArrowRight size={18} />
            </ChunkyButton>
          ) : (
            <ChunkyButton
              color="lime"
              className="flex-1 py-4 text-lg"
              onClick={onDone}
            >
              {START_LABEL[kind]}
            </ChunkyButton>
          )}
        </div>
      </div>
    </PhoneShell>
  );
}
