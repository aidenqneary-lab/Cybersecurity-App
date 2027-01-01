/** A player's profile as everyone else sees it, drawn from their card (lib/playerCard.ts). */
import { type ReactNode } from "react";
import { BarChart3, Building2, Crosshair, Flame, Lock, Shield, Star } from "lucide-react";
import { HeroPhoto } from "@/components/society/HeroPhoto";
import { ASSETS, BADGES, LEAGUES, WORLDS, WORLD_THEMES, levelFromXp } from "@/lib/gameData";
import type { Podiums } from "@/lib/gameRules";
import { ordinal } from "@/lib/leagueClimb";
import { SECRET_PAGES, cardBanner, cardHero, cardStreak, type PageId, type PlayerCard } from "@/lib/playerCard";
import { MEDALS } from "@/components/cyber/LeagueRow";

const PAGE_LOOK: Record<PageId, { icon: ReactNode; bg: string }> = {
  streak: { icon: <Flame size={20} className="fill-[#ffe25a] text-[#ffe25a]" />, bg: "#f2541b" },
  rank: { icon: <Building2 size={20} className="text-[#78e3ff]" />, bg: "#06304a" },
  shadow: { icon: <Shield size={20} className="fill-[#ffd45e] text-[#ffd45e]" />, bg: "#1b2140" },
  practice: { icon: <Crosshair size={20} strokeWidth={2.8} className="text-white" />, bg: "#7a4be0" },
  stats: { icon: <BarChart3 size={20} strokeWidth={3} className="text-[#ffd45e]" />, bg: "#1b2140" },
};

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-[18px] font-extrabold text-[#15294d]">{title}</h2>
        {note && <p className="shrink-0 text-[13px] font-extrabold text-[#5b6b85]">{note}</p>}
      </div>
      <div className="mt-2">{children}</div>
    </section>
  );
}

