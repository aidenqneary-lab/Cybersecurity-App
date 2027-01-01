import { describe, expect, it } from "vitest";
import { botCard } from "./botCard";
import { newClassroom } from "./classroom";
import { BOT_AVATARS, BOT_NAMES, CHARACTERS, LEAGUES, WORLDS } from "./gameData";
import { leagueWeeks, newProgress, settleLeague, type KidProgress } from "./gameRules";
import { cardOf, cardStreak, isStudent, localClassmates, readCard, readPlayer } from "./playerCard";
import type { Family, KidProfile } from "./storage";

const TODAY = "2026-11-04"; // a Wednesday
const fresh = () => newProgress("bolt", TODAY);
const passed = { attempts: 1, passed: true, bestCorrect: 3, total: 3, perfect: true };
const [world] = WORLDS;

describe("a player's card", () => {
  it("counts lessons, badges, top 3 finishes and unlocked pages", () => {
    const p: KidProgress = {
      ...fresh(),
      xp: 340,
      badges: ["b1"],
      lessons: { [world.lessons[0].id]: passed, [world.lessons[1].id]: { ...passed, passed: false } },
      league: { ...fresh().league, podiums: [2, 1, 0] },
      streakSociety: { joined: TODAY, opened: [] } as unknown as KidProgress["streakSociety"],
    };
    expect(cardOf(p, false, TODAY)).toMatchObject({ xp: 340, badges: ["b1"], modules: { [world.id]: 1 }, podiums: [2, 1, 0], pages: ["streak"] });
    expect(cardOf(p, true, TODAY).pages).toEqual(["streak", "practice", "stats"]);
  });

  it("survives the trip, and says nothing else about the player", () => {
    const card = cardOf({ ...fresh(), xp: 340, badges: ["b1", "b4"] }, true, TODAY);
    expect(readCard(JSON.parse(JSON.stringify(card)))).toEqual(card);
    expect(Object.keys(card).sort()).toEqual(["badges", "banner", "hero", "league", "modules", "pages", "podiums", "ring", "streak", "title", "weeks", "xp"]);
  });

  it("keeps a streak only until it would have ended", () => {
    const card = cardOf({ ...fresh(), streak: { count: 6, best: 9, lastDate: TODAY, freezes: 1 } }, false, TODAY);
    expect(["2026-11-04", "2026-11-06", "2026-11-07"].map((d) => cardStreak(card, d))).toEqual([6, 6, 0]);
    expect(cardStreak(cardOf(fresh(), false, TODAY), TODAY)).toBe(0);
  });

  it("rebuilds junk from another device into something safe to show", () => {
    const junk = {
      hero: "<img>", title: "My name is Sam, call me", xp: -5, league: 99, streak: "x", podiums: [1e9, "2"], badges: ["b1", "b1", "nope", {}],
      modules: { [world.id]: 999, other: 4 }, pages: ["admin", "rank"], banner: "x", ring: "x", extra: "hello",
    };
    const card = readCard(junk);
    expect(card).toMatchObject({ hero: "bolt", title: "Cyber Agent", xp: 0, podiums: [9999, 0, 0], badges: ["b1"], modules: { [world.id]: world.lessons.length }, pages: ["rank"] });
    expect(JSON.stringify(card)).not.toMatch(/Sam|hello|admin|<img>/);
    for (const v of [null, 5, [], "x"]) expect(readCard(v)).toEqual(readCard({}));
    expect(readPlayer(null)).toMatchObject({ following: false, followsMe: false });
  });
});

describe("student accounts", () => {
  const kid: KidProfile = { id: "a", username: "SwiftFalcon42", createdAt: TODAY, progress: fresh() };
  const family: Family = { version: 1, pinHash: null, pinSalt: null, consentAt: null, kids: [kid] };
  it("are anyone in a class, even while waiting to be let in", () => {
    expect(isStudent({ ...family, role: "teacher" }, kid)).toBe(true);
    expect(isStudent(family, { ...kid, joined: { id: "c", token: "t", approved: false, epoch: 0, classroom: newClassroom() } })).toBe(true);
  });
  it("aren't people who skipped the question, or a parent's kids", () => {
    expect(isStudent(family, kid)).toBe(false);
    expect(isStudent({ ...family, role: "parent" }, kid)).toBe(false);
  });
});

