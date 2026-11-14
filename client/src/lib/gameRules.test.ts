import { describe, expect, it } from "vitest";
import { BADGES, CHARACTERS, LEAGUES, WORLDS, type ChoiceQuestion, type SortQuestion } from "./gameData";
import {
  FIRST_PASS_KEYS,
  FREEZE_COST,
  MAX_FREEZES,
  PERFECT_BONUS_KEYS,
  addDays,
  applyLessonResult,
  applyReviewResult,
  buildLeagueBoard,
  buyFreeze,
  claimMission,
  daysBetween,
  displayStreak,
  generateUsername,
  isLessonUnlocked,
  isWorldUnlocked,
  newProgress,
  nextLesson,
  passMark,
  prepareQuestion,
  prepareQuiz,
  recordFeedback,
  seededRandom,
  settleLeague,
  unlockCharacter,
  updateStreak,
  weekKey,
  type AnswerResult,
  type KidProgress,
} from "./gameRules";

const TODAY = "2026-11-04"; // a Wednesday
const world = (id: string) => WORLDS.find((w) => w.id === id)!;
const lesson = (id: string) => WORLDS.flatMap((w) => w.lessons).find((l) => l.id === id)!;

/** Answers for a lesson's own questions; `rightCount` of them correct. */
function answers(lessonId: string, rightCount: number): AnswerResult[] {
  return lesson(lessonId).quiz.map((_, i) => ({
    key: `${lessonId}:${i}`,
    lessonId,
    qIndex: i,
    correct: i < rightCount,
  }));
}

function play(p: KidProgress, lessonId: string, rightCount: number, today = TODAY) {
  return applyLessonResult(p, { lesson: lesson(lessonId), answers: answers(lessonId, rightCount), seconds: 60, today });
}

/** Pass every lesson in order up to and including `lastId`. */
function passThrough(lastId: string) {
  let p = newProgress("bolt", TODAY);
  for (const l of WORLDS.flatMap((w) => w.lessons)) {
    p = play(p, l.id, l.quiz.length).progress;
    if (l.id === lastId) break;
  }
  return p;
}

