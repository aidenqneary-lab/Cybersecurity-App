import { useLocation } from "wouter";
import { AppLayout } from "@/components/cyber/AppLayout";
import { LEADERBOARD } from "@/lib/gameData";
import { useGame } from "@/contexts/GameContext";
import { Trophy, ChevronLeft, Star } from "lucide-react";
import { cn } from "@/lib/utils";

/** Round avatar showing a character-shop shield image. */
function CharAvatar({ src, ring }: { src: string; ring?: string }) {
  return (
    <span
      className="shrink-0 w-9 h-9 rounded-full bg-white/80 border-2 flex items-center justify-center overflow-hidden"
      style={{ borderColor: ring ?? "#cfdae2" }}
    >
      <img src={src} alt="" className="w-[120%] h-[120%] object-contain" />
    </span>
  );
}

/**
 * Leaderboard — CyberShield Academy
 * Top 3 use a recreated glossy "ribbon banner" with a winged rank-shield (gold/silver/bronze).
 * Ranks 4-8 use the clean flat barred rows.
 */

type Medal = {
  banner: string; // banner gradient
  edge: string; // banner border / darker edge
  shield: string; // shield gradient
  shieldEdge: string;
  wing: string;
  num: string; // number color
  name: string; // name text color
};

const MEDALS: Record<number, Medal> = {
  1: {
    banner: "linear-gradient(180deg,#fff3b0 0%,#ffe06b 55%,#ffd23d 100%)",
    edge: "#e3a900",
    shield: "linear-gradient(180deg,#ffe888,#ffc01f)",
    shieldEdge: "#e0a200",
    wing: "#ffcf3a",
    num: "#fff",
    name: "#15294d",
  },
  2: {
    banner: "linear-gradient(180deg,#f3f7fb 0%,#dde6ef 55%,#c8d4e2 100%)",
    edge: "#9fb0c4",
    shield: "linear-gradient(180deg,#f4f8fc,#c3d0df)",
    shieldEdge: "#9aabbf",
    wing: "#cfdae7",
    num: "#5b6b85",
    name: "#15294d",
  },
  3: {
    banner: "linear-gradient(180deg,#ffd9b0 0%,#f3b277 55%,#e09a55 100%)",
    edge: "#bd7937",
    shield: "linear-gradient(180deg,#ffce9e,#df9a5c)",
    shieldEdge: "#bd7937",
    wing: "#eaa869",
    num: "#fff",
    name: "#5a3a1c",
  },
};

