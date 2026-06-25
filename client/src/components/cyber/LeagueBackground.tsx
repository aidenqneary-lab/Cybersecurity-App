/**
 * LeagueBackground — per-league cyber-security themed animated backdrop.
 *
 * Design contract (Shield Leagues):
 * - The leaderboard rows/cards keep the STANDARD app design. Only this
 *   backdrop changes per league, tinted to the league's brand color.
 * - Each league has a distinct cyber motif (circuit, firewall bricks, padlock,
 *   radar, binary rain, hooded hacker, bug, crown, fingerprint, terminal).
 * - Motion uses transform/opacity only and respects prefers-reduced-motion
 *   (see .league-anim-* in index.css).
 */
import type { League } from "@/lib/gameData";

function hexA(hex: string, a: number) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

export function LeagueBackground({ league }: { league: League }) {
  const { color, glow, bgFrom, bgTo, bgStyle } = league;

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{ background: `radial-gradient(120% 90% at 50% 0%, ${bgTo} 0%, ${bgFrom} 70%)` }}
      aria-hidden
    >
      {/* Common ambient glow */}
      <div
        className="league-bg"
        style={{
          background: `radial-gradient(60% 40% at 50% 8%, ${hexA(glow, 0.18)} 0%, transparent 70%)`,
        }}
      />

      {bgStyle === "circuit" && <CircuitBg color={color} glow={glow} />}
      {bgStyle === "bricks" && <BricksBg color={color} glow={glow} />}
      {bgStyle === "lock" && <LockBg color={color} glow={glow} />}
      {bgStyle === "radar" && <RadarBg color={color} glow={glow} />}
      {bgStyle === "binary" && <BinaryBg color={color} glow={glow} />}
      {bgStyle === "hood" && <HoodBg color={color} glow={glow} />}
      {bgStyle === "bug" && <BugBg color={color} glow={glow} />}
      {bgStyle === "crown" && <CrownBg color={color} glow={glow} />}
      {bgStyle === "fingerprint" && <FingerprintBg color={color} glow={glow} />}
      {bgStyle === "terminal" && <TerminalBg color={color} glow={glow} />}

      {/* Vignette to keep content readable */}
      <div
        className="absolute inset-0"
        style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.35) 100%)" }}
      />
    </div>
  );
}

type BgProps = { color: string; glow: string };

/* --- Bronze: drifting circuit traces --- */
function CircuitBg({ color, glow }: BgProps) {
  return (
    <div className="league-bg">
      <svg className="league-anim-pan" width="220%" height="220%" viewBox="0 0 400 400" style={{ left: "-10%", top: "-10%", opacity: 0.5 }}>
        <defs>
          <pattern id="circuit" width="80" height="80" patternUnits="userSpaceOnUse">
            <path d="M10 10h30v30M40 40h30M50 10v30h30M10 50h20v20" fill="none" stroke={hexA(color, 0.5)} strokeWidth="1.6" />
            <circle cx="10" cy="10" r="2.5" fill={glow} />
            <circle cx="70" cy="40" r="2.5" fill={glow} />
            <circle cx="30" cy="70" r="2.5" fill={glow} />
          </pattern>
        </defs>
        <rect width="400" height="400" fill="url(#circuit)" />
      </svg>
    </div>
  );
}

/* --- Silver: firewall bricks pulse --- */
function BricksBg({ color, glow }: BgProps) {
  return (
    <div className="league-bg">
      <svg className="league-anim-pan" width="220%" height="220%" viewBox="0 0 400 400" style={{ left: "-10%", top: "-10%", opacity: 0.4 }}>
        <defs>
          <pattern id="bricks" width="64" height="40" patternUnits="userSpaceOnUse">
            <rect x="2" y="2" width="28" height="16" rx="2" fill="none" stroke={hexA(color, 0.55)} strokeWidth="1.4" />
            <rect x="34" y="2" width="28" height="16" rx="2" fill="none" stroke={hexA(color, 0.55)} strokeWidth="1.4" />
            <rect x="18" y="22" width="28" height="16" rx="2" fill="none" stroke={hexA(color, 0.55)} strokeWidth="1.4" />
          </pattern>
        </defs>
        <rect width="400" height="400" fill="url(#bricks)" />
      </svg>
      <div className="league-anim-pulse" style={{ inset: 0, background: `radial-gradient(40% 30% at 50% 30%, ${hexA(glow, 0.16)}, transparent 70%)` }} />
    </div>
  );
}

