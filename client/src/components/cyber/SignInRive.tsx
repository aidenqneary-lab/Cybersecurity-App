/**
 * The animated pieces of the sign-in page, drawn by Rive.
 *
 * Rive files:
 *  - assets/animations/mascot.riv (Rive file "Mascot Animation Google Login"):
 *      artboard, state machine and view model all named "Mascot":
 *      tap (trigger in: the blue ring at his fingertip bursts, pixels fly out
 *      and he hops; the page fires it on click), calm (bool in: reduced
 *      motion: float, hover pad and particles all hold still), lookX / lookY
 *      (numbers in: pupil offset in artboard px, about ±13). The body is the
 *      Bolt artwork; the eyes and fingertip ring are vectors on top, so he can
 *      blink and look around. The square pixels (Particles layer) and the hover
 *      pad under his feet (Pad layer) are separate pieces with their own loops.
 *  - assets/animations/detective.riv (Rive file "Untitled", fileId 2811775):
 *      artboard, state machine and view model all named "Detective": the
 *      shield hero with a magnifying glass, used on the "who's using" step.
 *      Loops a search (lifts the glass to his right eye, which grows huge and
 *      scans around while the other eye squints, then winks and raises a
 *      finger: "aha!"), breathes and blinks. tap (trigger in: he hops),
 *      calm (bool in: reduced motion: he stands still, glass lowered),
 *      lookX / lookY (numbers in: pupil offset, about ±13; the magnified eye
 *      moves 2.2× as far).
 *  - assets/animations/signin.riv:
 *      Artboard "Button", state machine "Button", view model "Button":
 *      label (string), face / faceHover / edge / border / text (colours),
 *      hover, pressed (bools; Rive sets them from the pointer, the page sets
 *      them for keyboard focus and presses).
 */
import { useEffect, useRef, type ButtonHTMLAttributes } from "react";
import { Alignment, Fit, Layout, Rive, type ViewModelInstance } from "@rive-app/canvas";
import { prefersReducedMotion, riveColor } from "@/lib/rive";
import signinUrl from "../../../../assets/animations/signin.riv?url";
import mascotUrl from "../../../../assets/animations/mascot.riv?url";
import detectiveUrl from "../../../../assets/animations/detective.riv?url";

