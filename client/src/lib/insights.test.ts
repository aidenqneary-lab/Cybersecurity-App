import { describe, expect, it } from "vitest";
import { WORLDS } from "./gameData";
import { applyLessonResult, newProgress, recordFeedback, type AnswerResult } from "./gameRules";
import { buildTestCsv, lessonRatings, questionInsights } from "./insights";
import type { KidProfile } from "./storage";

const TODAY = "2026-11-04";
const t1 = WORLDS[0].lessons[0];

function kidAfter(name: string, rightCount: number): KidProfile {
  const answers: AnswerResult[] = t1.quiz.map((_, i) => ({ key: `t1:${i}`, lessonId: "t1", qIndex: i, correct: i < rightCount }));
  let progress = applyLessonResult(newProgress("bolt", TODAY), { lesson: t1, answers, seconds: 90, today: TODAY }).progress;
  progress = recordFeedback(progress, "t1", rightCount < 2 ? "confusing" : "fun", TODAY);
  return { id: name, username: name, createdAt: TODAY, progress };
}

describe("class insights", () => {
  const kids = [kidAfter("SwiftOtter11", 3), kidAfter("BravePanda22", 1)];

  it("ranks questions by how often they're answered right", () => {
    const qs = questionInsights(kids);
    expect(qs[0].pct).toBeLessThanOrEqual(qs[qs.length - 1].pct);
    expect(qs.find((q) => q.key === "t1:0")).toMatchObject({ right: 2, wrong: 0, pct: 100 });
    expect(qs.find((q) => q.key === "t1:2")).toMatchObject({ right: 1, wrong: 1, pct: 50 });
  });

  it("counts lesson ratings", () => {
    expect(lessonRatings(kids).get("t1")).toEqual({ fun: 1, ok: 0, confusing: 1 });
  });

  it("exports agent, lesson and question rows, with commas and quotes escaped", () => {
    const csv = buildTestCsv(kids, TODAY);
    const lines = csv.split("\n");
    expect(lines[0].startsWith("record,agent,")).toBe(true);
    expect(lines.filter((l) => l.startsWith("agent,"))).toHaveLength(2);
    expect(lines.filter((l) => l.startsWith("lesson,"))).toHaveLength(2);
    expect(lines.filter((l) => l.startsWith("question,"))).toHaveLength(6);
    // Question text contains commas and quotes, so it must be wrapped and doubled.
    expect(csv).toContain('"A game asks: ""What school do you go to?"" What should you do?"');
  });
});
