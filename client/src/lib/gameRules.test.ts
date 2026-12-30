import { describe, expect, it } from "vitest";
import { BADGES, CHARACTERS, COLLECTIBLES, KITS, LEAGUES, WORLDS, isStarter, kitHeroes, type ChoiceQuestion, type SortQuestion } from "./gameData";
import {
  FIRST_PASS_KEYS,
  FREEZE_COST,
  MAX_FREEZES,
  PERFECT_BONUS_KEYS,
  addDays,
  applyLessonResult,
  applyReviewResult,
  applySkipResult,
  BOSS_QUESTION_COUNT,
  RECHARGE_QUESTION_COUNT,
  SKIP_TEST_SIZE,
  isWorldComplete,
  lessonPath,
  normalizeAnswer,
  prepareSkipTest,
  buildLeagueBoard,
  buyFreeze,
  claimMission,
  daysBetween,
  displayStreak,
  generateUsername,
  heroRequirements,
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
  streakGoals,
  streakLevel,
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

  it("shuffles answers but keeps the right one marked", () => {
    const source = lesson("t1").quiz[0] as ChoiceQuestion;
    for (let seed = 1; seed < 20; seed++) {
      const q = prepareQuestion("t1", 0, seededRandom(seed * 7919))!;
      if (q.type !== "choice") throw new Error("expected a choice question");
      expect(q.options[q.answer]).toBe(source.options[source.answer]);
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
    expect(qs.length).toBeGreaterThan(boss.quiz.length);
    expect(new Set(qs.map((q) => q.q)).size).toBe(qs.length);
    expect(qs.filter((q) => q.lessonId === "t5")).toHaveLength(boss.quiz.length);
    expect(qs.some((q) => q.lessonId !== "t5")).toBe(true);
  });

  it("mixes questions from earlier worlds into later bosses", () => {
    const boss = lesson("nb");
    const own = new Set(world("network-city").lessons.map((l) => l.id));
    for (let seed = 1; seed < 6; seed++) {
      const qs = prepareQuiz(world("network-city"), boss, seededRandom(seed * 31));
      expect(qs).toHaveLength(BOSS_QUESTION_COUNT);
      expect(qs.filter((q) => !own.has(q.lessonId))).toHaveLength(2);
    }
    const finale = prepareQuiz(world("future-frontier"), lesson("fb"), seededRandom(3));
    const frontier = new Set(world("future-frontier").lessons.map((l) => l.id));
    expect(finale.filter((q) => !frontier.has(q.lessonId)).length).toBe(4);
  });

  it("fills a Recharge Station with questions from earlier lessons in the world", () => {
    const qs = prepareQuiz(world("spy-hq"), lesson("sr"), seededRandom(11));
    expect(qs).toHaveLength(RECHARGE_QUESTION_COUNT);
    const before = new Set(["sr", "s1", "s2", "s3"]);
    for (const q of qs) expect(before.has(q.lessonId)).toBe(true);
    expect(qs.some((q) => q.lessonId !== "sr")).toBe(true);
  });

  it("builds a skip test from the chosen world plus a little from earlier ones", () => {
    const qs = prepareSkipTest(world("cipher-citadel"), seededRandom(5));
    expect(qs).toHaveLength(SKIP_TEST_SIZE);
    expect(new Set(qs.map((q) => `${q.lessonId}:${q.qIndex}`)).size).toBe(qs.length);
    const here = new Set(world("cipher-citadel").lessons.map((l) => l.id));
    expect(qs.filter((q) => !here.has(q.lessonId)).length).toBe(2);
    expect(prepareSkipTest(world("tech-town"), seededRandom(5)).every((q) => q.lessonId.startsWith("t"))).toBe(true);
  });

  it("forgives capitals, spaces and punctuation in typed answers", () => {
    expect(normalizeAnswer("  Cat Flag.TXT ")).toBe("catflagtxt");
    expect(normalizeAnswer("S-P-Y!")).toBe("spy");
  });

  it("prepares every question in the curriculum", () => {
    for (const l of WORLDS.flatMap((w) => w.lessons)) {
      l.quiz.forEach((_, i) => expect(prepareQuestion(l.id, i, seededRandom(i + 1)), `${l.id}:${i}`).toBeTruthy());
    }
  });
});

