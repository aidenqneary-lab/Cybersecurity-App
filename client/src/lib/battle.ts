/**
 * Boss battle rules. Pure functions, no React: the battle screen (BossBattle.tsx)
 * keeps a BattleState and plays the animations for each change.
 *
 * - A right answer hits the boss and adds one charge.
 * - Charge powers the player up: a Fireball at 3 in a row, a Lightning Storm at 5.
 *   Using it spends all the charge. A wrong answer loses it, so holding out for
 *   lightning is a gamble.
 * - A wrong answer lets the boss break a shield. Lose all three and it wins.
 * - Below a third of its health the boss is enraged: its attacks also heal it.
 */
import type { Difficulty } from "./gameData";

export const SHIELDS = 3;
export const HIT_DAMAGE = 10;
export const RAGE_HEAL = 10;
export const FIRE_CHARGE = 3;
export const LIGHTNING_CHARGE = 5;
export const POWER_DAMAGE = { fire: 20, lightning: 40 } as const;

/** Tougher worlds have tougher bosses. */
export const BOSS_HEALTH: Record<Difficulty, number> = {
  rookie: 120,
  agent: 130,
  specialist: 140,
  expert: 150,
  master: 160,
};

export type Power = keyof typeof POWER_DAMAGE;

export interface BattleState {
  health: number;
  maxHealth: number;
  shields: number;
  /** Right answers in a row since the last power-up or mistake, up to LIGHTNING_CHARGE. */
  charge: number;
}

export function newBattle(difficulty: Difficulty): BattleState {
  const maxHealth = BOSS_HEALTH[difficulty];
  return { health: maxHealth, maxHealth, shields: SHIELDS, charge: 0 };
}

export function isEnraged(b: BattleState) {
  return b.health > 0 && b.health <= b.maxHealth / 3;
}

/** How beaten up the boss looks: 0 fresh, 1 under two thirds, 2 enraged. */
export function damageStage(b: BattleState): 0 | 1 | 2 {
  if (b.health <= b.maxHealth / 3) return 2;
  return b.health <= (b.maxHealth * 2) / 3 ? 1 : 0;
}

export function readyPower(b: BattleState): Power | null {
  if (b.charge >= LIGHTNING_CHARGE) return "lightning";
  return b.charge >= FIRE_CHARGE ? "fire" : null;
}

export function battleResult(b: BattleState): "won" | "lost" | null {
  if (b.health <= 0) return "won";
  return b.shields <= 0 ? "lost" : null;
}

export function answerInBattle(b: BattleState, correct: boolean): BattleState {
  if (battleResult(b)) return b;
  if (correct) {
    return { ...b, health: Math.max(0, b.health - HIT_DAMAGE), charge: Math.min(LIGHTNING_CHARGE, b.charge + 1) };
  }
  const heal = isEnraged(b) ? RAGE_HEAL : 0;
  return { ...b, health: Math.min(b.maxHealth, b.health + heal), shields: b.shields - 1, charge: 0 };
}

export function firePower(b: BattleState): BattleState {
  const power = readyPower(b);
  if (!power || battleResult(b)) return b;
  return { ...b, health: Math.max(0, b.health - POWER_DAMAGE[power]), charge: 0 };
}
