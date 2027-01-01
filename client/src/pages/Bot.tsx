/** A practice bot's profile, at /bot/3/PixelNinja (the league it plays in, then its name). Opened from the leagues. */
import { useLocation, useParams } from "wouter";
import { Bot as BotIcon, ChevronLeft } from "lucide-react";
import { AppLayout } from "@/components/cyber/AppLayout";
import { PlayerProfile } from "@/components/friends/PlayerProfile";
import { usePlayer } from "@/contexts/GameContext";
import { botCard } from "@/lib/botCard";
import { BOT_NAMES, LEAGUES } from "@/lib/gameData";
import { leagueBoardNow } from "@/lib/leagueBoard";
import NotFound from "./NotFound";

export default function Bot() {
  const [, navigate] = useLocation();
  const { league = "", name = "" } = useParams<{ league: string; name: string }>();
  const { family, kid, today } = usePlayer();
  const index = Number(league);
  if (!BOT_NAMES.includes(name) || !LEAGUES[index]) return <NotFound />;
  // Its hero is given out with its place on this week's board.
  const bot = leagueBoardNow(family, kid, today, new Date(), index).find((e) => e.isBot && e.name === name) ?? { name, avatar: "" };
  return (
    <AppLayout>
      <PlayerProfile
        agent={name}
        card={botCard(bot, index, today)}
        today={today}
        top={
          <button
            onClick={() => (window.history.length > 1 ? window.history.back() : navigate("/leaderboard"))}
            aria-label="Back"
            className="absolute left-4 top-4 grid size-11 place-items-center rounded-full bg-white text-[#15294d] shadow"
          >
            <ChevronLeft size={26} strokeWidth={3} />
          </button>
        }
        action={
          <p className="mx-auto inline-flex items-center gap-2 rounded-full bg-[#dff6f9] px-4 py-2 text-[14px] font-extrabold text-[#0e6b78]">
            <BotIcon size={18} className="shrink-0" /> Practice bot, not a real person
          </p>
        }
      />
    </AppLayout>
  );
}