describe("curriculum", () => {
  const all = WORLDS.flatMap((w) => w.lessons);

  it("has 12 worlds that get harder as you go", () => {
    const order = ["rookie", "agent", "specialist", "expert", "master"];
    expect(WORLDS).toHaveLength(12);
    for (let i = 1; i < WORLDS.length; i++) {
      expect(order.indexOf(WORLDS[i].difficulty)).toBeGreaterThanOrEqual(order.indexOf(WORLDS[i - 1].difficulty));
    }
  });

  it("has no placeholder text", () => {
    const text = JSON.stringify(WORLDS).replace(/"placeholder":/g, "");
    expect(text).not.toMatch(/placeholder|lorem ipsum|\(correct\)|\bTODO\b/i);
  });

  it("uses unique lesson ids", () => {
    expect(new Set(all.map((l) => l.id)).size).toBe(all.length);
  });

  it("gives every world a Recharge Station and ends it with a boss", () => {
    for (const w of WORLDS) {
      expect(w.lessons.at(-1)!.kind, w.id).toBe("boss");
      expect(w.lessons.filter((l) => l.kind === "boss"), w.id).toHaveLength(1);
      expect(w.lessons.some((l) => l.kind === "review"), w.id).toBe(true);
      expect(w.lessons.filter((l) => l.kind === "lesson").length, w.id).toBeGreaterThanOrEqual(4);
      expect(w.summary.length && w.talkAbout.length && w.ages.length, w.id).toBeTruthy();
    }
  });

  it("chains each world to the previous world's boss", () => {
    expect(WORLDS[0].unlockAfter).toBeUndefined();
    for (let i = 1; i < WORLDS.length; i++) expect(WORLDS[i].unlockAfter).toBe(WORLDS[i - 1].lessons.at(-1)!.id);
  });

  it("has well-formed lessons and questions", () => {
    for (const l of all) {
      const where = l.id;
      if (l.kind === "lesson") {
        expect(l.cards.length, where).toBeGreaterThanOrEqual(3);
        expect(l.quiz.length, where).toBeGreaterThanOrEqual(3);
      } else expect(l.quiz.length, where).toBeGreaterThanOrEqual(1);
      for (const c of l.cards) expect(c.heading && c.body && c.emoji, where).toBeTruthy();
      l.quiz.forEach((q, i) => {
        const at = `${where}:${i}`;
        expect(q.explain.length, at).toBeGreaterThan(10);
        switch (q.type) {
          case "sort":
            expect(q.bins, at).toHaveLength(2);
            expect(q.items.some((x) => x.bin === 0) && q.items.some((x) => x.bin === 1), at).toBe(true);
            break;
          case "spot":
            expect(q.parts.some((x) => x.flag), at).toBe(true);
            expect(q.parts.some((x) => !x.flag), at).toBe(true);
            break;
          case "order":
            expect(q.steps.length, at).toBeGreaterThanOrEqual(3);
            expect(new Set(q.steps).size, at).toBe(q.steps.length);
            break;
          case "match":
            expect(q.pairs.length, at).toBeGreaterThanOrEqual(3);
            expect(new Set(q.pairs.map((x) => x.right)).size, at).toBe(q.pairs.length);
            break;
          case "input":
            expect(q.accept.length, at).toBeGreaterThan(0);
            for (const a of q.accept) expect(normalizeAnswer(a).length, at).toBeGreaterThan(0);
            break;
          default:
            expect(q.answer, at).toBeGreaterThanOrEqual(0);
            expect(q.answer, at).toBeLessThan(q.options.length);
            expect(new Set(q.options).size, at).toBe(q.options.length);
        }
      });
    }
  });

  it("opens lessons with cards on the card screen and the rest on the quiz", () => {
    expect(lessonPath(world("tech-town"), lesson("t1"))).toBe("/lesson/tech-town/t1");
    expect(lessonPath(world("tech-town"), lesson("t5"))).toBe("/quiz/tech-town/t5");
    const noCards = all.find((l) => !l.cards.length);
    if (noCards) {
      const w = WORLDS.find((x) => x.lessons.includes(noCards))!;
      expect(lessonPath(w, noCards)).toBe(`/quiz/${w.id}/${noCards.id}`);
    }
  });
});

