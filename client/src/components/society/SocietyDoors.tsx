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

function Leaf({ side, lit }: { side: "left" | "right"; lit: boolean }) {
  return (
    <span className={cn("door-leaf absolute bottom-0 h-full w-1/2", side === "left" ? "door-left left-0" : "door-right right-0")}>
      <svg viewBox="0 0 120 300" aria-hidden className={cn("size-full", side === "right" && "-scale-x-100")}>
        <defs>
          <linearGradient id={`wood-${side}`} x1="0" x2="1">
            <stop stopColor="#7d3216" />
            <stop offset="1" stopColor="#9c4420" />
          </linearGradient>
          <clipPath id={`leaf-${side}`}>
            <path d={LEAF} />
          </clipPath>
        </defs>
        <g clipPath={`url(#leaf-${side})`}>
          <path d={LEAF} fill={`url(#wood-${side})`} />
          {[30, 60, 90].map((x) => (
            <path key={x} d={`M${x} 0V300`} stroke="#5c2210" strokeWidth="3" />
          ))}
          {[74, 236].map((y) => (
            <g key={y}>
              <path d={`M0 ${y}H120`} stroke="#3a1408" strokeWidth="22" />
              <path d={`M0 ${y - 1}H120`} stroke="#e08a1e" strokeWidth="15" />
              <path d={`M0 ${y - 5}H120`} stroke="#ffc85a" strokeWidth="4" />
              {[15, 45, 75, 105].map((x) => (
                <circle key={x} cx={x} cy={y} r="4" fill="#7a3d08" />
              ))}
            </g>
          ))}
          <circle cx="120" cy="158" r="62" fill="#3a1408" />
          <circle cx="120" cy="158" r="55" fill={lit ? "#ffbf3f" : "#8b7468"} />
          <circle cx="120" cy="158" r="46" fill={lit ? "#b52a06" : "#4d3a33"} />
          <path d={EMBLEM} fill={lit ? "#ff8a1f" : "#9d8b82"} />
          <path d="M120 198C105 198 99 188 101 177C103 167 115 164 120 150C125 164 137 167 139 177C141 188 135 198 120 198Z" fill={lit ? "#ffe25a" : "#c4b7b0"} />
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
      <svg viewBox="0 0 340 370" aria-hidden className="absolute inset-0 size-full">
        {/* Steps and the stone arch. */}
        <rect x="4" y="346" width="332" height="24" rx="8" fill="#3b1a1e" />
        <rect x="18" y="330" width="304" height="22" rx="7" fill="#57292a" />
        <path d="M24 336V150A146 146 0 0 1 316 150V336Z" fill="#57292a" />
        <path d="M32 336V150A138 138 0 0 1 308 150V336Z" fill="#7b4038" />
        {/* The light behind the doors. */}
        <path d="M50 330V150A120 120 0 0 1 290 150V330Z" fill="#ffdd66" />
      </svg>
      <span className="absolute left-[14.7%] top-[8.1%] h-[81.1%] w-[70.6%]" style={{ perspective: "700px" }}>
        <span aria-hidden className="door-light absolute inset-0" />
        <Leaf side="left" lit={lit} />
        <Leaf side="right" lit={lit} />
      </span>
      <svg viewBox="0 0 340 370" aria-hidden className="absolute inset-0 size-full overflow-visible">
        {Array.from({ length: JOIN_STREAK }, (_, i) => {
          const a = Math.PI * (1 - i / (JOIN_STREAK - 1));
          const [x, y] = [170 + 134 * Math.cos(a), 152 - 134 * Math.sin(a)];
          const on = i < days;
          return (
            <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
              <path d="M-11 0H11L7 9H-7Z" fill={on ? "#ffb52e" : "#a58a80"} stroke="#3b1a1e" strokeWidth="3" strokeLinejoin="round" />
              {on ? (
                <g className="torch" style={{ animationDelay: `${(i * -0.37).toFixed(2)}s` }}>
                  <path d={FLAME} fill="#ff6a13" transform="scale(1.12)" />
                  <path d={CORE} fill="#ffe25a" transform="scale(1.12)" />
                </g>
              ) : (
                <path d={FLAME} fill="none" stroke="#c5a99c" strokeWidth="2" strokeDasharray="4 4" transform="scale(.85)" />
              )}
            </g>
          );
        })}
      </svg>
      {lit && <Embers count={10} />}
    </div>
  );
}
