/** Profiles for the practice bots in the leagues. Made up, but the same every time and about right for their league. */
import { BADGES, CHARACTERS, WORLDS } from "./gameData";
import { addDays, hashString, seededRandom, type LeagueRanker } from "./gameRules";
import { JOIN_STREAK } from "./streakSociety";
import { readCard, type PlayerCard } from "./playerCard";

export function botCard(bot: Pick<LeagueRanker, "name" | "avatar">, league: number, today: string): PlayerCard {
  const rand = seededRandom(hashString(bot.name));
  const upTo = (n: number) => Math.floor(rand() * (n + 1));
  const streak = 1 + upTo(4 + league * 3);
  const best = streak + upTo(6 + league * 2);
  let lessons = 3 + league * 6 + upTo(5);
  const modules = Object.fromEntries(
    WORLDS.map((w) => {
      const done = Math.min(lessons, w.lessons.length);
      lessons -= done;
      return [w.id, done];
    }),
  );
  // readCard tidies it up, as it does for anyone's.
  return readCard({
    hero: CHARACTERS.find((c) => c.img === bot.avatar)?.id,
    xp: 150 + league * 700 + upTo(500),
    league,
    weeks: 1 + upTo(5),
    streak: { count: streak, best, until: addDays(today, 1) },
    podiums: [upTo(league), upTo(league), upTo(league + 1)],
    badges: BADGES.slice(0, 2 + league + upTo(2)).map((b) => b.id),
    modules,
    pages: best >= JOIN_STREAK ? ["streak"] : [],
  });
}
