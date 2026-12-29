/**
 * The V.I.P subscription: what it costs, who has it, and what it gives.
 *
 * There is no checkout yet, so nothing in the app can start a plan except the switch
 * on the local dev server (components/shop/Vip.tsx). When payments exist, a server
 * has to say who paid: a plan saved on the device proves nothing.
 *
 * A plan covers agents on this device. Pure functions, covered by vip.test.ts.
 */
import { CHARACTERS } from "./gameData";
import type { Family } from "./storage";

export type VipPlanId = "solo" | "family";

export interface VipPlan {
  plan: VipPlanId;
  /** Ids of the agents (kids) who have V.I.P. */
  members: string[];
  /** The day it started. */
  since: string;
}

/** `seats` counts everyone: the family plan is you and 5 other people. */
export const VIP_PLANS: Record<VipPlanId, { name: string; price: string; seats: number }> = {
  solo: { name: "V.I.P", price: "$5", seats: 1 },
  family: { name: "V.I.P Family", price: "$10", seats: 6 },
};

/** Extra XP for every right answer in lessons, boss battles, Review and Smart Practice. */
export const VIP_XP = 2;

export const VIP_HERO = CHARACTERS.find((c) => c.vip)!;

export const isVip = (family: Family | null, kidId: string) => !!family?.vip?.members.includes(kidId);

/** Give or take a place. A full plan stays as it is, except V.I.P for one, which moves to the new agent. */
export function setMember(vip: VipPlan, kidId: string, on: boolean): VipPlan {
  const others = vip.members.filter((id) => id !== kidId);
  if (!on) return { ...vip, members: others };
  if (vip.members.includes(kidId)) return vip;
  const { seats } = VIP_PLANS[vip.plan];
  if (seats === 1) return { ...vip, members: [kidId] };
  return others.length < seats ? { ...vip, members: [...others, kidId] } : vip;
}

/** Save a plan (or none). Agents who lose V.I.P swap its hero for a starter. */
export function withVip(family: Family, vip: VipPlan | undefined): Family {
  const next: Family = { ...family, vip };
  return {
    ...next,
    kids: family.kids.map((k) =>
      k.progress.selectedCharacter === VIP_HERO.id && !isVip(next, k.id)
        ? { ...k, progress: { ...k.progress, selectedCharacter: CHARACTERS[0].id } }
        : k,
    ),
  };
}
