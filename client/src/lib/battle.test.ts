import { describe, expect, it } from "vitest";
import {
  HIT_DAMAGE,
  SHIELDS,
  answerInBattle,
  battleResult,
  damageStage,
  firePower,
  newBattle,
  readyPower,
  type BattleState,
} from "./battle";
import { WORLDS } from "./gameData";
import { prepareQuiz } from "./gameRules";

const answers = (b: BattleState, ...right: boolean[]) => right.reduce(answerInBattle, b);
const start = () => newBattle("rookie");

describe("boss battles", () => {
  it("hits the boss on a right answer and charges the power-up", () => {
    const b = answers(start(), true, true);
    expect(b).toMatchObject({ health: 100, shields: 3, charge: 2 });
    expect(readyPower(b)).toBeNull();
    expect(firePower(b)).toBe(b);
  });

  it("offers fire at 3 in a row and lightning at 5, and spends the charge", () => {
    const three = answers(start(), true, true, true);
    expect(readyPower(three)).toBe("fire");
    expect(firePower(three)).toMatchObject({ health: 70, charge: 0 });
    const five = answers(three, true, true);
    expect(readyPower(five)).toBe("lightning");
    expect(firePower(five)).toMatchObject({ health: 30, charge: 0 });
  });

  it("breaks a shield and loses the charge on a wrong answer", () => {
    expect(answers(start(), true, true, true, false)).toMatchObject({ health: 90, shields: 2, charge: 0 });
  });

  it("lets an enraged boss heal when it attacks", () => {
    const low = { ...start(), health: 40 };
    expect(damageStage(low)).toBe(2);
    expect(answerInBattle(low, false).health).toBe(50);
    expect(answerInBattle({ ...low, health: 50 }, false).health).toBe(50);
  });

  it("ends when the boss has no health or the player has no shields", () => {
    const lost = answers(start(), false, false, false);
    expect(battleResult(lost)).toBe("lost");
    expect(answerInBattle(lost, true)).toBe(lost);
    const won = answerInBattle({ ...start(), health: 10 }, true);
    expect(battleResult(won)).toBe("won");
    expect(answerInBattle(won, false)).toBe(won);
  });

  it("never runs out of questions, even with two mistakes, two heals and no power-ups", () => {
    for (const w of WORLDS) {
      const deck = prepareQuiz(w, w.lessons.at(-1)!).length;
      const b = newBattle(w.difficulty);
      expect(deck, w.id).toBeGreaterThanOrEqual(b.maxHealth / HIT_DAMAGE + 2 * (SHIELDS - 1));
    }
  });
});
