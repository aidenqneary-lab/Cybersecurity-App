import { describe, expect, it } from "vitest";
import { BANNERS, ownsBanner, wearBanner, wornBanner } from "./banners";
import { streakMessage } from "./dayStreak";
import { MAX_FREEZES, addDays, newProgress, type KidProgress } from "./gameRules";
import { CAMPFIRE_KEYS, PERKS, campfireState, hasFireRing, isMember, joinSociety, openGift, perkState, societyWaiting, warmUp } from "./streakSociety";

const DAY = "2026-12-29";
const on = (count: number, more: Partial<KidProgress["streak"]> = {}): KidProgress => {
  const p = newProgress("bolt", DAY);
  return { ...p, streak: { ...p.streak, count, best: count, lastDate: DAY, ...more } };
};
const member = (count: number, more: Partial<KidProgress["streak"]> = {}) => joinSociety(on(count, more), DAY);

describe("getting in", () => {
  it("keeps the doors shut until a 10-day streak", () => {
    expect(isMember(member(9))).toBe(false);
    expect(societyWaiting(on(9), DAY)).toBe(0);
    expect(societyWaiting(on(10), DAY)).toBe(1);
  });

  it("gives the first banner for free, and puts it on", () => {
    const p = member(10);
    expect(isMember(p)).toBe(true);
    expect(wornBanner(p, false)?.id).toBe("ember");
    expect(p.keys).toBe(0);
  });

  it("keeps members and banners after the streak ends", () => {
    const p = member(10);
    const ended = { ...p, streak: { ...p.streak, count: 1 } };
    expect(isMember(ended)).toBe(true);
    expect(wornBanner(ended, false)?.id).toBe("ember");
  });
});

describe("banners", () => {
  it("needs 275 days for the second one", () => {
    const inferno = BANNERS.find((b) => b.id === "inferno")!;
    expect(inferno.need).toBe(275);
    expect(ownsBanner(member(274), inferno, false)).toBe(false);
    expect(wearBanner(member(274), "inferno", false).banner).toBe("ember");
    expect(wornBanner(wearBanner(member(275), "inferno", false), false)?.id).toBe("inferno");
  });

  it("can't be worn without joining, and can be taken off", () => {
    expect(wearBanner(on(300), "inferno", false).banner).toBeUndefined();
    expect(wornBanner(wearBanner(member(10), null, false), false)).toBeUndefined();
  });
});

describe("perks", () => {
  it("has a hero at 100 days and the big banner at 275", () => {
    expect(PERKS.find((p) => p.days === 100)?.heroId).toBe("kindle");
    expect(PERKS.find((p) => p.days === 275)?.bannerId).toBe("inferno");
    expect(PERKS.map((p) => p.days)).toEqual([...PERKS.map((p) => p.days)].sort((a, b) => a - b));
  });

  it("opens each gift once", () => {
    const p = member(150);
    const r = openGift(p, "keys", DAY);
    expect(r.ok).toBe(true);
    expect(r.progress.keys).toBe(300);
    expect(openGift(r.progress, "keys", DAY)).toMatchObject({ ok: false, progress: { keys: 300 } });
    expect(openGift(p, "treasure", DAY).ok).toBe(false); // day 200
    expect(openGift(p, "ember", DAY).ok).toBe(false); // not a gift
  });

  it("holds on to a freeze when there is no room for it", () => {
    const full = member(25, { freezes: MAX_FREEZES });
    const r = openGift(full, "freeze", DAY);
    expect(r).toMatchObject({ ok: false, progress: full });
    expect(r.reason).toBeTruthy();
    expect(openGift(member(25), "freeze", DAY).progress.streak.freezes).toBe(1);
  });

  it("doesn't bring back an ended streak with a gift freeze", () => {
    const p = openGift({ ...member(25), streak: { ...on(25).streak, lastDate: addDays(DAY, -2) } }, "freeze", DAY).progress;
    expect(p.streak).toMatchObject({ freezes: 1, count: 0, lastDate: null, best: 25 });
  });

  it("only gives perks to members, and the fire ring at 50", () => {
    expect(perkState(on(100), PERKS[0])).toBe("locked");
    expect(hasFireRing(on(50))).toBe(false);
    expect(hasFireRing(member(49))).toBe(false);
    expect(hasFireRing(member(50))).toBe(true);
  });
});

describe("the campfire", () => {
  it("gives keys once a day, after playing", () => {
    const p = member(12);
    const r = warmUp(p, DAY);
    expect(r.progress.keys).toBe(CAMPFIRE_KEYS);
    expect(warmUp(r.progress, DAY).ok).toBe(false);
    const tomorrow = addDays(DAY, 1);
    expect(campfireState(r.progress, tomorrow)).toBe("play");
    expect(warmUp(r.progress, tomorrow).ok).toBe(false);
  });

  it("goes out when the streak ends, until it is back at 10", () => {
    const p = member(12);
    expect(campfireState(p, addDays(DAY, 3))).toBe("out");
    expect(campfireState({ ...p, streak: { ...p.streak, count: 9 } }, DAY)).toBe("out");
    expect(campfireState({ ...p, streak: { ...p.streak, count: 10 } }, DAY)).toBe("ready");
  });
});

describe("the line under the week", () => {
  it("counts down to the doors, then names each perk on its day", () => {
    expect(streakMessage(on(9), DAY)).toBe("Just *1 more day* until the Streak Society opens its doors!");
    expect(streakMessage(on(10), DAY)).toContain("just opened its doors");
    expect(streakMessage(on(50), DAY)).toContain("*Ring of Fire*");
    // Not on a second streak.
    expect(streakMessage(on(50, { best: 80 }), DAY)).toContain("Kindle");
  });
});
