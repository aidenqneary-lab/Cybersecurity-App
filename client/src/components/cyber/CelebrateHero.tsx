import { useRef } from "react";
import { prefersReducedMotion } from "@/lib/rive";
import { useRive } from "@/components/cyber/SignInRive";
import celebrateUrl from "../../../../assets/animations/celebrate.riv?url";
import risingStarUrl from "../../../../assets/animations/rising-star.riv?url";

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
  return <MoodHero src={celebrateUrl} artboard="Celebrate" label="Bolt jumping for joy" className={className} />;
}

/**
 * Bolt feeling down, shown when a lesson isn't passed. Artboard, state machine
 * and view model are all "Sad", in the same Rive file (1000x1080):
 *  - Intro: he gasps with a shaking fist, sighs, then slumps (plays once)
 *  - Idle: an 8s loop of slow sighs, blinks and one hopeful look up
 *  - calm (bool in): reduced motion: he stays still in the slumped pose
 */
export function SadHero({ className }: { className?: string }) {
  return <MoodHero src={celebrateUrl} artboard="Sad" label="Bolt looking sad" className={className} />;
}

/** When Bolt bursts into gold, in ms after the animation starts. */
export const STAR_BURST_MS = 2270;

/**
 * Bolt becoming a rising star, shown when a player tests out of a world.
 *
 * Rive file: assets/animations/rising-star.riv (fileId 2825198). Artboard
 * (1200x1300), state machine and view model are all "RisingStar":
 *  - Transform: he powers up, leaps, and gold sweeps over him from the ground
 *    up. His lock turns into a star at 1.9s and he bursts into gold at 2.3s (plays once)
 *  - Joy: a 3.6s loop as the star (tuck jump, star jump, happy landing, stance)
 *  - Cape, Blink and Twinkle layers loop on their own
 *  - calm (bool in): reduced motion: he is already the star and stands still
 */
export function RisingStarHero({ className }: { className?: string }) {
  return <MoodHero src={risingStarUrl} artboard="RisingStar" label="Bolt turning into a gold star hero" className={className} />;
}

function MoodHero({ src, artboard, label, className }: { src: string; artboard: string; label: string; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useRive(
    src,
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
