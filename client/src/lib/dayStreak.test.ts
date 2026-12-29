import { describe, expect, it } from "vitest";
import { dayName, nextStreakHero, streakCelebration, streakMessage, streakWeek, thawMessage } from "./dayStreak";
import { FEATURED_POOL, STREAK_HEROES, WORLDS, inMainShop, isStarter } from "./gameData";
import { addDays, applyLessonResult, applyReviewResult, buyFreeze, displayStreak, freezeStatus, newProgress, unlockCharacter, updateStreak, type KidProgress, type StreakState } from "./gameRules";
import { applyPractice } from "./smartPractice";

const DAY = "2026-11-10"; // a Tuesday
const lesson = WORLDS[0].lessons[0];
const answers = (correct: boolean) => lesson.quiz.map((_, i) => ({ lessonId: lesson.id, qIndex: i, key: `${lesson.id}:${i}`, correct }));
const play = (p: KidProgress, today: string, correct = true) => applyLessonResult(p, { lesson, answers: answers(correct), seconds: 60, today }).progress;
const withStreak = (count: number, lastDate = addDays(DAY, -1), more = {}): KidProgress => {
  const p = newProgress("bolt", DAY);
  return { ...p, streak: { ...p.streak, count, best: count, lastDate, ...more } };
};

describe("playing every day", () => {
  it("grows the streak once a day, only for something passed", () => {
    let p = play(newProgress("bolt", DAY), DAY);
    p = play(p, DAY);
    expect(p.streak.count).toBe(1);
    p = play(p, addDays(DAY, 1), false);
    expect(p.streak.count).toBe(1);
    p = play(p, addDays(DAY, 1));
    expect(p.streak.count).toBe(2);
  });

  it("counts a fixed review question or a practice too", () => {
    const one = answers(true).slice(0, 1);
    expect(applyReviewResult(withStreak(4), { answers: one, seconds: 5, today: DAY }).progress.streak.count).toBe(5);
    expect(applyPractice(withStreak(4), { answers: one, seconds: 5, today: DAY }).progress.streak.count).toBe(5);
    expect(applyReviewResult(withStreak(4), { answers: answers(false), seconds: 5, today: DAY }).progress.streak.count).toBe(4);
  });

  it("remembers which days a freeze saved", () => {
    const s = updateStreak({ count: 3, best: 3, lastDate: addDays(DAY, -3), freezes: 2 }, DAY);
    expect(s).toMatchObject({ count: 4, freezes: 0, frozen: [addDays(DAY, -2), addDays(DAY, -1)] });
  });
});

describe("streak freezes", () => {
  const holding = (freezes: number, missed: number) => ({ ...withStreak(9, addDays(DAY, -missed - 1), { freezes }), keys: 1000 });

  const held = (s: StreakState, today: string) => {
    const { active, ready } = freezeStatus(s, today);
    return { active, ready };
  };

  it("has a place for every freeze, with the ones at work first", () => {
    const slots = (freezes: number, missed: number) => freezeStatus(holding(freezes, missed).streak, DAY).slots;
    expect(slots(0, 0)).toEqual(["empty", "empty"]);
    expect(slots(1, 1)).toEqual(["active", "empty"]);
    expect(slots(3, 1)).toEqual(["active", "ready", "ready"]);
  });

  it("costs 200 keys", () => {
    const { ok, progress } = buyFreeze(holding(0, 0), DAY);
    expect([ok, progress.keys, progress.streak.freezes, progress.streak.count]).toEqual([true, 800, 1, 9]);
  });

  it("is at work from the missed day until the next pass", () => {
    expect(held(holding(2, 0).streak, DAY)).toEqual({ active: 0, ready: 2 });
    expect(held(holding(2, 1).streak, DAY)).toEqual({ active: 1, ready: 1 });
    expect(held(play(holding(2, 1), DAY).streak, DAY)).toEqual({ active: 0, ready: 1 });
    // Not enough to cover both days: the streak ended, and the freeze wasn't used.
    expect(held(holding(1, 2).streak, DAY)).toEqual({ active: 0, ready: 1 });
  });

  it("can be topped up while one is at work, but never past two ready", () => {
    const p = buyFreeze(holding(2, 1), DAY).progress;
    expect(held(p.streak, DAY)).toEqual({ active: 1, ready: 2 });
    expect(buyFreeze(p, DAY).ok).toBe(false);
    expect(displayStreak(p.streak, addDays(DAY, 2))).toBe(9);
  });

  it("can't bring back a streak that has already ended", () => {
    const p = buyFreeze(holding(0, 1), DAY).progress;
    expect(displayStreak(p.streak, DAY)).toBe(0);
    expect(p.streak.best).toBe(9);
    expect(play(p, DAY).streak).toMatchObject({ count: 1, freezes: 1 });
  });

  it("shows the ice the day after, and says what is left", () => {
    const after = (freezes: number, missed: number) => play(holding(freezes, missed), DAY);
    expect(streakCelebration(after(2, 0).streak, DAY)!.frozen).toBe(0);
    expect(streakCelebration(after(2, 1).streak, DAY)!.frozen).toBe(1);
    expect(streakCelebration(after(2, 2).streak, DAY)!.frozen).toBe(2);
    expect(streakCelebration(play(after(2, 1), addDays(DAY, 1)).streak, addDays(DAY, 1))!.frozen).toBe(0);
    expect(thawMessage(after(2, 1), 1, DAY)).toBe("A freeze saved your streak *yesterday*. You have *1 left*.");
    expect(thawMessage(after(2, 2), 2, DAY)).toBe("Freezes saved your streak for *2 days*. You have *none left*.");
  });
});

