/** One player in a list. The row opens their profile; the button follows them. */
import { Link } from "wouter";
import { Flame } from "lucide-react";
import { HeroPhoto } from "@/components/society/HeroPhoto";
import { levelFromXp } from "@/lib/gameData";
import { cardHero, cardStreak, type SeenPlayer } from "@/lib/playerCard";
import { FollowButton } from "./FollowButton";

export function PlayerRow({ player, today, onChange }: { player: SeenPlayer; today: string; onChange: (p: SeenPlayer) => void }) {
  const { agent, card } = player;
  const streak = cardStreak(card, today);
  return (
    <li className="card-chunky relative flex items-center gap-3 p-3">
      <HeroPhoto src={cardHero(card).img} size={46} ring={card.ring} className={card.ring && "mx-1"} />
      <span className="min-w-0 flex-1">
        <Link
          href={`/agent/${agent}`}
          className="block break-words font-display text-[16px] font-extrabold leading-tight text-[#15294d] outline-none after:absolute after:inset-0 after:rounded-[inherit] focus-visible:after:ring-4 focus-visible:after:ring-[#17b8c9]/50"
        >
          {agent}
        </Link>
        <span className="mt-0.5 flex items-center gap-2 text-[13px] font-bold text-[#5b6b85]">
          Level {levelFromXp(card.xp).level}
          {streak > 0 && (
            <span className="inline-flex items-center gap-0.5 text-[#b64a06]">
              <Flame size={14} className="fill-[#ff8a00] text-[#ff8a00]" aria-hidden /> {streak}
              <span className="sr-only"> day streak</span>
            </span>
          )}
        </span>
      </span>
      <FollowButton player={player} onChange={onChange} className="relative z-10 shrink-0 px-3 py-2 text-[13px]" />
    </li>
  );
}
