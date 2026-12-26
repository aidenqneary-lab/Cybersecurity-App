import { useEffect, useRef } from "react";
import { Alignment, Fit, Layout } from "@rive-app/canvas";
import { prefersReducedMotion } from "@/lib/rive";
import type { StreakLevel } from "@/lib/gameRules";
import { useRive } from "@/components/cyber/SignInRive";
import streakUrl from "../../../../assets/animations/streak.riv?url";

/**
 * The quiz progress bar. It's green until the player gets enough answers right
 * in a row (streakLevel in gameRules), then it catches fire, then lightning. A
 * wrong answer puts it out.
 *
 * Rive file: assets/animations/streak.riv (fileId 2823738). Artboard, state
 * machine and view model are all "Streak" (2600x340):
 *  - fill (number in): length of the filled part, in artboard units
 *  - level (number in): 0 off, 1 fire, 2 lightning
 *  - boost (trigger in): a quick flare for another right answer
 *  - calm (bool in): reduced motion: the effects hold still
 * The artboard is wider than any bar; the canvas just shows the left part of it.
 */
const ARTBOARD_H = 340;
/** Where the bar sits on the artboard. */
const BAR = { x: 100, y: 186, h: 64 };
const BAR_PX = 16;
const SCALE = BAR_PX / BAR.h;

const LEVEL = { none: 0, fire: 1, lightning: 2 } as const;
/** The bar's own colours, dark enough to read as small text. */
const NOTE_COLOR = { fire: "#d8430c", lightning: "#0a62ea" } as const;
const LAYOUT = new Layout({ fit: Fit.FitHeight, alignment: Alignment.CenterLeft });

export function StreakBar({ done, total, streak, level }: { done: number; total: number; streak: number; level: StreakLevel }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const latest = useRef({ streak, level });

  const syncFill = () => {
    const length = vm.current?.number("fill");
    if (length && fill.current) length.value = fill.current.getBoundingClientRect().width / SCALE;
  };

  const vm = useRive(
    streakUrl,
    canvas,
    "Streak",
    (v) => {
      const calm = v.boolean("calm");
      if (calm) calm.value = prefersReducedMotion();
      const lvl = v.number("level");
      if (lvl) lvl.value = LEVEL[latest.current.level];
      syncFill();
    },
    [],
    LAYOUT,
  );

  // The CSS bar underneath eases to its new width; the effect follows it frame by frame.
  useEffect(() => {
    const observer = new ResizeObserver(syncFill);
    observer.observe(fill.current!);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const before = latest.current;
    latest.current = { streak, level };
    const lvl = vm.current?.number("level");
    if (lvl) lvl.value = LEVEL[level];
    if (level !== "none" && level === before.level && streak > before.streak && !prefersReducedMotion()) {
      vm.current?.trigger("boost")?.trigger();
    }
  }, [vm, streak, level]);

  return (
    <div className="relative flex-1" style={{ height: BAR_PX }}>
      <div
        role="progressbar"
        aria-label="Questions answered"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        className="h-full rounded-full bg-[#e1e8ee] overflow-hidden"
      >
        <div
          ref={fill}
          className="h-full rounded-full transition-[width] duration-300"
          style={{ width: `${(done / total) * 100}%`, background: "linear-gradient(90deg,#9bd42b,#76a716)" }}
        />
      </div>
      <canvas
        ref={canvas}
        aria-hidden
        className="absolute z-10 pointer-events-none"
        style={{
          left: -BAR.x * SCALE,
          top: -BAR.y * SCALE,
          width: `calc(100% + ${2 * BAR.x * SCALE}px)`,
          height: ARTBOARD_H * SCALE,
        }}
      />
      {/* Keyed by level, so it plays once each time the bar changes pattern. */}
      {level !== "none" && (
        <span
          key={level}
          aria-hidden
          className="animate-streak-note absolute z-20 inset-x-0 top-full mt-1.5 text-center font-display font-extrabold text-[14px] leading-none pointer-events-none"
          style={{
            color: NOTE_COLOR[level],
            // A halo in the page colour keeps it readable over the lower bolts.
            textShadow: "0 0 3px #f4fafb, 0 0 3px #f4fafb, 0 0 6px #f4fafb, 0 0 6px #f4fafb",
          }}
        >
          {streak} in a row!
        </span>
      )}
      <span className="sr-only" aria-live="polite">
        {level === "fire" && `Fire streak! ${streak} in a row.`}
        {level === "lightning" && `Lightning streak! ${streak} in a row.`}
      </span>
    </div>
  );
}
