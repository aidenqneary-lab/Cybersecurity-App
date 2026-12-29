/** The V.I.P card in the parent dashboard: what it is, or who has it. */
import { useGame } from "@/contexts/GameContext";
import { VIP_HERO, VIP_PLANS } from "@/lib/vip";
import { Seats } from "./Seats";
import { VipBadge } from "./VipBadge";

export function VipSettings() {
  const { family, setVip } = useGame();
  const vip = family?.vip;
  const { solo, family: group } = VIP_PLANS;

  if (!vip)
    return (
      <div className="flex items-center gap-3 rounded-3xl bg-[linear-gradient(135deg,#2c2338,#0b1022)] p-4 text-white">
        <img src={VIP_HERO.img} alt="" className="size-24 shrink-0 object-contain" />
        <div>
          <VipBadge />
          <p className="mt-1 font-display text-lg font-extrabold leading-tight">
            {solo.price} a month, or {group.price} for up to {group.seats} people
          </p>
          <p className="mt-1 text-[14px] font-bold leading-snug text-white/85">
            Bonus XP, practice picked for each agent and live stats. It isn't open yet. When it is, only a grown-up can start it.
          </p>
        </div>
      </div>
    );

  const plan = VIP_PLANS[vip.plan];
  return (
    <div className="card-chunky p-4">
      <h2 className="flex items-center gap-2 font-display font-extrabold text-[#15294d]">
        <VipBadge /> {plan.seats === 1 ? "Who has it" : "Your family's places"}
      </h2>
      <p className="mb-3 mt-1 text-[14px] font-bold text-[#5b6b85]">
        {plan.price} a month.{" "}
        {plan.seats === 1 ? "One agent at a time." : `Up to ${plan.seats} agents, and you can swap them any time. For now they all play on this device.`}
      </p>
      <Seats vip={vip} kids={family.kids} onChange={setVip} />
    </div>
  );
}