describe("top 3 finishes", () => {
  const LAST = "2026-10-26";
  const week = (xp: number, podiums?: [number, number, number]): KidProgress => ({
    ...newProgress("bolt", LAST),
    league: { index: 3, weekKey: LAST, ...(podiums && { podiums }) },
    activity: xp ? [{ date: "2026-10-28", kind: "lesson", correct: 3, total: 3, passed: true, perfect: true, xp, seconds: 60, phishCorrect: 0 }] : [],
  });
  const after = (p: KidProgress, today = TODAY, others: KidProgress[] = []) => settleLeague(p, today, others).progress.league.podiums;

  it("add up by place, and a quiet week changes nothing", () => {
    expect(after(week(5000))).toEqual([1, 0, 0]);
    expect(after(week(5000, [1, 2, 3]))).toEqual([2, 2, 3]);
    expect(after(week(5000), TODAY, [week(6000), week(7000)])).toEqual([0, 0, 1]);
    expect(after(week(5000), TODAY, [week(6000), week(7000), week(8000)])).toBeUndefined();
    expect(after(week(0, [1, 0, 0]))).toEqual([1, 0, 0]);
  });
  it("count the week that was played, even after some weeks away, and only once", () => {
    expect(after(week(5000), "2026-11-25")).toEqual([1, 0, 0]);
    const settled = settleLeague(week(5000), TODAY).progress;
    expect(after(settled, "2026-11-11")).toEqual([1, 0, 0]);
  });
});

describe("classmates on a teacher's device", () => {
  const kid = (id: string, username: string, more: Partial<KidProfile> = {}): KidProfile => ({ id, username, displayName: "Sam", createdAt: TODAY, progress: fresh(), ...more });
  const me = kid("a", "SwiftFalcon42", { following: ["b", "gone"] });
  const kids = [me, kid("b", "FrostyFox20", { following: ["a"] }), kid("c", "BraveOtter10"), kid("d", "LuckyOwl33", { remote: "x" })];
  const family: Family = { version: 1, pinHash: null, pinSalt: null, consentAt: null, kids, role: "teacher" };
  it("are everyone else who plays on it, by agent name only", () => {
    const mates = localClassmates(family, me, TODAY);
    expect(mates.map((m) => [m.agent, m.following, m.followsMe])).toEqual([["BraveOtter10", false, false], ["FrostyFox20", true, true]]);
    expect(JSON.stringify(mates)).not.toContain("Sam");
  });
  it("don't exist in a family", () => {
    expect(localClassmates({ ...family, role: "parent" }, me, TODAY)).toEqual([]);
  });
});

describe("weeks in a league", () => {
  const at = (league: Partial<KidProgress["league"]>, more: Partial<KidProgress> = {}): KidProgress => ({ ...fresh(), ...more, league: { index: 2, weekKey: "2026-11-02", ...league } });
  it("count from the last move, this week included", () => {
    expect(leagueWeeks(at({ lastChange: { weekKey: "2026-11-02", from: 1, to: 2 } }), TODAY)).toBe(1);
    expect(leagueWeeks(at({ lastChange: { weekKey: "2026-10-12", from: 3, to: 2 } }), TODAY)).toBe(4);
    expect(leagueWeeks(at({ lastChange: { weekKey: "2026-05-04", from: 1, to: 2 } }), TODAY)).toBe(27);
  });
  it("count from the start for someone who never moved", () => {
    expect(leagueWeeks(fresh(), TODAY)).toBe(1);
    expect(leagueWeeks(at({}, { lessons: { [world.lessons[0].id]: { ...passed, firstPassedOn: "2026-10-21" } } }), TODAY)).toBe(3);
  });
});

describe("practice bots", () => {
  it("have a steady profile that fits any league", () => {
    LEAGUES.forEach((_, league) =>
      BOT_NAMES.forEach((name, i) => {
        const bot = { name, avatar: BOT_AVATARS[i % BOT_AVATARS.length] };
        const card = botCard(bot, league, TODAY);
        expect(card).toEqual(botCard(bot, league, TODAY));
        expect(card).toMatchObject({ league, streak: { until: "2026-11-05" } });
        expect(card.streak.best).toBeGreaterThanOrEqual(card.streak.count);
        expect(CHARACTERS.find((c) => c.id === card.hero)?.img).toBe(bot.avatar);
      }),
    );
  });
});
