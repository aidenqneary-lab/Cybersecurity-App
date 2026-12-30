/**
 * The way into the Streak Society: a stone gate with ten flames on its arch, one for each
 * day of the streak. With all ten lit the doors glow, and `opening` swings them open.
 */
import { JOIN_STREAK } from "@/lib/streakSociety";
import { cn } from "@/lib/utils";
import { Embers } from "./Embers";

/** A flame about 20 wide and 28 tall, standing on (0, 0). */
export const FLAME = "M0 0C-8 0-11-6-10-12C-9-17-5-19-4-28C3-24 5-19 5-16C7-17 7-19 7-21C11-16 11-11 10-8C9-3 6 0 0 0Z";
const CORE = "M0-1C-4-1-6-4-5-8C-4-11-2-12-1-16C3-13 6-9 5-6C4-3 3-1 0-1Z";

const LEAF = "M0 300V120A120 120 0 0 1 120 0V300Z";
const EMBLEM = "M120 204C92 204 80 186 82 166C84 148 98 142 102 112C112 118 118 128 120 138C122 128 128 118 138 112C142 142 156 148 158 166C160 186 148 204 120 204Z";

/** The gate's middle: the arch is drawn around (170, 150). */
const around = (deg: number, r: number) => `${(170 + r * Math.cos((deg * Math.PI) / 180)).toFixed(1)} ${(150 - r * Math.sin((deg * Math.PI) / 180)).toFixed(1)}`;
/** A stone of the arch between two angles. */
const stone = (from: number, to: number, inner: number, outer: number) =>
  `M${around(from, outer)}A${outer} ${outer} 0 0 1 ${around(to, outer)}L${around(to, inner)}A${inner} ${inner} 0 0 0 ${around(from, inner)}Z`;
const STONES = ["#8a5049", "#7a4540", "#945a50"];
const PLANKS = ["#8a3a1a", "#9a4620", "#90401d", "#a34d25"];

function Leaf({ side, lit }: { side: "left" | "right"; lit: boolean }) {
  return (
    <span className={cn("door-leaf absolute bottom-0 h-full w-1/2", side === "left" ? "door-left left-0" : "door-right right-0")}>
      <svg viewBox="0 0 120 300" aria-hidden className={cn("size-full", side === "right" && "-scale-x-100")}>
        <defs>
          <linearGradient id="door-iron" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#ffc55c" />
            <stop offset="0.45" stopColor="#d98420" />
            <stop offset="1" stopColor="#9a500d" />
          </linearGradient>
          <clipPath id={`leaf-${side}`}>
            <path d={LEAF} />
          </clipPath>
        </defs>
        <g clipPath={`url(#leaf-${side})`}>
          {PLANKS.map((color, i) => (
            <g key={color}>
              <rect x={i * 30} width="30" height="300" fill={color} />
              <path d={`M${i * 30 + 3} 0V300`} stroke="#ffb27a" strokeOpacity="0.22" strokeWidth="2.5" />
              <path d={`M${i * 30 + 12} ${40 + i * 23}v${54 - i * 6}m8 ${30 + i * 9}v38m-6 24v${30 + i * 5}`} stroke="#4a1808" strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round" />
              <path d={`M${i * 30} 0V300`} stroke="#4a1808" strokeWidth="3" />
            </g>
          ))}
          {/* The hinges, and a plate along the bottom. */}
          {[88, 240].map((y) => (
            <g key={y}>
              <path d={`M-4 ${y - 10}H66L74 ${y - 17}L97 ${y}L74 ${y + 17}L66 ${y + 10}H-4Z`} fill="url(#door-iron)" stroke="#3a1408" strokeWidth="4" strokeLinejoin="round" />
              {[17, 37, 57, 78].map((x) => (
                <circle key={x} cx={x} cy={y} r="3.6" fill="#5c2c06" />
              ))}
            </g>
          ))}
          <path d="M-4 282H124V304H-4Z" fill="url(#door-iron)" stroke="#3a1408" strokeWidth="4" />
          {[15, 45, 75, 105].map((x) => (
            <circle key={x} cx={x} cy="292" r="3" fill="#5c2c06" />
          ))}
          {/* The society's seal, half on each door. */}
          <circle cx="120" cy="162" r="61" fill="#3a1408" />
          <circle cx="120" cy="162" r="55" fill={lit ? "url(#door-iron)" : "#8d776d"} />
          <circle cx="120" cy="162" r="44" fill={lit ? "#a82404" : "#46332d"} stroke="#3a1408" strokeWidth="3" />
          {[195, 225, 255, 285].map((deg) => (
            <circle key={deg} cx={120 + 49.5 * Math.sin((deg * Math.PI) / 180)} cy={162 - 49.5 * Math.cos((deg * Math.PI) / 180)} r="2.6" fill={lit ? "#5c2c06" : "#4b3b35"} />
          ))}
          <g transform="translate(120 164) scale(.86) translate(-120 -160)">
            <path d={EMBLEM} fill={lit ? "#ff8a1f" : "#a08e85"} />
            <path d="M120 198C105 198 99 188 101 177C103 167 115 164 120 150C125 164 137 167 139 177C141 188 135 198 120 198Z" fill={lit ? "#ffe25a" : "#cfc3bc"} />
          </g>
          {/* The arch's shadow on the door. */}
          <path d="M0 300V120A120 120 0 0 1 120 0" fill="none" stroke="#2a0b05" strokeOpacity="0.35" strokeWidth="16" />
          <path d="M120 0V300" stroke="#3a1408" strokeWidth="4" />
        </g>
      </svg>
    </span>
  );
}

