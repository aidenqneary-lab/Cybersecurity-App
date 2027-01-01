/**
 * Passing other players in the Shield Leagues: where the player's row starts from, and what the
 * page says once it lands. LeagueBoard.tsx plays the move.
 */
import { DEMOTE_COUNT, LEAGUE_SIZE, PROMOTE_COUNT } from "./gameData";
import type { LeagueRanker } from "./gameRules";

/** What place this is: "1st", "2nd"… */
export const ordinal = (n: number) => `${n}${n % 100 > 10 && n % 100 < 14 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th")}`;

/**
 * The rank the player would have on today's board with the XP they had when they last looked.
 * Everyone between that rank and their real one was passed with XP earned since. Others may
 * have moved in the meantime, so this never counts a player who was already behind.
 */
export function rankBefore(board: LeagueRanker[], seenXp: number) {
  return board.filter((e) => !e.isMe && e.xp > seenXp).length + 1;
}

/** The rank each row shows while the player is on rank `mine`, on the way from `from` to `to`. */
export function rankDuring(final: number, { from, to, mine }: { from: number; to: number; mine: number }) {
  if (final === to) return mine;
  // Rows that haven't been passed yet are still one place higher.
  return final > to && final <= from && final <= mine ? final - 1 : final;
}

/** The news once the row has landed. `passed` are the players it went by. */
export function climbNews(from: number, to: number, passed: string[], league: string) {
  if (to === 1) return `You're in 1st place in the ${league}!`;
  if (to <= 3) return from > 3 ? `You moved into the top 3 in the ${league}!` : `You moved up to ${ordinal(to)} place in the ${league}!`;
  if (to <= PROMOTE_COUNT && from > PROMOTE_COUNT) return "You moved into the Promotion Zone!";
  const safe = LEAGUE_SIZE - DEMOTE_COUNT;
  if (to <= safe && from > safe) return "You climbed out of the Demotion Zone!";
  return passed.length === 1 ? `You passed ${passed[0]}!` : `You passed ${passed.length} players!`;
}
