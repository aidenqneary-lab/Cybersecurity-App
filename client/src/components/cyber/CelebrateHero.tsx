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
  return <MoodHero artboard="Celebrate" label="Bolt jumping for joy" className={className} />;
}

/**
 * Bolt feeling down, shown when a lesson isn't passed. Artboard, state machine
 * and view model are all "Sad", in the same Rive file (1000x1080):
 *  - Intro: he gasps with a shaking fist, sighs, then slumps (plays once)
 *  - Idle: an 8s loop of slow sighs, blinks and one hopeful look up
 *  - calm (bool in): reduced motion: he stays still in the slumped pose
 */
export function SadHero({ className }: { className?: string }) {
  return <MoodHero artboard="Sad" label="Bolt looking sad" className={className} />;
}

function MoodHero({ artboard, label, className }: { artboard: string; label: string; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useRive(
    celebrateUrl,
    canvas,
    artboard,
    (v) => {
      const calm = v.boolean("calm");
      if (calm && prefersReducedMotion()) calm.value = true;
    },
    [],
  );

  return <canvas ref={canvas} role="img" aria-label={label} className={`block ${className ?? ""}`} />;
}
