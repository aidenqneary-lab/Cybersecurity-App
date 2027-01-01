/** The league board as it stands now, for the Leagues page and the climb after a lesson. */
import { wornBanner } from "./banners";
import { CHARACTERS } from "./gameData";
import { buildLeagueBoard, dateKey, weekFraction, weekKey, weeklyXp, type LeagueRanker } from "./gameRules";
import { heroRing } from "./heroRing";
import { rankBefore } from "./leagueClimb";
import type { Family, KidProfile } from "./storage";
import { isVip } from "./vip";

/** `index` is the league to look at. The player is only on the board of their own. */
export function leagueBoardNow(family: Family | null, kid: KidProfile, today: string, now: Date, index = kid.progress.league.index): LeagueRanker[] {
  const wk = weekKey(today);
  // `now` and `today` tick separately, so just after midnight on Monday they can be in different weeks.
  const clockWeek = weekKey(dateKey(now));
  const player = ({ id, username, progress }: KidProfile) => {
    const vip = isVip(family, id);
    return {
      name: username,
      avatar: (CHARACTERS.find((c) => c.id === progress.selectedCharacter) ?? CHARACTERS[0]).img,
      xp: weeklyXp(progress, wk),
      banner: wornBanner(progress, vip),
      ring: heroRing(progress, vip),
    };
  };
  return buildLeagueBoard({
    leagueIndex: index,
    weekKey: wk,
    fraction: clockWeek === wk ? weekFraction(now) : clockWeek > wk ? 1 : 0,
    me: index === kid.progress.league.index ? player(kid) : undefined,
    family: (family?.kids ?? []).filter((k) => k.id !== kid.id && k.progress.league.index === index).map(player),
  });
}

/** The XP the player last saw themselves on this week, or undefined while last week's result isn't in yet. */
export const seenXpNow = ({ progress: { league } }: KidProfile, today: string) => (league.weekKey === weekKey(today) ? (league.seenXp ?? 0) : undefined);

/** The board to play after a lesson, or null when nobody has been passed since the player last looked. */
export function climbNow(family: Family | null, kid: KidProfile, today: string, now: Date) {
  const seenXp = seenXpNow(kid, today);
  if (seenXp === undefined) return null;
  const players = leagueBoardNow(family, kid, today, now);
  return rankBefore(players, seenXp) > players.find((e) => e.isMe)!.rank ? { players, seenXp } : null;
}
