/**
 * A boss battle, from the cutscene to the final blow.
 *
 *  intro  "BOSS BATTLE" slams in, the boss drops down as a silhouette, a flash
 *         shows it in full colour and its story slides up. Tap to skip ahead.
 *  fight  the boss on top, questions underneath. Rules: lib/battle.ts.
 *  won    the boss is blasted into the sky.   lost   it laughs.
 *
 * All the art and motion is in assets/animations/battle.riv (see battleRive.ts).
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { X } from "lucide-react";
import type { Lesson, World } from "@/lib/gameData";
import type { AnswerResult, PreparedQuestion } from "@/lib/gameRules";
import {
  FIRE_CHARGE,
  HIT_DAMAGE,
  LIGHTNING_CHARGE,
  POWER_DAMAGE,
  RAGE_HEAL,
  SHIELDS,
  answerInBattle,
  battleResult,
  damageStage,
  firePower,
  isEnraged,
  newBattle,
  readyPower,
} from "@/lib/battle";
import { ATTACK_LANDS, BLAST_OFF, FIRE_LANDS, LANDS, STORM_LANDS, SWORDS_MEET, hasBattleArt, loadBattle, useBattleScene } from "@/lib/battleRive";
import { prefersReducedMotion } from "@/lib/rive";
import { cn } from "@/lib/utils";
import { BOSS_LOOKS } from "@/components/cyber/BossBanner";
import { AnswerBar, QuestionBody, initialResponse, isCorrectAnswer, isReady } from "@/components/cyber/QuizRunner";
import { ChunkyButton, Confetti, RichText } from "@/components/cyber/UI";
import { VisualView } from "@/components/cyber/Visuals";

type Phase = "intro" | "fight" | "won" | "lost";
/** Cutscene: letters only, then the silhouette, then full colour with the story. */
type Beat = "title" | "shadow" | "reveal";

const POWER_NAMES = { fire: "Fireball", lightning: "Lightning Storm" } as const;

/** Where each boss's head and feet are on its artboard (0 to 1000), to size it and stand it on the floor. */
const BODY: Record<string, [top: number, feet: number]> = {
  VaultLock: [150, 750],
  PhantomPhisher: [70, 830],
  TrollStorm: [200, 783],
  BugBrigade: [140, 850],
  Shapeshifter: [130, 847],
  Eavesdropper: [225, 846],
  CountCryptic: [146, 856],
  Ringmaster: [55, 912],
  SystemBreach: [190, 822],
  InjectosFortress: [195, 843],
  FinalFlag: [145, 836],
  GrandFinale: [95, 876],
};

/** Scales the boss to `size` (1 = as drawn), or down to `room`, and puts its feet on the bottom edge of the canvas. */
function stand(art: string, size: number, room = Infinity) {
  const [top, feet] = BODY[art];
  const scale = Math.min(size, room / (feet - top));
  return `translate(-50%, ${(((1000 - feet) / 1200 - 0.045) * scale * 100).toFixed(1)}%) scale(${scale.toFixed(3)})`;
}

/** The scene is this much bigger than its frame on every side. */
const BLEED = 16;
/** The letters' top and bottom edge on the Title artboard, as a share of its height. */
const LETTERS = [0.16, 0.86];

/**
 * Shares the cutscene out so "BOSS BATTLE" is always clear of the boss: the
 * title sits at the top, and the boss gets whatever is left down to `floor`
 * (px from the bottom of the screen). Short screens get a smaller title, and
 * very short ones none, as it has already been shown full size.
 */
function layOutIntro(frame: { w: number; h: number }, floor: number, big: number, wish: number) {
  const width = (frame.w + BLEED * 2) * 1.12;
  const letters = (width * 900 * (LETTERS[1] - LETTERS[0])) / 1300;
  const unit = width / 1300; // px per unit of the boss's artboard
  const space = frame.h - floor - 26; // 26 = air above the title, under it and at the boss's feet
  const fit = Math.min(big, (space - wish * unit) / letters);
  const title = fit >= 0.36 ? fit : space >= 200 ? 0.36 : 0;
  return {
    title,
    top: BLEED + 8 - (width * 900 * LETTERS[0] * title) / 1300,
    room: Math.max(120, (space - letters * title) / unit),
  };
}

