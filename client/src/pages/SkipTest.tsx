/**
 * CyberShield Academy — Skip test ("Test out" / "Jump here")
 *
 * Like Duolingo's jump-ahead, a learner who already knows the material can
 * prove it: SKIP_TEST_SIZE questions drawn from the chosen world (plus a couple
 * from earlier worlds), with 3 shields. Lose all 3 and the test ends. Pass and
 * every lesson up to and including this world is marked as done.
 */
import { useState } from "react";
import { Redirect, useLocation, useRoute } from "wouter";
import { ASSETS, COLLECTIBLES, DIFFICULTY, WORLDS, WORLD_THEMES } from "@/lib/gameData";
import type { World } from "@/lib/gameData";
import {
  isWorldComplete,
  prepareSkipTest,
  SKIP_MAX_MISTAKES,
  type SkipOutcome,
} from "@/lib/gameRules";
import { PhoneShell, ChunkyButton, Confetti } from "@/components/cyber/UI";
import { QuizRunner } from "@/components/cyber/QuizRunner";
import { usePlayer } from "@/contexts/GameContext";
import { Shield, X } from "lucide-react";

const LIVES = SKIP_MAX_MISTAKES + 1;

export default function SkipTest() {
  const [, params] = useRoute("/skip/:worldId");
  const { progress } = usePlayer();
  const world = WORLDS.find((w) => w.id === params?.worldId);
  const [attempt, setAttempt] = useState(0);
  // Checked once on arrival: passing the test completes the world, and the
  // result screen must still show after that.
  const [alreadyDone] = useState(() => !!world && isWorldComplete(world, progress));

  if (!world || alreadyDone) return <Redirect to="/learn" />;
  return <SkipAttempt key={`${world.id}-${attempt}`} world={world} onRetry={() => setAttempt((a) => a + 1)} />;
}

