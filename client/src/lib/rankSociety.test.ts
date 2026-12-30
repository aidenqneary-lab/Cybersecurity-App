import { describe, expect, it } from "vitest";
import { BANNERS, wornBanner } from "./banners";
import { CHARACTERS, inMainShop, levelFromXp } from "./gameData";
import { MAX_FREEZES, addDays, addFreeze, finishRun, newProgress, unlockCharacter, type KidProgress } from "./gameRules";
import { heroRing } from "./heroRing";
import { CLIMB, RANK_HERO, RANK_PERKS, TITLES, agentTitle, claimClimb, joinRankers, openRankGift, pickTitle, rankNews, rankPerkState, rankWaiting, weeklyClimb } from "./rankSociety";
import { joinSociety } from "./streakSociety";

const MONDAY = "2026-12-28";
const TODAY = addDays(MONDAY, 1);
const on = (level: number): KidProgress => ({ ...newProgress("bolt", TODAY), xp: (level - 1) * 100 });
const member = (level: number) => joinRankers(on(level), TODAY);
const earn = (p: KidProgress, xp: number, date = TODAY) => finishRun(p, [], { date, kind: "lesson", passed: true, xp, seconds: 60 }).progress;
const perk = (id: string) => RANK_PERKS.find((x) => x.id === id)!;

describe("getting in", () => {
  it("takes level 50", () => {
    expect(levelFromXp(on(50).xp).level).toBe(50);
    expect(joinRankers(on(49), TODAY).rankSociety).toBeUndefined();
    expect(member(50).rankSociety).toEqual({ joined: TODAY, opened: [] });
  });
  it("gives the Skyline Banner straight away, and only to members", () => {
    expect(wornBanner(member(50), false)?.id).toBe("skyline");
    expect(wornBanner({ ...on(80), banner: "skyline" }, true)).toBeUndefined();
    expect(BANNERS.filter((b) => b.society === "rank")).toHaveLength(1);
  });
  it("keeps the first joining day and banner choice", () => {
    const p = { ...member(50), banner: undefined };
    expect(joinRankers(p, addDays(TODAY, 3))).toBe(p);
  });
});

describe("Zenith", () => {
  it("takes level 100, and nothing else", () => {
    expect(RANK_HERO.unlock).toEqual({ level: 100 });
    expect(unlockCharacter({ ...on(99), keys: 99999 }, "zenith").ok).toBe(false);
    const r = unlockCharacter(on(100), "zenith");
    expect(r).toMatchObject({ ok: true, progress: { selectedCharacter: "zenith", keys: on(100).keys } });
  });
  it("is never sold or found in a chest", () => expect(CHARACTERS.filter((c) => c.rarity === "ranker" && inMainShop(c))).toEqual([]));
  it("waits on the roof until the player meets them", () => {
    const p = member(100);
    expect(rankPerkState(member(99), perk("hero"))).toBe("locked");
    expect(rankPerkState(p, perk("hero"))).toBe("waiting");
    expect(rankPerkState(unlockCharacter(p, "zenith").progress, perk("hero"))).toBe("earned");
  });
});

describe("perks", () => {
  it("start at 50 and end at 100", () => expect([RANK_PERKS[0].level, RANK_PERKS.at(-1)!.level]).toEqual([50, 100]));
  it("open once each, for members", () => {
    expect(openRankGift(on(60), "locker", TODAY).ok).toBe(false);
    expect(openRankGift(member(54), "locker", TODAY).ok).toBe(false);
    const { progress } = openRankGift(member(55), "locker", TODAY);
    expect(progress.keys).toBe(member(55).keys + 200);
    expect(openRankGift(progress, "locker", TODAY).ok).toBe(false);
  });
  it("wait when there is no room for the freeze", () => {
    let p = member(80);
    for (let i = 0; i < MAX_FREEZES; i++) p = { ...p, streak: addFreeze(p.streak, TODAY) };
    expect(openRankGift(p, "freezer", TODAY)).toMatchObject({ ok: false, progress: p });
  });
  it("puts the ring on at 60, to match the banner", () => {
    expect([heroRing(member(59), false), heroRing(member(60), false), heroRing(on(60), false)]).toEqual([undefined, "neon", undefined]);
    const p = member(60);
    const both = joinSociety({ ...p, streak: { ...p.streak, count: 60, best: 60, lastDate: TODAY } }, TODAY);
    expect(heroRing(both, false)).toBe("fire");
    expect(heroRing({ ...both, banner: "skyline" }, false)).toBe("neon");
  });
  it("lets members pick a title from the list at 65", () => {
    expect(agentTitle(pickTitle(member(64), TITLES[1]))).toBe("Cyber Agent");
    const p = pickTitle(member(65), TITLES[1]);
    expect(agentTitle(p)).toBe(TITLES[1]);
    expect(pickTitle(p, "Something typed")).toBe(p);
    expect(agentTitle(pickTitle(p, null))).toBe("Cyber Agent");
  });
});

describe("the weekly climb", () => {
  const total = CLIMB.reduce((n, s) => n + s.keys, 0);
  it("pays for each step once", () => {
    let p = earn(member(50), CLIMB[1].xp);
    expect(weeklyClimb(p, TODAY).steps.map((s) => s.state)).toEqual(["ready", "ready", "ahead"]);
    const first = claimClimb(p, TODAY);
    expect(first.keys).toBe(CLIMB[0].keys + CLIMB[1].keys);
    expect(claimClimb(first.progress, TODAY).ok).toBe(false);
    p = earn(first.progress, CLIMB[2].xp);
    const last = claimClimb(p, TODAY);
    expect(first.keys + last.keys).toBe(total);
    expect(last.progress.keys).toBe(member(50).keys + total);
  });
  it("starts again on Monday", () => {
    const p = claimClimb(earn(member(50), 500), TODAY).progress;
    const next = addDays(MONDAY, 7);
    expect(weeklyClimb(p, next)).toMatchObject({ xp: 0, readyKeys: 0 });
    expect(claimClimb(earn(p, 500, next), next).keys).toBe(total);
  });
  it("is for members", () => expect(claimClimb(earn(on(60), 500), TODAY).ok).toBe(false));
});

describe("news", () => {
  it("counts what is waiting", () => {
    expect([rankWaiting(on(49), TODAY), rankWaiting(on(50), TODAY), rankWaiting(member(50), TODAY), rankWaiting(member(55), TODAY)]).toEqual([0, 1, 0, 1]);
    expect(rankWaiting(earn(member(50), 100), TODAY)).toBe(1);
  });
  it("tells the player when a level opens something", () => {
    expect(rankNews(on(49), on(50))?.title).toContain("lift is open");
    expect(rankNews(on(50), on(51))).toBeUndefined();
    expect(rankNews(on(54), on(55))).toBeUndefined();
    expect(rankNews(member(54), { ...member(54), xp: on(55).xp })?.title).toBe("Floor 55: Locker room");
    expect(rankNews(member(55), member(55))).toBeUndefined();
  });
});
