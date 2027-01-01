import { Link, useLocation } from "wouter";
import { AppLayout } from "@/components/cyber/AppLayout";
import { ChunkyButton } from "@/components/cyber/UI";
import { VipBadge } from "@/components/vip/VipBadge";
import { MyClass } from "@/components/cyber/MyClass";
import { Top3Card } from "@/components/friends/PlayerProfile";
import { HeroPhoto } from "@/components/society/HeroPhoto";
import { agentTitle } from "@/lib/rankSociety";
import { heroRing } from "@/lib/heroRing";
import { usePlayer } from "@/contexts/GameContext";
import { ASSETS, BADGES, COLLECTIBLES } from "@/lib/gameData";
import { Flame, Star, Trophy, UserPlus, Lock, LogOut, BookOpenCheck, Pencil } from "lucide-react";

export default function Profile() {
  const [, navigate] = useLocation();
  const { name, xp, keys, streak, level, levelInto, levelNeed, progress, vip, signOutKid, characterImg } = usePlayer();
  const earnedBadges = BADGES.filter((b) => progress.badges.includes(b.id));
  const owned = COLLECTIBLES.filter((c) => progress.collectibles.includes(c.id));
  const ring = heroRing(progress, vip);
  const passedCount = Object.values(progress.lessons).filter((l) => l.passed).length;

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
              signOutKid();
              navigate("/login");
            }}
            className="bg-white/90 rounded-full pl-3 pr-3.5 py-2 text-[#15294d] shadow inline-flex items-center gap-1.5 text-[13px] font-extrabold"
            aria-label="Switch agent"
          >
            <LogOut size={16} /> Switch agent
          </button>
        </div>
        {/* avatar — tap to pick another hero in the shop */}
        <div className="absolute left-1/2 -translate-x-1/2 -bottom-10">
          <button
            onClick={() => navigate("/shop/mine")}
            aria-label="Change character"
            className="relative block rounded-full active:scale-95 transition-transform"
          >
            {ring ? (
              <HeroPhoto src={characterImg} size={96} ring={ring} />
            ) : (
              <span className="flex size-24 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-white shadow-[0_6px_0_#dce7ea]">
                <img src={characterImg} alt="Your character" className="w-20 h-20 object-contain" />
              </span>
            )}
            <span className="absolute -bottom-0.5 -right-0.5 bg-[#9bd42b] text-[#15294d] rounded-full p-1.5 border-2 border-white shadow">
              <Pencil size={13} strokeWidth={3} />
            </span>
          </button>
        </div>
      </div>

      <div className={`px-5 text-center ${ring ? "pt-16" : "pt-12"}`}>
        <h1 className="font-display font-extrabold text-2xl text-[#15294d]">{name}</h1>
        <p className="flex items-center justify-center gap-2 text-sm font-bold text-[#5b6b85]">
          {agentTitle(progress)} • Level {level} {vip && <VipBadge />}
        </p>
        <button
          onClick={() => navigate("/shop/mine")}
          className="mt-1 text-[13px] font-extrabold text-[#0e8a98] inline-flex items-center gap-1"
        >
          <Pencil size={12} strokeWidth={3} /> Tap your avatar to change character
        </button>
        <p>
          <Link href={`/agent/${name}`} className="text-[13px] font-extrabold text-[#0e8a98] underline">
            See your profile as others do
          </Link>
        </p>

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
            { icon: <Flame className="text-[#ff7a59]" size={18} />, v: streak, l: "Streak", to: "/streak" },
            { icon: <img src={ASSETS.colKey} alt="" className="w-[18px] h-[18px]" />, v: keys, l: "Keys" },
            { icon: <BookOpenCheck className="text-[#9bd42b]" size={18} />, v: passedCount, l: "Lessons" },
          ].map((s, i) => (
            <div key={i} className="card-chunky relative py-3 flex flex-col items-center">
              {s.icon}
              <p className="font-display font-extrabold text-[#15294d] mt-1 leading-none">{s.v}</p>
              <p className="text-[12px] font-bold text-[#5b6b85]">{s.l}</p>
              {s.to && <Link href={s.to} aria-label="See your streak" className="absolute inset-0 rounded-[inherit] outline-none focus-visible:ring-4 focus-visible:ring-[#17b8c9]/50" />}
            </div>
          ))}
        </div>
      </div>

      <div className="px-5 mt-5 space-y-4 pb-4 text-left">
        <Top3Card podiums={progress.league.podiums ?? [0, 0, 0]} />

        {/* badges preview */}
        <div>
          <div className="flex items-center justify-between">
            <h2 className="font-display font-extrabold text-[#15294d]">My Badges</h2>
            <button onClick={() => navigate("/badges")} className="text-xs font-extrabold text-[#17b8c9]">
              View all
            </button>
          </div>
          <div className="mt-2 flex gap-2 overflow-x-auto app-scroll">
            {!earnedBadges.length && (
              <p className="text-[14px] font-bold text-[#5b6b85]">Pass your first lesson to earn a badge!</p>
            )}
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
            {!owned.length && (
              <p className="text-[14px] font-bold text-[#5b6b85]">Beat a boss to find your first collectible!</p>
            )}
            {owned.map((c) => (
              <div key={c.id} className="card-chunky p-2 w-16 h-16 flex items-center justify-center">
                <img src={c.img} alt={c.name} className="w-12 h-12" />
              </div>
            ))}
          </div>
        </div>

        <MyClass />

        {/* links */}
        <ChunkyButton color="teal" className="w-full py-3.5" onClick={() => navigate("/friends")}>
          <UserPlus size={18} strokeWidth={3} /> Friends
        </ChunkyButton>
        <ChunkyButton color="sun" className="w-full py-3.5" onClick={() => navigate("/leaderboard")}>
          <Trophy size={18} /> View Leaderboard
        </ChunkyButton>
        <ChunkyButton color="navy" className="w-full py-3.5" onClick={() => navigate("/grownups")}>
          <Lock size={18} /> Grown-ups
        </ChunkyButton>
      </div>
    </AppLayout>
  );
}