function SkipAttempt({ world, onRetry }: { world: World; onRetry: () => void }) {
  const [, navigate] = useLocation();
  const { finishSkip } = usePlayer();
  const [stage, setStage] = useState<"intro" | "test">("intro");
  const [questions] = useState(() => prepareSkipTest(world));
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [outcome, setOutcome] = useState<SkipOutcome | null>(null);
  const t = WORLD_THEMES[world.theme];
  const diff = DIFFICULTY[world.difficulty];
  const wi = WORLDS.findIndex((w) => w.id === world.id);
  const earlier = WORLDS.slice(0, wi);

  if (stage === "intro") {
    return (
      <PhoneShell>
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: t.bg }} />
        <div className="absolute inset-0 bg-[#0b1730]/70" />
        <div className="relative h-full flex flex-col px-6 pt-5 pb-6 text-white overflow-y-auto app-scroll">
          <button
            onClick={() => navigate(`/learn/${world.id}`)}
            aria-label="Close"
            className="self-start w-9 h-9 rounded-full bg-white/15 flex items-center justify-center"
          >
            <X size={20} />
          </button>
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <span className="text-6xl animate-pop-in">{world.icon}</span>
            <p className="mt-3 text-[12px] font-extrabold uppercase tracking-wider">
              <span className="rounded-full px-2 py-0.5" style={{ color: diff.color, background: diff.bg }}>
                {diff.label} · {world.ages}
              </span>
            </p>
            <h1 className="font-display font-extrabold text-3xl mt-2 leading-tight">Test out of {world.name}</h1>
            <p className="font-bold text-white/85 mt-2 text-[15px] max-w-xs">
              Already know this stuff? Prove it and jump ahead!
            </p>

            <div className="mt-6 w-full max-w-xs space-y-2.5 text-left">
              <div className="flex items-center gap-3 rounded-2xl bg-white/12 px-4 py-3">
                <span className="text-2xl">❓</span>
                <p className="font-bold text-[14px]">
                  <b>{questions.length} questions</b> from this world{earlier.length ? " and earlier ones" : ""}.
                </p>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-white/12 px-4 py-3">
                <span className="flex gap-0.5">
                  {Array.from({ length: LIVES }, (_, i) => (
                    <Shield key={i} size={22} className="text-[#5fd6e3] fill-[#bdeef3]" />
                  ))}
                </span>
                <p className="font-bold text-[14px]">
                  <b>{LIVES} shields.</b> Each wrong answer breaks one. Lose them all and the test ends.
                </p>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-white/12 px-4 py-3">
                <span className="text-2xl">⚡</span>
                <p className="font-bold text-[14px]">
                  Pass to mark <b>every lesson up to the {world.name} boss</b> as done.
                </p>
              </div>
            </div>
            <p className="mt-4 text-[13px] font-bold text-white/70 max-w-xs">
              No pressure: you can always play the lessons instead, and come back to practise any time.
            </p>
          </div>
          <div className="space-y-3">
            <ChunkyButton
              color="sun"
              className="w-full py-4 text-lg"
              onClick={() => {
                setStartedAt(Date.now());
                setStage("test");
              }}
            >
              Start the test ⚡
            </ChunkyButton>
            <ChunkyButton color="white" className="w-full py-3.5" onClick={() => navigate(`/learn/${world.id}`)}>
              Not now
            </ChunkyButton>
          </div>
        </div>
      </PhoneShell>
    );
  }

  if (!outcome) {
    return (
      <PhoneShell>
        <div className="absolute inset-0 bg-[#f4fafb]" />
        <QuizRunner
          questions={questions}
          lives={LIVES}
          onExit={() => navigate(`/learn/${world.id}`)}
          onFinish={(answers) =>
            setOutcome(
              finishSkip(world, answers, questions.length, Math.round((Date.now() - startedAt) / 1000)),
            )
          }
        />
      </PhoneShell>
    );
  }

  const { passed, correct, total, mistakes, credited, xp, keys } = outcome;
  const prizes = COLLECTIBLES.filter((c) => outcome.collectibles.includes(c.id));
  const next = WORLDS[wi + 1];

  return (
    <PhoneShell>
      <div
        className="absolute inset-0"
        style={{
          background: passed ? "linear-gradient(160deg,#ffc93c,#f08a24)" : "linear-gradient(160deg,#2a4474,#15294d)",
        }}
      />
      {passed && <Confetti />}
      <div className="relative h-full flex flex-col items-center justify-center px-8 text-center text-white overflow-y-auto app-scroll">
        <img src={passed ? ASSETS.mascotCheer : ASSETS.mascotSad} alt="" className="w-36 h-36 animate-pop-in" />
        <h1 className="font-display font-extrabold text-3xl mt-2">
          {passed ? "You tested out! ⚡" : "Not this time, Agent"}
        </h1>
        <p className="font-bold text-white/90 mt-1 text-[15px]">
          {passed
            ? credited
              ? `${credited} lesson${credited === 1 ? "" : "s"} unlocked and marked done${next ? `. ${next.name} is open!` : "!"}`
              : "You'd already finished everything up to here. Nice!"
            : mistakes > SKIP_MAX_MISTAKES
              ? `${mistakes} answers missed, so your shields ran out. Play the lessons to power up, then try again!`
              : "Answer every question to finish the test."}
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

        {prizes.map((c) => (
          <div key={c.id} className="mt-4 flex items-center gap-3 rounded-2xl bg-white/15 px-4 py-3 animate-pop-in">
            <img src={c.img} alt="" className="w-12 h-12" />
            <p className="text-left font-extrabold">
              New collectible!
              <br />
              <span className="font-display text-lg">{c.name}</span>
            </p>
          </div>
        ))}

        {mistakes > 0 && (
          <p className="mt-4 text-[14px] font-bold text-white/85">
            Questions you missed are saved in Review so you can practise them.
          </p>
        )}

        <div className="mt-6 w-full max-w-xs space-y-3 pb-6">
          {passed && next ? (
            <ChunkyButton color="lime" className="w-full py-4 text-lg" onClick={() => navigate(`/learn/${next.id}`)}>
              On to {next.name}
            </ChunkyButton>
          ) : (
            !passed && (
              <ChunkyButton color="lime" className="w-full py-4 text-lg" onClick={onRetry}>
                Try Again
              </ChunkyButton>
            )
          )}
          <ChunkyButton
            color="white"
            className="w-full py-4 text-lg"
            onClick={() => navigate(passed ? `/learn/${world.id}` : "/learn")}
          >
            Back to Path
          </ChunkyButton>
        </div>
      </div>
    </PhoneShell>
  );
}
