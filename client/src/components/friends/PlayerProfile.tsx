/**
 * A player's profile: the hero at the top, then statistics, badges, modules and pages. Drawn
 * from their card (lib/playerCard.ts), so a player's own page shows what everyone else sees.
 */
import { useState, type ReactNode } from "react";
import { Link } from "wouter";
import { BarChart3, Building2, ChevronRight, Crosshair, Flame, Lock, Shield, Sparkle, Star } from "lucide-react";
import { MEDALS } from "@/components/cyber/LeagueRow";
import { HeroPhoto } from "@/components/society/HeroPhoto";
import { ASSETS, BADGES, LEAGUES, WORLDS, WORLD_THEMES, levelFromXp } from "@/lib/gameData";
import { SECRET_PAGES, cardBanner, cardHero, cardStreak, type PageId, type PlayerCard } from "@/lib/playerCard";
import { cn } from "@/lib/utils";

const PAGE_LOOK: Record<PageId, { icon: ReactNode; bg: string }> = {
  streak: { icon: <Flame size={20} className="fill-[#ffe25a] text-[#ffe25a]" />, bg: "#f2541b" },
  rank: { icon: <Building2 size={20} className="text-[#78e3ff]" />, bg: "#06304a" },
  shadow: { icon: <Shield size={20} className="fill-[#ffd45e] text-[#ffd45e]" />, bg: "#1b2140" },
  practice: { icon: <Crosshair size={20} strokeWidth={2.8} className="text-white" />, bg: "#7a4be0" },
  stats: { icon: <BarChart3 size={20} strokeWidth={3} className="text-[#ffd45e]" />, bg: "#1b2140" },
};
/** Badges in a row, and modules before "View more". */
const BADGE_ROW = 4;
const MODULE_ROWS = 3;

/* ----- Building blocks, also used on the player's own page ----- */

export function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-[21px] font-extrabold text-[#15294d]">{title}</h2>
        {note && <p className="shrink-0 text-[14px] font-bold text-[#5b6b85]">{note}</p>}
      </div>
      <div className="mt-2.5">{children}</div>
    </section>
  );
}

/** A white box with thin lines between its rows. */
export const Panel = ({ children }: { children: ReactNode }) => (
  <div className="divide-y-2 divide-[#e1eaee] overflow-hidden rounded-2xl border-2 border-[#dce7ea] bg-white">{children}</div>
);

const ROW = "flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left font-display text-[16px] font-extrabold text-[#15294d] outline-none active:bg-[#eef3f5] focus-visible:bg-[#e3f6f8]";
/** The last row of a panel: to another page, or to open up the rest of the list. */
export function MoreRow({ to, onClick, icon, children }: { to?: string; onClick?: () => void; icon?: ReactNode; children: ReactNode }) {
  const inner = (
    <>
      <span className="flex items-center gap-3">
        {icon}
        {children}
      </span>
      <ChevronRight size={22} strokeWidth={3} className="shrink-0 text-[#8a98ab]" />
    </>
  );
  return to ? <Link href={to} className={ROW}>{inner}</Link> : <button type="button" onClick={onClick} className={ROW}>{inner}</button>;
}

/** A gold tile in a row of four. `off` is for something not earned yet. */
export function GoldTile({ name, off, children }: { name: string; off?: boolean; children: ReactNode }) {
  return (
    <li className={cn("flex min-w-0 flex-col items-center rounded-xl px-1 pb-2 pt-2.5 text-center", off ? "bg-[#eef3f5]" : "gold-tile")}>
      <span className="grid size-11 place-items-center text-[30px] leading-none">{children}</span>
      <span className={cn("mt-1.5 flex min-h-[26px] items-center text-balance text-[11.5px] font-extrabold leading-[13px]", off ? "text-[#5b6b85]" : "text-[#5a3a00]")}>{name}</span>
    </li>
  );
}

function Stat({ icon, value, label, to, tag, className, style }: { icon: ReactNode; value: ReactNode; label: string; to?: string; tag?: ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={cn("stat-tile relative rounded-2xl border-2 border-[#dce7ea] bg-white", className)} style={style}>
      <div className="flex items-start gap-2 px-3 py-3.5 @max-[145px]:gap-1.5 @max-[145px]:px-2">
        <span className="grid size-7 shrink-0 place-items-center">{icon}</span>
        <span className="min-w-0">
          <span className="stat-value block font-display font-extrabold leading-7 tabular-nums text-[#15294d]">{value}</span>
          <span className="stat-label block whitespace-nowrap font-bold leading-tight">{label}</span>
        </span>
      </div>
      {tag}
      {to && <Link href={to} aria-label={`${label}: see more`} className="absolute inset-0 rounded-[inherit] outline-none focus-visible:ring-4 focus-visible:ring-[#17b8c9]/50" />}
    </div>
  );
}

/* ----- The page ----- */

