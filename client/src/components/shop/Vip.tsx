/**
 * The shop's Subscriptions section: V.I.P, for one agent or a family. Nothing can be
 * bought yet, so it only shows the plans and says a grown-up has to agree. On the local
 * dev server a switch at the bottom turns each plan on, to try the perks.
 */
import { useRef, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { BarChart3, Check, ChevronRight, Hourglass, ShieldCheck, Target, Users, VenetianMask, Zap } from "lucide-react";
import { ChunkyButton } from "@/components/cyber/UI";
import { Seats } from "@/components/vip/Seats";
import { VipBadge } from "@/components/vip/VipBadge";
import { usePlayer } from "@/contexts/GameContext";
import type { Character } from "@/lib/gameData";
import { VIP_HERO, VIP_PLANS, VIP_XP, type VipPlanId } from "@/lib/vip";
import { cn } from "@/lib/utils";
import { HeroOnStage, useNearScreen, type ShopArtHandle } from "./ShopArt";

const PLANS = Object.keys(VIP_PLANS) as VipPlanId[];
const OTHERS = VIP_PLANS.family.seats - 1;

const PERKS: { title: string; text: string; icon: ReactNode; bg: string; to?: string }[] = [
  {
    title: "Ace, the V.I.P hero",
    text: "Only V.I.P agents can train with Ace.",
    icon: <img src={VIP_HERO.img} alt="" className="size-11 object-contain" />,
    bg: "#fff3cf",
  },
  {
    title: `+${VIP_XP} XP for every right answer`,
    text: "In lessons, boss battles, Review and Smart Practice.",
    icon: <Zap size={24} strokeWidth={2.6} className="fill-[#ffc93c] text-[#b07700]" />,
    bg: "#fff3cf",
  },
  {
    title: "Smart Practice",
    text: "Questions picked just for you, from the topics you need most.",
    icon: <Target size={24} strokeWidth={2.6} className="text-[#6a3ad6]" />,
    bg: "#efe6ff",
    to: "/practice",
  },
  {
    title: "V.I.P Stats Review",
    text: "Watch your score as you answer, and see which topics are your strongest.",
    icon: <BarChart3 size={24} strokeWidth={2.6} className="text-[#0e8a98]" />,
    bg: "#dff6f9",
    to: "/stats",
  },
  {
    title: "Shadow Shield Society",
    text: "A vault only V.I.P agents can open, with its own banner, gifts and secret messages.",
    icon: <VenetianMask size={24} strokeWidth={2.6} className="text-white" />,
    bg: "#0b1022",
    to: "/societies/shadow",
  },
  {
    title: "No ads",
    text: "Just training, with nothing in the way.",
    icon: <ShieldCheck size={24} strokeWidth={2.6} className="text-[#5f8a14]" />,
    bg: "#eef8df",
  },
];

export function Vip({ onEquip }: { onEquip: (hero: Character) => void }) {
  const { family, kid, vip, progress } = usePlayer();
  const plan = family?.vip;
  const [picked, setPicked] = useState<VipPlanId>("solo");
  const art = useRef<ShopArtHandle>(null);
  const [box, near] = useNearScreen<HTMLDivElement>();

  return (
    <div className="text-[#15294d]">
      <div ref={box} data-rarity="vip" data-live={near} className="vip-front overflow-hidden rounded-3xl text-center text-white">
        <button
          onClick={() => art.current?.fire("poke")}
          aria-label="Make Ace dance"
          className="hero-dance block w-full outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#ffd45e]"
        >
          <HeroOnStage hero={VIP_HERO} live={near} artRef={art} className="mx-auto w-full max-w-[310px]" />
        </button>
        <div className="px-5 pb-5 pt-1">
          <h2 className="font-display text-[28px] font-extrabold leading-tight">{vip ? "You're a V.I.P!" : "Become a V.I.P"}</h2>
          <p className="mx-auto mt-0.5 max-w-[290px] text-balance text-[15px] font-bold leading-snug text-white/85">
            {vip ? "Ace and every perk below are yours." : "Train with Ace, earn more XP and practise what you need."}
          </p>
          {vip &&
            (progress.selectedCharacter === VIP_HERO.id ? (
              <p className="mt-4 flex items-center justify-center gap-2 text-[15px] font-extrabold text-[#ffd45e]">
                <Check size={18} strokeWidth={4} /> You're training with Ace
              </p>
            ) : (
              <ChunkyButton color="sun" className="mt-4 w-full max-w-[280px]" onClick={() => onEquip(VIP_HERO)}>
                Train with Ace
              </ChunkyButton>
            ))}
        </div>
      </div>

      {!vip && (
        <>
          <div role="radiogroup" aria-label="Plans" className="mt-4 grid grid-cols-2 gap-3">
            {PLANS.map((id) => {
              const p = VIP_PLANS[id];
              const on = picked === id;
              return (
                <button
                  key={id}
                  role="radio"
                  aria-checked={on}
                  onClick={() => setPicked(id)}
                  className={cn(
                    "relative rounded-3xl border-[3px] px-2 pb-4 pt-4 text-center outline-none transition-transform active:scale-[0.98] focus-visible:ring-4 focus-visible:ring-[#17b8c9]/50",
                    on ? "border-[#ffb81f] bg-[#fff8e1]" : "border-[#dce7ea] bg-white",
                  )}
                >
                  {on && (
                    <span className="absolute -right-2 -top-2 grid size-7 place-items-center rounded-full border-2 border-white bg-[#ffb81f] text-[#3a2000]">
                      <Check size={16} strokeWidth={4} />
                    </span>
                  )}
                  <span className="block font-display text-[17px] font-extrabold">{id === "solo" ? "Just me" : "Family"}</span>
                  <span className="mt-0.5 block font-display text-[34px] font-extrabold leading-none">{p.price}</span>
                  <span className="block text-[14px] font-bold text-[#5b6b85]">a month</span>
                  <span className="mt-2 block text-[14px] font-extrabold text-[#8a5a00]">{id === "solo" ? "1 agent" : `You + ${OTHERS} others`}</span>
                </button>
              );
            })}
          </div>
          <p className="mt-3 flex items-center gap-3 rounded-2xl bg-[#eef3f5] px-4 py-3 text-[15px] font-bold leading-snug">
            <Hourglass size={20} strokeWidth={2.6} className="shrink-0 text-[#0e8a98]" />
            {plan
              ? "Your family has V.I.P! Ask a grown-up to give you a place."
              : "V.I.P isn't open yet. When it is, you'll need a grown-up to say yes first."}
          </p>
        </>
      )}

      {vip && plan?.plan === "family" && (
        <section className="mt-6">
          <h2 className="font-display text-xl font-extrabold">Your family</h2>
          <p className="mb-3 text-[15px] font-bold text-[#5b6b85]">A grown-up can change who's here in the Parent Dashboard.</p>
          <Seats vip={plan} kids={family!.kids} youId={kid.id} />
        </section>
      )}

      <section className="mt-6">
        <h2 className="flex items-center gap-2 font-display text-xl font-extrabold">
          What you get <VipBadge />
        </h2>
        <ul className="mt-3 space-y-2.5">
          {!vip && picked === "family" && (
            <Perk
              title={`Pick up to ${OTHERS} other people`}
              text="Everyone you pick gets everything on this list."
              icon={<Users size={24} strokeWidth={2.6} className="text-[#8a5a00]" />}
              bg="#fff3cf"
            />
          )}
          {PERKS.map((p) => (
            <Perk key={p.title} {...p} to={vip ? p.to : undefined} />
          ))}
        </ul>
      </section>

      {import.meta.env.DEV && <DevSwitch />}
    </div>
  );
}

function Perk({ title, text, icon, bg, to }: (typeof PERKS)[number]) {
  const row = (
    <>
      <span className="grid size-13 shrink-0 place-items-center rounded-2xl" style={{ background: bg }}>
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-[17px] font-extrabold leading-tight">{title}</span>
        <span className="mt-0.5 block text-[14px] font-bold leading-snug text-[#5b6b85]">{text}</span>
      </span>
      {to && <ChevronRight size={22} strokeWidth={3} className="shrink-0 text-[#5b6b85]" />}
    </>
  );
  const look = "flex items-center gap-3 rounded-2xl border-2 border-[#e4eef0] bg-white p-2.5";
  return (
    <li>
      {to ? (
        <Link href={to} className={cn(look, "outline-none focus-visible:ring-4 focus-visible:ring-[#17b8c9]/50 active:translate-y-px")}>
          {row}
        </Link>
      ) : (
        <div className={look}>{row}</div>
      )}
    </li>
  );
}

/** Local dev server only: V.I.P on this device without paying, to try it out. */
function DevSwitch() {
  const { family, kid, setVip, today } = usePlayer();
  const now = family?.vip?.plan ?? "off";
  return (
    <div className="mt-6 rounded-2xl border-2 border-dashed border-[#c9d6dd] p-3">
      <p className="text-[13px] font-extrabold text-[#5b6b85]">Dev only: turn V.I.P on for {kid.username}</p>
      <div className="mt-2 flex gap-2">
        {(["off", ...PLANS] as const).map((id) => (
          <button
            key={id}
            aria-pressed={now === id}
            onClick={() => setVip(id === "off" ? undefined : { plan: id, members: [kid.id], since: today })}
            className={cn("min-h-11 flex-1 rounded-xl text-[14px] font-extrabold", now === id ? "bg-[#15294d] text-white" : "bg-[#eef3f5]")}
          >
            {id === "off" ? "Off" : id === "solo" ? "Just me" : "Family"}
          </button>
        ))}
      </div>
    </div>
  );
}
