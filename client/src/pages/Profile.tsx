import { useLocation } from "wouter";
import { AppLayout } from "@/components/cyber/AppLayout";
import { VipBadge } from "@/components/vip/VipBadge";
import { MyClass } from "@/components/cyber/MyClass";
import { GoldTile, MoreRow, Panel, ProfileBody, Section } from "@/components/friends/PlayerProfile";
import { HeroPhoto } from "@/components/society/HeroPhoto";
import { agentTitle } from "@/lib/rankSociety";
import { heroRing } from "@/lib/heroRing";
import { cardOf } from "@/lib/playerCard";
import { usePlayer } from "@/contexts/GameContext";
import { ASSETS, COLLECTIBLES } from "@/lib/gameData";
import { Trophy, UserPlus, Lock, LogOut, Pencil } from "lucide-react";

export default function Profile() {
  const [, navigate] = useLocation();
  const { name, level, levelInto, levelNeed, progress, vip, today, signOutKid, characterImg } = usePlayer();
  const ring = heroRing(progress, vip);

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
      </div>

      <div className="mt-6 px-5 pb-6">
        <ProfileBody card={cardOf(progress, vip, today)} today={today} mine>
          <Section title="Collectibles" note={`${progress.collectibles.length} of ${COLLECTIBLES.length}`}>
            <Panel>
              <ul className="grid grid-cols-4 gap-2 p-3">
                {COLLECTIBLES.map((c) => {
                  const owned = progress.collectibles.includes(c.id);
                  return (
                    <GoldTile key={c.id} name={c.name} off={!owned}>
                      {owned ? <img src={c.img} alt="" className="size-11 object-contain" /> : <Lock size={20} className="text-[#8a98ab]" />}
                    </GoldTile>
                  );
                })}
              </ul>
            </Panel>
          </Section>

          <MyClass />

          <Panel>
            <MoreRow to="/friends" icon={<UserPlus size={22} strokeWidth={2.8} className="text-[#2f7de4]" />}>Friends</MoreRow>
            <MoreRow to="/leaderboard" icon={<Trophy size={22} strokeWidth={2.8} className="text-[#b98200]" />}>Shield Leagues</MoreRow>
            <MoreRow to="/grownups" icon={<Lock size={22} strokeWidth={2.8} className="text-[#5b6b85]" />}>Grown-ups</MoreRow>
          </Panel>
        </ProfileBody>
      </div>
    </AppLayout>
  );
}
