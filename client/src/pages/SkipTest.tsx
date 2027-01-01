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
import { COLLECTIBLES, DIFFICULTY, WORLDS, WORLD_THEMES } from "@/lib/gameData";
import type { World } from "@/lib/gameData";
import { canOpenWorld, canSkipTo } from "@/lib/classroom";
import {
  isWorldComplete,
  prepareSkipTest,
  SKIP_MAX_MISTAKES,
  type SkipOutcome,
} from "@/lib/gameRules";
import { PhoneShell, ChunkyButton } from "@/components/cyber/UI";
import { useClimbOnLeave } from "@/components/cyber/LeagueClimb";
import { LessonRewards } from "@/components/cyber/LessonRewards";
import { RisingStarHero, SadHero, STAR_BURST_MS } from "@/components/cyber/CelebrateHero";
import { QuizRunner } from "@/components/cyber/QuizRunner";
import { usePlayer } from "@/contexts/GameContext";
import { Shield, X } from "lucide-react";

const LIVES = SKIP_MAX_MISTAKES + 1;

export default function SkipTest() {
  const [, params] = useRoute("/skip/:worldId");
  const { progress, access } = usePlayer();
  const world = WORLDS.find((w) => w.id === params?.worldId);
  const [attempt, setAttempt] = useState(0);
  // Checked once on arrival: passing the test completes the world, and the
  // result screen must still show after that.
  const [alreadyDone] = useState(() => !!world && isWorldComplete(world, progress));

  if (!world || alreadyDone || !canSkipTo(world, access)) return <Redirect to="/learn" />;
  return <SkipAttempt key={`${world.id}-${attempt}`} world={world} onRetry={() => setAttempt((a) => a + 1)} />;
}

function SkipAttempt({ world, onRetry }: { world: World; onRetry: () => void }) {
  const [, navigate] = useLocation();
  const { finishSkip, progress, access } = usePlayer();
  const { leave, climb } = useClimbOnLeave();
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

  if (climb) return climb;

  const { passed, correct, total, mistakes, credited, xp, keys } = outcome;
  const prizes = COLLECTIBLES.filter((c) => outcome.collectibles.includes(c.id));
  // A teacher may have closed the next world.
  const next = [WORLDS[wi + 1]].find((w) => w && canOpenWorld(w, progress, access));

  // The same page as a finished lesson (Quiz.tsx), with Bolt turning into a star.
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
        perfect={passed && mistakes === 0}
        correct={correct}
        total={total}
        xp={xp}
        keys={keys}
        totalXp={progress.xp}
        totalKeys={progress.keys}
        confettiAt={STAR_BURST_MS}
        hero={
          passed ? (
            <RisingStarHero
              className={`aspect-[1200/1300] -mt-4 mb-1 ${prizes.length ? "h-[min(18rem,31dvh)]" : "h-[min(20rem,36dvh)]"}`}
            />
          ) : (
            <SadHero className="h-[min(17rem,30dvh)] aspect-[1000/1080] mb-2" />
          )
        }
        header={
          <h1 className="results-title font-display font-extrabold">{passed ? "You tested out!" : "Not this time, Agent"}</h1>
        }
      >
        {prizes.length > 0 && (
          <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white/15 px-4 py-2 animate-pop-in">
            <div className="flex -space-x-5">
              {prizes.slice(0, 4).map((c) => (
                <img key={c.id} src={c.img} alt="" className="w-12 h-12" />
              ))}
            </div>
            <p className="text-left font-extrabold">
              {prizes.length === 1 ? "New collectible!" : "New collectibles!"}
              <br />
              <span className="font-display text-lg">
                {prizes.length === 1 ? prizes[0].name : `${prizes.length} to discover`}
              </span>
            </p>
          </div>
        )}

        <p className="mt-5 max-w-[19rem] text-[17px] leading-snug font-semibold text-white/90 text-balance">
          {!passed
            ? mistakes > SKIP_MAX_MISTAKES
              ? "Your shields ran out. Play the lessons to power up, then try again!"
              : "Answer every question to finish the test."
            : credited
              ? `You're a rising star! ${credited} lesson${credited === 1 ? "" : "s"} done${next ? `, and ${next.name} is open` : ""}.`
              : "You'd already finished everything up to here. Nice!"}
        </p>

        <div className="mt-6 w-full max-w-xs space-y-3 pb-6">
          {!passed && (
            <ChunkyButton color="lime" className="w-full py-4 text-lg" onClick={onRetry}>
              Try Again
            </ChunkyButton>
          )}
          {passed && next && (
            <ChunkyButton color="lime" className="w-full py-4 text-lg" onClick={() => leave(`/learn/${next.id}`)}>
              On to {next.name}
            </ChunkyButton>
          )}
          <ChunkyButton
            color={passed && !next ? "lime" : "white"}
            className={`w-full ${passed && next ? "py-3.5" : "py-4 text-lg"}`}
            onClick={() => leave(passed ? `/learn/${world.id}` : "/learn")}
          >
            Back to Path
          </ChunkyButton>
          {passed && !next && (
            <ChunkyButton color="white" className="w-full py-3.5" onClick={() => leave("/home")}>
              Home
            </ChunkyButton>
          )}
        </div>
      </LessonRewards>
    </PhoneShell>
  );
}
