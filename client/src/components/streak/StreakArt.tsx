/**
 * The day-streak animations.
 *
 * Rive file: assets/animations/daystreak.riv (fileId 2828358). Each artboard, its state
 * machine and its view model share one name:
 *  - Streak (1000x900): a grey flame with the old number. `go` sets it alight and the new
 *    number drops in; `lit` starts it already burning. `from`, `to` (strings in) are the numbers
 *  - Kindle and Phoenix (1200x1340): the streak heroes. They leap in and land in a burst of
 *    fire, then breathe, blink and pump a fist while the flames behind them flicker
 *  - calm (bool in, all three): reduced motion, so they hold their final pose
 */
import { useEffect, useRef } from "react";
import { useRive } from "@/components/cyber/SignInRive";
import { prefersReducedMotion } from "@/lib/rive";
import daystreakUrl from "../../../../assets/animations/daystreak.riv?url";

/** When the flame catches, in ms after `go`. */
export const IGNITE_MS = 450;

/** `lit` = burning from the start. Otherwise it stays grey, or catches fire after `igniteAfter` ms. */
export function StreakFlame({
  count,
  from = count,
  lit = false,
  igniteAfter,
  className,
}: {
  count: number;
  from?: number;
  lit?: boolean;
  igniteAfter?: number;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useRive(
    daystreakUrl,
    canvas,
    "Streak",
    (v) => {
      v.string("from")!.value = String(from);
      v.string("to")!.value = String(count);
      v.boolean("calm")!.value = prefersReducedMotion();
      v.boolean("lit")!.value = lit;
      if (igniteAfter !== undefined) timer.current = setTimeout(() => v.trigger("go")?.trigger(), igniteAfter);
    },
    [count, from, lit, igniteAfter],
  );
  useEffect(() => () => clearTimeout(timer.current), [count, from, lit, igniteAfter]);

  return <canvas ref={canvas} role="img" aria-label={`${count}-day streak`} className={`block aspect-[10/9] ${className ?? ""}`} />;
}

const HERO_ART: Record<string, string> = { kindle: "Kindle", phoenix: "Phoenix" };

/** A streak hero in motion. `id` is the hero's id in CHARACTERS. */
export function StreakHero({ id, label, className }: { id: string; label: string; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useRive(
    daystreakUrl,
    canvas,
    HERO_ART[id],
    (v) => {
      v.boolean("calm")!.value = prefersReducedMotion();
    },
    [id],
  );
  return <canvas ref={canvas} role="img" aria-label={label} className={`block aspect-[1200/1340] ${className ?? ""}`} />;
}
