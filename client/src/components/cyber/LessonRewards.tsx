/**
 * The rewards on the lesson results page: XP, questions correct and Cyber Keys
 * pop in and count up, then the XP and keys fly into the bar at the top.
 *
 * Rive file: assets/animations/rewards.riv (fileId 2822622). Every artboard
 * has a state machine and view model of the same name:
 *  - XP / Check / Keys: a stat card. value (string), pop (icon and number
 *    bounce in), done (glow when the count lands), send (the icon hops as its
 *    reward flies off), calm (bool: reduced motion: straight to the final pose).
 *    Check also has perfect (a gold burst that clears away again).
 *  - Backdrop: the glow, light rays, dust and slow confetti behind Bolt, on a
 *    seamless 8s loop. calm (bool) holds it still. The page centres the
 *    artboard point (400, 470) on him.
 *  - Level: the level bar. level, label (strings), fill (number: how many px
 *    of the bar are filled, 0 to 680), gain (glow while XP lands), up (badge pops).
 *  - KeyPill: the key counter from the home screen. value (string), bump (hops
 *    in time with the keys landing).
 *  - FlyXP / FlyKeys: go sends particles from (200, 900) to (200, 100). The
 *    canvas is turned and scaled so those points sit on the card and the bar.
 *  - LevelUp: level (string), go. Confetti: go.
 */
import { useEffect, useRef, useState } from "react";
import { Alignment, Fit, Layout, Rive, RiveFile, type ViewModelInstance } from "@rive-app/canvas";
import { levelFromXp } from "@/lib/gameData";
import { prefersReducedMotion } from "@/lib/rive";
import rewardsUrl from "../../../../assets/animations/rewards.riv?url";

type Scene = "XP" | "Check" | "Keys" | "Level" | "KeyPill" | "FlyXP" | "FlyKeys" | "LevelUp" | "Confetti" | "Backdrop";

const BAR_WIDTH = 680;
/** When the flying rewards land, in ms after "go" (they match the Rive timelines). */
const XP_LANDS = { first: 570, last: 1230 };
const KEYS_LAND = { first: 670, last: 1330 };

// One download and parse, shared by every canvas on the page.
let rewardsFile: Promise<RiveFile> | null = null;
function loadRewards() {
  rewardsFile ??= new Promise<RiveFile>((resolve, reject) => {
    const file = new RiveFile({
      src: rewardsUrl,
      onLoad: () => {
        file.getInstance(); // hold a reference so the file outlives each page visit
        resolve(file);
      },
      onLoadError: () => reject(new Error("rewards.riv failed to load")),
    });
    file.init();
  }).catch((error) => {
    rewardsFile = null;
    throw error;
  });
  return rewardsFile;
}

function openScene(file: RiveFile, name: Scene, canvas: HTMLCanvasElement) {
  return new Promise<{ rive: Rive; vm: ViewModelInstance }>((resolve, reject) => {
    const rive = new Rive({
      riveFile: file,
      canvas,
      artboard: name,
      stateMachine: name,
      autoplay: true,
      autoBind: true,
      layout: new Layout({ fit: name === "Confetti" ? Fit.Cover : Fit.Contain, alignment: Alignment.Center }),
      onLoad: () => {
        rive.resizeDrawingSurfaceToCanvas();
        const vm = rive.viewModelInstance;
        if (vm) resolve({ rive, vm });
        else reject(new Error(`${name} has no view model`));
      },
      onLoadError: () => reject(new Error(`${name} failed to load`)),
    });
  });
}

export interface LessonRewardsProps {
  passed: boolean;
  perfect: boolean;
  correct: number;
  total: number;
  /** Earned in this lesson. */
  xp: number;
  keys: number;
  /** An XP booster doubled the XP. */
  boosted?: boolean;
  /** The player's totals after those were added. */
  totalXp: number;
  totalKeys: number;
  /** When the confetti goes off, in ms, to match the mascot's animation. */
  confettiAt?: number;
  /** The mascot, shown in front of the glow. */
  hero: React.ReactNode;
  /** Title and message, between the mascot and the cards. */
  header: React.ReactNode;
  children: React.ReactNode;
}

