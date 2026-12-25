import { useRef } from "react";
import { prefersReducedMotion } from "@/lib/rive";
import { useRive } from "@/components/cyber/SignInRive";
import celebrateUrl from "../../../../assets/animations/celebrate.riv?url";

/**
 * Bolt jumping for joy, shown when a lesson is passed.
 *
 * He has no background of his own: LessonRewards draws the glow behind him.
 *
 * Rive file: assets/animations/celebrate.riv (Rive file "Celebrating character", fileId
 * 2814540). Artboard, state machine and view model are all "Celebrate":
 *  - Jump layer: a 3.5s loop (crouch, tucked jump, star jump, hero stance)
 *  - Blink layer: both eyes, on its own loop so blinks don't repeat in step
 *  - Sparkle layer: the loose pixels drift and twinkle
 *  - calm (bool in): reduced motion: he stands still with a fist up and blinks
 */
export function CelebrateHero({ className }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useRive(
    celebrateUrl,
    canvas,
    "Celebrate",
    (v) => {
      const calm = v.boolean("calm");
      if (calm && prefersReducedMotion()) calm.value = true;
    },
    [],
  );

  return <canvas ref={canvas} role="img" aria-label="Bolt jumping for joy" className={`block ${className ?? ""}`} />;
}
