/**
 * Everything animated in a boss battle comes from one Rive file:
 * assets/animations/battle.riv (fileId 2824736). Each artboard has a state
 * machine of the same name.
 *
 *  - One 1300x1200 artboard per boss (names in BOSS_LOOKS). View model "Fighter":
 *      enter   drops in from above and lands
 *      hit     small knock; big = shaken in the air by a power-up
 *      attack  lunges at the player (contact at ATTACK_LANDS)
 *      defeat  dizzy, then blasted off into the sky (launch at BLAST_OFF)
 *      won     laughs until the page closes
 *      stage   0 fresh, 1 one plaster, 2 furious with steam
 *      calm    reduced motion: the idle holds still
 *  - Effects: same size, drawn on top of the boss. Triggers hit, fire, storm,
 *    attack, fly (goes with defeat) and heal.
 *  - Title ("BOSS BATTLE", 1300x900), KO (1000x700) and Rays (1000x1000): they
 *    play as soon as they open. calm shows the final pose.
 *  - Power (300x300): level 0 empty, 1 fire, 2 lightning.
 *  - Shield (280x300): smash breaks it; broken starts it already gone.
 *  - FightButton (2130x488): the button with 90 of empty margin on every side for
 *    its glow. pressed pushes it down; go smashes the swords (they meet at SWORDS_MEET).
 */
import { useCallback, useEffect, useRef } from "react";
import { Alignment, Fit, Layout, Rive, RiveFile, type ViewModelInstance } from "@rive-app/canvas";
import { prefersReducedMotion } from "@/lib/rive";
import battleUrl from "../../../assets/animations/battle.riv?url";

/** Moments inside the timelines, in ms after their trigger. */
export const LANDS = 340;
export const ATTACK_LANDS = 360;
export const FIRE_LANDS = 400;
export const STORM_LANDS = 500;
export const BLAST_OFF = 1780;
export const SWORDS_MEET = 190;

let file: RiveFile | null = null;
let loading: Promise<RiveFile> | null = null;

/** One download and parse, shared by every canvas in the battle. */
export function loadBattle() {
  loading ??= new Promise<RiveFile>((resolve, reject) => {
    const f = new RiveFile({
      src: battleUrl,
      onLoad: () => {
        f.getInstance(); // hold a reference so the file outlives each battle
        file = f;
        resolve(f);
      },
      onLoadError: () => reject(new Error("battle.riv failed to load")),
    });
    f.init();
  }).catch((error) => {
    loading = null;
    throw error;
  });
  return loading;
}

/** False if battle.riv couldn't be loaded, so there is nothing to draw. */
export const hasBattleArt = () => file !== null;

/**
 * Plays an artboard of battle.riv on a canvas. Call it only once loadBattle has
 * resolved. `numbers` and `booleans` are kept in step with the view model; `fire` pulls a trigger.
 */
export function useBattleScene(artboard: string, { numbers, booleans, cover }: { numbers?: Record<string, number>; booleans?: Record<string, boolean>; cover?: boolean } = {}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const vm = useRef<ViewModelInstance | null>(null);
  const wanted = useRef({ numbers, booleans });
  wanted.current = { numbers, booleans };

  const sync = () => {
    for (const [name, value] of Object.entries(wanted.current.numbers ?? {})) {
      const n = vm.current?.number(name);
      if (n && n.value !== value) n.value = value;
    }
    for (const [name, value] of Object.entries(wanted.current.booleans ?? {})) {
      const b = vm.current?.boolean(name);
      if (b && b.value !== value) b.value = value;
    }
  };

  useEffect(() => {
    if (!file || !canvas.current) return;
    const rive = new Rive({
      riveFile: file,
      canvas: canvas.current,
      artboard,
      stateMachine: artboard,
      autoplay: true,
      autoBind: true,
      layout: new Layout({ fit: cover ? Fit.Cover : Fit.Contain, alignment: Alignment.Center }),
      onLoad: () => {
        rive.resizeDrawingSurfaceToCanvas();
        vm.current = rive.viewModelInstance;
        const calm = vm.current?.boolean("calm");
        if (calm && prefersReducedMotion()) calm.value = true;
        sync();
      },
    });
    const observer = new ResizeObserver(() => rive.resizeDrawingSurfaceToCanvas());
    observer.observe(canvas.current);
    return () => {
      observer.disconnect();
      vm.current = null;
      rive.cleanup();
    };
  }, [artboard, cover]);

  useEffect(sync);

  const fire = useCallback((name: string) => vm.current?.trigger(name)?.trigger(), []);
  return { canvas, fire };
}
