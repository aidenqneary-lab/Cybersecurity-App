import { useState } from "react";
import { useLocation, useRoute } from "wouter";
import { WORLDS, WORLD_THEMES, ASSETS, type World } from "@/lib/gameData";
import { AppLayout } from "@/components/cyber/AppLayout";
import { useGame } from "@/contexts/GameContext";
import { Lock, Check, Star, Crown, BookOpen, HelpCircle, ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Learn() {
  const [, navigate] = useLocation();
  const [, params] = useRoute("/learn/:worldId");
  const { completed } = useGame();

  const defaultWorld = WORLDS.find((w) => w.unlocked)!;
  const initial =
    (params && WORLDS.find((w) => w.id === params.worldId)) || defaultWorld;
  const [world, setWorld] = useState<World>(initial);
  const theme = WORLD_THEMES[world.theme];
  const isDark = world.theme !== "tech";

  return (
    <AppLayout bg="#0a1020">
      {/* themed background */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${theme.bg})` }}
      />
      <div className="absolute inset-0" style={{ background: isDark ? "rgba(8,14,28,0.45)" : "rgba(255,255,255,0.25)" }} />

      <div className="relative">
        {/* world header */}
        <div className="sticky top-0 z-20 px-4 pt-5 pb-3">
          <div
            className={cn(
              "card-chunky px-4 py-3 flex items-center gap-3",
            )}
          >
            <span className="text-3xl">{world.icon}</span>
            <div className="flex-1 min-w-0">
              <p className="font-display font-extrabold text-[#15294d] leading-tight">{world.name}</p>
              <p className="text-[11px] font-bold text-[#5b6b85] truncate">{world.tagline}</p>
            </div>
            <div className="flex items-center gap-1 text-[#76a716] font-extrabold text-sm">
              <Star size={15} className="fill-[#9bd42b] text-[#9bd42b]" />
              {world.lessons.filter((l) => completed.includes(l.id)).length}/{world.lessons.length}
            </div>
          </div>

          {/* world switcher chips */}
          <div className="mt-3 flex gap-2 overflow-x-auto app-scroll">
            {WORLDS.map((w) => (
              <button
                key={w.id}
                disabled={!w.unlocked}
                onClick={() => {
                  setWorld(w);
                  navigate(`/learn/${w.id}`);
                }}
                className={cn(
                  "shrink-0 rounded-full px-3 py-1.5 text-xs font-extrabold border-2 transition-all duration-150 flex items-center gap-1",
                  w.id === world.id
                    ? "bg-[#9bd42b] border-[#76a716] text-[#15294d]"
                    : "bg-white/90 border-white text-[#15294d]",
                  !w.unlocked && "opacity-60",
                )}
              >
                {!w.unlocked && <Lock size={11} />}
                {w.icon} {w.name}
              </button>
            ))}
          </div>
        </div>

        {/* winding node path */}
        <div className="px-6 pt-2 pb-10">
          <div className="relative flex flex-col items-center gap-7">
            {world.lessons.map((l, i) => {
              const done = completed.includes(l.id);
              const prevDone = i === 0 || completed.includes(world.lessons[i - 1].id);
              const locked = !prevDone && !done;
              const current = !done && prevDone;
              // zig-zag offset
              const offsets = [0, 64, 90, 64, 0, -64, -90, -64];
              const dx = offsets[i % offsets.length];

              const Icon =
                l.kind === "boss" ? Crown : l.kind === "quiz" ? HelpCircle : BookOpen;

              return (
                <div
                  key={l.id}
                  className="relative flex flex-col items-center animate-rise-in"
                  style={{ transform: `translateX(${dx}px)`, animationDelay: `${i * 40}ms` }}
                >
                  {current && (
                    <img
                      src={ASSETS.mascotWave}
                      alt=""
                      className="absolute -top-16 w-16 h-16 animate-float-y drop-shadow-lg"
                    />
                  )}
                  <button
                    disabled={locked}
                    onClick={() => navigate(`/lesson/${world.id}/${l.id}`)}
                    className={cn(
                      "relative w-[74px] h-[74px] rounded-full flex items-center justify-center transition-transform duration-150 active:translate-y-1",
                    )}
                    style={{
                      background: done
                        ? "linear-gradient(135deg,#9bd42b,#76a716)"
                        : current
                          ? `linear-gradient(135deg,${theme.accent},${theme.accentDark})`
                          : "#cfd9e3",
                      boxShadow: locked
                        ? "0 5px 0 #aab6c7"
                        : done
                          ? "0 5px 0 #5f8a14"
                          : `0 5px 0 ${theme.accentDark}`,
                      border: "4px solid rgba(255,255,255,0.85)",
                    }}
                  >
                    {locked ? (
                      <Lock className="text-white/90" size={26} />
                    ) : done ? (
                      <Check className="text-white" size={30} strokeWidth={3.5} />
                    ) : (
                      <Icon className="text-white" size={28} strokeWidth={2.6} />
                    )}
                    {l.kind === "boss" && !locked && (
                      <span className="absolute -top-1 -right-1 text-lg">👑</span>
                    )}
                  </button>
                  <span
                    className={cn(
                      "mt-2 text-xs font-extrabold px-2.5 py-1 rounded-full",
                      isDark ? "bg-black/40 text-white" : "bg-white/90 text-[#15294d]",
                    )}
                  >
                    {l.title}
                  </span>
                </div>
              );
            })}

            {/* finish flag */}
            <div className="mt-2 text-center">
              <div className="text-3xl">🏆</div>
              <p className={cn("text-xs font-extrabold mt-1", isDark ? "text-white" : "text-[#15294d]")}>
                World Complete!
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