export function SocietyDoors({ days, opening = false, className }: { days: number; opening?: boolean; className?: string }) {
  const lit = days >= JOIN_STREAK;
  return (
    <div
      role="img"
      aria-label={lit ? "The society's doors, with all ten flames burning" : `The society's closed doors, with ${days} of ${JOIN_STREAK} flames burning`}
      className={cn("society-doors relative aspect-[340/370]", className)}
      data-lit={lit}
      data-opening={opening}
    >
      <span aria-hidden className="door-halo absolute inset-[-12%]" />
      <svg viewBox="0 0 340 370" aria-hidden className="absolute inset-0 size-full overflow-visible">
        {/* Two steps up to the gate. */}
        {[
          [2, 348, 336, 22, "#5a3030", "#82504b"],
          [14, 328, 312, 22, "#6b3b38", "#96625a"],
        ].map(([x, y, w, h, side, top]) => (
          <g key={y}>
            <rect x={x} y={y} width={w} height={h} rx="5" fill={side as string} stroke="#2e1114" strokeWidth="3" />
            <path d={`M${+x + 6} ${+y + 4}H${+x + +w - 6}`} stroke={top as string} strokeWidth="5" strokeLinecap="round" />
          </g>
        ))}
        {/* The pillars and the arch, stone by stone. */}
        <g stroke="#3b1a1e" strokeWidth="3" strokeLinejoin="round">
          {[20, 290].map((x) =>
            [0, 1, 2, 3, 4].map((i) => <rect key={`${x}-${i}`} x={x} y={158 + i * 34} width="30" height="34" fill={STONES[(i + (x > 100 ? 1 : 0)) % 3]} />),
          )}
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={stone(180 - i * 20, 160 - i * 20, 120, 150)} fill={STONES[i % 3]} />
          ))}
          <path d={stone(99, 81, 116, 160)} fill="#b8796a" />
          {[14, 284].map((x) => (
            <rect key={x} x={x} y="146" width="42" height="16" rx="3" fill="#a56a5d" />
          ))}
        </g>
        <path d={`M${around(176, 146)}A146 146 0 0 1 ${around(104, 146)}`} fill="none" stroke="#ffc9a8" strokeOpacity="0.3" strokeWidth="3" strokeLinecap="round" />
        {/* The dark behind the doors. The light only shows once they can open. */}
        <path d="M50 329V150A120 120 0 0 1 290 150V329Z" fill="#2a0b05" />
      </svg>
      <span className="absolute left-[14.7%] top-[8.1%] h-[81.1%] w-[70.6%]" style={{ perspective: "700px" }}>
        {lit && <span aria-hidden className="door-light absolute inset-[0.5%]" />}
        <Leaf side="left" lit={lit} />
        <Leaf side="right" lit={lit} />
      </span>
      <svg viewBox="0 0 340 370" aria-hidden className="absolute inset-0 size-full overflow-visible">
        {Array.from({ length: JOIN_STREAK }, (_, i) => {
          const a = Math.PI * (1 - i / (JOIN_STREAK - 1));
          const [x, y] = [170 + 137 * Math.cos(a), 149 - 137 * Math.sin(a)];
          const on = i < days;
          return (
            <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
              {on ? (
                <g className="torch" style={{ animationDelay: `${(i * -0.37).toFixed(2)}s` }}>
                  <path d={FLAME} fill="#ff6a13" stroke="#7a1f04" strokeWidth="1.5" transform="scale(1.12)" />
                  <path d={CORE} fill="#ffe25a" transform="scale(1.12)" />
                </g>
              ) : (
                <path d={FLAME} fill="#ffd9c2" fillOpacity="0.24" transform="scale(.85)" />
              )}
              <path d="M-12-1H12L7 9H-7Z" fill={on ? "#ffb52e" : "#6d5552"} stroke="#2e1114" strokeWidth="3" strokeLinejoin="round" />
              <path d="M-7 2H7" stroke={on ? "#ffe9a8" : "#a58a80"} strokeWidth="2" strokeLinecap="round" />
            </g>
          );
        })}
      </svg>
      {lit && <Embers count={10} />}
    </div>
  );
}
