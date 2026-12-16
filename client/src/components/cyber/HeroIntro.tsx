import { useEffect, useRef, useState } from "react";
import { Alignment, Fit, Layout, Rive, RuntimeLoader } from "@rive-app/canvas";
// Bundled with the app, so the player never loads from an outside CDN.
import wasmUrl from "@rive-app/canvas/rive.wasm?url";
import wasmFallbackUrl from "@rive-app/canvas/rive_fallback.wasm?url";
import introUrl from "../../../../assets/animations/loading.riv?url";

RuntimeLoader.setWasmUrl(wasmUrl);
RuntimeLoader.setWasmFallbackUrl(wasmFallbackUrl);

/** Moves on even if the animation never finishes (e.g. it fails or the tab was asleep). */
const SAFETY_MS = 15_000;
const REDUCED_MOTION_MS = 1_800;

/**
 * The hero flies up through the scrolling cyber background, settles, the
 * CyberShield title pops in above it, then the hero rockets off and the screen
 * fades to `pageColor` (#rrggbb) before `onDone` runs. Tapping skips ahead to
 * that exit. With reduced motion it shows the settled scene, then moves on.
 *
 * Fills its nearest positioned parent. The scene draws past its own edges, so
 * it covers phones and the iPad frame alike.
 *
 * Rive file: assets/animations/loading.riv, artboard "Loading", state machine
 * "Loading". View model: pageColor, skip (trigger in), done (trigger out, fired
 * once the exit has faded to pageColor), hold (set true to stay on the title,
 * e.g. while something loads), calm (reduced motion).
 */
export function HeroIntro({ pageColor, onDone }: { pageColor: string; onDone: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const skip = useRef<() => void>(() => {});
  const done = useRef(onDone);
  done.current = onDone;
  const [reducedMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      done.current();
    };
    const timer = setTimeout(finish, reducedMotion ? REDUCED_MOTION_MS : SAFETY_MS);

    const rive = new Rive({
      src: introUrl,
      canvas: canvasRef.current!,
      artboard: "Loading",
      stateMachine: "Loading",
      // With reduced motion, start only once `calm` is set, so it opens on the still scene.
      autoplay: !reducedMotion,
      autoBind: true,
      layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
      onLoad: () => {
        rive.resizeDrawingSurfaceToCanvas();
        const controls = rive.viewModelInstance;
        const page = controls?.color("pageColor");
        if (page) page.value = 0xff000000 + parseInt(pageColor.slice(1), 16);
        controls?.trigger("done")?.on(finish);
        if (reducedMotion) {
          const calm = controls?.boolean("calm");
          if (calm) calm.value = true;
          rive.play();
          skip.current = finish;
        } else {
          skip.current = () => controls?.trigger("skip")?.trigger();
        }
      },
      onLoadError: finish,
    });
    const resize = () => rive.resizeDrawingSurfaceToCanvas();
    window.addEventListener("resize", resize);

    return () => {
      finished = true;
      clearTimeout(timer);
      window.removeEventListener("resize", resize);
      rive.cleanup();
    };
  }, [pageColor, reducedMotion]);

  return (
    <button
      type="button"
      aria-label="Skip intro"
      className="absolute inset-0 w-full h-full cursor-pointer"
      onClick={() => skip.current()}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </button>
  );
}