export function useRive(
  src: string,
  canvas: React.RefObject<HTMLCanvasElement | null>,
  artboard: string,
  onReady: (vm: ViewModelInstance, rive: Rive) => void,
  deps: unknown[],
  layout = new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  /** Full-screen scenes cap this, so phones with very sharp screens keep up. */
  maxPixelRatio = Infinity,
) {
  const vmRef = useRef<ViewModelInstance | null>(null);
  const ready = useRef(onReady);
  ready.current = onReady;

  useEffect(() => {
    const resize = () => rive.resizeDrawingSurfaceToCanvas(Math.min(window.devicePixelRatio, maxPixelRatio));
    const rive = new Rive({
      src,
      canvas: canvas.current!,
      artboard,
      stateMachine: artboard,
      autoplay: true,
      autoBind: true,
      layout,
      onLoad: () => {
        resize();
        const vm = rive.viewModelInstance;
        if (vm) {
          vmRef.current = vm;
          ready.current(vm, rive);
        }
      },
    });
    const observer = new ResizeObserver(resize);
    observer.observe(canvas.current!);
    return () => {
      observer.disconnect();
      vmRef.current = null;
      rive.cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return vmRef;
}

/** Both hero artboards are 1200×1200; pupils can move about 13 artboard px. */
const ARTBOARD = 1200;
const LOOK_MAX = 13;
/** Where the eyes sit on each artboard (the midpoint between them). */
const BOLT_EYES = { x: 609, y: 415 };
const DETECTIVE_EYES = { x: 600, y: 508 };

/** On computers (a mouse or trackpad), the hero's pupils follow the pointer around the page. */
function useEyesFollowPointer(
  canvas: React.RefObject<HTMLCanvasElement | null>,
  vm: React.RefObject<ViewModelInstance | null>,
  eyes: { x: number; y: number },
) {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let target = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    let frame = 0;

    const onMove = (e: PointerEvent) => {
      const el = canvas.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      // Fit.Contain on a square artboard: the artboard fills the smaller side, centred.
      const size = Math.min(r.width, r.height);
      const ex = r.left + (r.width - size) / 2 + (eyes.x / ARTBOARD) * size;
      const ey = r.top + (r.height - size) / 2 + (eyes.y / ARTBOARD) * size;
      const dx = e.clientX - ex;
      const dy = e.clientY - ey;
      const dist = Math.hypot(dx, dy) || 1;
      // Full glance once the pointer is about a hero-width away; softer up close.
      const reach = Math.min(1, dist / (size * 0.6)) * LOOK_MAX;
      target = { x: (dx / dist) * reach, y: (dy / dist) * reach * 0.8 };
    };
    const onLeave = () => (target = { x: 0, y: 0 });
    const tick = () => {
      now.x += (target.x - now.x) * 0.18;
      now.y += (target.y - now.y) * 0.18;
      const x = vm.current?.number("lookX");
      const y = vm.current?.number("lookY");
      if (x && y) {
        x.value = now.x;
        y.value = now.y;
      }
      frame = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    frame = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
    };
  }, [canvas, vm, eyes]);
}

/** The floating, blinking hero. Click (or Enter/Space) to make him tap; his eyes follow the mouse. */
export function SignInHero({ className }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const vm = useRive(
    mascotUrl,
    canvas,
    "Mascot",
    (v) => {
      const calm = v.boolean("calm");
      if (calm && prefersReducedMotion()) calm.value = true;
    },
    [],
  );
  useEyesFollowPointer(canvas, vm, BOLT_EYES);

  return (
    <button
      type="button"
      aria-label="Bolt, the CyberShield hero. Tap him!"
      className={`block cursor-pointer rounded-[2rem] outline-none focus-visible:ring-4 focus-visible:ring-[#17b8c9]/50 ${className ?? ""}`}
      // Clicks, taps and Enter/Space all fire the Rive "tap" trigger.
      onClick={() => vm.current?.trigger("tap")?.trigger()}
    >
      <canvas ref={canvas} className="block w-full h-full" />
    </button>
  );
}

/** The shield detective with his magnifying glass. Click (or Enter/Space) to make him hop; his eyes follow the mouse. */
export function DetectiveHero({ className }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const vm = useRive(
    detectiveUrl,
    canvas,
    "Detective",
    (v) => {
      const calm = v.boolean("calm");
      if (calm && prefersReducedMotion()) calm.value = true;
    },
    [],
  );
  useEyesFollowPointer(canvas, vm, DETECTIVE_EYES);

  return (
    <button
      type="button"
      aria-label="Bolt the detective, searching with his magnifying glass. Tap him!"
      className={`block cursor-pointer rounded-[2rem] outline-none focus-visible:ring-4 focus-visible:ring-[#17b8c9]/50 ${className ?? ""}`}
      onClick={() => vm.current?.trigger("tap")?.trigger()}
    >
      <canvas ref={canvas} className="block w-full h-full" />
    </button>
  );
}

export type RiveButtonVariant = "primary" | "secondary";

const VARIANTS: Record<RiveButtonVariant, { face: string; faceHover: string; edge: string; border: string; text: string }> = {
  // App's lime chunky button
  primary: { face: "#9bd42b", faceHover: "#aee346", edge: "#76a716", border: "#9bd42b", text: "#15294d" },
  // White button with a teal label, like the app's secondary buttons
  secondary: { face: "#ffffff", faceHover: "#eaf7f9", edge: "#dce7ea", border: "#dce7ea", text: "#0e8a98" },
};

/** A chunky button drawn in Rive: it brightens on hover and squashes down when pressed. */
export function RiveButton({
  label,
  variant,
  className,
  disabled,
  onClick,
  ...rest
}: { label: string; variant: RiveButtonVariant } & ButtonHTMLAttributes<HTMLButtonElement>) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const vm = useRive(
    signinUrl,
    canvas,
    "Button",
    (v) => {
      const s = v.string("label");
      if (s) s.value = label.toUpperCase();
      for (const [key, hex] of Object.entries(VARIANTS[variant])) {
        const c = v.color(key);
        if (c) c.value = riveColor(hex);
      }
    },
    [label, variant],
  );
  const set = (name: "hover" | "pressed", value: boolean) => {
    const b = vm.current?.boolean(name);
    if (b) b.value = value;
  };

  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      className={`group block w-full outline-none rounded-2xl focus-visible:ring-4 focus-visible:ring-[#17b8c9]/50 disabled:opacity-60 disabled:cursor-wait ${className ?? ""}`}
      onFocus={(e) => e.currentTarget.matches(":focus-visible") && set("hover", true)}
      onBlur={() => set("hover", false)}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && set("pressed", true)}
      onKeyUp={() => set("pressed", false)}
      onClick={onClick}
      {...rest}
    >
      <canvas ref={canvas} className="block w-full aspect-[400/68]" />
    </button>
  );
}