describe("streak heroes", () => {
  it("are earned at 100 and 365 days, and nowhere else", () => {
    expect(STREAK_HEROES.map((c) => c.unlock)).toEqual([{ streak: 100 }, { streak: 365 }]);
    for (const c of STREAK_HEROES) {
      expect(inMainShop(c) || isStarter(c) || FEATURED_POOL.includes(c)).toBe(false);
      expect(newProgress("bolt", DAY).ownedCharacters).not.toContain(c.id);
      expect(unlockCharacter({ ...withStreak(99), keys: 9999 }, c.id).ok).toBe(false);
    }
  });

  it("join by themselves on the day, and stay when the streak ends", () => {
    const [hundred, year] = STREAK_HEROES;
    expect(play(withStreak(98), DAY).ownedCharacters).not.toContain(hundred.id);
    const p = play(withStreak(99), DAY);
    expect(p.ownedCharacters).toContain(hundred.id);
    expect(p.ownedCharacters).not.toContain(year.id);
    const later = play(p, addDays(DAY, 30));
    expect(later.streak.count).toBe(1);
    expect(later.ownedCharacters.filter((id) => id === hundred.id)).toHaveLength(1);
    expect(play(withStreak(364), DAY).ownedCharacters).toEqual(expect.arrayContaining([hundred.id, year.id]));
  });

  it("counts down to the next one from today's streak, not the best one", () => {
    expect(nextStreakHero(withStreak(97), DAY)).toMatchObject({ days: 3, hero: STREAK_HEROES[0] });
    expect(nextStreakHero(withStreak(97, addDays(DAY, -5)), DAY)!.days).toBe(100);
    expect(nextStreakHero(play(withStreak(99), DAY), DAY)).toMatchObject({ days: 265, hero: STREAK_HEROES[1] });
    expect(nextStreakHero(play(withStreak(364), DAY), DAY)).toBeNull();
  });
});

describe("streak screens", () => {
  it("shows the last 7 days, ending today", () => {
    let p = play(newProgress("bolt", DAY), addDays(DAY, -5));
    p = play(p, addDays(DAY, -4));
    p = { ...p, streak: { ...p.streak, freezes: 2 } };
    p = play(p, addDays(DAY, -2)); // one freeze used on the day between
    expect(streakWeek(p, DAY).map((d) => d.state)).toEqual(["missed", "done", "done", "frozen", "done", "frozen", "open"]);
    expect(streakWeek(play(p, DAY), DAY).map((d) => d.state)).toEqual(["missed", "done", "done", "frozen", "done", "frozen", "done"]);
    const broken = { ...p, streak: { ...p.streak, freezes: 0 } };
    expect(streakWeek(broken, DAY).map((d) => d.state).slice(-2)).toEqual(["missed", "open"]);
  });

  it("names the days", () => {
    expect([DAY, addDays(DAY, 5), "2025-12-31"].map(dayName)).toEqual(["Tu", "Su", "We"]);
  });

  it("celebrates once a day, with the hero only on its own day", () => {
    const p = play(withStreak(99), DAY);
    expect(streakCelebration(withStreak(99).streak, DAY)).toBeNull();
    expect(streakCelebration(p.streak, DAY)).toEqual({ count: 100, hero: STREAK_HEROES[0], firstTime: true, frozen: 0 });
    expect(streakCelebration({ ...p.streak, celebrated: DAY }, DAY)).toBeNull();
    expect(streakCelebration({ ...p.streak, best: 140 }, DAY)?.firstTime).toBe(false);
    expect(streakCelebration(play(withStreak(100), DAY).streak, DAY)?.hero).toBeUndefined();
  });

  it("says how far the next hero is", () => {
    expect(streakMessage(play(newProgress("bolt", DAY), DAY), DAY)).toContain("*started*");
    expect(streakMessage(play(withStreak(97), DAY), DAY)).toBe("*2 more days* until Kindle joins your team!");
    expect(streakMessage(play(withStreak(98), DAY), DAY)).toBe("Just *1 more day* until Kindle joins your team!");
    expect(streakMessage(play(withStreak(364), DAY), DAY)).toContain("*every streak hero*");
  });
});
