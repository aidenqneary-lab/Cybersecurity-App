/**
 * The Shadow Shield Society's vault: six steel shutters behind the society's seal.
 * "sealed" is dark, "ready" lights the bolts, and "opening" turns the seal and slides the
 * shutters apart (index.css, .vault).
 */
import { IMAGE_ASSETS } from "@/lib/imageAssets";
import { cn } from "@/lib/utils";

/** Corner `i` of a hexagon standing on its point, `r` from the middle of the 300 x 300 picture. */
const corner = (i: number, r: number) => [150 + r * Math.sin((i * Math.PI) / 3), 150 - r * Math.cos((i * Math.PI) / 3)].map((n) => n.toFixed(1)).join(",");
const hexagon = (r: number) => [0, 1, 2, 3, 4, 5].map((i) => corner(i, r)).join(" ");
const SIDES = [0, 1, 2, 3, 4, 5];

export function VaultDoor({ state, className }: { state: "sealed" | "ready" | "opening"; className?: string }) {
  return (
    <div aria-hidden className={cn("vault relative aspect-square", className)} data-state={state}>
      <svg viewBox="0 0 300 300" className="absolute inset-0 size-full overflow-visible">
        <defs>
          <linearGradient id="vault-steel" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#34406a" />
            <stop offset="0.5" stopColor="#18213f" />
            <stop offset="1" stopColor="#0c1330" />
          </linearGradient>
          <linearGradient id="vault-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffe27a" />
            <stop offset="0.5" stopColor="#f0a30a" />
            <stop offset="1" stopColor="#8f5200" />
          </linearGradient>
          <radialGradient id="vault-light">
            <stop offset="0" stopColor="#fffbe0" />
            <stop offset="0.55" stopColor="#ffd13d" />
            <stop offset="1" stopColor="#f08c00" />
          </radialGradient>
          <clipPath id="vault-hole">
            <polygon points={hexagon(106)} />
          </clipPath>
        </defs>
        <polygon points={hexagon(140)} fill="url(#vault-steel)" stroke="url(#vault-gold)" strokeWidth="7" strokeLinejoin="round" />
        <polygon points={hexagon(106)} fill="url(#vault-light)" />
        <g clipPath="url(#vault-hole)">
          {SIDES.map((i) => {
            // Straight out through the middle of this side.
            const a = ((i + 0.5) * Math.PI) / 3;
            const slide = { "--x": `${(100 * Math.sin(a)).toFixed(1)}px`, "--y": `${(-100 * Math.cos(a)).toFixed(1)}px` } as React.CSSProperties;
            return (
              <g key={i} className="vault-shutter" style={slide}>
                <polygon points={`150,150 ${corner(i, 112)} ${corner(i + 1, 112)}`} fill={i % 2 ? "#141c3a" : "#1b254a"} stroke="#060b1c" strokeWidth="2.5" strokeLinejoin="round" />
                <polyline points={`${corner(i + 0.12, 92)} ${corner(i + 0.88, 92)}`} fill="none" stroke="#c97a00" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />
              </g>
            );
          })}
        </g>
        <polygon points={hexagon(106)} fill="none" stroke="url(#vault-gold)" strokeWidth="5" strokeLinejoin="round" />
        {SIDES.map((i) => {
          const [x, y] = corner(i, 124).split(",");
          return <circle key={i} cx={x} cy={y} r="6" className="vault-bolt" style={{ "--i": i } as React.CSSProperties} />;
        })}
      </svg>
      <img src={IMAGE_ASSETS.shadowEmblem} alt="" className="vault-seal absolute left-[20%] top-[27.5%] w-[60%]" />
    </div>
  );
}
