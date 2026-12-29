/** Fire around a hero's round picture (the Streak Society's 50-day perk), and the round picture itself. */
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

/** `size` is the picture without the fire, in pixels. The fire hangs over the edge, so it takes no room. */
export function HeroPhoto({ src, size, ring = "#cfdae2", fire = false, className }: { src: string; size: number; ring?: string; fire?: boolean; className?: string }) {
  return (
    <span className={cn("relative grid shrink-0 place-items-center", className)} style={{ width: size, height: size }}>
      {fire && (
        <svg viewBox="0 0 100 100" aria-hidden className="absolute -inset-[17%] size-[134%]">
          <path d={BACK} fill="#ff5a1f" className="fire-ring" />
          <path d={FRONT} fill="#ffc53a" className="fire-ring fire-ring-front" />
        </svg>
      )}
      <span
        className="relative grid size-full place-items-center overflow-hidden rounded-full border-2 bg-white"
        style={{ borderColor: fire ? "#ff8a00" : ring }}
      >
        <img src={src} alt="" className="size-[120%] max-w-none object-contain" />
      </span>
    </span>
  );
}
