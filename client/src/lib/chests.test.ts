import { describe, expect, it } from "vitest";
import { CHARACTERS, WORLDS, type World } from "./gameData";
import { applyLessonResult, applyReviewResult, newProgress, seededRandom, type KidProgress } from "./gameRules";
import {
  BOOST_MINUTES,
  boostedRun,
  boostLeft,
  CHEST_EVERY,
  chestNeedsPractice,
  chestProgress,
  chestState,
  clock,
  openChest,
  rollChest,
  startBoost,
  worldChests,
} from "./chests";

const DAY = "2026-12-28";
const fresh = () => newProgress("bolt", DAY);
const world = WORLDS[0];
const spot = worldChests(world)[0];
const passed = (w: World, n: number, testedOut = false): KidProgress => ({
  ...fresh(),
  lessons: Object.fromEntries(
    w.lessons.slice(0, n).map((l) => [l.id, { attempts: 1, passed: true, bestCorrect: 3, total: 3, perfect: false, ...(testedOut && { testedOut }) }]),
  ),
});
/** Random numbers in a fixed order. */
const dice = (...rolls: number[]) => () => rolls.shift() ?? 0;

describe("chests on the path", () => {
  it("puts one after every 4th lesson, in every world", () => {
    for (const w of WORLDS) {
      const spots = worldChests(w);
      expect(spots).toHaveLength(Math.floor(w.lessons.length / CHEST_EVERY));
      expect(spots.length).toBeGreaterThan(0);
      for (const s of spots) expect(w.lessons[s.after].id).toBe(s.id);
    }
  });

  it("stays locked until all 4 lessons are passed, then opens once", () => {
    expect(chestState(passed(world, 3), world, spot)).toBe("locked");
    expect(chestProgress(passed(world, 3), world, spot)).toBe(3);
    expect(openChest(passed(world, 3), spot.id, DAY)).toBeNull();
    const ready = passed(world, 4);
    expect(chestState(ready, world, spot)).toBe("ready");
    const r = openChest(ready, spot.id, DAY)!;
    expect(chestState(r.progress, world, spot)).toBe("opened");
    expect(openChest(r.progress, spot.id, DAY)).toBeNull();
    expect(openChest(ready, "nope", DAY)).toBeNull();
    expect(openChest(ready, world.lessons[0].id, DAY)).toBeNull();
  });

  it("doesn't count lessons skipped with a test-out until they're practised", () => {
    const p = passed(world, 4, true);
    expect(chestState(p, world, spot)).toBe("locked");
    expect(chestNeedsPractice(p, world, spot)).toBe(true);
    const lesson = world.lessons[0];
    const answers = lesson.quiz.map((_, i) => ({ key: `${lesson.id}:${i}`, lessonId: lesson.id, qIndex: i, correct: true }));
    const after = applyLessonResult(p, { lesson, answers, seconds: 60, today: DAY }).progress;
    expect(chestProgress(after, world, spot)).toBe(1);
  });
});

describe("what's inside", () => {
  it("gives keys or a booster from a common chest", () => {
    const keys = openChest(passed(world, 4), spot.id, DAY, dice(0, 0.9, 0.99))!;
    expect(keys.opened).toEqual({ tier: "common", reward: { kind: "keys", keys: 40 }, openedOn: DAY });
    expect(keys.progress.keys).toBe(40);
    const boost = openChest(passed(world, 4), spot.id, DAY, dice(0, 0.1))!;
    expect(boost.opened.reward).toEqual({ kind: "boost" });
    expect(boost.progress.boosts).toBe(1);
  });

  it("always gives an agent the player doesn't have from a legendary chest", () => {
    const r = openChest(passed(world, 4), spot.id, DAY, dice(0.999, 0, 0))!;
    expect(r.opened.tier).toBe("legendary");
    if (r.opened.reward.kind !== "hero") throw new Error("expected an agent");
    const { heroId } = r.opened.reward;
    expect(CHARACTERS.find((c) => c.id === heroId)!.rarity).toBe("legendary");
    expect(r.progress.ownedCharacters).toContain(heroId);
    expect(r.progress.selectedCharacter).toBe("bolt");
  });

  it("gives lots of keys instead when there are no agents left to win", () => {
    const p = { ...passed(world, 4), ownedCharacters: CHARACTERS.filter((c) => !c.kit && !c.limited).map((c) => c.id) };
    const r = openChest(p, spot.id, DAY, dice(0.999, 0))!;
    expect(r.opened.reward).toEqual({ kind: "keys", keys: 250 });
  });

  it("keeps red chests hard to get, and never gives owned, kit or limited heroes", () => {
    const rand = seededRandom(7);
    const p = passed(world, 4);
    const count = { common: 0, rare: 0, legendary: 0 };
    for (let i = 0; i < 20000; i++) {
      const { tier, reward } = rollChest(p, rand);
      count[tier]++;
      if (reward.kind !== "hero") continue;
      const hero = CHARACTERS.find((c) => c.id === reward.heroId)!;
      expect(tier).not.toBe("common");
      expect(hero.kit).toBeUndefined();
      expect(hero.limited).toBeUndefined();
      expect(hero.vip).toBeUndefined();
      expect(p.ownedCharacters).not.toContain(hero.id);
    }
    expect(count.common / 20000).toBeCloseTo(0.75, 1);
    expect(count.legendary / 20000).toBeGreaterThan(0.04);
    expect(count.legendary / 20000).toBeLessThan(0.06);
  });
});

describe("XP boosters", () => {
  const MIN = 60_000;
  const now = 1_800_000_000_000;

  it("runs for 15 minutes, and a second one adds time", () => {
    expect(startBoost(fresh(), now)).toEqual(fresh());
    const one = startBoost({ ...fresh(), boosts: 2 }, now);
    expect(one.boosts).toBe(1);
    expect(boostLeft(one, now)).toBe(BOOST_MINUTES * MIN);
    const two = startBoost(one, now + 5 * MIN);
    expect(boostLeft(two, now + 5 * MIN)).toBe(25 * MIN);
    expect(boostLeft(two, now + 40 * MIN)).toBe(0);
  });

  it("still counts for a lesson that was started in time", () => {
    const p = startBoost({ ...fresh(), boosts: 1 }, now);
    expect(boostedRun(fresh(), 60, now)).toBe(false);
    expect(boostedRun(p, 120, now + 16 * MIN)).toBe(true);
    expect(boostedRun(p, 30, now + 16 * MIN)).toBe(false);
  });

  it("doubles XP but not keys", () => {
    const lesson = world.lessons[0];
    const answers = lesson.quiz.map((_, i) => ({ key: `${lesson.id}:${i}`, lessonId: lesson.id, qIndex: i, correct: true }));
    const run = { lesson, answers, seconds: 60, today: DAY };
    const plain = applyLessonResult(fresh(), run);
    const boosted = applyLessonResult(fresh(), { ...run, boosted: true });
    expect(boosted.outcome).toMatchObject({ xp: plain.outcome.xp * 2, keys: plain.outcome.keys, boosted: true });
    expect(boosted.progress.activity[0].xp).toBe(plain.outcome.xp * 2);
    const review = { answers, seconds: 60, today: DAY };
    expect(applyReviewResult(fresh(), { ...review, boosted: true }).xp).toBe(applyReviewResult(fresh(), review).xp * 2);
  });

  it("shows the time left", () => {
    expect(clock(15 * MIN)).toBe("15:00");
    expect(clock(61_200)).toBe("1:02");
  });
});
