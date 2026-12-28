/**
 * The treasure chests and what comes out of them, drawn by Rive.
 *
 * Rive file: assets/animations/chests.riv (fileId 2826720). Artboard, state
 * machine and view model share one name each time:
 *  - PathChest (400x340): the chest between lessons. state (0 locked and grey,
 *    1 ready: it rocks and hops, 2 opened), tier (0 blue, 1 orange, 2 red: the
 *    colour once opened), poke (trigger: it rattles).
 *  - Opening (1000x1700): the big moment. It starts by itself: the sky opens and the
 *    chest drops in. taps (0 to 3) makes it jump, somersault, then burst; tier
 *    spreads a new colour of sky from the chest. It draws well past its edges, so
 *    it fills any screen. The prize belongs at (500, 480).
 *  - Potion (440x600): the XP booster. Keys (600x600): size (0 to 2: 3, 5 or 8 keys).
 *    Both have poke.
 * Every artboard has calm (bool): reduced motion, everything holds still.
 * Rocking swings on the corners the chest stands on, up to 5.5 degrees.
 */
import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { Alignment, EventType, Fit, Layout, Rive, RiveFile, type ViewModelInstance } from "@rive-app/canvas";
import { prefersReducedMotion } from "@/lib/rive";
import type { ChestTier } from "@/lib/chests";
import { cn } from "@/lib/utils";
import chestsUrl from "../../../../assets/animations/chests.riv?url";

export const TIER_NUMBER: Record<ChestTier, number> = { common: 0, rare: 1, legendary: 2 };

/** Several canvases show this file at once, so it is fetched and parsed only once. */
let chestFile: Promise<RiveFile> | null = null;
export function loadChestFile() {
  chestFile ??= new Promise<RiveFile>((resolve, reject) => {
    const file = new RiveFile({
      src: chestsUrl,
      onLoad: () => {
        file.getInstance(); // our own hold, so it isn't freed when the last canvas goes
        resolve(file);
      },
      onLoadError: (e) => {
        chestFile = null; // let the next canvas try again
        reject(e);
      },
    });
    void file.init();
  });
  return chestFile;
}

export interface ChestArtHandle {
  poke: () => void;
}

export function ChestArt({
  art,
  inputs,
  className,
  ref,
}: {
  art: "PathChest" | "Opening" | "Potion" | "Keys";
  /** The artboard's number inputs. Changing one plays its animation. */
  inputs?: Record<string, number>;
  className?: string;
  ref?: Ref<ChestArtHandle>;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const vm = useRef<ViewModelInstance | null>(null);
  const latest = useRef(inputs);
  latest.current = inputs;

  const apply = () => {
    for (const [name, value] of Object.entries(latest.current ?? {})) {
      const input = vm.current?.number(name);
      if (input && input.value !== value) input.value = value;
    }
  };
  const applyRef = useRef(apply);
  applyRef.current = apply;

  useImperativeHandle(
    ref,
    () => ({
      poke: () => {
        if (!prefersReducedMotion()) vm.current?.trigger("poke")?.trigger();
      },
    }),
    [],
  );

  useEffect(() => {
    let rive: Rive | null = null;
    let gone = false;
    const el = canvas.current!;
    /** Rive's own resize measures the canvas as drawn, which is tiny while a prize is still flying in. */
    const resize = () => {
      if (!rive || !el.offsetWidth) return;
      const scale = Math.min(window.devicePixelRatio || 1, 3);
      const width = Math.round(el.offsetWidth * scale);
      const height = Math.round(el.offsetHeight * scale);
      if (el.width === width && el.height === height) return;
      el.width = width;
      el.height = height;
      rive.resizeToCanvas();
      // Resizing wipes the canvas, and Rive has stopped drawing if nothing is moving (a locked chest).
      rive.drawFrame();
    };
    const observer = new ResizeObserver(resize);

    loadChestFile()
      .then((riveFile) => {
        if (gone) return;
        const r = new Rive({
          riveFile,
          canvas: el,
          artboard: art,
          stateMachine: art,
          autoplay: true,
          autoBind: true,
          layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
        });
        rive = r;
        const start = () => {
          if (gone) return;
          resize();
          vm.current = r.viewModelInstance;
          const calm = vm.current?.boolean("calm");
          if (calm) calm.value = prefersReducedMotion();
          applyRef.current();
        };
        if (r.viewModelInstance) start();
        else r.on(EventType.Load, start);
        observer.observe(el);
      })
      .catch(() => {}); // chests still open without their art

    return () => {
      gone = true;
      observer.disconnect();
      vm.current = null;
      rive?.cleanup();
    };
  }, [art]);

  useEffect(() => applyRef.current(), [inputs]);

  return <canvas ref={canvas} aria-hidden className={cn("block w-full h-full", className)} />;
}
