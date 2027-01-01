import { describe, expect, it } from "vitest";
import { buildLeagueBoard, newProgress, settleLeague } from "./gameRules";
import { climbNews, ordinal, rankBefore, rankDuring } from "./leagueClimb";

const board = (xp: number, fraction = 0.5) => buildLeagueBoard({ leagueIndex: 1, weekKey: "2026-11-02", fraction, me: { name: "Me", avatar: "", xp } });
const myRank = (xp: number) => board(xp).find((e) => e.isMe)!.rank;

describe("rank before a climb", () => {
  it("is the rank the old XP would have now", () => {
    for (const [seen, xp] of [[0, 400], [40, 60], [55, 55], [90, 91]]) expect(rankBefore(board(xp), seen)).toBe(myRank(seen));
  });

  it("starts at the bottom with no XP, but not when nobody has any", () => {
    expect(rankBefore(board(400), 0)).toBe(18);
    expect(rankBefore(board(0, 0), 0)).toBe(1);
  });
});

describe("ranks during a climb", () => {
  it("always show every rank exactly once", () => {
    for (const [from, to] of [[5, 3], [18, 1], [2, 1], [14, 13]])
      for (let mine = from; mine >= to; mine--) {
        const shown = Array.from({ length: 18 }, (_, i) => rankDuring(i + 1, { from, to, mine }));
        expect([...shown].sort((a, b) => a - b)).toEqual(Array.from({ length: 18 }, (_, i) => i + 1));
        expect(shown[to - 1]).toBe(mine);
      }
  });

  it("end as the real ranks", () => {
    for (let r = 1; r <= 18; r++) expect(rankDuring(r, { from: 12, to: 4, mine: 4 })).toBe(r);
  });
});

describe("climb news", () => {
  it("names the biggest thing that happened", () => {
    const news = (from: number, to: number, passed = ["A", "B"]) => climbNews(from, to, passed, "Silver League");
    expect(news(5, 3)).toBe("You moved into the top 3 in the Silver League!");
    expect(news(3, 2)).toBe("You moved up to 2nd place in the Silver League!");
    expect(news(9, 1)).toBe("You're in 1st place in the Silver League!");
    expect(news(8, 5)).toBe("You moved into the Promotion Zone!");
    expect(news(15, 12)).toBe("You climbed out of the Demotion Zone!");
    expect(news(9, 8, ["LunaCode"])).toBe("You passed LunaCode!");
    expect(news(10, 8)).toBe("You passed 2 players!");
  });

  it("counts places properly", () => {
    expect([1, 2, 3, 4, 11, 12, 13, 18].map(ordinal)).toEqual(["1st", "2nd", "3rd", "4th", "11th", "12th", "13th", "18th"]);
  });
});

describe("the board", () => {
  it("leaves the player out of a league they are only looking at", () => {
    const preview = buildLeagueBoard({ leagueIndex: 4, weekKey: "2026-11-02", fraction: 0.5 });
    expect(preview).toHaveLength(18);
    expect(preview.some((e) => e.isMe)).toBe(false);
    expect(new Set(preview.map((e) => e.name)).size).toBe(18);
  });

  it("keeps the best classmates when a class is too big for it", () => {
    const family = Array.from({ length: 30 }, (_, i) => ({ name: `Kid${i}`, avatar: "", xp: 1000 + i }));
    const big = buildLeagueBoard({ leagueIndex: 0, weekKey: "2026-11-02", fraction: 1, me: { name: "Me", avatar: "", xp: 1020.5 }, family });
    expect(big).toHaveLength(18);
    expect(big[0].name).toBe("Kid29");
    expect(big.find((e) => e.isMe)!.rank).toBe(10);
  });

  it("forgets the XP last seen when a new week starts", () => {
    const p = newProgress("bolt", "2026-10-26");
    const settled = settleLeague({ ...p, league: { ...p.league, seenXp: 300 } }, "2026-11-04").progress;
    expect(settled.league.seenXp).toBeUndefined();
  });
});