/** Everything below the hero. `mine` links each part to its own page. */
export function ProfileBody({ card, today, mine, children }: { card: PlayerCard; today: string; mine?: boolean; children?: ReactNode }) {
  const [allBadges, setAllBadges] = useState(false);
  const [allModules, setAllModules] = useState(false);
  const streak = cardStreak(card, today);
  const league = LEAGUES[card.league];
  const top3 = card.podiums[0] + card.podiums[1] + card.podiums[2];
  const badges = BADGES.filter((b) => card.badges.includes(b.id));
  const moreBadges = badges.length - BADGE_ROW;
  const started = WORLDS.filter((w) => card.modules[w.id]);
  const finished = started.filter((w) => card.modules[w.id] === w.lessons.length).length;
  // The module they're on comes first.
  const modules = [...started].reverse();
  return (
    <div className="space-y-7 text-left">
      <Section title="Statistics">
        <div className="grid grid-cols-2 gap-x-3 gap-y-4">
          <Stat
            icon={<Flame size={26} className={streak ? "fill-[#f2541b] text-[#f2541b]" : "text-[#8a98ab]"} />}
            value={streak}
            label="Day streak"
            to={mine ? "/streak" : undefined}
            className={streak ? "gold-tile border-transparent text-[#5a3a00]" : "text-[#5b6b85]"}
            tag={!!streak && <Sparkle aria-hidden size={22} className="absolute right-3 top-2.5 fill-white text-white" />}
          />
          <Stat icon={<Star size={25} className="fill-[#ffc93c] text-[#ffc93c]" />} value={card.xp.toLocaleString("en-US")} label="Total XP" className="text-[#5b6b85]" />
          <Stat
            icon={<img src={league.logo} alt="" className="size-7 object-contain mix-blend-multiply" />}
            value={league.name.replace(" League", "")}
            label="Current league"
            to={mine ? "/leaderboard" : undefined}
            className="league-tile border-transparent text-[#15294d]"
            style={{ "--league": league.color, "--league-glow": league.glow } as React.CSSProperties}
            tag={
              <span className="absolute -right-1.5 -top-3 rounded-lg border-2 border-[#f4fafb] px-2 py-0.5 text-[11.5px] font-extrabold tracking-wide text-white" style={{ background: league.bgTo }}>
                WEEK {card.weeks}
              </span>
            }
          />
          <Stat icon={<img src={MEDALS[0]} alt="" className={cn("h-7", !top3 && "opacity-40 grayscale")} />} value={top3} label="Top 3 finishes" className="text-[#5b6b85]" />
        </div>
      </Section>

      <Section title="Badges" note={`${badges.length} of ${BADGES.length}`}>
        <Panel>
          {badges.length ? (
            <ul className="grid grid-cols-4 gap-2 p-3">
              {(allBadges ? badges : badges.slice(0, BADGE_ROW)).map((b) => (
                <GoldTile key={b.id} name={b.name}>
                  {b.img ? <img src={b.img} alt="" className="size-11 object-contain" /> : b.icon}
                </GoldTile>
              ))}
            </ul>
          ) : (
            <p className="p-4 text-[15px] font-bold text-[#5b6b85]">{mine ? "Pass your first lesson to earn a badge!" : "No badges yet."}</p>
          )}
          {mine ? (
            <MoreRow to="/badges">{moreBadges > 0 ? `View ${moreBadges} more` : "View all badges"}</MoreRow>
          ) : (
            moreBadges > 0 && !allBadges && <MoreRow onClick={() => setAllBadges(true)}>View {moreBadges} more</MoreRow>
          )}
        </Panel>
      </Section>

      <Section title="Module progress" note={`${finished} of ${WORLDS.length} finished`}>
        <Panel>
          {(allModules ? modules : modules.slice(0, MODULE_ROWS)).map((w) => {
            const done = card.modules[w.id];
            return (
              <div key={w.id} className="px-4 py-3.5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-display text-[16px] font-extrabold leading-tight text-[#15294d]">{w.name}</span>
                  <span className="shrink-0 text-[14px] font-bold tabular-nums text-[#5b6b85]">{done === w.lessons.length ? "Done ✓" : `${done} / ${w.lessons.length}`}</span>
                </div>
                <div className="mt-2 h-3 overflow-hidden rounded-full bg-[#e6edf0]">
                  <div className="h-full rounded-full" style={{ width: `${(done / w.lessons.length) * 100}%`, background: WORLD_THEMES[w.theme].accent }} />
                </div>
              </div>
            );
          })}
          {!modules.length && <p className="p-4 text-[15px] font-bold text-[#5b6b85]">No modules started yet.</p>}
          {modules.length > MODULE_ROWS && !allModules ? (
            <MoreRow onClick={() => setAllModules(true)}>View {modules.length - MODULE_ROWS} more</MoreRow>
          ) : (
            mine && <MoreRow to="/learn">Go to Learn</MoreRow>
          )}
        </Panel>
      </Section>

      <Section title="Pages unlocked" note={`${card.pages.length} of ${SECRET_PAGES.length}`}>
        <Panel>
          {SECRET_PAGES.map((s) => {
            const open = card.pages.includes(s.id);
            return (
              <div key={s.id} className="flex items-center gap-3 px-4 py-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl" style={{ background: open ? PAGE_LOOK[s.id].bg : "#eef3f5" }}>
                  {open ? PAGE_LOOK[s.id].icon : <Lock size={17} className="text-[#8a98ab]" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn("block font-display text-[16px] font-extrabold leading-tight", open ? "text-[#15294d]" : "text-[#5b6b85]")}>{s.name}</span>
                  <span className="block text-[13px] font-bold text-[#5b6b85]">{open ? "Unlocked" : s.how}</span>
                </span>
              </div>
            );
          })}
        </Panel>
      </Section>
      {children}
    </div>
  );
}

export function PlayerProfile({ agent, card, today, top, action }: { agent: string; card: PlayerCard; today: string; top?: ReactNode; action?: ReactNode }) {
  const banner = cardBanner(card);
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
          {card.title} • Level {levelFromXp(card.xp).level}
        </p>
        {action && <div className="mt-3">{action}</div>}
      </div>
      <div className="mt-6 px-5">
        <ProfileBody card={card} today={today} />
      </div>
    </div>
  );
}