/* --- Gold: glowing padlock + circuit --- */
function LockBg({ color, glow }: BgProps) {
  return (
    <div className="league-bg">
      <svg className="league-anim-pan" width="220%" height="220%" viewBox="0 0 400 400" style={{ left: "-10%", top: "-10%", opacity: 0.35 }}>
        <defs>
          <pattern id="goldcir" width="90" height="90" patternUnits="userSpaceOnUse">
            <path d="M15 15h25v25M45 60h30M60 20v25" fill="none" stroke={hexA(color, 0.45)} strokeWidth="1.6" />
            <circle cx="15" cy="15" r="2.5" fill={glow} />
          </pattern>
        </defs>
        <rect width="400" height="400" fill="url(#goldcir)" />
      </svg>
      <svg className="league-anim-pulse" width="180" height="180" viewBox="0 0 24 24" style={{ left: "50%", top: "16%", marginLeft: -90 }}>
        <path fill="none" stroke={hexA(glow, 0.5)} strokeWidth="1.4" d="M7 10V7a5 5 0 0 1 10 0v3" />
        <rect x="5" y="10" width="14" height="10" rx="2" fill="none" stroke={hexA(glow, 0.5)} strokeWidth="1.4" />
      </svg>
    </div>
  );
}

/* --- Platinum: radar sweep --- */
function RadarBg({ color, glow }: BgProps) {
  const rings = [60, 110, 160, 210];
  return (
    <div className="league-bg">
      <div style={{ left: "50%", top: "20%", width: 0, height: 0 }}>
        {rings.map((r) => (
          <span
            key={r}
            style={{
              position: "absolute",
              left: -r,
              top: -r,
              width: r * 2,
              height: r * 2,
              borderRadius: "50%",
              border: `1.4px solid ${hexA(color, 0.3)}`,
            }}
          />
        ))}
        <div
          className="league-anim-sweep"
          style={{
            position: "absolute",
            left: -220,
            top: -220,
            width: 440,
            height: 440,
            borderRadius: "50%",
            background: `conic-gradient(from 0deg, ${hexA(glow, 0.35)} 0deg, transparent 60deg)`,
          }}
        />
      </div>
    </div>
  );
}

/* --- Diamond: falling binary --- */
function BinaryBg({ color, glow }: BgProps) {
  const cols = Array.from({ length: 11 });
  return (
    <div className="league-bg">
      {cols.map((_, i) => (
        <div
          key={i}
          className="league-anim-rain"
          style={{
            left: `${4 + i * 9}%`,
            top: 0,
            bottom: 0,
            fontFamily: "monospace",
            fontSize: 13,
            lineHeight: "18px",
            letterSpacing: 2,
            color: i % 3 === 0 ? hexA(glow, 0.55) : hexA(color, 0.4),
            writingMode: "vertical-rl",
            animationDelay: `${(i % 5) * 0.8}s`,
            whiteSpace: "nowrap",
          }}
        >
          0110100101110100011010010110
        </div>
      ))}
    </div>
  );
}

