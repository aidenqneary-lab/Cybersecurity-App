/**
 * A hero's round picture, and the ring a society can put around it: fire (Streak Society)
 * turning golden hexagons (Shadow Shield Society) or spinning neon (High Rankers Society).
 */
import type { HeroRing } from "@/lib/heroRing";
import { cn } from "@/lib/utils";

/** A circle whose edge is `n` flame tongues, all leaning the same way. */
function flames(n: number, inner: number, outer: number) {
  const at = (r: number, turn: number) => {
    const a = (turn / n) * 2 * Math.PI;
    return `${(50 + r * Math.sin(a)).toFixed(1)} ${(50 - r * Math.cos(a)).toFixed(1)}`;
  };
  let d = `M${at(inner, 0)}`;
  for (let i = 0; i < n; i++) {
    const tip = i % 2 ? outer : outer - (outer - inner) * 0.35;
    d += `Q${at(inner + (tip - inner) * 0.35, i + 0.55)} ${at(tip, i + 0.95)}Q${at(inner + (tip - inner) * 0.2, i + 0.8)} ${at(inner, i + 1)}`;
  }
  return `${d}Z`;
}
const BACK = flames(14, 40, 50);
const FRONT = flames(10, 38, 46);

/** A six-sided ring, the shape of the Shadow Shield seal. */
const hexagon = (r: number) => Array.from({ length: 6 }, (_, i) => `${(50 + r * Math.sin((i * Math.PI) / 3)).toFixed(1)},${(50 - r * Math.cos((i * Math.PI) / 3)).toFixed(1)}`).join(" ");
const EDGE: Record<HeroRing, string> = { fire: "#ff8a00", shadow: "#ffb20a", neon: "#78e3ff" };

/** `size` is the picture without the ring, in pixels. The ring hangs over the edge, so it takes no room. `whole` shows all of the hero instead of a close-up. */
export function HeroPhoto({ src, size, edge = "#cfdae2", ring, whole, className }: { src: string; size: number; edge?: string; ring?: HeroRing; whole?: boolean; className?: string }) {
  return (
    <span className={cn("relative grid shrink-0 place-items-center", className)} style={{ width: size, height: size }}>
      {ring === "fire" && (
        <svg viewBox="0 0 100 100" aria-hidden className="absolute -inset-[17%] size-[134%]">
          <path d={BACK} fill="#ff5a1f" className="fire-ring" />
          <path d={FRONT} fill="#ffc53a" className="fire-ring fire-ring-front" />
        </svg>
      )}
      {ring === "neon" && (
        <svg viewBox="0 0 100 100" aria-hidden className="absolute -inset-[17%] size-[134%]">
          <circle cx="50" cy="50" r="43" fill="#001326" stroke="#0b4a68" strokeWidth="5" />
          <circle cx="50" cy="50" r="43" fill="none" stroke="#12ecfb" strokeWidth="5" strokeLinecap="round" strokeDasharray="58 32.06" className="fire-ring" />
          <circle cx="50" cy="50" r="48" fill="none" stroke="#7f8dff" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="22 78.53" className="fire-ring shadow-ring-front" />
        </svg>
      )}
      {ring === "shadow" && (
        <svg viewBox="0 0 100 100" aria-hidden className="absolute -inset-[17%] size-[134%]">
          <polygon points={hexagon(47)} fill="#0a1330" stroke="#a86400" strokeWidth="3" strokeLinejoin="round" className="fire-ring" />
          <polygon points={hexagon(47)} fill="none" stroke="#ffd13d" strokeWidth="4.5" strokeLinejoin="round" className="fire-ring shadow-ring-front" />
        </svg>
      )}
      <span
        className="relative grid size-full place-items-center overflow-hidden rounded-full border-2 bg-white"
        style={{ borderColor: ring ? EDGE[ring] : edge }}
      >
        <img src={src} alt="" className={cn("max-w-none object-contain", whole ? "size-[88%]" : "size-[120%]")} />
      </span>
    </span>
  );
}
