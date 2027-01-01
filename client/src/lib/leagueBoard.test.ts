import { describe, expect, it } from "vitest";
import { newProgress } from "./gameRules";
import { climbNow, leagueBoardNow, seenXpNow } from "./leagueBoard";
import type { KidProfile } from "./storage";

const TODAY = "2026-11-04"; // a Wednesday
const NOON = new Date(2026, 10, 4, 12);

function kid(id: string, xp: number, league: Partial<KidProfile["progress"]["league"]> = {}): KidProfile {
  const p = newProgress("bolt", TODAY);
  const activity = xp ? [{ date: TODAY, kind: "lesson" as const, correct: 1, total: 1, passed: true, perfect: true, xp, seconds: 60, phishCorrect: 0 }] : [];
  return { id, username: `Agent${id}`, createdAt: TODAY, progress: { ...p, activity, league: { ...p.league, ...league } } };
}
const family = (...kids: KidProfile[]) => ({ version: 1 as const, pinHash: null, pinSalt: null, consentAt: null, kids });

describe("the climb after a lesson", () => {
  it("plays when the new XP passed someone", () => {
    const me = kid("a", 5000);
    const climb = climbNow(family(me), me, TODAY, NOON)!;
    expect(climb.seenXp).toBe(0);
    expect(climb.players[0].isMe).toBe(true);
  });

  it("doesn't play twice, or when nobody was passed", () => {
    const seen = kid("a", 5000, { seenXp: 5000 });
    expect(climbNow(family(seen), seen, TODAY, NOON)).toBeNull();
    const ahead = kid("a", 5000, { seenXp: 4000 }); // already 1st
    expect(climbNow(family(ahead), ahead, TODAY, NOON)).toBeNull();
    const nothing = kid("a", 0);
    expect(climbNow(family(nothing), nothing, TODAY, NOON)).toBeNull();
  });

  it("waits until last week's result is in", () => {
    const me = kid("a", 5000, { weekKey: "2026-10-26" });
    expect(seenXpNow(me, TODAY)).toBeUndefined();
    expect(climbNow(family(me), me, TODAY, NOON)).toBeNull();
  });
});

describe("the board now", () => {
  it("has the others in that league, and the player only in their own", () => {
    const [me, same, other] = [kid("a", 50), kid("b", 60), kid("c", 70, { index: 2 })];
    const fam = family(me, same, other);
    const names = (index?: number) => leagueBoardNow(fam, me, TODAY, NOON, index).filter((e) => !e.isBot).map((e) => e.name);
    expect(names()).toEqual(["Agentb", "Agenta"]);
    expect(names(2)).toEqual(["Agentc"]);
  });

  it("finishes the old week rather than mixing it with the new one", () => {
    const me = kid("a", 0);
    const bots = (now: Date) => leagueBoardNow(family(me), me, TODAY, now)[0].xp;
    expect(bots(new Date(2026, 10, 9, 0, 0, 30))).toBeGreaterThanOrEqual(bots(new Date(2026, 10, 8, 23, 59)));
  });
});
