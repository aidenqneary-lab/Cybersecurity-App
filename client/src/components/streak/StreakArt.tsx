/**
 * The day-streak animations.
 *
 * Rive file: assets/animations/daystreak.riv (fileId 2828358). Each artboard, its state
 * machine and its view model share one name:
 *  - Streak (1000x900): a grey flame with the old number. `go` sets it alight and the new
 *    number drops in; `lit` starts it already burning. `from`, `to` (strings in) are the numbers
 *  - Ice (1000x900): the flame frozen in ice, for a day a freeze is saving the streak. `n` is
 *    the number (string in; empty for none)
 *  - Thaw (2400x2000, fills the screen): the same ice in falling snow. `go` cracks it open,
 *    fire bursts out and the screen ends up white. `n` as above
 *  - Hundred and Year (2400x2000, fill the screen): the build-up to a streak hero. They play by
 *    themselves: a flame lights for every ten days (or every month) while the page counts `n`
 *    up, they rush together, and it all explodes. Year opens a pair of fire wings too
 *  - Kindle and Phoenix (1200x1340): the streak heroes. They leap in and land in a burst of
 *    fire, then breathe, blink and pump a fist while the flames behind them flicker
 *  - calm (bool in, all of them): reduced motion, so they hold their final pose
 */
import { useEffect, useRef } from "react";
import { Alignment, EventType, Fit, Layout, type Event as RiveEvent, type Rive } from "@rive-app/canvas";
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

/** The flame frozen in ice. Leave `count` out for the ice alone. */
export function StreakIce({ count, label, className }: { count?: number; label: string; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useRive(
    daystreakUrl,
    canvas,
    "Ice",
    (v) => {
      v.string("n")!.value = String(count ?? "");
      v.boolean("calm")!.value = prefersReducedMotion();
    },
    [count],
  );
  return <canvas ref={canvas} role="img" aria-label={label} className={`block aspect-[10/9] ${className ?? ""}`} />;
}

const FILL = () => new Layout({ fit: Fit.Cover, alignment: Alignment.Center });

/**
 * Calls `tick` with how long the animation has really played, in ms, until it returns true.
 * The clock on the wall won't do: a slow or hidden page plays fewer frames and falls behind it.
 */
function whilePlaying(rive: Rive, tick: (ms: number) => boolean) {
  let ms = 0;
  const step = (e: RiveEvent) => {
    ms += (e.data as unknown as number) * 1000;
    if (tick(ms)) rive.off(EventType.Advance, step);
  };
  rive.on(EventType.Advance, step);
}

/** From the tap until the screen is white, in ms. */
const THAW_MS = 1720;

/** The ice, filling the screen. It breaks when `broken` turns true, and calls `onWhite` at the end. */
export function ThawBackdrop({ count, broken, onWhite }: { count: number; broken: boolean; onWhite: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const player = useRef<Rive>(undefined);
  const white = useRef(onWhite);
  white.current = onWhite;
  const vm = useRive(
    daystreakUrl,
    canvas,
    "Thaw",
    (v, rive) => {
      player.current = rive;
      v.string("n")!.value = String(count);
      v.boolean("calm")!.value = prefersReducedMotion();
    },
    [count],
    FILL(),
    2,
  );
  useEffect(() => {
    if (!broken) return;
    if (!vm.current || !player.current || prefersReducedMotion()) return white.current();
    vm.current.trigger("go")!.trigger();
    whilePlaying(player.current, (ms) => {
      if (ms < THAW_MS) return false;
      white.current();
      return true;
    });
  }, [broken, vm]);
  return <canvas ref={canvas} aria-hidden className="fixed inset-0 size-full" />;
}

/** The build-up to each streak hero: its artboard, when the count runs and when it explodes (ms). */
const BIG_DAYS: Record<string, { art: string; countFrom: number; countTo: number; blast: number }> = {
  kindle: { art: "Hundred", countFrom: 500, countTo: 2300, blast: 3333 },
  phoenix: { art: "Year", countFrom: 500, countTo: 3630, blast: 4667 },
};
/** The hero steps out while the flash is still fading. */
const AFTER_BLAST_MS = 200;
/** If the animation hasn't loaded by now, the hero shows up without it. */
const LOAD_LIMIT_MS = 5000;

/** Counts up to the big day, explodes, then burns on behind the hero. `onBlast` fires once. */
export function BigDayBackdrop({ id, count, onBlast }: { id: string; count: number; onBlast: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { art, countFrom, countTo, blast } = BIG_DAYS[id];
  const blasted = useRef(onBlast);
  blasted.current = onBlast;
  const late = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    late.current = setTimeout(() => blasted.current(), LOAD_LIMIT_MS);
    return () => clearTimeout(late.current);
  }, []);
  useRive(
    daystreakUrl,
    canvas,
    art,
    (v, rive) => {
      clearTimeout(late.current);
      const calm = prefersReducedMotion();
      v.boolean("calm")!.value = calm;
      if (calm) return blasted.current();
      const n = v.string("n")!;
      whilePlaying(rive, (ms) => {
        const part = Math.min(1, Math.max(0, (ms - countFrom) / (countTo - countFrom)));
        n.value = String(Math.max(1, Math.round(count * part)));
        if (ms < blast + AFTER_BLAST_MS) return false;
        blasted.current();
        return true;
      });
    },
    [art],
    FILL(),
    2,
  );
  return <canvas ref={canvas} aria-hidden className="fixed inset-0 size-full animate-shop-fade" />;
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