/** "Boss: The Vault Lock" → "The Vault Lock" */
export const bossName = (lesson: Lesson) => lesson.title.replace(/^Boss:\s*/i, "");

interface Props {
  world: World;
  lesson: Lesson;
  questions: PreparedQuestion[];
  /** Straight to the fight, for a rematch. */
  skipIntro?: boolean;
  /** V.I.P XP for each right answer. */
  perRight?: number;
  onExit: () => void;
  onFinish: (answers: AnswerResult[], won: boolean) => void;
}

export function BossBattle(props: Props) {
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  useEffect(() => {
    let gone = false;
    loadBattle().then(
      () => !gone && setStatus("ready"),
      () => !gone && setStatus("failed"),
    );
    return () => {
      gone = true;
    };
  }, []);
  // If the art can't load the battle still works, just without the pictures.
  return status === "loading" ? (
    <div className="absolute inset-0 bg-[#0b0716]" aria-busy="true" aria-label="Loading the battle" />
  ) : (
    <Battle {...props} />
  );
}

function Battle({ world, lesson, questions, skipIntro, perRight, onExit, onFinish }: Props) {
  const look = BOSS_LOOKS[lesson.id];
  const name = bossName(lesson);
  const [calm] = useState(prefersReducedMotion);

  const [phase, setPhase] = useState<Phase>(skipIntro ? "fight" : "intro");
  const [beat, setBeat] = useState<Beat>(skipIntro || calm ? "reveal" : "title");
  const [battle, setBattle] = useState(() => newBattle(world.difficulty));
  // The health on screen drops when the blow lands, a moment after the rules decide it.
  const [health, setHealth] = useState(battle.health);
  const [bossIn, setBossIn] = useState(calm);
  const [busy, setBusy] = useState(false);
  const [popup, setPopup] = useState<{ id: number; text: string; kind: "hit" | "power" | "heal" } | null>(null);
  const [ended, setEnded] = useState(false);
  /** The boss stands on top of its story. */
  const [storyHeight, setStoryHeight] = useState(300);

  const [qi, setQi] = useState(0);
  const q = questions[qi % questions.length];
  const [response, setResponse] = useState(() => initialResponse(questions[0]));
  const [checked, setChecked] = useState(false);
  const [answers, setAnswers] = useState<AnswerResult[]>([]);
  const correct = isCorrectAnswer(q, response);
  const result = battleResult(battle);
  const power = readyPower(battle);
  const stage = damageStage({ ...battle, health });

  const boss = useBattleScene(look.art, { numbers: { stage: calm ? Math.min(stage, 1) : stage } });
  const effects = useBattleScene("Effects");
  const arena = useRef<HTMLDivElement>(null);
  const flash = useRef<HTMLDivElement>(null);

  /** Size of the screen, for laying out the cutscene. */
  const root = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState({ w: 390, h: 844 });
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const measure = () => setFrame({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  /* ----- timing ----- */
  const timers = useRef(new Set<number>());
  const after = useCallback((ms: number, run: () => void) => {
    const id = window.setTimeout(() => {
      timers.current.delete(id);
      run();
    }, ms);
    timers.current.add(id);
  }, []);
  const stopTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current.clear();
  };
  useEffect(() => stopTimers, []);

  /* ----- moves ----- */
  const shake = (px: number, ms = 380) => {
    if (calm) return;
    const steps = [0, 1, -0.8, 0.6, -0.4, 0.2, 0];
    arena.current?.animate(
      steps.map((s, i) => ({ transform: `translate(${s * px}px, ${(i % 2 ? 0.5 : -0.4) * s * px}px)` })),
      { duration: ms, easing: "ease-out" },
    );
  };
  const flashScreen = (color: string, strength: number, ms: number) => {
    if (calm || !flash.current) return;
    flash.current.style.background = color;
    flash.current.animate([{ opacity: strength }, { opacity: 0 }], { duration: ms, easing: "ease-out" });
  };
  const show = (text: string, kind: "hit" | "power" | "heal") => setPopup((p) => ({ id: (p?.id ?? 0) + 1, text, kind }));
  const move = (scene: { fire: (t: string) => void }, trigger: string) => {
    if (!calm) scene.fire(trigger);
  };
  const landed = (ms: number, run: () => void) => (calm ? run() : after(ms, run));

  const enter = useCallback(() => {
    setBossIn(true);
    if (calm) return;
    boss.fire("enter");
    after(LANDS, () => shake(12, 460));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calm, after, boss.fire]);

  useEffect(() => {
    if (calm) return;
    if (skipIntro) after(350, enter);
    else {
      after(230, () => shake(7));
      after(900, () => shake(9));
      after(1900, () => {
        setBeat("shadow");
        enter();
      });
      after(3000, reveal);
    }
    return stopTimers;
    // The cutscene runs once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function reveal() {
    setBeat("reveal");
    flashScreen("#fff", 0.85, 620);
  }
  const skip = () => {
    if (phase !== "intro" || beat === "reveal") return;
    stopTimers();
    if (!bossIn) enter();
    reveal();
  };

  const check = () => {
    if (checked || busy || result || !isReady(q, response)) return;
    const next = answerInBattle(battle, correct);
    const healed = !correct && isEnraged(battle);
    setChecked(true);
    setAnswers((a) => [...a, { key: q.key, lessonId: q.lessonId, qIndex: q.qIndex, correct }]);
    setBattle(next);
    if (correct) {
      move(effects, "hit");
      move(boss, "hit");
      shake(5, 260);
      setHealth(next.health);
      show(`−${HIT_DAMAGE}`, "hit");
    } else {
      move(boss, "attack");
      move(effects, "attack");
      landed(ATTACK_LANDS, () => {
        shake(14, 480);
        flashScreen("#e11d48", 0.5, 420);
      });
      if (healed)
        landed(900, () => {
          move(effects, "heal");
          setHealth(next.health);
          show(`+${next.health - battle.health || RAGE_HEAL}`, "heal");
        });
    }
  };

  const usePower = () => {
    if (!power || busy || result) return;
    const next = firePower(battle);
    const storm = power === "lightning";
    setBattle(next);
    setBusy(true);
    move(effects, storm ? "storm" : "fire");
    if (storm) after(100, () => flashScreen("#fff", 0.3, 160));
    landed(storm ? STORM_LANDS : FIRE_LANDS, () => {
      move(boss, "big");
      shake(storm ? 16 : 12, 620);
      flashScreen(storm ? "#dff6ff" : "#ffb02c", storm ? 0.65 : 0.4, 420);
      setHealth(next.health);
      show(`−${POWER_DAMAGE[power]}`, "power");
    });
    landed(1500, () => {
      setBusy(false);
      if (battleResult(next) === "won") end("won");
    });
  };

  const end = (how: "won" | "lost") => {
    setPhase(how);
    setPopup(null);
    if (how === "won") {
      landed(700, () => {
        move(boss, "defeat");
        move(effects, "fly");
      });
      landed(700 + BLAST_OFF, () => {
        shake(12);
        flashScreen("#fff", 0.6, 360);
        setBossIn(!calm);
        setEnded(true);
      });
    } else {
      landed(600, () => move(boss, "won"));
      landed(1100, () => setEnded(true));
    }
  };

  const nextQuestion = () => {
    if (busy) return;
    if (result) return end(result);
    setQi(qi + 1);
    setResponse(initialResponse(questions[(qi + 1) % questions.length]));
    setChecked(false);
    setPopup(null);
  };

  const fighting = phase === "fight";
  const intro = phase === "intro";
  const plan =
    beat === "reveal" ? layOutIntro(frame, storyHeight + 14, 0.56, 500) : layOutIntro(frame, frame.h * 0.26, 0.7, 780);

  return (
    <div ref={root} className="absolute inset-0 flex flex-col overflow-hidden bg-[#f4fafb]">
      <div
        onClick={skip}
        className={cn(
          "relative z-10 shrink-0 overflow-hidden transition-[height] duration-[600ms] ease-[cubic-bezier(.3,0,.1,1)]",
          fighting && "border-b-4",
        )}
        style={{ height: fighting ? "clamp(200px, 35%, 290px)" : "100%", borderColor: look.border, background: look.bg }}
      >
        {/* the scene is a little bigger than its frame, so shaking never shows an edge */}
        <div
          ref={arena}
          className="absolute -inset-4"
          style={{ background: `radial-gradient(circle at 50% 58%, ${look.chip}, ${look.bg} 78%)` }}
        >
          <Scene artboard="Rays" cover className="absolute inset-0 w-full h-full opacity-80" />
          {fighting && stage === 2 && <div className="absolute inset-0 battle-rage" />}
          <div
            className="absolute inset-0 bg-[#0b0716] transition-opacity duration-500"
            style={{ opacity: beat === "title" ? 0.8 : beat === "shadow" ? 0.35 : 0 }}
          />

          {/* the boss and the effects drawn over it share one box, so they line up */}
          <div
            className="absolute left-1/2 w-[112%] aspect-[1300/1200] origin-bottom pointer-events-none transition-[bottom,transform] duration-[600ms] ease-[cubic-bezier(.3,0,.1,1)]"
            style={
              fighting
                ? { bottom: 20, transform: stand(look.art, 0.74, 435) }
                : intro && beat === "reveal"
                  ? { bottom: storyHeight + 26, transform: stand(look.art, 0.8, Math.min(500, plan.room)) }
                  : { bottom: "26%", transform: stand(look.art, 1, intro ? plan.room : undefined) }
            }
          >
            <canvas
              ref={boss.canvas}
              role="img"
              aria-label={name}
              className="absolute inset-0 w-full h-full"
              style={{ opacity: bossIn ? 1 : 0, filter: beat === "reveal" ? undefined : "brightness(0)" }}
            />
            <canvas ref={effects.canvas} aria-hidden className="absolute inset-0 w-full h-full" />
          </div>

          {intro && (
            <Scene
              artboard="Title"
              label="Boss battle!"
              className="absolute left-1/2 w-[112%] aspect-[1300/900] pointer-events-none transition-[top,transform,opacity] duration-500 ease-[cubic-bezier(.3,0,.1,1)] origin-top"
              style={
                beat === "title"
                  ? { top: "26%", transform: "translateX(-50%)" }
                  : { top: plan.top, transform: `translateX(-50%) scale(${plan.title.toFixed(3)})`, opacity: plan.title ? 1 : 0 }
              }
            />
          )}
          <div ref={flash} className="absolute inset-0 opacity-0 pointer-events-none" />

          {popup && (
            <span
              key={popup.id}
              aria-hidden
              className={cn(
                "battle-number absolute left-1/2 top-[38%] font-display font-extrabold pointer-events-none",
                popup.kind === "hit" && "text-[34px] text-[#ffd23c]",
                popup.kind === "power" && "text-[52px] text-[#ff7a2c]",
                popup.kind === "heal" && "text-[34px] text-[#7dff8a]",
              )}
            >
              {popup.text}
            </span>
          )}
        </div>

        {fighting && (
          <>
            <Hud name={name} health={health} max={battle.maxHealth} stage={stage} shields={battle.shields} onExit={onExit} />
            {!result && <PowerButton charge={battle.charge} power={power} disabled={busy} onUse={usePower} />}
          </>
        )}
        {intro && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onExit();
            }}
            className="absolute left-4 top-4 z-20 w-9 h-9 rounded-full bg-black/35 text-white flex items-center justify-center"
            aria-label="Quit"
          >
            <X size={20} strokeWidth={2.8} />
          </button>
        )}

        {intro && beat === "reveal" && (
          <Story
            lesson={lesson}
            name={name}
            border={look.border}
            onHeight={setStoryHeight}
            onFight={() => {
              stopTimers();
              setPhase("fight");
            }}
          />
        )}
        {(phase === "won" || phase === "lost") && ended && (
          <Ending won={phase === "won"} name={name} onContinue={() => onFinish(answers, phase === "won")} />
        )}
      </div>

      {fighting && (
        <div className="flex-1 min-h-0 flex flex-col animate-rise-in">
          <QuestionBody q={q} response={response} checked={checked} onChange={setResponse} onSubmit={check} className="pt-4" />
          <AnswerBar
            q={q}
            checked={checked}
            correct={correct}
            ready={isReady(q, response) && !busy}
            note={
              !correct &&
              (result === "lost"
                ? "That was your last shield!"
                : `${name} broke a shield${stage === 2 ? " and healed" : ""}. ${battle.shields} left.`)
            }
            perRight={perRight}
            nextLabel={result === "won" ? "Finish the boss! 💥" : "Continue"}
            onCheck={check}
            onNext={nextQuestion}
          />
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {fighting && `Boss health ${health} of ${battle.maxHealth}. ${battle.shields} shields left.${power ? ` ${POWER_NAMES[power]} ready.` : ""}`}
      </p>
    </div>
  );
}

/** An artboard that just plays. */
function Scene({
  artboard,
  cover,
  label,
  className,
  style,
}: {
  artboard: string;
  cover?: boolean;
  label?: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const { canvas } = useBattleScene(artboard, { cover });
  return (
    <canvas
      ref={canvas as RefObject<HTMLCanvasElement>}
      className={className}
      style={style}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    />
  );
}

function Hud({
  name,
  health,
  max,
  stage,
  shields,
  onExit,
}: {
  name: string;
  health: number;
  max: number;
  stage: 0 | 1 | 2;
  shields: number;
  onExit: () => void;
}) {
  const share = `${(health / max) * 100}%`;
  return (
    <div className="absolute inset-x-0 top-0 px-3 pt-3 flex items-start gap-2.5 animate-rise-in">
      <button
        onClick={onExit}
        className="mt-1 w-8 h-8 shrink-0 rounded-full bg-black/35 text-white flex items-center justify-center"
        aria-label="Quit"
      >
        <X size={18} strokeWidth={3} />
      </button>
      <div className="flex-1 min-w-0">
        <p className="font-display font-extrabold text-[15px] leading-tight truncate text-white [text-shadow:0_2px_0_rgba(0,0,0,.35)]">
          {name}
        </p>
        <div
          className="relative mt-1 h-[21px] rounded-full bg-black/55 border-[3px] border-black/50 overflow-hidden"
          role="meter"
          aria-label="Boss health"
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuenow={health}
        >
          <div className="absolute inset-y-0 left-0 rounded-full bg-white/80 transition-[width] duration-700 delay-300" style={{ width: share }} />
          <div
            className="absolute inset-y-0 left-0 rounded-full transition-[width,background-color] duration-200"
            style={{ width: share, backgroundColor: ["#7ed321", "#ffb020", "#ff3b4e"][stage] }}
          >
            <div className="mx-1.5 mt-[2px] h-[3px] rounded-full bg-white/45" />
          </div>
          <span className="absolute inset-0 flex items-center justify-center text-[11px] leading-none font-extrabold tabular-nums text-white [text-shadow:0_1px_2px_rgba(0,0,0,.9),0_0_2px_rgba(0,0,0,.8)]">
            {health}/{max}
          </span>
        </div>
        {stage === 2 && health > 0 && (
          <p className="mt-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#ffb3bb] [text-shadow:0_1px_0_rgba(0,0,0,.5)]">
            Furious! Its attacks heal it
          </p>
        )}
      </div>
      <div className="flex -mr-1" role="img" aria-label={`${shields} shields left`}>
        {Array.from({ length: SHIELDS }, (_, i) => (
          <ShieldIcon key={i} broken={i >= shields} />
        ))}
      </div>
    </div>
  );
}

function ShieldIcon({ broken }: { broken: boolean }) {
  const { canvas, fire } = useBattleScene("Shield");
  useEffect(() => {
    if (!broken) return;
    const id = window.setTimeout(() => fire("smash"), prefersReducedMotion() ? 0 : ATTACK_LANDS);
    return () => clearTimeout(id);
  }, [broken, fire]);
  return <canvas ref={canvas} aria-hidden className="w-10 h-[43px] -mx-1 -mt-0.5" />;
}

/** Fills with right answers in a row. Tap it once it's lit to use the power-up. */
function PowerButton({
  charge,
  power,
  disabled,
  onUse,
}: {
  charge: number;
  power: ReturnType<typeof readyPower>;
  disabled: boolean;
  onUse: () => void;
}) {
  const { canvas } = useBattleScene("Power", { numbers: { level: power === "lightning" ? 2 : power === "fire" ? 1 : 0 } });
  const left = FIRE_CHARGE - charge;
  return (
    <div className="absolute right-2.5 bottom-3 flex flex-col items-center gap-1 animate-rise-in">
      <button
        onClick={(e) => {
          e.stopPropagation();
          onUse();
        }}
        disabled={!power || disabled}
        aria-label={power ? `Use ${POWER_NAMES[power]}` : `Power-up: ${left} more right in a row`}
        className={cn(
          "relative w-[72px] h-[72px] rounded-full border-4 transition-colors",
          power ? "battle-ready active:scale-95" : "bg-black/40 border-white/25",
          power === "fire" && "bg-[#7a1d08] border-[#ff9d1c]",
          power === "lightning" && "bg-[#1b3a8f] border-[#ffe36b]",
        )}
      >
        <canvas ref={canvas} aria-hidden className="absolute inset-0 w-full h-full" />
      </button>
      <span className="flex gap-1" aria-hidden>
        {Array.from({ length: LIGHTNING_CHARGE }, (_, i) => (
          <span
            key={i}
            className={cn(
              "w-2.5 h-2.5 rounded-full border-2 border-black/40 transition-colors",
              i >= charge ? "bg-white/25" : i < FIRE_CHARGE ? "bg-[#ff9d1c]" : "bg-[#ffe36b]",
            )}
          />
        ))}
      </span>
      <span className="rounded-full bg-black/45 px-2 py-0.5 text-[11px] font-extrabold text-white whitespace-nowrap">
        {power ? `Tap! −${POWER_DAMAGE[power]}` : `${left} more`}
      </span>
    </div>
  );
}

function Rule({ icon, children }: { icon: string; children: ReactNode }) {
  return (
    <li className="flex items-center gap-2.5">
      <span className="text-[16px] leading-none w-6 text-center" aria-hidden>
        {icon}
      </span>
      <span>{children}</span>
    </li>
  );
}

function Story({
  lesson,
  name,
  border,
  onHeight,
  onFight,
}: {
  lesson: Lesson;
  name: string;
  border: string;
  onHeight: (px: number) => void;
  onFight: () => void;
}) {
  const card = lesson.cards[0];
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const measure = () => onHeight(el.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [onHeight]);
  return (
    <div
      ref={root}
      className="absolute inset-x-0 bottom-0 max-h-[58%] rounded-t-[1.8rem] bg-white border-t-[6px] flex flex-col battle-story"
      style={{ borderColor: border }}
    >
      <div className="flex-1 min-h-0 overflow-y-auto app-scroll px-5 pt-3.5">
        <h1 className="font-display font-extrabold text-[22px] leading-tight text-[#15294d]">{name}</h1>
        {card && (
          <p className="mt-1 text-[14.5px] leading-snug font-semibold text-[#3c4a63]">
            <RichText text={card.body} />
          </p>
        )}
        <ul className="mt-2.5 space-y-1 rounded-2xl bg-[#f1f6fb] px-3 py-2 text-[13px] leading-snug font-bold text-[#15294d]">
          <Rule icon="⚔️">Right answers hit the boss.</Rule>
          <Rule icon="🔥">{FIRE_CHARGE} in a row charges a Fireball. Tap to throw!</Rule>
          <Rule icon="⚡">Save up {LIGHTNING_CHARGE} in a row for a Lightning Storm.</Rule>
          <Rule icon="🛡️">Wrong answers break a shield. You have {SHIELDS}.</Rule>
        </ul>
        {card?.visual && (
          <div className="mt-3">
            <VisualView visual={card.visual} />
          </div>
        )}
      </div>
      <div className="px-5 pt-3 pb-4">
        <FightButton onFight={onFight} />
      </div>
    </div>
  );
}

/** The animated "FIGHT!" button. Tapping it smashes the swords together, then the battle starts. */
function FightButton({ onFight }: { onFight: () => void }) {
  const [pressed, setPressed] = useState(false);
  const { canvas, fire } = useBattleScene("FightButton", { booleans: { pressed } });
  const going = useRef(0);
  useEffect(() => () => clearTimeout(going.current), []);
  const go = (e: { stopPropagation: () => void }) => {
    e.stopPropagation(); // a tap on the scene behind skips the cutscene
    if (going.current) return;
    if (prefersReducedMotion() || !hasBattleArt()) return onFight();
    fire("go");
    going.current = window.setTimeout(onFight, SWORDS_MEET + 190);
  };
  if (!hasBattleArt())
    return (
      <ChunkyButton color="coral" className="w-full py-4 text-lg" onClick={go}>
        Fight! ⚔️
      </ChunkyButton>
    );
  return (
    <button
      aria-label="Fight!"
      onClick={go}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      onPointerCancel={() => setPressed(false)}
      className="relative block w-full aspect-[1950/308] rounded-[1.1rem] touch-manipulation outline-none focus-visible:ring-4 focus-visible:ring-[#ff9d1c]/70 focus-visible:ring-offset-2"
    >
      {/* 90 units of glow around the 1950x308 button */}
      <canvas
        ref={canvas}
        aria-hidden
        className="absolute left-1/2 top-1/2 w-[109.23%] aspect-[2130/488] max-w-none -translate-x-1/2 -translate-y-1/2 pointer-events-none"
      />
    </button>
  );
}

function Ending({ won, name, onContinue }: { won: boolean; name: string; onContinue: () => void }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-end px-6 pb-7 text-center text-white">
      {won && <Confetti />}
      {won && <Scene artboard="KO" label="KO!" className="absolute left-1/2 top-[24%] -translate-x-1/2 w-[92%] aspect-[1000/700]" />}
      <div className="w-full animate-rise-in" style={{ animationDelay: won ? "700ms" : "0ms" }}>
        <h1 className="font-display font-extrabold text-[30px] leading-tight [text-shadow:0_3px_0_rgba(0,0,0,.35)]">
          {won ? `${name} is defeated!` : "Out of shields!"}
        </h1>
        <p className="mt-1 mb-5 text-[16px] font-bold text-white/90">
          {won ? "You blasted that boss sky high!" : `${name} wins this round. It can be beaten!`}
        </p>
        <ChunkyButton color={won ? "lime" : "white"} className="w-full py-4 text-lg" onClick={onContinue}>
          Continue
        </ChunkyButton>
      </div>
    </div>
  );
}
