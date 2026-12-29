import { describe, expect, it } from "vitest";
import { CHARACTERS, WORLDS, inMainShop, isStarter } from "./gameData";
import { addDays, applyLessonResult, applyReviewResult, newProgress, unlockCharacter, type AnswerResult, type KidProgress } from "./gameRules";
import { liveStats } from "./liveStats";
import { PRACTICE_DAILY_XP, PRACTICE_SIZE, applyPractice, canPractise, pickPractice, topicStrength } from "./smartPractice";
import type { Family } from "./storage";
import { VIP_HERO, VIP_PLANS, VIP_XP, isVip, setMember, withVip, type VipPlan } from "./vip";

const TODAY = "2026-12-28";
const [first, second, third] = WORLDS[0].lessons;
const fresh = () => newProgress("bolt", TODAY);
const plan = (kind: VipPlan["plan"], ...members: string[]): VipPlan => ({ plan: kind, members, since: TODAY });
const answer = (key: string, correct: boolean): AnswerResult => {
  const [lessonId, i] = key.split(":");
  return { key, lessonId, qIndex: Number(i), correct };
};
/** Play a lesson with this many right answers. */
const play = (p: KidProgress, lesson = first, right = lesson.quiz.length, perRight = 0, today = TODAY) =>
  applyLessonResult(p, { lesson, answers: lesson.quiz.map((_, i) => answer(`${lesson.id}:${i}`, i < right)), seconds: 60, today, perRight });

describe("V.I.P plans", () => {
  it("cost $5 for one and $10 for a family of you and 5 others", () => {
    expect(VIP_PLANS.solo).toMatchObject({ price: "$5", seats: 1 });
    expect(VIP_PLANS.family).toMatchObject({ price: "$10", seats: 6 });
  });
  it("the family plan stops at 6 people, and a place can be given to someone else", () => {
    let vip = plan("family");
    for (const id of ["a", "b", "c", "d", "e", "f", "g"]) vip = setMember(vip, id, true);
    expect(vip.members).toEqual(["a", "b", "c", "d", "e", "f"]);
    vip = setMember(setMember(vip, "b", false), "g", true);
    expect(vip.members).toEqual(["a", "c", "d", "e", "f", "g"]);
    expect(setMember(vip, "a", true).members).toHaveLength(6);
  });
  it("V.I.P for one moves to the new agent", () => {
    expect(setMember(plan("solo", "a"), "b", true).members).toEqual(["b"]);
  });
  it("only members have it, and losing it puts the V.I.P hero away", () => {
    const kid = (id: string, hero: string) => ({ id, username: id, createdAt: TODAY, progress: { ...fresh(), selectedCharacter: hero } });
    const family: Family = { version: 1, pinHash: null, pinSalt: null, consentAt: null, kids: [kid("a", VIP_HERO.id), kid("b", VIP_HERO.id), kid("c", "dash")] };
    const on = withVip(family, plan("family", "a"));
    expect([isVip(on, "a"), isVip(on, "b"), isVip(null, "a")]).toEqual([true, false, false]);
    expect(on.kids.map((k) => k.progress.selectedCharacter)).toEqual([VIP_HERO.id, "bolt", "dash"]);
    expect(withVip(on, undefined).kids[0].progress.selectedCharacter).toBe("bolt");
  });
  it("the hero can't be started with, bought or found in a chest", () => {
    expect(CHARACTERS.filter((c) => c.vip)).toEqual([VIP_HERO]);
    expect(isStarter(VIP_HERO) || inMainShop(VIP_HERO)).toBe(false);
    expect(unlockCharacter({ ...fresh(), keys: 99999 }, VIP_HERO.id).ok).toBe(false);
  });
});

describe("V.I.P XP", () => {
  it("adds 2 XP for every right answer, on top of the lesson", () => {
    const normal = play(fresh()).outcome;
    const vip = play(fresh(), first, first.quiz.length, VIP_XP).outcome;
    expect(normal.vipXp).toBe(0);
    expect(vip.vipXp).toBe(first.quiz.length * 2);
    expect(vip.xp).toBe(normal.xp + vip.vipXp);
  });
  it("still pays for the right answers in a lesson that isn't passed", () => {
    const { outcome, progress } = play(fresh(), first, 1, VIP_XP);
    expect(outcome).toMatchObject({ passed: false, xp: 2, vipXp: 2 });
    expect(progress.xp).toBe(2);
  });
  it("isn't doubled by a booster", () => {
    const answers = first.quiz.map((_, i) => answer(`${first.id}:${i}`, true));
    const { outcome } = applyLessonResult(fresh(), { lesson: first, answers, seconds: 60, today: TODAY, boosted: true, perRight: VIP_XP });
    expect(outcome.xp).toBe(first.xp * 2 + answers.length * 2);
  });
  it("counts in Review", () => {
    const p = play(fresh(), first, 0).progress;
    expect(applyReviewResult(p, { answers: [answer(`${first.id}:0`, true)], seconds: 9, today: TODAY, perRight: VIP_XP }).xp).toBe(7);
  });
});