/* --- Master: hooded hacker silhouette + grid --- */
function HoodBg({ color, glow }: BgProps) {
  return (
    <div className="league-bg">
      <svg className="league-anim-pan" width="220%" height="220%" viewBox="0 0 400 400" style={{ left: "-10%", top: "-10%", opacity: 0.3 }}>
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0H0V40" fill="none" stroke={hexA(color, 0.35)} strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="400" height="400" fill="url(#grid)" />
      </svg>
      <svg className="league-anim-pulse" width="220" height="220" viewBox="0 0 24 24" style={{ left: "50%", top: "14%", marginLeft: -110 }}>
        <path fill={hexA(glow, 0.16)} stroke={hexA(glow, 0.4)} strokeWidth="0.7" d="M12 2c-4 0-7 3-7 7v3l-2 4 3 1c1 3 4 4 6 4s5-1 6-4l3-1-2-4V9c0-4-3-7-7-7z" />
      </svg>
    </div>
  );
}

/* --- Grandmaster: roaming bug --- */
function BugBg({ color, glow }: BgProps) {
  return (
    <div className="league-bg">
      <svg className="league-anim-pan" width="220%" height="220%" viewBox="0 0 400 400" style={{ left: "-10%", top: "-10%", opacity: 0.28 }}>
        <defs>
          <pattern id="hex" width="56" height="48" patternUnits="userSpaceOnUse">
            <path d="M14 0l14 8v16l-14 8L0 24V8z" fill="none" stroke={hexA(color, 0.4)} strokeWidth="1.1" />
          </pattern>
        </defs>
        <rect width="400" height="400" fill="url(#hex)" />
      </svg>
      <svg className="league-anim-float" width="120" height="120" viewBox="0 0 24 24" style={{ left: "26%", top: "22%" }}>
        <ellipse cx="12" cy="13" rx="5" ry="7" fill={hexA(glow, 0.2)} stroke={hexA(glow, 0.5)} strokeWidth="1" />
        <path d="M12 6v-2M9 8L6 5M15 8l3-3M7 13H3M21 13h-4M9 18l-3 3M15 18l3 3" stroke={hexA(glow, 0.5)} strokeWidth="1" />
      </svg>
    </div>
  );
}

/* --- Champion: floating crown sparks --- */
function CrownBg({ color, glow }: BgProps) {
  const motes = Array.from({ length: 9 });
  return (
    <div className="league-bg">
      <svg className="league-anim-pulse" width="200" height="200" viewBox="0 0 24 24" style={{ left: "50%", top: "16%", marginLeft: -100 }}>
        <path fill={hexA(glow, 0.16)} stroke={hexA(glow, 0.45)} strokeWidth="0.8" d="M3 8l4 4 5-7 5 7 4-4-2 11H5z" />
      </svg>
      {motes.map((_, i) => (
        <span
          key={i}
          className="league-anim-float"
          style={{
            left: `${10 + i * 9}%`,
            top: `${20 + (i % 4) * 16}%`,
            width: 6, height: 6, borderRadius: "50%",
            background: hexA(glow, 0.6),
            animationDelay: `${(i % 5) * 0.7}s`,
          }}
        />
      ))}
    </div>
  );
}

/* --- Legend: scanning fingerprint --- */
function FingerprintBg({ color, glow }: BgProps) {
  const arcs = [30, 48, 66, 84, 102];
  return (
    <div className="league-bg">
      <div style={{ left: "50%", top: "22%", width: 0, height: 0 }}>
        {arcs.map((r, i) => (
          <span
            key={r}
            style={{
              position: "absolute",
              left: -r, top: -r, width: r * 2, height: r * 2,
              borderRadius: "50%",
              borderTop: `1.6px solid ${hexA(color, 0.45)}`,
              borderRight: `1.6px solid ${hexA(color, 0.2)}`,
              borderBottom: `1.6px solid transparent`,
              borderLeft: `1.6px solid ${hexA(color, 0.3)}`,
              transform: `rotate(${i * 24}deg)`,
            }}
          />
        ))}
      </div>
      <div
        className="league-anim-scan"
        style={{ left: 0, right: 0, top: "12%", height: 2, background: `linear-gradient(90deg, transparent, ${hexA(glow, 0.7)}, transparent)` }}
      />
    </div>
  );
}

/* --- Ultimate: terminal scanlines + code --- */
function TerminalBg({ color, glow }: BgProps) {
  const lines = Array.from({ length: 8 });
  return (
    <div className="league-bg">
      <div style={{ inset: 0, opacity: 0.3, fontFamily: "monospace", fontSize: 12, lineHeight: "26px", color: hexA(color, 0.7), padding: "14% 8% 0" }}>
        {lines.map((_, i) => (
          <div key={i} style={{ whiteSpace: "nowrap", overflow: "hidden" }}>
            {"> "}sys.secure(node_{i})  ::  status=OK  hash=0x{(i * 9137).toString(16)}af
          </div>
        ))}
      </div>
      <div
        className="league-anim-scan"
        style={{ left: 0, right: 0, top: 0, height: 3, background: `linear-gradient(90deg, transparent, ${hexA(glow, 0.6)}, transparent)` }}
      />
    </div>
  );
}