export function LessonRewards(props: LessonRewardsProps) {
  // The totals can change while the page is open; the animation replays none of that.
  const [r] = useState(props);
  const root = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const canvases = useRef<Partial<Record<Scene, HTMLCanvasElement | null>>>({});
  const ref = (name: Scene) => (el: HTMLCanvasElement | null) => {
    canvases.current[name] = el;
  };

  const before = levelFromXp(r.totalXp - r.xp);
  const after = levelFromXp(r.totalXp);
  const levelledUp = after.level > before.level;

  useEffect(() => {
    let stopped = false;
    const opened: Rive[] = [];
    const vms: Partial<Record<Scene, ViewModelInstance>> = {};
    const calm = prefersReducedMotion();

    const setText = (scene: Scene, prop: string, value: string) => {
      const p = vms[scene]?.string(prop);
      if (p) p.value = value;
    };
    const fire = (scene: Scene, trigger: string) => {
      if (!stopped) vms[scene]?.trigger(trigger)?.trigger();
    };
    const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
    /** Calls step with 0 to 1 over ms, slowing towards the end. */
    const tween = (ms: number, step: (t: number) => void) =>
      new Promise<void>((done) => {
        const start = performance.now();
        const frame = (now: number) => {
          if (stopped) return done();
          const t = Math.min(1, Math.max(0, (now - start) / ms));
          step(1 - (1 - t) ** 2);
          if (t < 1) requestAnimationFrame(frame);
          else done();
        };
        requestAnimationFrame(frame);
      });

    const showXp = (n: number) => setText("XP", "value", `+${n}`);
    const showCorrect = (n: number) => setText("Check", "value", `${n}/${r.total}`);
    const showKeys = (n: number) => setText("Keys", "value", `+${n}`);
    const showKeyTotal = (n: number) => setText("KeyPill", "value", `${n}`);
    const showLevel = (xp: number, asLevel?: number) => {
      const now = levelFromXp(xp);
      // At the moment of levelling up the bar is shown full, not empty.
      const full = asLevel !== undefined && now.level > asLevel;
      const level = full ? asLevel : now.level;
      const into = full ? now.need : now.into;
      setText("Level", "level", `${level}`);
      setText("Level", "label", `Level ${level}  ·  ${Math.floor(into)}/${now.need} XP`);
      const fill = vms.Level?.number("fill");
      if (fill) fill.value = (into / now.need) * BAR_WIDTH;
    };

    /** Lays a flight canvas so its particles leave the card and land on the target. */
    const aim = (flight: "FlyXP" | "FlyKeys") => {
      const canvas = canvases.current[flight];
      const from = canvases.current[flight === "FlyXP" ? "XP" : "Keys"]?.getBoundingClientRect();
      const to = canvases.current[flight === "FlyXP" ? "Level" : "KeyPill"]?.getBoundingClientRect();
      const page = root.current?.getBoundingClientRect();
      if (!canvas || !from || !to || !page) return;
      const x0 = from.left + from.width * 0.5 - page.left;
      const y0 = from.top + from.height * 0.34 - page.top;
      const x1 = to.left + to.width * (flight === "FlyXP" ? 0.5 : 0.25) - page.left;
      const y1 = to.top + to.height * (flight === "FlyXP" ? 0.65 : 0.5) - page.top;
      const scale = Math.hypot(x1 - x0, y1 - y0) / 800;
      canvas.style.width = `${400 * scale}px`;
      canvas.style.height = `${1000 * scale}px`;
      canvas.style.left = `${(x0 + x1) / 2}px`;
      canvas.style.top = `${(y0 + y1) / 2}px`;
      canvas.style.transform = `translate(-50%, -50%) rotate(${Math.atan2(x1 - x0, y0 - y1)}rad)`;
    };

    const card = async (scene: "XP" | "Check" | "Keys", amount: number, show: (n: number) => void) => {
      fire(scene, "pop");
      await wait(330);
      if (amount > 0) {
        await tween(Math.min(800, 250 + amount * 45), (t) => show(Math.round(amount * t)));
        fire(scene, "done");
      }
    };

    const play = async () => {
      if (r.passed) void wait(r.confettiAt ?? 250).then(() => fire("Confetti", "go"));
      await wait(450);
      const xpCard = card("XP", r.xp, showXp);
      await wait(450);
      const checkCard = card("Check", r.correct, showCorrect).then(() => {
        if (r.perfect) fire("Check", "perfect");
      });
      await wait(450);
      await Promise.all([xpCard, checkCard, card("Keys", r.keys, showKeys)]);
      await wait(450);
      if (stopped) return;

      if (r.xp > 0) {
        aim("FlyXP");
        fire("XP", "send");
        await wait(150);
        fire("FlyXP", "go");
        fire("Level", "gain");
        await wait(XP_LANDS.first);
        const start = r.totalXp - r.xp;
        const cap = levelledUp ? before.need - before.into : r.xp; // XP needed to fill the bar
        await tween(XP_LANDS.last - XP_LANDS.first + 150, (t) => showLevel(start + cap * t, before.level));
        if (levelledUp) {
          fire("Level", "up");
          setText("LevelUp", "level", `${after.level}`);
          fire("LevelUp", "go");
          await wait(500);
          showLevel(start + cap); // the new level, empty bar
          await tween(700, (t) => showLevel(start + cap + (r.xp - cap) * t));
          await wait(1500);
        } else {
          await wait(200);
        }
      }

      if (r.keys > 0 && !stopped) {
        aim("FlyKeys");
        fire("Keys", "send");
        await wait(150);
        fire("FlyKeys", "go");
        fire("KeyPill", "bump");
        await wait(KEYS_LAND.first);
        await tween(KEYS_LAND.last - KEYS_LAND.first, (t) => showKeyTotal(Math.round(r.totalKeys - r.keys + r.keys * t)));
      }
    };

    /** Keeps the glow behind the mascot, wherever the layout puts him. */
    const placeBackdrop = () => {
      const box = hero.current?.getBoundingClientRect();
      const page = root.current?.getBoundingClientRect();
      if (!box || !page || !backdrop.current) return;
      backdrop.current.style.top = `${box.top + box.height / 2 - page.top}px`;
    };

    const showFinal = () => {
      showXp(r.xp);
      showCorrect(r.correct);
      showKeys(r.keys);
      showKeyTotal(r.totalKeys);
      showLevel(r.totalXp);
      for (const scene of ["XP", "Check", "Keys", "Backdrop"] as const) {
        const still = vms[scene]?.boolean("calm");
        if (still) still.value = true;
        if (scene !== "Backdrop") fire(scene, "pop");
      }
    };

    aim("FlyXP");
    aim("FlyKeys");
    placeBackdrop();
    const observer = new ResizeObserver(() => {
      placeBackdrop();
      opened.forEach((rive) => rive.resizeDrawingSurfaceToCanvas());
    });
    if (root.current) observer.observe(root.current);
    const scroller = hero.current?.parentElement;
    scroller?.addEventListener("scroll", placeBackdrop, { passive: true });

    (async () => {
      const file = await loadRewards();
      const names = Object.keys(canvases.current) as Scene[];
      await Promise.all(
        names.map(async (name) => {
          const canvas = canvases.current[name];
          if (!canvas || stopped) return;
          const { rive, vm } = await openScene(file, name, canvas);
          if (stopped) return rive.cleanup();
          opened.push(rive);
          vms[name] = vm;
          observer.observe(canvas);
        }),
      );
      if (stopped) return;
      setStatus("ready");
      if (calm) return showFinal();
      showXp(0);
      showCorrect(0);
      showKeys(0);
      showKeyTotal(r.totalKeys - r.keys);
      showLevel(r.totalXp - r.xp);
      await play();
    })().catch((error) => {
      console.error("Lesson rewards animation:", error);
      if (!stopped) setStatus("failed");
    });

    return () => {
      stopped = true;
      observer.disconnect();
      scroller?.removeEventListener("scroll", placeBackdrop);
      opened.forEach((rive) => rive.cleanup());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cards = [
    ["XP", r.boosted ? "2x XP boost!" : "XP", `+${r.xp}`],
    ["Check", r.perfect ? "Perfect" : "Correct", `${r.correct}/${r.total}`],
    ["Keys", "Keys", `+${r.keys}`],
  ] as const;

  return (
    <div ref={root} className="relative h-full flex flex-col text-white overflow-hidden">
      <p className="sr-only">
        You earned {r.xp} XP{r.boosted && ", doubled by your booster,"} and {r.keys} Cyber Keys, with {r.correct} of {r.total} questions correct.
        {levelledUp && ` Level up! You reached level ${after.level}.`} You are on level {after.level} with {after.into} of{" "}
        {after.need} XP, and have {r.totalKeys} Cyber Keys.
      </p>

      {r.passed && (
        <div ref={backdrop} className="absolute left-1/2 pointer-events-none" aria-hidden="true">
          <canvas ref={ref("Backdrop")} className="block w-[33rem] max-w-none aspect-[800/1000] -translate-x-1/2 -translate-y-[47%]" />
        </div>
      )}

      <div
        className={`relative shrink-0 flex items-center justify-between gap-1 px-3 pt-3 transition-opacity duration-300 ${status === "ready" ? "" : "opacity-0"}`}
        aria-hidden="true"
      >
        <canvas ref={ref("Level")} className="block min-w-0 flex-1 max-w-[19rem] aspect-[900/160]" />
        <canvas ref={ref("KeyPill")} className="block w-[6.4rem] shrink-0 aspect-[330/160]" />
      </div>

      <div className="relative flex-1 min-h-0 flex flex-col items-center [justify-content:safe_center] px-6 text-center overflow-y-auto app-scroll [&>*]:shrink-0">
        <div ref={hero} className="shrink-0">
          {props.hero}
        </div>
        {props.header}
        <div className="mt-5 grid grid-cols-3 gap-2.5 w-full max-w-[21.5rem] shrink-0" aria-hidden="true">
          {cards.map(([scene, label, plain]) => (
            <div key={scene} className="reward-card rounded-[1.35rem] pb-3">
              {status === "failed" ? (
                <p className="pt-3 pb-1 text-3xl font-display font-bold text-[#15294d]">{plain}</p>
              ) : (
                <canvas ref={ref(scene)} className="block w-full aspect-[400/460]" />
              )}
              <p className={`text-[13px] font-bold leading-none ${scene === "XP" && r.boosted ? "text-[#b45309]" : "text-[#4b5c78]"}`}>{label}</p>
            </div>
          ))}
        </div>
        {props.children}
      </div>

      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {r.passed && <canvas ref={ref("Confetti")} className="absolute inset-0 w-full h-full" />}
        {r.xp > 0 && <canvas ref={ref("FlyXP")} className="absolute" />}
        {r.keys > 0 && <canvas ref={ref("FlyKeys")} className="absolute" />}
        {levelledUp && (
          <canvas ref={ref("LevelUp")} className="absolute left-1/2 top-[42%] w-[118%] aspect-square -translate-x-1/2 -translate-y-1/2" />
        )}
      </div>
    </div>
  );
}
