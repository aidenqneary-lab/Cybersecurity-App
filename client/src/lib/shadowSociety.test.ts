import { describe, expect, it } from "vitest";
import { BANNERS, ownsBanner, wearBanner, wornBanner } from "./banners";
import { WORLDS } from "./gameData";
import { MAX_FREEZES, addDays, addFreeze, finishedWorlds, newProgress, type KidProgress } from "./gameRules";
import { heroRing } from "./heroRing";
import { ALL_MESSAGES, readWith, secretMessage } from "./secretMessages";
import { MESSAGE_KEYS, SHADOW_PERKS, crackMessage, isInside, joinShadow, newShadowPerk, openShadowGift, shadowPerkState, shadowRank, shadowWaiting } from "./shadowSociety";
import { joinSociety } from "./streakSociety";

const TODAY = "2026-12-29";
const shadow = BANNERS.find((b) => b.id === "shadow")!;
const perk = (id: string) => SHADOW_PERKS.find((p) => p.id === id)!;

/** A player who has finished the first `n` worlds. */
function done(n: number, testedOut = false): KidProgress {
  const lessons = Object.fromEntries(
    WORLDS.slice(0, n).flatMap((w) => w.lessons.map((l) => [l.id, { attempts: 1, passed: true, bestCorrect: 1, total: 1, perfect: false, firstPassedOn: TODAY, ...(testedOut && { testedOut }) }])),
  );
  return { ...newProgress("bolt", TODAY), lessons };
}
const member = (n: number) => joinShadow(done(n), true, TODAY, () => 0);

describe("getting in", () => {
  it("takes a V.I.P pass, however many worlds are finished", () => {
    expect(joinShadow(done(12), false, TODAY)).toEqual(done(12));
    expect(isInside(member(0), true)).toBe(true);
  });
  it("gives one codename and keeps it", () => {
    const p = member(0);
    expect(p.shadowSociety).toEqual({ joined: TODAY, codename: "Midnight Raven", opened: [] });
    expect(joinShadow(p, true, addDays(TODAY, 1), () => 0.9)).toBe(p);
  });
  it("closes when V.I.P ends, and everything is still there when it comes back", () => {
    const p = openShadowGift(member(5), true, "shadow", TODAY).progress;
    expect(isInside(p, false)).toBe(false);
    expect([wornBanner(p, false), heroRing(p, false), shadowWaiting(p, false, TODAY)]).toEqual([undefined, undefined, 0]);
    expect(openShadowGift(p, false, "drop", TODAY).ok).toBe(false);
    expect(wornBanner(p, true)).toBe(shadow);
    expect(heroRing(p, true)).toBe("shadow");
  });
});

describe("the Shadow Banner", () => {
  it("takes 5 finished worlds, and goes on when it is unveiled", () => {
    expect(shadow.need).toBe(5);
    expect(openShadowGift(member(4), true, "shadow", TODAY).ok).toBe(false);
    expect(ownsBanner(member(5), shadow, true)).toBe(false);
    const p = openShadowGift(member(5), true, "shadow", TODAY).progress;
    expect(wornBanner(p, true)).toBe(shadow);
    expect(wornBanner(wearBanner(p, null, true), true)).toBeUndefined();
  });
  it("can't be put on without V.I.P", () => {
    const p = { ...openShadowGift(member(5), true, "shadow", TODAY).progress, banner: undefined };
    expect(wearBanner(p, "shadow", false)).toBe(p);
  });
  it("doesn't count worlds that were skipped with a test-out", () => {
    expect(finishedWorlds(done(5, true))).toHaveLength(0);
    expect(finishedWorlds(done(5))).toHaveLength(5);
  });
});

describe("perks", () => {
  it("can all be reached", () => {
    expect(SHADOW_PERKS.every((p) => p.worlds <= WORLDS.length)).toBe(true);
    expect(SHADOW_PERKS.every((p) => shadowPerkState(member(WORLDS.length), true, p) !== "locked")).toBe(true);
  });
  it("open once each", () => {
    const first = openShadowGift(member(1), true, "drop", TODAY);
    expect(first.progress.boosts).toBe(2);
    expect(openShadowGift(first.progress, true, "drop", TODAY).ok).toBe(false);
    expect(shadowPerkState(first.progress, true, perk("drop"))).toBe("earned");
    expect(shadowPerkState(first.progress, true, perk("stash"))).toBe("locked");
  });
  it("wait when there is no room for the freeze", () => {
    let p = member(7);
    for (let i = 0; i < MAX_FREEZES; i++) p = { ...p, streak: addFreeze(p.streak, TODAY) };
    expect(openShadowGift(p, true, "cover", TODAY)).toMatchObject({ ok: false, progress: p, reason: expect.stringContaining("freezes") });
    expect(openShadowGift(p, true, "stash", TODAY).progress.keys).toBe(p.keys + 150);
  });
  it("are announced by the lesson that finishes the world", () => {
    expect(newShadowPerk(member(4), member(5), true)?.id).toBe("shadow");
    expect(newShadowPerk(member(5), member(5), true)).toBeUndefined();
    expect(newShadowPerk(done(4), done(5), true)).toBeUndefined();
  });
  it("move the rank up", () => {
    expect([0, 2, 5, 8, 12].map((n) => shadowRank(done(n)))).toEqual(["Initiate", "Operative", "Shadow Agent", "Shadow Elite", "Shadow Master"]);
  });
  it("shows one ring at a time, to match the banner", () => {
    const both = { ...joinSociety({ ...member(5), streak: { ...member(5).streak, count: 60, best: 60, lastDate: TODAY } }, TODAY) };
    expect(heroRing(member(2), true)).toBeUndefined();
    expect(heroRing(member(3), true)).toBe("shadow");
    expect(heroRing(both, true)).toBe("fire");
    expect(heroRing(openShadowGift(both, true, "shadow", TODAY).progress, true)).toBe("shadow");
  });
});

describe("the secret message", () => {
  const { shift } = secretMessage(TODAY);
  it("can be read on exactly one dial setting, every day", () => {
    for (let i = 0; i < 400; i++) {
      const m = secretMessage(addDays(TODAY, i));
      expect(m.shift).toBeGreaterThanOrEqual(3);
      expect(m.shift).toBeLessThanOrEqual(23);
      expect(readWith(m.hidden, m.shift)).toBe(m.text);
      expect(m.hidden).not.toBe(m.text);
    }
  });
  it("changes every day and fits a small phone", () => {
    expect(secretMessage(TODAY).text).not.toBe(secretMessage(addDays(TODAY, 1)).text);
    expect(ALL_MESSAGES.every((t) => /^[A-Z ]+$/.test(t) && t.split(" ").every((w) => w.length <= 9))).toBe(true);
  });
  it("pays once a day, for members only", () => {
    const p = member(0);
    expect(crackMessage(p, true, shift + 1, TODAY).ok).toBe(false);
    expect(crackMessage(p, false, shift, TODAY).ok).toBe(false);
    const r = crackMessage(p, true, shift, TODAY);
    expect(r.progress.keys).toBe(p.keys + MESSAGE_KEYS);
    expect(crackMessage(r.progress, true, shift, TODAY).ok).toBe(false);
    expect([shadowWaiting(done(0), true, TODAY), shadowWaiting(p, true, TODAY), shadowWaiting(r.progress, true, TODAY)]).toEqual([1, 1, 0]);
  });
});