/** How many weeks a player finished 1st, 2nd and 3rd, and all of them together. */
export function Top3Card({ podiums }: { podiums: Podiums }) {
  const total = podiums[0] + podiums[1] + podiums[2];
  return (
    <div className="card-chunky flex items-center gap-4 p-4">
      <p className="shrink-0 text-center">
        <span className="block font-display text-[32px] font-extrabold leading-none tabular-nums text-[#15294d]">{total}</span>
        <span className="mt-1 block text-[12px] font-bold text-[#5b6b85]">{total === 1 ? "top 3 finish" : "top 3 finishes"}</span>
      </p>
      <ul className="flex flex-1 justify-around border-l-2 border-[#e9eff1] pl-3">
        {podiums.map((n, i) => (
          <li key={i} className="flex flex-col items-center">
            <img src={MEDALS[i]} alt={ordinal(i + 1)} className={`h-[38px] w-8 ${n ? "" : "opacity-35 grayscale"}`} />
            <span className="mt-1 font-display text-[16px] font-extrabold leading-none tabular-nums text-[#15294d]">{n}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PlayerProfile({ agent, card, today, top, action }: { agent: string; card: PlayerCard; today: string; top?: ReactNode; action?: ReactNode }) {
  const { level } = levelFromXp(card.xp);
  const streak = cardStreak(card, today);
  const banner = cardBanner(card);
  const league = LEAGUES[card.league];
  const badges = BADGES.filter((b) => card.badges.includes(b.id));
  const started = WORLDS.filter((w) => card.modules[w.id]);
  const ahead = WORLDS.length - started.length;
  const finished = WORLDS.filter((w) => card.modules[w.id] === w.lessons.length).length;
  return (
    <div className="pb-8">
      <div className="relative">
        <div className="h-32 bg-cover bg-center" style={{ backgroundImage: `url(${banner?.img ?? ASSETS.bgTech})` }} />
        {!banner && <div className="absolute inset-0 h-32 bg-gradient-to-b from-[#17b8c9]/30 to-[#f4fafb]" />}
        {top}
        <HeroPhoto src={cardHero(card).img} size={96} edge="#ffffff" ring={card.ring} className="!absolute -bottom-10 left-1/2 -translate-x-1/2" />
      </div>

      <div className={`px-5 text-center ${card.ring ? "pt-16" : "pt-12"}`}>
        <h1 className="break-words font-display text-2xl font-extrabold text-[#15294d]">{agent}</h1>
        <p className="text-[15px] font-bold text-[#5b6b85]">
          {card.title} • Level {level}
        </p>
        {action && <div className="mt-3">{action}</div>}
      </div>

      <div className="mt-5 space-y-6 px-5 text-left">
        <div className="grid grid-cols-3 gap-2">
          <Stat icon={<Flame size={22} className={streak ? "fill-[#ff8a00] text-[#ff8a00]" : "text-[#8a98ab]"} />} value={streak} label="Day streak" />
          <Stat icon={<Flame size={22} className="text-[#ff7a59]" />} value={card.streak.best} label="Best streak" />
          <Stat icon={<Star size={22} className="fill-[#ffc93c] text-[#ffc93c]" />} value={card.xp.toLocaleString("en-US")} label="XP" />
        </div>

        <Section title="Shield Leagues">
          <Top3Card podiums={card.podiums} />
          <p className="mt-2 flex items-center gap-2 text-[14px] font-bold text-[#3c4a63]">
            <img src={league.logo} alt="" className="size-8 object-contain mix-blend-multiply" /> Now in {league.name}
          </p>
        </Section>

        <Section title="Badges" note={`${badges.length} of ${BADGES.length}`}>
          {badges.length ? (
            <ul className="grid grid-cols-4 gap-x-2 gap-y-3">
              {badges.map((b) => (
                <li key={b.id} className="text-center">
                  <span className="mx-auto grid size-14 place-items-center rounded-2xl border-2 border-[#ffe09e] bg-[#fff4d6] text-2xl">
                    {b.img ? <img src={b.img} alt="" className="size-11 object-contain" /> : b.icon}
                  </span>
                  <span className="mt-1 block text-[12px] font-bold leading-tight text-[#3c4a63]">{b.name}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[14px] font-bold text-[#5b6b85]">No badges yet.</p>
          )}
        </Section>

        <Section title="Module progress" note={`${finished} of ${WORLDS.length} finished`}>
          <ul className="card-chunky divide-y-2 divide-[#eef3f5] px-4">
            {started.map((w) => {
              const done = card.modules[w.id];
              return (
                <li key={w.id} className="py-3">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-display text-[15px] font-extrabold leading-tight text-[#15294d]">{w.name}</span>
                    <span className="shrink-0 text-[13px] font-extrabold tabular-nums text-[#5b6b85]">
                      {done === w.lessons.length ? "Done ✓" : `${done} / ${w.lessons.length}`}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[#e6edf0]">
                    <div className="h-full rounded-full" style={{ width: `${(done / w.lessons.length) * 100}%`, background: WORLD_THEMES[w.theme].accent }} />
                  </div>
                </li>
              );
            })}
            {ahead > 0 && (
              <li className="py-3 text-[14px] font-bold text-[#5b6b85]">
                {started.length ? `${ahead} more ${ahead === 1 ? "module" : "modules"} to start` : "No modules started yet."}
              </li>
            )}
          </ul>
        </Section>

        <Section title="Pages unlocked" note={`${card.pages.length} of ${SECRET_PAGES.length}`}>
          <ul className="card-chunky divide-y-2 divide-[#eef3f5] px-4">
            {SECRET_PAGES.map((s) => {
              const open = card.pages.includes(s.id);
              return (
                <li key={s.id} className="flex items-center gap-3 py-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl" style={{ background: open ? PAGE_LOOK[s.id].bg : "#eef3f5" }}>
                    {open ? PAGE_LOOK[s.id].icon : <Lock size={17} className="text-[#8a98ab]" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block font-display text-[15px] font-extrabold leading-tight ${open ? "text-[#15294d]" : "text-[#5b6b85]"}`}>{s.name}</span>
                    <span className="block text-[13px] font-bold text-[#5b6b85]">{open ? "Unlocked" : s.how}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </Section>
      </div>
    </div>
  );
}

function Stat({ icon, value, label }: { icon: ReactNode; value: ReactNode; label: string }) {
  return (
    <div className="card-chunky flex flex-col items-center py-3">
      {icon}
      <p className="mt-1 font-display text-[18px] font-extrabold leading-none tabular-nums text-[#15294d]">{value}</p>
      <p className="mt-0.5 text-[12px] font-bold text-[#5b6b85]">{label}</p>
    </div>
  );
}