describe("testing out", () => {
  const skip = (p: KidProgress, worldId: string, wrong: number) => {
    const qs = prepareSkipTest(world(worldId), seededRandom(9));
    const results: AnswerResult[] = qs.map((q, i) => ({
      key: `${q.lessonId}:${q.qIndex}`,
      lessonId: q.lessonId,
      qIndex: q.qIndex,
      correct: i >= wrong,
    }));
    return applySkipResult(p, { world: world(worldId), answers: results, total: qs.length, seconds: 120, today: TODAY });
  };

  it("passes with up to 2 mistakes and unlocks everything up to that world", () => {
    const { progress, outcome } = skip(newProgress("bolt", TODAY), "friendship-harbor", 2);
    expect(outcome.passed).toBe(true);
    for (const id of ["tech-town", "spy-hq", "friendship-harbor"]) expect(isWorldComplete(world(id), progress)).toBe(true);
    expect(isWorldUnlocked(world("gadget-garage"), progress)).toBe(true);
    expect(isWorldUnlocked(world("mirror-maze"), progress)).toBe(false);
    expect(outcome.credited).toBe(
      ["tech-town", "spy-hq", "friendship-harbor"].reduce((n, id) => n + world(id).lessons.length, 0),
    );
    expect(progress.lessons.t1.testedOut).toBe(true);
    expect(progress.collectibles).toEqual(expect.arrayContaining(["col1", "col3"]));
    expect(progress.badges).toContain("b18");
    expect(progress.mistakes).toHaveLength(2);
  });

  it("fails on a third mistake and changes no lessons", () => {
    const start = newProgress("bolt", TODAY);
    const { progress, outcome } = skip(start, "spy-hq", 3);
    expect(outcome.passed).toBe(false);
    expect(outcome.xp).toBe(0);
    expect(progress.lessons).toEqual(start.lessons);
    expect(isWorldUnlocked(world("friendship-harbor"), progress)).toBe(false);
  });

  it("does not re-credit lessons you already passed", () => {
    const p = passThrough("t5");
    const { progress, outcome } = skip(p, "spy-hq", 0);
    expect(outcome.credited).toBe(world("spy-hq").lessons.length);
    expect(progress.lessons.t1.testedOut).toBeUndefined();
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

  it("lets the battle decide whether a boss is beaten", () => {
    const p = passThrough("t4");
    const input = { lesson: lesson("t5"), answers: answers("t5", 2), seconds: 60, today: TODAY };
    const lost = applyLessonResult(p, { ...input, won: false });
    expect(lost.outcome).toMatchObject({ passed: false, xp: 0, keys: 0 });
    expect(lost.progress.lessons.t5.passed).toBe(false);
    const won = applyLessonResult(lost.progress, { ...input, won: true });
    expect(won.outcome).toMatchObject({ passed: true, perfect: false, collectible: "col1" });
  });

  it("keeps the best battle score even when battles have different lengths", () => {
    const run = (p: KidProgress, right: number, total: number) =>
      applyLessonResult(p, {
        lesson: lesson("t5"),
        answers: Array.from({ length: total }, (_, i) => ({ key: `t5:${i}`, lessonId: "t5", qIndex: i, correct: i < right })),
        seconds: 60,
        today: TODAY,
        won: true,
      }).progress;
    const p = run(run(passThrough("t4"), 8, 9), 9, 11);
    expect(p.lessons.t5).toMatchObject({ bestCorrect: 8, total: 9 });
  });

  it("counts right and wrong answers per question", () => {
    let p = play(newProgress("bolt", TODAY), "t1", 1).progress;
    p = play(p, "t1", 3).progress;
    expect(p.questions?.["t1:0"]).toEqual({ right: 2, wrong: 0, last: TODAY });
    expect(p.questions?.["t1:1"]).toEqual({ right: 1, wrong: 1, last: TODAY });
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
    for (let i = 0; i < MAX_FREEZES; i++) p = buyFreeze(p, TODAY).progress;
    expect(p.streak.freezes).toBe(MAX_FREEZES);
    expect(buyFreeze(p, TODAY).ok).toBe(false);
    expect(buyFreeze({ ...newProgress("bolt", TODAY), keys: FREEZE_COST - 1 }, TODAY).ok).toBe(false);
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
  const fresh = () => newProgress("bolt", TODAY);
  const hero = (id: string) => CHARACTERS.find((c) => c.id === id)!;

  it("spends keys but only checks everything else", () => {
    const bought = unlockCharacter({ ...fresh(), keys: 1000 }, "scout");
    expect(bought.ok).toBe(true);
    expect(bought.progress.keys).toBe(1000 - hero("scout").unlock!.keys!);
    expect(bought.progress.selectedCharacter).toBe("scout");
    const champ = unlockCharacter({ ...fresh(), badges: ["b1", "b2", "b3", "b4"] }, "champion");
    expect(champ.ok).toBe(true);
    expect(champ.progress.badges).toHaveLength(4);
  });
  it("needs every requirement, and takes nothing until all are met", () => {
    const { keys, level } = hero("combo").unlock!;
    const rich = { ...fresh(), keys: keys! };
    const tooEarly = unlockCharacter(rich, "combo");
    expect(tooEarly).toMatchObject({ ok: false, reason: `You need to reach Level ${level}!` });
    expect(tooEarly.progress).toBe(rich);
    const ready = unlockCharacter({ ...rich, xp: (level! - 1) * 100 }, "combo");
    expect(ready.ok).toBe(true);
    expect(ready.progress.keys).toBe(0);
  });
  it("checks each collectible, and the best streak rather than today's", () => {
    const p = { ...fresh(), keys: 1000, collectibles: ["col1", "col2", "col3"] };
    expect(unlockCharacter(p, "halo").reason).toContain("Guardian Bot");
    const all = unlockCharacter({ ...p, collectibles: [...p.collectibles, "col4"] }, "halo");
    expect(all.ok).toBe(true);
    expect(all.progress.collectibles).toHaveLength(4);
    expect(unlockCharacter({ ...p, streak: { ...p.streak, count: 1, best: 3 } }, "trace").ok).toBe(true);
  });
  it("equips a hero you own without charging again", () => {
    const p = { ...fresh(), keys: 60, ownedCharacters: ["bolt", "scout"] };
    expect(unlockCharacter(p, "scout").progress).toMatchObject({ keys: 60, selectedCharacter: "scout" });
  });
  it("only asks for things a player can reach", () => {
    const lessonXp = WORLDS.flatMap((w) => w.lessons).reduce((n, l) => n + l.xp, 0);
    const top = {
      ...fresh(),
      xp: lessonXp,
      keys: 2500,
      badges: BADGES.map((b) => b.id),
      collectibles: COLLECTIBLES.map((c) => c.id),
      streak: { count: 14, best: 14, lastDate: TODAY, freezes: 0 },
    };
    // Streak heroes ask for far longer streaks on purpose (dayStreak.test.ts).
    // Zenith needs level 100 on purpose too (rankSociety.test.ts), well past the last lesson.
    for (const c of CHARACTERS.filter((c) => c.rarity !== "streak" && c.rarity !== "ranker")) {
      expect(heroRequirements(top, c).filter((r) => !r.met), c.id).toEqual([]);
      expect(heroRequirements(top, c).filter((r) => r.kind === "collectible"), c.id).toHaveLength(c.unlock?.collectibles?.length ?? 0);
    }
  });
  it("keeps a kit's heroes in the kit: three Exclusives that keys can't unlock", () => {
    for (const kit of KITS) {
      const heroes = kitHeroes(kit.id);
      expect(heroes.map((c) => c.rarity)).toEqual(["exclusive", "exclusive", "exclusive"]);
      for (const c of heroes) {
        const p = { ...fresh(), keys: 5000 };
        const r = unlockCharacter(p, c.id);
        expect(r).toMatchObject({ ok: false, reason: `${c.name} comes in the ${kit.name}.` });
        expect(r.progress).toBe(p);
      }
    }
    expect(CHARACTERS.filter((c) => c.rarity === "exclusive" && !c.kit)).toEqual([]);
  });
  it("has limited heroes only between their dates: Beta free, the others over 2,000 keys", () => {
    const limited = CHARACTERS.filter((c) => c.limited);
    expect(limited.map((c) => [c.id, c.unlock?.keys])).toEqual([["beta", undefined], ["pixelpal", 2200], ["prism", 2500]]);
    for (const c of limited) {
      const from = Date.parse(c.limited!.from);
      const until = Date.parse(c.limited!.until);
      expect(until).toBeGreaterThan(from);
      const p = { ...fresh(), keys: 3000 };
      expect(p.ownedCharacters).not.toContain(c.id);
      for (const now of [from - 1, until + 1]) {
        const r = unlockCharacter(p, c.id, now);
        expect(r.ok).toBe(false);
        expect(r.progress).toBe(p);
      }
      const got = unlockCharacter(p, c.id, until);
      expect(got.ok).toBe(true);
      expect(got.progress.keys).toBe(3000 - (c.unlock?.keys ?? 0));
      // Once it's yours, it stays yours.
      expect(unlockCharacter(got.progress, c.id, until + 1).ok).toBe(true);
    }
    expect(unlockCharacter(fresh(), "beta", Date.parse(hero("beta").limited!.from)).ok).toBe(true);
    expect(unlockCharacter(fresh(), "prism", Date.parse(hero("prism").limited!.from)).reason).toBe("You need 2,500 more Cyber Keys!");
  });
  it("never gives kit heroes away as starters", () => {
    expect(CHARACTERS.filter(isStarter).map((c) => c.id)).toEqual(["bolt", "dash", "finn", "packs"]);
    for (const c of CHARACTERS.filter((c) => c.kit)) expect(KITS.map((k) => k.id)).toContain(c.kit);
  });
  it("has unique hero ids", () => {
    expect(new Set(CHARACTERS.map((c) => c.id)).size).toBe(CHARACTERS.length);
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

describe("quiz streak effects", () => {
  it("scale with the size of the module", () => {
    expect(streakGoals(3)).toEqual({ fire: 2, lightning: null });
    expect(streakGoals(6)).toEqual({ fire: 3, lightning: 5 });
    expect(streakGoals(8)).toEqual({ fire: 4, lightning: 6 });
    expect(streakGoals(10)).toEqual({ fire: 5, lightning: 8 });
  });

  it("go from nothing to fire to lightning", () => {
    expect([0, 3, 4, 5, 6, 8].map((n) => streakLevel(8, n))).toEqual(["none", "none", "fire", "fire", "lightning", "lightning"]);
    expect(streakLevel(3, 3)).toBe("fire");
  });
});
