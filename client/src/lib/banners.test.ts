import { describe, expect, it } from "vitest";
import { BANNERS, awardLeagueBanner, buyBanner, ownsBanner, wearBanner, wornBanner } from "./banners";
import { LEAGUES } from "./gameData";
import { addDays, buildLeagueBoard, newProgress, settleLeague, weeklyXp, type KidProgress } from "./gameRules";

const MONDAY = "2026-12-28";
const LAST_WEEK = addDays(MONDAY, -7);
const TOP = LEAGUES.length - 1;
const banner = (id: string) => BANNERS.find((b) => b.id === id)!;
const withKeys = (keys: number): KidProgress => ({ ...newProgress("bolt", MONDAY), keys });
/** A player who earned this much XP in a league during a week. */
const played = (xp: number, index = TOP, week = LAST_WEEK): KidProgress => ({
  ...newProgress("bolt", week),
  league: { index, weekKey: week },
  activity: [{ date: addDays(week, 2), kind: "lesson", correct: 3, total: 3, passed: true, perfect: true, xp, seconds: 60, phishCorrect: 0 }],
});

describe("the Binary Banner", () => {
  it("costs 500 keys and goes straight on", () => {
    const { ok, progress } = buyBanner(withKeys(620), "binary");
    expect([ok, progress.keys, wornBanner(progress, false)?.id]).toEqual([true, 120, "binary"]);
  });
  it("needs all the keys", () => {
    const p = withKeys(499);
    expect(buyBanner(p, "binary")).toEqual({ ok: false, reason: "You need 1 more Cyber Keys!", progress: p });
    expect(ownsBanner(withKeys(9999), banner("binary"), true)).toBe(false);
  });
  it("is only paid for once, and stays after the keys are gone", () => {
    const { progress } = buyBanner(withKeys(1000), "binary");
    expect(buyBanner(progress, "binary")).toEqual({ ok: false, progress });
    const off = wearBanner({ ...progress, keys: 0 }, null, false);
    expect(wornBanner(off, false)).toBeUndefined();
    expect(wornBanner(wearBanner(off, "binary", false), false)?.id).toBe("binary");
  });
  it("is the only one for sale", () => {
    for (const b of BANNERS.filter((b) => b.id !== "binary")) expect(buyBanner(withKeys(99999), b.id).ok, b.id).toBe(false);
  });
});

describe("the Ultimate Banner", () => {
  it("takes first place, in the top league", () => {
    expect(settleLeague(played(5000), MONDAY).won).toBe(true);
    expect(settleLeague(played(5000, TOP - 1), MONDAY).won).toBe(false);
    expect(settleLeague(played(5000), LAST_WEEK).won).toBe(false);
    const best = Math.max(...buildLeagueBoard({ leagueIndex: TOP, weekKey: LAST_WEEK, fraction: 1, me: { name: "", avatar: "", xp: 0 } }).map((e) => e.xp));
    expect([settleLeague(played(best), MONDAY).won, settleLeague(played(best - 1), MONDAY).won]).toEqual([true, false]);
  });
  it("counts the others on the device, like the Leagues page", () => {
    expect(settleLeague(played(5000), MONDAY, [played(6000)]).won).toBe(false);
    expect(settleLeague(played(5000), MONDAY, [played(6000, 2)]).won).toBe(true);
    // Their app may have settled the week, and moved them down, first.
    const moved = { ...played(6000), league: { index: TOP - 1, weekKey: MONDAY, lastChange: { weekKey: MONDAY, from: TOP, to: TOP - 1 } } };
    expect(settleLeague(played(5000), MONDAY, [moved]).won).toBe(false);
  });
  it("is still there for a winner who comes back weeks later", () => {
    const p = played(5000, TOP, addDays(MONDAY, -21));
    expect(weeklyXp(p, LAST_WEEK)).toBe(0);
    expect(settleLeague(p, MONDAY).won).toBe(true);
  });
  it("is worn straight away, won once and kept after dropping down", () => {
    const first = awardLeagueBanner(played(5000));
    expect([first.banner?.id, wornBanner(first.progress, false)?.id]).toEqual(["ultimate", "ultimate"]);
    const own = wearBanner(first.progress, null, false);
    expect(awardLeagueBanner(own)).toEqual({ progress: own });
    expect(ownsBanner({ ...own, league: { index: 0, weekKey: MONDAY } }, banner("ultimate"), false)).toBe(true);
    expect(ownsBanner(played(5000), banner("ultimate"), false)).toBe(false);
  });
});
