/**
 * CyberShield Academy — Learn (Our Worlds hub)
 * Design: friendly Duolingo-style kids cyber-security app.
 * Brand palette: teal #17b8c9 / lime #9bd42b / navy #15294d / sun #ffc93c.
 * Fonts: Baloo 2 (display) + Nunito (body). Chunky cards, soft depth.
 *
 * This page lists every world as a colorful banner. Tapping a world EXPANDS an
 * accordion that reveals its lessons (with progress, locked states, and a tap to
 * open each lesson). Deep links (/learn/:worldId) auto-expand that world.
 */
import { useState } from "react";
import { useLocation, useRoute } from "wouter";
import { WORLDS, WORLD_THEMES } from "@/lib/gameData";
import { AppLayout } from "@/components/cyber/AppLayout";
import { usePlayer } from "@/contexts/GameContext";
import { isLessonUnlocked, isPassed, isWorldUnlocked } from "@/lib/gameRules";
import {
  Lock,
  Check,
  Star,
  Crown,
  BookOpen,
  HelpCircle,
  ChevronDown,
  Play,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function Learn() {
  const [, navigate] = useLocation();
  const [, params] = useRoute("/learn/:worldId");
  const { progress } = usePlayer();

  // Which world is expanded. Default: deep-linked world, else the newest unlocked world.
  const firstUnlocked = [...WORLDS].reverse().find((w) => isWorldUnlocked(w, progress))?.id ?? WORLDS[0].id;
  const initial =
    (params && WORLDS.some((w) => w.id === params.worldId) && params.worldId) ||
    firstUnlocked;
  const [openId, setOpenId] = useState<string>(initial);

  return (
    <AppLayout bg="#eef6f8">
      {/* header */}
      <div className="sticky top-0 z-20 bg-[#eef6f8]/90 backdrop-blur px-5 pt-6 pb-3">
        <h1 className="font-display font-extrabold text-2xl text-[#15294d] flex items-center gap-2">
          <span className="text-2xl">🌍</span> Our Worlds
        </h1>
        <p className="text-sm font-bold text-[#5b6b85] mt-0.5">
          Tap a world to open its lessons and start training.
        </p>
      </div>

      <div className="px-5 pb-6 space-y-4">
        {WORLDS.map((w) => {
          const t = WORLD_THEMES[w.theme];
          const isOpen = openId === w.id;
          const unlocked = isWorldUnlocked(w, progress);
          const doneCount = w.lessons.filter((l) => isPassed(progress, l.id)).length;
          const total = w.lessons.length;
          const pct = Math.round((doneCount / total) * 100);

          return (
            <div
              key={w.id}
              className={cn(
                "rounded-3xl overflow-hidden border-2 border-[#dce7ea] bg-white shadow-[0_5px_0_#dce7ea] transition-all duration-200",
                !unlocked && "opacity-95",
              )}
            >
              {/* ===== World banner (toggle) ===== */}
              <button
                onClick={() => {
                  if (!unlocked) return;
                  setOpenId((cur) => (cur === w.id ? "" : w.id));
                  navigate(`/learn/${w.id}`);
                }}
                disabled={!unlocked}
                className="w-full text-left relative h-28 bg-cover bg-center block"
                style={{ backgroundImage: `url(${t.bg})` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/30 to-black/10" />
                <div className="absolute inset-0 px-4 flex items-center justify-between">
                  <div className="text-white min-w-0">
                    <p className="font-display font-extrabold text-lg leading-tight flex items-center gap-2">
                      <span className="text-2xl">{w.icon}</span> {w.name}
                    </p>
                    <p className="text-xs font-bold text-white/85 max-w-[200px] truncate">
                      {w.tagline}
                    </p>
                    {/* progress */}
                    {unlocked ? (
                      <div className="mt-2 flex items-center gap-2 max-w-[180px]">
                        <div className="h-2 flex-1 rounded-full bg-white/30 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#9bd42b]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-[12px] font-extrabold text-white flex items-center gap-0.5">
                          <Star size={11} className="fill-[#ffc93c] text-[#ffc93c]" />
                          {doneCount}/{total}
                        </span>
                      </div>
                    ) : (
                      <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-black/45 text-white text-[12px] font-extrabold px-2.5 py-1">
                        <Lock size={12} /> {w.unlockLabel}
                      </span>
                    )}
                  </div>
                  {unlocked && (
                    <span
                      className={cn(
                        "shrink-0 w-9 h-9 rounded-full bg-white/90 text-[#15294d] flex items-center justify-center transition-transform duration-200",
                        isOpen && "rotate-180",
                      )}
                    >
                      <ChevronDown size={20} strokeWidth={3} />
                    </span>
                  )}
                </div>
              </button>

              {/* ===== Expanded lessons ===== */}
              {isOpen && unlocked && (
                <div className="p-3 space-y-2 bg-white">
                  {w.lessons.map((l, i) => {
                    const done = isPassed(progress, l.id);
                    const locked = !isLessonUnlocked(w, i, progress);
                    const current = !done && !locked;
                    const rec = progress.lessons[l.id];
                    const Icon =
                      l.kind === "boss"
                        ? Crown
                        : l.kind === "quiz"
                          ? HelpCircle
                          : BookOpen;

                    return (
                      <button
                        key={l.id}
                        disabled={locked}
                        onClick={() =>
                          navigate(l.kind === "lesson" ? `/lesson/${w.id}/${l.id}` : `/quiz/${w.id}/${l.id}`)
                        }
                        style={{ animationDelay: `${i * 45}ms` }}
                        className={cn(
                          "w-full flex items-center gap-3 rounded-2xl border-2 p-3 text-left animate-rise-in transition-transform duration-150 active:translate-y-[2px]",
                          done && "bg-[#f1fae3] border-[#cfe9a3]",
                          current && "bg-[#e9f9fb] border-[#a6e3ec]",
                          locked && "bg-[#f4f6f8] border-[#e3e8ee] opacity-70",
                        )}
                      >
                        {/* node icon */}
                        <span
                          className="shrink-0 w-11 h-11 rounded-full flex items-center justify-center border-[3px] border-white"
                          style={{
                            background: done
                              ? "linear-gradient(135deg,#9bd42b,#76a716)"
                              : current
                                ? `linear-gradient(135deg,${t.accent},${t.accentDark})`
                                : "#cfd9e3",
                            boxShadow: done
                              ? "0 3px 0 #5f8a14"
                              : current
                                ? `0 3px 0 ${t.accentDark}`
                                : "0 3px 0 #aab6c7",
                          }}
                        >
                          {locked ? (
                            <Lock className="text-white/90" size={18} />
                          ) : done ? (
                            <Check className="text-white" size={22} strokeWidth={3.5} />
                          ) : (
                            <Icon className="text-white" size={20} strokeWidth={2.6} />
                          )}
                        </span>

                        {/* label */}
                        <div className="flex-1 min-w-0">
                          <p className="font-display font-extrabold text-[#15294d] leading-tight flex items-center gap-1.5">
                            {l.title}
                            {l.kind === "boss" && <span>👑</span>}
                          </p>
                          <p className="text-[13px] font-bold text-[#5b6b85]">
                            {l.kind === "boss"
                              ? "Boss Challenge"
                              : l.kind === "quiz"
                                ? "Quiz"
                                : "Lesson"}{" "}
                            • {done && rec ? `Best ${rec.bestCorrect}/${rec.total} · tap to practise` : `+${l.xp} XP`}
                          </p>
                        </div>

                        {/* status chip */}
                        <span
                          className={cn(
                            "shrink-0 text-[12px] font-extrabold rounded-full px-2.5 py-1 flex items-center gap-1",
                            done && "bg-[#9bd42b] text-[#15294d]",
                            current && "bg-[#17b8c9] text-white",
                            locked && "bg-[#dce3ea] text-[#8a98ab]",
                          )}
                        >
                          {done ? (
                            "Done"
                          ) : current ? (
                            <>
                              <Play size={11} className="fill-white" /> Start
                            </>
                          ) : (
                            <Lock size={11} />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </AppLayout>
  );
}
