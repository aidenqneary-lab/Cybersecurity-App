/** Shows the streak scene once a day, as soon as the player is back from a quiz. */
import { useLocation } from "wouter";
import { toast } from "sonner";
import { usePlayer } from "@/contexts/GameContext";
import { newPerk, streakCelebration, streakMessage, streakWeek, thawMessage } from "@/lib/dayStreak";
import { StreakScene } from "./StreakScene";

/** Not over a quiz or its results, nor on the grown-up pages. */
const SHOW_ON = /^\/(home|learn|lesson|shop|missions|badges|profile|leaderboard|stats|societies|society|streak|friends|agent|bot)(\/|$)/;

export function StreakMoment() {
  const [location, navigate] = useLocation();
  const { progress, today, seeStreak, selectCharacter } = usePlayer();
  const moment = streakCelebration(progress.streak, today);
  if (!moment || !SHOW_ON.test(location)) return null;
  const { hero, frozen } = moment;
  return (
    <StreakScene
      moment={moment}
      days={streakWeek(progress, today)}
      message={frozen ? thawMessage(progress, frozen, today) : streakMessage(progress, today)}
      onClose={seeStreak}
      onRestock={() => {
        seeStreak();
        navigate("/shop/freezes");
      }}
      onSociety={
        newPerk(progress) &&
        (() => {
          seeStreak();
          navigate("/societies/streak");
        })
      }
      onEquip={
        hero && progress.selectedCharacter !== hero.id
          ? () => {
              selectCharacter(hero.id);
              seeStreak();
              toast.success(`${hero.name} equipped!`, { description: hero.catchphrase });
            }
          : undefined
      }
    />
  );
}