/** Winged rank shield, recreated in SVG so it scales crisply. */
function WingedShield({ rank }: { rank: number }) {
  const m = MEDALS[rank];
  const gid = `sh${rank}`;
  return (
    <svg width="40" height="36" viewBox="0 0 62 56" className="shrink-0 drop-shadow-[0_2px_2px_rgba(0,0,0,0.18)]">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={m.shield.match(/#[0-9a-f]{6}/gi)?.[0]} />
          <stop offset="1" stopColor={m.shield.match(/#[0-9a-f]{6}/gi)?.[1]} />
        </linearGradient>
      </defs>
      {/* wings */}
      <g fill={m.wing} stroke={m.shieldEdge} strokeWidth="1">
        <path d="M21 20c-6-3-13-3-18 1 4 1 6 3 7 6-5-1-8 0-9 3 6 0 11 2 15 6 2-7 4-13 5-16z" />
        <path d="M41 20c6-3 13-3 18 1-4 1-6 3-7 6 5-1 8 0 9 3-6 0-11 2-15 6-2-7-4-13-5-16z" />
      </g>
      {/* shield */}
      <path
        d="M31 5l16 5v12c0 12-8 19-16 23-8-4-16-11-16-23V10z"
        fill={`url(#${gid})`}
        stroke={m.shieldEdge}
        strokeWidth="2.5"
      />
      <path d="M31 9l12 3.8v9.5c0 9.4-6.2 14.8-12 18-5.8-3.2-12-8.6-12-18V12.8z" fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.4" />
      <text x="31" y="31" textAnchor="middle" fontFamily="'Baloo 2',sans-serif" fontWeight="800" fontSize="20" fill={m.num}>
        {rank}
      </text>
    </svg>
  );
}

export default function Leaderboard() {
  const [, navigate] = useLocation();
  const { characterImg } = useGame();

  return (
    <AppLayout bg="#15294d">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#15294d_0%,#1c3766_34%,#f4fafb_34%)]" />
      <div className="relative">
        <div className="px-5 pt-5 flex items-center gap-3 text-white">
          <button onClick={() => navigate("/profile")} aria-label="Back">
            <ChevronLeft size={26} />
          </button>
          <div className="flex items-center gap-2">
            <Trophy className="text-[#ffc93c]" />
            <h1 className="font-display font-extrabold text-xl">Leaderboard</h1>
          </div>
        </div>
        <p className="px-5 text-xs font-bold text-white/70 mt-1">Cyber League • This week</p>

        <div className="px-5 mt-5 space-y-2 pb-4">
          {LEADERBOARD.map((e, i) => {
            const medal = MEDALS[e.rank];
            const delay = { animationDelay: `${i * 70}ms` };

            // ---- TOP 3: glossy winged-shield ribbon banner ----
            if (medal) {
              return (
                <div key={e.rank} className="relative animate-row-in" style={delay}>
                  {/* ribbon tails */}
                  <span
                    className="absolute left-[-6px] top-1/2 -translate-y-1/2 w-3.5 h-6"
                    style={{
                      background: medal.banner,
                      clipPath: "polygon(0 50%, 100% 0, 100% 100%)",
                      filter: "brightness(0.92)",
                    }}
                  />
                  <span
                    className="absolute right-[-6px] top-1/2 -translate-y-1/2 w-3.5 h-6"
                    style={{
                      background: medal.banner,
                      clipPath: "polygon(0 0, 100% 50%, 0 100%)",
                      filter: "brightness(0.92)",
                    }}
                  />
                  <div
                    className={cn(
                      "relative rounded-xl px-4 py-3 flex items-center gap-3 border-2",
                      e.isMe && "ring-4 ring-[#9bd42b]",
                    )}
                    style={{
                      background: medal.banner,
                      borderColor: medal.edge,
                      boxShadow: `0 4px 0 ${medal.edge}, inset 0 2px 4px rgba(255,255,255,0.6)`,
                    }}
                  >
                    <WingedShield rank={e.rank} />
                    <CharAvatar src={e.isMe ? characterImg : e.avatar} ring={medal.edge} />
                    <span
                      className="flex-1 font-extrabold leading-tight"
                      style={{ color: medal.name }}
                    >
                      {e.name}
                      {e.isMe && <span className="ml-1 text-[10px] text-[#5a7d10]">(You)</span>}
                    </span>
                    <span className="flex items-center gap-1 font-display font-extrabold text-[#0e8a98]">
                      <Star size={15} className="fill-[#ffc93c] text-[#e0a800]" />
                      {e.xp}
                    </span>
                  </div>
                </div>
              );
            }

            // ---- RANKS 4-8: clean flat barred rows ----
            return (
              <div
                key={e.rank}
                className={cn(
                  "card-chunky px-4 py-3 flex items-center gap-3 animate-row-in",
                  e.isMe && "ring-4 ring-[#9bd42b] border-[#9bd42b]",
                )}
                style={delay}
              >
                <span className="w-7 flex items-center justify-center font-display font-extrabold text-[#5b6b85] text-lg">
                  {e.rank}
                </span>
                <CharAvatar src={e.isMe ? characterImg : e.avatar} ring={e.isMe ? "#9bd42b" : undefined} />
                <span className="flex-1 font-extrabold text-[#15294d]">
                  {e.name} {e.isMe && <span className="text-[10px] text-[#76a716]">(You)</span>}
                </span>
                <span className="flex items-center gap-1 font-display font-extrabold text-[#17b8c9]">
                  <Star size={14} className="fill-[#ffc93c] text-[#ffc93c]" />
                  {e.xp}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}
