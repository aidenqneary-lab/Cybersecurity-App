/** Societies: the clubs a player can join. */
import { Link } from "wouter";
import { ChevronRight } from "lucide-react";
import { AppLayout } from "@/components/cyber/AppLayout";
import { Campfire } from "@/components/society/Campfire";
import { Embers } from "@/components/society/Embers";
import { SocietyDoors } from "@/components/society/SocietyDoors";
import { TowerLift } from "@/components/society/TowerLift";
import { VaultDoor } from "@/components/society/VaultDoor";
import { VipBadge } from "@/components/vip/VipBadge";
import { usePlayer } from "@/contexts/GameContext";
import { JOIN_LEVEL, isRanker, liftOpen, rankWaiting } from "@/lib/rankSociety";
import { isInside, shadowWaiting } from "@/lib/shadowSociety";
import { JOIN_STREAK, doorsOpen, isMember, societyWaiting } from "@/lib/streakSociety";

export default function Societies() {
  const { progress, streak, today, vip, level } = usePlayer();
  const member = isMember(progress);
  const open = doorsOpen(progress);
  const waiting = member ? societyWaiting(progress, today) : 0;
  const burning = streak >= JOIN_STREAK;
  const inside = isInside(progress, vip);
  const shadowGifts = shadowWaiting(progress, vip, today);
  const ranker = isRanker(progress);
  const liftReady = liftOpen(progress);
  const rankGifts = rankWaiting(progress, today);
  return (
    <AppLayout>
      <div className="px-5 pb-6 pt-6 text-[#15294d]">
        <h1 className="font-display text-2xl font-extrabold">Societies</h1>
        <p className="text-balance text-[15px] font-bold text-[#5b6b85]">Secret clubs with their own prizes. Earn your way in!</p>

        <Link
          href="/societies/streak"
          className="society-night relative mt-4 block animate-rise-in overflow-hidden rounded-3xl p-5 text-white shadow-[0_5px_0_#3b0d0a] outline-none transition-transform active:translate-y-[2px] focus-visible:ring-4 focus-visible:ring-[#ff8a00]"
        >
          {(open || burning) && <Embers count={8} />}
          <span className="relative flex items-center gap-4">
            <span className="w-[34%] max-w-[130px] shrink-0">
              {member ? <Campfire lit={burning} className="w-full" /> : <SocietyDoors days={open ? JOIN_STREAK : streak} className="w-full" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-[23px] font-extrabold leading-tight">Streak Society</span>
              <span className="mt-1 block text-[15px] font-bold leading-snug text-[#ffdcc2]">
                {member
                  ? "Your banners, gifts and campfire are inside."
                  : open
                    ? "The doors are open for you!"
                    : `Reach a ${JOIN_STREAK}-day streak to get in. You're on day ${streak}.`}
              </span>
              <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-[#ffc93c] py-1.5 pl-3.5 pr-2 text-[15px] font-extrabold text-[#3a1a00]">
                {waiting ? `${waiting} waiting for you` : member ? "Go in" : open ? "Enter now" : "Take a peek"} <ChevronRight size={18} strokeWidth={3.5} />
              </span>
            </span>
          </span>
        </Link>

        <Link
          href="/societies/shadow"
          className="shadow-panel mt-4 flex animate-rise-in items-center gap-4 rounded-3xl p-5 text-white outline-none transition-transform active:translate-y-[2px] focus-visible:ring-4 focus-visible:ring-[#ffd45e]"
          style={{ animationDelay: "60ms" }}
        >
          <VaultDoor state={vip ? "ready" : "sealed"} className="w-[34%] max-w-[130px] shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="block font-display text-[23px] font-extrabold leading-tight">Shadow Shield Society</span>
            <VipBadge className="mt-1.5" />
            <span className="mt-1.5 block text-[15px] font-bold leading-snug text-[#c3cce6]">
              {inside ? `Welcome back, ${progress.shadowSociety!.codename}.` : vip ? "Your pass opens the vault." : "Members only. You need a V.I.P pass."}
            </span>
            <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-[#ffc93c] py-1.5 pl-3.5 pr-2 text-[15px] font-extrabold text-[#3a1a00]">
              {inside ? (shadowGifts ? `${shadowGifts} waiting for you` : "Go in") : vip ? "Scan your pass" : "Take a peek"} <ChevronRight size={18} strokeWidth={3.5} />
            </span>
          </span>
        </Link>

        <Link
          href="/societies/rank"
          className="rank-panel mt-4 flex animate-rise-in items-center gap-4 rounded-3xl p-5 text-white outline-none transition-transform active:translate-y-[2px] focus-visible:ring-4 focus-visible:ring-[#12ecfb]"
          style={{ animationDelay: "120ms" }}
        >
          <TowerLift floor={level} state={liftReady ? "ready" : "closed"} className="w-[34%] max-w-[130px] shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="block font-display text-[23px] font-extrabold leading-tight">High Rankers Society</span>
            <span className="mt-1 block text-[15px] font-bold leading-snug text-[#b7dcec]">
              {ranker ? `You're on floor ${level} of the tower.` : liftReady ? "Your lift is here!" : `Reach level ${JOIN_LEVEL} to get in. You're on level ${level}.`}
            </span>
            <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-[#ffc93c] py-1.5 pl-3.5 pr-2 text-[15px] font-extrabold text-[#3a1a00]">
              {ranker ? (rankGifts ? `${rankGifts} waiting for you` : "Go in") : liftReady ? "Going up!" : "Take a peek"} <ChevronRight size={18} strokeWidth={3.5} />
            </span>
          </span>
        </Link>
      </div>
    </AppLayout>
  );
}