describe("dates", () => {
  it("finds the Monday that starts the week", () => {
    expect(weekKey("2026-11-04")).toBe("2026-11-02");
    expect(weekKey("2026-11-08")).toBe("2026-11-02"); // Sunday
    expect(weekKey("2026-11-09")).toBe("2026-11-09"); // Monday
  });
  it("counts days across months", () => {
    expect(daysBetween("2026-10-30", "2026-11-02")).toBe(3);
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
});

describe("quiz questions", () => {
  it("needs two-thirds right to pass", () => {
    expect(passMark(3)).toBe(2);
    expect(passMark(6)).toBe(4);
  });

  it("shuffles answers but keeps the right one marked, without the '(correct)' tag", () => {
    // s1 is a placeholder lesson whose options still carry the "(correct)" tag.
    for (const [lessonId, qIndex] of [["t1", 0], ["s1", 0]] as const) {
      const source = lesson(lessonId).quiz[qIndex] as ChoiceQuestion;
      for (let seed = 1; seed < 20; seed++) {
        const q = prepareQuestion(lessonId, qIndex, seededRandom(seed * 7919))!;
        if (q.type !== "choice") throw new Error("expected a choice question");
        expect(q.options.join()).not.toContain("(correct)");
        expect(q.options[q.answer]).toBe(source.options[source.answer].replace(" (correct)", ""));
      }
    }
    const positions = new Set(
      Array.from({ length: 30 }, (_, s) => {
        const q = prepareQuestion("t1", 0, seededRandom((s + 1) * 104729))!;
        return q.type === "choice" ? q.answer : -1;
      }),
    );
    expect(positions.size).toBeGreaterThan(1);
  });

  it("shuffles sorting items and keeps their bins", () => {
    const q = prepareQuestion("t2", 0, seededRandom(4242))!;
    expect(q.type).toBe("sort");
    if (q.type !== "sort") return;
    const source = lesson("t2").quiz[0] as SortQuestion;
    expect(q.items).toHaveLength(source.items.length);
    for (const item of q.items) expect(source.items.find((s) => s.text === item.text)?.bin).toBe(item.bin);
  });

  it("gives boss battles their own questions plus review from earlier lessons, with no repeats", () => {
    const boss = lesson("t5");
    const qs = prepareQuiz(world("tech-town"), boss, seededRandom(7));
    expect(qs).toHaveLength(6);
    expect(new Set(qs.map((q) => q.q)).size).toBe(qs.length);
    expect(qs.filter((q) => q.lessonId === "t5")).toHaveLength(boss.quiz.length);
    expect(qs.some((q) => q.lessonId !== "t5")).toBe(true);
  });
});

describe("Level 1 content", () => {
  const tech = world("tech-town").lessons;

  it("has no placeholder text", () => {
    expect(JSON.stringify(tech)).not.toMatch(/placeholder|\(correct\)/i);
  });

  it("has well-formed questions", () => {
    for (const l of tech) {
      expect(l.quiz.length).toBeGreaterThanOrEqual(3);
      if (l.kind === "lesson") expect(l.cards.length).toBeGreaterThanOrEqual(3);
      for (const q of l.quiz) {
        expect(q.explain.length).toBeGreaterThan(10);
        if (q.type === "sort") {
          expect(q.items.some((i) => i.bin === 0) && q.items.some((i) => i.bin === 1)).toBe(true);
        } else {
          expect(q.answer).toBeGreaterThanOrEqual(0);
          expect(q.answer).toBeLessThan(q.options.length);
          expect(new Set(q.options).size).toBe(q.options.length);
        }
      }
    }
  });
});

describe("finishing a lesson", () => {
  it("gives nothing for a failed quiz and saves the missed questions", () => {
    const { progress, outcome } = play(newProgress("bolt", TODAY), "t1", 1);
    expect(outcome.passed).toBe(false);
    expect(outcome.xp).toBe(0);
    expect(outcome.keys).toBe(0);
    expect(progress.xp).toBe(0);
    expect(progress.mistakes).toHaveLength(2);
    expect(progress.lessons.t1.passed).toBe(false);
    expect(progress.streak.count).toBe(0);
  });

  it("pays full rewards on the first pass, plus a one-time perfect bonus", () => {
    const { progress, outcome } = play(newProgress("bolt", TODAY), "t1", 3);
    expect(outcome.firstPass).toBe(true);
    expect(outcome.xp).toBe(lesson("t1").xp);
    expect(outcome.keys).toBe(FIRST_PASS_KEYS + PERFECT_BONUS_KEYS);
    expect(progress.streak.count).toBe(1);
    expect(progress.badges).toEqual(expect.arrayContaining(["b1", "b5"]));
  });

  it("only gives a little practice XP for replays, so rewards can't be farmed", () => {
    let p = play(newProgress("bolt", TODAY), "t1", 3).progress;
    const before = { xp: p.xp, keys: p.keys };
    const replay = play(p, "t1", 3);
    expect(replay.outcome.practice).toBe(true);
    expect(replay.outcome.keys).toBe(0);
    expect(replay.outcome.xp).toBeLessThan(lesson("t1").xp);
    p = replay.progress;
    expect(p.keys).toBe(before.keys);
    expect(p.xp).toBe(before.xp + replay.outcome.xp);
  });

  it("awards the boss collectible once", () => {
    const p = passThrough("t4");
    const first = play(p, "t5", lesson("t5").quiz.length);
    expect(first.outcome.collectible).toBe("col1");
    expect(play(first.progress, "t5", lesson("t5").quiz.length).outcome.collectible).toBeUndefined();
  });

  it("counts right and wrong answers per question", () => {
    let p = play(newProgress("bolt", TODAY), "t1", 1).progress;
    p = play(p, "t1", 3).progress;
    expect(p.questions?.["t1:0"]).toEqual({ right: 2, wrong: 0 });
    expect(p.questions?.["t1:1"]).toEqual({ right: 1, wrong: 1 });
  });

  it("keeps one feedback rating per lesson", () => {
    let p = recordFeedback(newProgress("bolt", TODAY), "t1", "confusing", TODAY);
    p = recordFeedback(p, "t1", "fun", TODAY);
    expect(p.feedback).toEqual([{ lessonId: "t1", rating: "fun", date: TODAY }]);
  });

  it("clears a missed question once it's answered right", () => {
    const failed = play(newProgress("bolt", TODAY), "t1", 1).progress;
    const review = applyReviewResult(failed, {
      answers: failed.mistakes.map((m) => ({ key: `${m.lessonId}:${m.qIndex}`, lessonId: m.lessonId, qIndex: m.qIndex, correct: true })),
      seconds: 30,
      today: TODAY,
    });
    expect(review.progress.mistakes).toHaveLength(0);
    expect(review.xp).toBeGreaterThan(0);
  });
});

describe("unlocking", () => {
  it("opens lessons one at a time", () => {
    const p = newProgress("bolt", TODAY);
    expect(isLessonUnlocked(world("tech-town"), 0, p)).toBe(true);
    expect(isLessonUnlocked(world("tech-town"), 1, p)).toBe(false);
    expect(nextLesson(p)?.lesson.id).toBe("t1");
  });

  it("opens each world after the previous world's boss", () => {
    const fresh = newProgress("bolt", TODAY);
    expect(isWorldUnlocked(world("spy-hq"), fresh)).toBe(false);
    const p = passThrough("t5");
    expect(isWorldUnlocked(world("spy-hq"), p)).toBe(true);
    expect(isWorldUnlocked(world("cyber-core"), p)).toBe(false);
    expect(p.badges).toContain("b6");
    expect(nextLesson(p)?.lesson.id).toBe("s1");
  });
});

describe("streaks", () => {
  const s0 = { count: 0, best: 0, lastDate: null, freezes: 0 };
  it("grows on back-to-back days and resets after a gap", () => {
    let s = updateStreak(s0, "2026-11-01");
    s = updateStreak(s, "2026-11-02");
    expect(s.count).toBe(2);
    expect(updateStreak(s, "2026-11-02").count).toBe(2); // same day doesn't double count
    expect(updateStreak(s, "2026-11-05").count).toBe(1);
    expect(s.best).toBe(2);
  });
  it("uses freezes to cover missed days", () => {
    const s = { count: 5, best: 5, lastDate: "2026-11-01", freezes: 1 };
    expect(displayStreak(s, "2026-11-03")).toBe(5);
    const after = updateStreak(s, "2026-11-03");
    expect(after).toMatchObject({ count: 6, freezes: 0 });
    expect(displayStreak(s, "2026-11-04")).toBe(0);
  });
  it("sells freezes for keys, up to the limit", () => {
    let p = { ...newProgress("bolt", TODAY), keys: FREEZE_COST * 5 };
    for (let i = 0; i < MAX_FREEZES; i++) p = buyFreeze(p).progress;
    expect(p.streak.freezes).toBe(MAX_FREEZES);
    expect(buyFreeze(p).ok).toBe(false);
    expect(buyFreeze({ ...newProgress("bolt", TODAY), keys: 0 }).ok).toBe(false);
  });
});

describe("missions", () => {
  it("can only be claimed when done, and once per day", () => {
    const fresh = newProgress("bolt", TODAY);
    expect(claimMission(fresh, "daily-drill", TODAY).ok).toBe(false);
    const p = play(fresh, "t1", 3).progress;
    const claimed = claimMission(p, "daily-drill", TODAY);
    expect(claimed.ok).toBe(true);
    expect(claimed.collectible).toBe("col2");
    expect(claimMission(claimed.progress, "daily-drill", TODAY).ok).toBe(false);
  });
  it("resets daily missions the next day", () => {
    let p = play(newProgress("bolt", TODAY), "t1", 3).progress;
    p = claimMission(p, "daily-drill", TODAY).progress;
    const tomorrow = addDays(TODAY, 1);
    p = play(p, "t2", 3, tomorrow).progress;
    const again = claimMission(p, "daily-drill", tomorrow);
    expect(again.ok).toBe(true);
    expect(again.collectible).toBeUndefined(); // the Data Gem is a one-time prize
  });
});

describe("character shop", () => {
  it("spends keys but only checks badges", () => {
    const rich = { ...newProgress("bolt", TODAY), keys: 1000 };
    const bought = unlockCharacter(rich, "scout");
    expect(bought.ok).toBe(true);
    expect(bought.progress.keys).toBe(1000 - CHARACTERS.find((c) => c.id === "scout")!.cost);
    const badged = { ...newProgress("bolt", TODAY), badges: ["b1", "b2", "b3", "b4"] };
    const champ = unlockCharacter(badged, "champion");
    expect(champ.ok).toBe(true);
    expect(champ.progress.badges).toHaveLength(4);
  });
  it("never asks for more badges than exist", () => {
    for (const c of CHARACTERS.filter((x) => x.currency === "badges")) {
      expect(c.cost).toBeLessThanOrEqual(BADGES.length);
    }
  });
});

describe("leagues", () => {
  it("labels practice bots and always includes the player", () => {
    const board = buildLeagueBoard({
      leagueIndex: 0,
      weekKey: "2026-11-02",
      fraction: 0.5,
      me: { name: "Me", avatar: "", xp: 50 },
      family: [{ name: "Sib", avatar: "", xp: 10 }],
    });
    expect(board).toHaveLength(18);
    expect(board.filter((e) => e.isMe)).toHaveLength(1);
    expect(board.filter((e) => e.isFamily)).toHaveLength(1);
    expect(board.filter((e) => !e.isMe && !e.isFamily).every((e) => e.isBot)).toBe(true);
  });

  it("promotes a strong week and demotes an empty one, but never below Bronze", () => {
    const lastWeek = "2026-10-26";
    const strong: KidProgress = {
      ...newProgress("bolt", lastWeek),
      league: { index: 3, weekKey: lastWeek },
      activity: [{ date: "2026-10-28", kind: "lesson", correct: 3, total: 3, passed: true, perfect: true, xp: 5000, seconds: 60, phishCorrect: 0 }],
    };
    expect(settleLeague(strong, TODAY).progress.league.index).toBe(4);

    const idle: KidProgress = { ...newProgress("bolt", lastWeek), league: { index: 3, weekKey: lastWeek } };
    expect(settleLeague(idle, TODAY).progress.league.index).toBe(2);

    const bronze: KidProgress = { ...newProgress("bolt", lastWeek), league: { index: 0, weekKey: lastWeek } };
    expect(settleLeague(bronze, TODAY).progress.league.index).toBe(0);

    const top: KidProgress = { ...strong, league: { index: LEAGUES.length - 1, weekKey: lastWeek } };
    expect(settleLeague(top, TODAY).progress.league.index).toBe(LEAGUES.length - 1);
  });

  it("does nothing mid-week", () => {
    const p = newProgress("bolt", TODAY);
    expect(settleLeague(p, TODAY).changed).toBe(false);
  });
});

describe("agent names", () => {
  it("are generated words plus a number, never typed in", () => {
    for (let i = 1; i < 50; i++) expect(generateUsername(seededRandom(i * 7919))).toMatch(/^[A-Z][a-z]+[A-Z][a-z]+\d{2}$/);
  });
});
