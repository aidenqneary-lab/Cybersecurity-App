import { useState } from "react";
import { useLocation } from "wouter";
import { AppLayout } from "@/components/cyber/AppLayout";
import { ChunkyButton } from "@/components/cyber/UI";
import { CharacterShop } from "@/components/cyber/CharacterShop";
import { useGame } from "@/contexts/GameContext";
import { ASSETS, BADGES, COLLECTIBLES } from "@/lib/gameData";
import { Flame, Gem, Star, Trophy, Users, LogOut, BookOpenCheck, Pencil } from "lucide-react";

export default function Profile() {
  const [, navigate] = useLocation();
  const { name, xp, gems, streak, level, levelInto, levelNeed, completed, logout, characterImg } = useGame();
  const [shopOpen, setShopOpen] = useState(false);
  const earnedBadges = BADGES.filter((b) => b.earned);
  const owned = COLLECTIBLES.filter((c) => c.owned);

  return (
    <AppLayout>
      {/* header band */}
      <div className="relative">
        <div
          className="h-32 bg-cover bg-center"
          style={{ backgroundImage: `url(${ASSETS.bgTech})` }}
        />
        <div className="absolute inset-0 h-32 bg-gradient-to-b from-[#17b8c9]/30 to-[#f4fafb]" />
        <div className="absolute top-4 right-4">
          <button
            onClick={() => {
              logout();
              navigate("/login");
            }}
            className="bg-white/90 rounded-full p-2 text-[#5b6b85] shadow"
            aria-label="Log out"
          >
            <LogOut size={18} />
          </button>
        </div>
        {/* avatar — tap to open the Character Shop */}
        <div className="absolute left-1/2 -translate-x-1/2 -bottom-10">
          <button
            onClick={() => setShopOpen(true)}
            aria-label="Change character"
            className="relative w-24 h-24 rounded-full bg-white border-4 border-white shadow-[0_6px_0_#dce7ea] flex items-center justify-center overflow-hidden active:scale-95 transition-transform"
          >
            <img src={characterImg} alt="Your character" className="w-20 h-20 object-contain" />
            <span className="absolute -bottom-0.5 -right-0.5 bg-[#9bd42b] text-[#15294d] rounded-full p-1.5 border-2 border-white shadow">
              <Pencil size={13} strokeWidth={3} />
            </span>
          </button>
        </div>
      </div>

      <div className="px-5 pt-12 text-center">
        <h1 className="font-display font-extrabold text-2xl text-[#15294d]">{name}</h1>
        <p className="text-sm font-bold text-[#5b6b85]">Cyber Agent • Level {level}</p>
        <button
          onClick={() => setShopOpen(true)}
          className="mt-1 text-xs font-extrabold text-[#17b8c9] inline-flex items-center gap-1"
        >
          <Pencil size={11} strokeWidth={3} /> Tap your avatar to change character
        </button>

        {/* level bar */}
        <div className="mt-3 card-chunky p-3">
          <div className="flex justify-between text-xs font-extrabold text-[#5b6b85] mb-1">
            <span>Level {level}</span>
            <span className="text-[#76a716]">{levelInto}/{levelNeed} XP</span>
          </div>
          <div className="h-3 rounded-full bg-[#eef3f5] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#9bd42b] to-[#76a716]"
              style={{ width: `${(levelInto / levelNeed) * 100}%` }}
            />
          </div>
        </div>

        {/* stats grid */}
        <div className="mt-3 grid grid-cols-4 gap-2">
          {[
            { icon: <Star className="text-[#ffc93c] fill-[#ffc93c]" size={18} />, v: xp, l: "XP" },
            { icon: <Flame className="text-[#ff7a59]" size={18} />, v: streak, l: "Streak" },
            { icon: <Gem className="text-[#17b8c9]" size={18} />, v: gems, l: "Gems" },
            { icon: <BookOpenCheck className="text-[#9bd42b]" size={18} />, v: completed.length, l: "Lessons" },
          ].map((s, i) => (
            <div key={i} className="card-chunky py-3 flex flex-col items-center">
              {s.icon}
              <p className="font-display font-extrabold text-[#15294d] mt-1 leading-none">{s.v}</p>
              <p className="text-[10px] font-bold text-[#5b6b85]">{s.l}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="px-5 mt-5 space-y-4 pb-4 text-left">
        {/* badges preview */}
        <div>
          <div className="flex items-center justify-between">
            <h2 className="font-display font-extrabold text-[#15294d]">My Badges</h2>
            <button onClick={() => navigate("/badges")} className="text-xs font-extrabold text-[#17b8c9]">
              View all
            </button>
          </div>
          <div className="mt-2 flex gap-2 overflow-x-auto app-scroll">
            {earnedBadges.map((b) => (
              <div key={b.id} className="shrink-0 w-14 h-14 rounded-2xl bg-[#fff4d6] flex items-center justify-center text-2xl border-2 border-[#ffe09e]">
                {b.icon}
              </div>
            ))}
          </div>
        </div>

        {/* collectibles preview */}
        <div>
          <div className="flex items-center justify-between">
            <h2 className="font-display font-extrabold text-[#15294d]">Collectibles</h2>
            <button onClick={() => navigate("/badges")} className="text-xs font-extrabold text-[#17b8c9]">
              View all
            </button>
          </div>
          <div className="mt-2 flex gap-2">
            {owned.map((c) => (
              <div key={c.id} className="card-chunky p-2 w-16 h-16 flex items-center justify-center">
                <img src={c.img} alt={c.name} className="w-12 h-12" />
              </div>
            ))}
          </div>
        </div>

        {/* links */}
        <ChunkyButton color="sun" className="w-full py-3.5" onClick={() => navigate("/leaderboard")}>
          <Trophy size={18} /> View Leaderboard
        </ChunkyButton>
        <ChunkyButton color="navy" className="w-full py-3.5" onClick={() => navigate("/parent")}>
          <Users size={18} /> Parent Dashboard
        </ChunkyButton>
      </div>

      <CharacterShop open={shopOpen} onOpenChange={setShopOpen} />
    </AppLayout>
  );
}
