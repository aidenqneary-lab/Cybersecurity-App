/**
 * The lift up the High Rankers tower. The lights up both sides fill as the floor on the
 * display gets closer to the one the lift opens on.
 * "closed" is dim, "ready" lights the doors, and "opening" slides them apart (index.css, .lift).
 */
import { JOIN_LEVEL } from "@/lib/rankSociety";
import { cn } from "@/lib/utils";

/** The city behind the doors, as [left, width, height] of each building: far away, then close. */
const FAR: [number, number, number][] = [[64, 24, 92], [90, 18, 120], [128, 24, 104], [170, 20, 142], [196, 22, 98], [220, 16, 124]];
const NEAR: [number, number, number][] = [[64, 32, 56], [100, 26, 80], [130, 34, 48], [168, 28, 88], [200, 36, 62]];
const LIGHTS = 10;
const FLOOR_Y = 286;

function DoorFace() {
  return (
    <>
      <rect x="64" y="92" width="172" height="194" fill="url(#lift-steel)" />
      {/* The climbing light from the Skyline Banner. */}
      <g className="lift-glow" fill="none" strokeLinejoin="round">
        <path d="M60 272H118L218 172H240" stroke="#7f8dff" strokeWidth="7" />
        <path d="M60 250H100L200 150H240" stroke="#12ecfb" strokeWidth="13" />
      </g>
      {[70, 154].map((x) => (
        <rect key={x} x={x} y="98" width="76" height="182" rx="5" fill="none" stroke="#7fd3ea" strokeOpacity="0.35" strokeWidth="2" />
      ))}
      <circle cx="150" cy="186" r="43" fill="#001d2f" />
      <circle cx="150" cy="186" r="38" className="lift-seal" strokeWidth="5" />
      <g className="lift-chevrons" fill="none" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M132 185L150 167L168 185" />
        <path d="M132 204L150 186L168 204" />
      </g>
      <path d="M150 92V286" stroke="#001d2f" strokeWidth="3" />
    </>
  );
}

export function TowerLift({ floor, state, className }: { floor: number; state: "closed" | "ready" | "opening"; className?: string }) {
  const lit = Math.min(LIGHTS, Math.floor((floor / JOIN_LEVEL) * LIGHTS));
  return (
    <div aria-hidden className={cn("lift aspect-square", className)} data-state={state}>
      <svg viewBox="0 0 300 300" className="size-full overflow-visible">
        <defs>
          <linearGradient id="lift-frame" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#17749a" />
            <stop offset="0.35" stopColor="#0b4a68" />
            <stop offset="1" stopColor="#043049" />
          </linearGradient>
          <linearGradient id="lift-steel" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#23617f" />
            <stop offset="0.5" stopColor="#103f58" />
            <stop offset="1" stopColor="#082b40" />
          </linearGradient>
          <linearGradient id="lift-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3140a8" />
            <stop offset="0.5" stopColor="#12a5d6" />
            <stop offset="1" stopColor="#c9fbff" />
          </linearGradient>
          <clipPath id="lift-hole">
            <rect x="64" y="92" width="172" height="194" />
          </clipPath>
          <clipPath id="lift-half-left">
            <rect x="60" y="90" width="90" height="200" />
          </clipPath>
          <clipPath id="lift-half-right">
            <rect x="150" y="90" width="90" height="200" />
          </clipPath>
        </defs>

        <path d="M26 294V44L56 10H244L274 44V294Z" fill="url(#lift-frame)" stroke="#12ecfb" strokeWidth="4" strokeLinejoin="round" />
        <path d="M35 290V48L60 19H240L265 48V290" fill="none" stroke="#5cc8e2" strokeOpacity="0.45" strokeWidth="2" strokeLinejoin="round" />

        {/* The display, between two vents. */}
        <path d="M52 47H76M48 56H76M48 65H76M224 47H248M224 56H252M224 65H252" stroke="#032338" strokeWidth="4" strokeLinecap="round" />
        <rect x="88" y="30" width="124" height="48" rx="11" fill="#001326" stroke="#032338" strokeWidth="5" />
        <rect x="91" y="33" width="118" height="42" rx="8" fill="none" stroke="#12b6cc" strokeWidth="2" />
        <path d="M106 62L116 45L126 62Z" className="lift-arrow" />
        <text x="164" y="66" textAnchor="middle" className="lift-floor">
          {floor}
        </text>

        {/* The floor lights. */}
        {[43, 247].map((x) => (
          <g key={x}>
            <rect x={x - 3} y="89" width="16" height="200" rx="5" fill="#032338" />
            {Array.from({ length: LIGHTS }, (_, i) => (
              <rect key={i} x={x} y={271 - i * 19.8} width="10" height="15" rx="2.5" className="lift-light" data-on={i < lit} />
            ))}
          </g>
        ))}

        {/* The view, and the doors in front of it. */}
        <rect x="60" y="88" width="180" height="202" rx="3" fill="#032338" />
        <g clipPath="url(#lift-hole)">
          <rect x="64" y="92" width="172" height="194" fill="url(#lift-sky)" />
          <circle cx="112" cy="132" r="17" fill="#f2feff" />
          {FAR.map(([x, w, h]) => (
            <rect key={x} x={x} y={FLOOR_Y - h} width={w} height={h} fill="#2a86b8" />
          ))}
          {NEAR.map(([x, w, h]) => (
            <g key={x}>
              <rect x={x} y={FLOOR_Y - h} width={w} height={h} fill="#083f5e" />
              <path d={`M${x + 6} ${FLOOR_Y - h + 9}V${FLOOR_Y}M${x + w / 2} ${FLOOR_Y - h + 9}V${FLOOR_Y}M${x + w - 6} ${FLOOR_Y - h + 9}V${FLOOR_Y}`} stroke="#ffe38a" strokeWidth="4" strokeDasharray="6 7" />
            </g>
          ))}
          <g className="lift-left">
            <g clipPath="url(#lift-half-left)">
              <DoorFace />
            </g>
          </g>
          <g className="lift-right">
            <g clipPath="url(#lift-half-right)">
              <DoorFace />
            </g>
          </g>
          {/* The frame's shadow across the top of the doors. */}
          <rect x="64" y="92" width="172" height="7" fill="#001326" opacity="0.4" />
        </g>
        <rect x="18" y="286" width="264" height="12" rx="4" fill="#17749a" />
        <path d="M22 288H278" stroke="#9beaf7" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}
