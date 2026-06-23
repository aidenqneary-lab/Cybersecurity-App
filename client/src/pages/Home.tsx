import { Link, useLocation } from "wouter";
import { ASSETS, WORLDS, WORLD_THEMES, CHARACTERS } from "@/lib/gameData";
import { AppLayout } from "@/components/cyber/AppLayout";
import { ChunkyButton, StatPill, SectionTitle, MascotBubble } from "@/components/cyber/UI";
import { useGame } from "@/contexts/GameContext";
import { Flame, Star, Heart, ChevronRight, Lock, Target, Play } from "lucide-react";

export default function Home() {
  const { name, xp, gems, streak, hearts, level, levelInto, levelNeed, selectedCharacter, characterImg } = useGame();
  const [, navigate] = useLocation();
  const hero = CHARACTERS.find((c) => c.id === selectedCharacter) ?? CHARACTERS[0];

  return (
    <AppLayout>
      {/* Top bar */}
      <div className="sticky top-0 z-20 bg-[#f4fafb]/90 backdrop-blur px-5 pt-5 pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src={ASSETS.logo} alt="" className="w-9 h-9" />
            <div>
              <p className="text-[11px] font-bold text-[#5b6b85] leading-none">Welcome back,</p>
              <p className="font-display font-extrabold text-[#15294d] leading-tight">{name}!</p>
            </div>
          </div>
          <div className="flex gap-1.5">
            <StatPill icon={<Flame size={15} className="text-[#ff7a59]" />} value={streak} color="#ff7a59" />
            <StatPill icon={<img src="/manus-storage/gem-badge_f680dabb.png" alt="gems" className="w-[22px] h-[22px] object-contain drop-shadow-sm" />} value={gems} color="#0e8a98" />
            <StatPill icon={<Heart size={15} className="text-[#ff5a5f]" />} value={hearts} color="#ff5a5f" />
          </div>
        </div>
      </div>

      <div className="px-5 pt-1 space-y-5">
        {/* Personalized hero greeting */}
        <div className="flex items-center gap-3 rounded-2xl p-3 bg-white border-2 border-[#dce7ea] shadow-[0_4px_0_#dce7ea] animate-rise-in">
          <div className="shrink-0 w-14 h-14 rounded-xl bg-[#eef9fb] border-2 border-[#cfeaf0] flex items-center justify-center overflow-hidden">
            <img src={characterImg} alt={hero.name} className="w-[120%] h-[120%] object-contain animate-bob" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#17b8c9] leading-none">{hero.name}</p>
            <p className="font-display font-extrabold text-[#15294d] leading-tight mt-1">{hero.catchphrase}</p>
          </div>
        </div>

        {/* Level / XP card */}
        <div className="card-chunky p-4 animate-rise-in">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-[#fff4d6] flex items-center justify-center text-xl border-2 border-[#ffe09e]">
                <Star className="text-[#ffc93c] fill-[#ffc93c]" size={20} />
              </div>
              <div>
                <p className="font-display font-extrabold text-[#15294d] leading-tight">Level {level}</p>
                <p className="text-[11px] font-bold text-[#5b6b85]">{xp} XP total</p>
              </div>
            </div>
            <span className="text-xs font-extrabold text-[#76a716]">{levelInto}/{levelNeed} XP</span>
          </div>
          <div className="h-3 rounded-full bg-[#eef3f5] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#9bd42b] to-[#76a716]"
              style={{ width: `${(levelInto / levelNeed) * 100}%` }}
            />
          </div>
        </div>

        {/* Daily mission / continue */}
        <div
          className="rounded-2xl p-5 text-white relative overflow-hidden animate-rise-in"
          style={{ background: "linear-gradient(135deg,#17b8c9,#0e8a98)" }}
        >
          <div className="absolute -right-6 -bottom-6 opacity-20">
            <img src={ASSETS.mascotThink} alt="" className="w-32 h-32" />
          </div>
          <div className="relative">
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider bg-white/20 rounded-full px-2.5 py-1">
              <Target size={12} /> Daily Mission
            </span>
            <h3 className="font-display font-extrabold text-xl mt-2 leading-tight">
              Suit up, Agent — finish 1 lesson today!
            </h3>
            <p className="text-sm font-bold text-white/85 mt-1">Reward: +20 XP and a Data Gem 💎</p>
            <ChunkyButton color="lime" className="mt-3" onClick={() => navigate("/learn")}>
              <Play size={16} /> Continue Training
            </ChunkyButton>
          </div>
        </div>

        {/* Worlds */}
        <div>
          <div className="flex items-center justify-between">
            <SectionTitle>🌍 Your Worlds</SectionTitle>
            <Link href="/learn">
              <span className="text-xs font-extrabold text-[#17b8c9] flex items-center">
                See all <ChevronRight size={14} />
              </span>
            </Link>
          </div>
          <div className="mt-3 space-y-3">
            {WORLDS.map((w) => {
              const t = WORLD_THEMES[w.theme];
              return (
                <button
                  key={w.id}
                  disabled={!w.unlocked}
                  onClick={() => navigate(`/learn/${w.id}`)}
                  className="w-full text-left rounded-2xl overflow-hidden relative border-2 border-[#dce7ea] shadow-[0_4px_0_#dce7ea] disabled:opacity-100 active:translate-y-[2px] transition-transform duration-150"
                >
                  <div
                    className="h-24 bg-cover bg-center relative"
                    style={{ backgroundImage: `url(${t.bg})` }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-black/45 to-black/10" />
                    <div className="absolute inset-0 p-4 flex items-center justify-between">
                      <div className="text-white">
                        <p className="font-display font-extrabold text-lg leading-tight flex items-center gap-2">
                          <span className="text-2xl">{w.icon}</span> {w.name}
                        </p>
                        <p className="text-xs font-bold text-white/85 max-w-[200px]">{w.tagline}</p>
                      </div>
                      {w.unlocked ? (
                        <span
                          className="rounded-full bg-white/90 text-[#15294d] text-[11px] font-extrabold px-3 py-1"
                        >
                          Enter
                        </span>
                      ) : (
                        <span className="rounded-full bg-black/40 text-white text-[11px] font-extrabold px-3 py-1 flex items-center gap-1">
                          <Lock size={12} /> Level 5
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Encouragement */}
        <div className="pt-1 pb-3">
          <MascotBubble
            src={ASSETS.mascotCheer}
            size={70}
            text="You're on a 3-day streak — keep it going, superstar!"
          />
        </div>
      </div>
    </AppLayout>
  );
}
