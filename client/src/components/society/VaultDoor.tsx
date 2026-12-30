/**
 * The Shadow Shield Society's vault: a steel frame, six locking bars and six shutters behind
 * the society's seal. "sealed" is dark, "ready" lights the lamps, and "opening" pulls the
 * bars back, turns the seal and slides the shutters apart (index.css, .vault).
 */
import { IMAGE_ASSETS } from "@/lib/imageAssets";
import { cn } from "@/lib/utils";

type Point = [number, number];
/** Corner `i` of a hexagon standing on its point, `r` from the middle of the 300 x 300 picture. */
const corner = (i: number, r: number): Point => [150 + r * Math.sin((i * Math.PI) / 3), 150 - r * Math.cos((i * Math.PI) / 3)];
/** Part of the way (0 to 1) along the side that starts at corner `i`. */
const along = (i: number, t: number, r: number): Point => {
  const [a, b] = [corner(i, r), corner(i + 1, r)];
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
};
const points = (...list: Point[]) => list.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ");
const SIDES = [0, 1, 2, 3, 4, 5];
const hexagon = (r: number) => points(...SIDES.map((i) => corner(i, r)));
/** Steel facing the way side `i` faces, lit from the top left. */
const steel = (i: number, base: number, range: number) => `hsl(227 40% ${(base + range * Math.cos(((i + 0.5) * 60 - 315) * (Math.PI / 180))).toFixed(1)}%)`;

export function VaultDoor({ state, className }: { state: "sealed" | "ready" | "opening"; className?: string }) {
  return (
    <div aria-hidden className={cn("vault relative aspect-square", className)} data-state={state}>
      <svg viewBox="0 0 300 300" className="absolute inset-0 size-full overflow-visible">
        <defs>
          <linearGradient id="vault-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffeb9c" />
            <stop offset="0.45" stopColor="#f0a30a" />
            <stop offset="1" stopColor="#8f5200" />
          </linearGradient>
          <linearGradient id="vault-bar" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#8a96bd" />
            <stop offset="0.35" stopColor="#e3e9fa" />
            <stop offset="1" stopColor="#59658f" />
          </linearGradient>
          <radialGradient id="vault-light">
            <stop offset="0" stopColor="#fffbe0" />
            <stop offset="0.55" stopColor="#ffd13d" />
            <stop offset="1" stopColor="#f08c00" />
          </radialGradient>
          <clipPath id="vault-hole">
            <polygon points={hexagon(108)} />
          </clipPath>
        </defs>

        {/* The frame, one plate for each side. */}
        <polygon points={hexagon(147)} fill="url(#vault-gold)" stroke="#060b1c" strokeWidth="3" strokeLinejoin="round" />
        {SIDES.map((i) => (
          <polygon key={i} points={points(corner(i, 140), corner(i + 1, 140), corner(i + 1, 108), corner(i, 108))} fill={steel(i, 24, 11)} stroke="#0a1026" strokeWidth="1.5" strokeLinejoin="round" />
        ))}
        <polygon points={hexagon(136)} fill="none" stroke="#fff" strokeOpacity="0.13" strokeWidth="2" strokeLinejoin="round" />

        <polygon points={hexagon(108)} fill="url(#vault-light)" />
        <g clipPath="url(#vault-hole)">
          {SIDES.map((i) => {
            // Straight out through the middle of this side.
            const a = ((i + 0.5) * Math.PI) / 3;
            const slide = { "--x": `${(102 * Math.sin(a)).toFixed(1)}px`, "--y": `${(-102 * Math.cos(a)).toFixed(1)}px` } as React.CSSProperties;
            const middle: Point = [150, 150];
            return (
              <g key={i} className="vault-shutter" style={slide}>
                <polygon points={points(middle, corner(i, 114), corner(i + 1, 114))} fill={steel(i, 17, 5)} stroke="#060b1c" strokeWidth="3" strokeLinejoin="round" />
                <polygon points={points(middle, along(i, 0.5, 114), corner(i + 1, 114))} fill="#060b1c" opacity="0.28" />
                <polyline points={points(along(i, 0.1, 97), along(i, 0.9, 97))} className="vault-inlay" />
                <polyline points={points(along(i, 0.14, 80), along(i, 0.86, 80))} className="vault-inlay" strokeOpacity="0.45" />
              </g>
            );
          })}
          {/* The frame's shadow on the shutters. */}
          <polygon points={hexagon(108)} fill="none" stroke="#060b1c" strokeOpacity="0.45" strokeWidth="12" />
        </g>
        <polygon points={hexagon(108)} fill="none" stroke="url(#vault-gold)" strokeWidth="5" strokeLinejoin="round" />

        {/* A bar through the middle of each side holds the shutters shut. */}
        {SIDES.map((i) => (
          <g key={i} transform={`rotate(${i * 60 + 30} 150 150)`}>
            <rect x="143" y="42" width="14" height="27" rx="4" fill="url(#vault-bar)" stroke="#060b1c" strokeWidth="2.5" className="vault-bar" />
            <rect x="133" y="31" width="34" height="21" rx="5" fill={steel(i, 31, 11)} stroke="#060b1c" strokeWidth="2.5" />
            <path d="M139 41.5H161" stroke="#060b1c" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />
          </g>
        ))}

        {/* A lamp in every corner. */}
        {SIDES.map((i) => {
          const [x, y] = corner(i, 124);
          return (
            <g key={i}>
              <circle cx={x} cy={y} r="10" fill="#0a1026" stroke="url(#vault-gold)" strokeWidth="2.5" />
              <circle cx={x} cy={y} r="5.5" className="vault-lamp" style={{ "--i": i } as React.CSSProperties} />
            </g>
          );
        })}
      </svg>
      <img src={IMAGE_ASSETS.shadowEmblem} alt="" className="vault-seal absolute left-[23%] top-[29.75%] w-[54%]" />
    </div>
  );
}