describe("Smart Practice", () => {
  const trained = () => {
    let p = play(fresh(), first).progress;
    p = play(p, second, 1).progress;
    return play(p, third).progress;
  };
  it("waits until something has been taught", () => {
    expect(canPractise(fresh())).toBe(false);
    expect(pickPractice(fresh())).toEqual([]);
    expect(canPractise(trained())).toBe(true);
  });
  it("only asks what's been taught, never twice, up to ten", () => {
    const picked = pickPractice(trained());
    const keys = picked.map((q) => q.question.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys.length).toBeLessThanOrEqual(PRACTICE_SIZE);
    for (const q of picked) expect([first.id, second.id, third.id]).toContain(q.question.lessonId);
  });
  it("includes missed questions first, and marks why each was picked", () => {
    const p = trained();
    const picked = pickPractice(p);
    const missed = p.mistakes.map((m) => `${m.lessonId}:${m.qIndex}`);
    expect(missed.length).toBeGreaterThan(0);
    for (const q of picked) expect(q.why === "missed").toBe(missed.includes(q.question.key));
    expect(picked.filter((q) => q.why === "missed").length).toBeGreaterThanOrEqual(Math.min(4, missed.length));
  });
  it("can stay on one topic", () => {
    const picked = pickPractice(trained(), second.id);
    expect(picked.length).toBe(second.quiz.length);
    expect(picked.every((q) => q.question.lessonId === second.id)).toBe(true);
  });
  it("puts the weakest topic first", () => {
    expect(topicStrength(trained())[0].lesson.id).toBe(second.id);
  });
  it("clears a question only when the first try is right", () => {
    const p = play(fresh(), first, 0).progress;
    const [a, b] = [`${first.id}:0`, `${first.id}:1`];
    const { progress, outcome } = applyPractice(p, { answers: [answer(a, true), answer(b, false), answer(b, true)], seconds: 60, today: TODAY, perRight: VIP_XP });
    expect(outcome).toMatchObject({ correct: 1, total: 2, fixed: 1, comebacks: 1, xp: PRACTICE_DAILY_XP + 4, dailyXp: PRACTICE_DAILY_XP });
    const left = progress.mistakes.map((m) => `${m.lessonId}:${m.qIndex}`);
    expect(left).not.toContain(a);
    expect(left).toContain(b);
    expect(progress.questions![b]).toEqual({ right: 1, wrong: 2, last: TODAY });
    expect(outcome.topics[0]).toMatchObject({ before: 0 });
    // The daily XP is paid once a day.
    const again = applyPractice(progress, { answers: [answer(a, true)], seconds: 9, today: TODAY, perRight: VIP_XP });
    expect(again.outcome).toMatchObject({ xp: 2, dailyXp: 0 });
    expect(applyPractice(progress, { answers: [answer(a, true)], seconds: 9, today: addDays(TODAY, 1) }).outcome.dailyXp).toBe(PRACTICE_DAILY_XP);
  });
  it("adds a newly missed question to Review", () => {
    const { progress } = applyPractice(trained(), { answers: [answer(`${first.id}:0`, false)], seconds: 9, today: TODAY });
    expect(progress.mistakes).toContainEqual({ lessonId: first.id, qIndex: 0, addedOn: TODAY });
  });
});

describe("live stats", () => {
  it("counts a range, its columns and the days before it", () => {
    let p = play(fresh(), first, first.quiz.length, 0, addDays(TODAY, -8)).progress;
    p = play(p, second, 1, 0, addDays(TODAY, -1)).progress;
    p = play(p, third).progress;
    const { now, before, columns } = liveStats(p, TODAY, 7);
    expect(now.right).toBe(1 + third.quiz.length);
    expect(now.missed).toBe(second.quiz.length - 1);
    expect(before).toMatchObject({ right: first.quiz.length, pct: 100 });
    expect(columns).toHaveLength(7);
    expect(columns[6]).toMatchObject({ from: TODAY, to: TODAY, right: third.quiz.length });
    expect(columns[0].pct).toBeNull();
  });
  it("every range ends today and its columns add up to it", () => {
    const p = play(fresh()).progress;
    for (const days of [7, 30, 90] as const) {
      const { now, columns } = liveStats(p, TODAY, days);
      expect(columns[columns.length - 1].to).toBe(TODAY);
      expect(columns.reduce((n, c) => n + c.right, 0)).toBe(now.right);
    }
    expect(liveStats(p, TODAY, 90).before).toBeNull();
  });
});
