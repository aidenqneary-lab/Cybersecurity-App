/**
 * V.I.P Stats Review. Everything here is read straight from the player's progress, so
 * it changes the moment a lesson, review or practice ends. The numbers come from
 * liveStats.ts and smartPractice.ts.
 */
import { useState } from "react";
import { Link } from "wouter";
import { AppLayout } from "@/components/cyber/AppLayout";
import { VipBadge } from "@/components/vip/VipBadge";
import { VipGate } from "@/components/vip/VipGate";
import { usePlayer } from "@/contexts/GameContext";
import { ASSETS } from "@/lib/gameData";
import { questionInsights } from "@/lib/insights";
import { RANGES, activeDays, liveStats, totals, type Column, type Range } from "@/lib/liveStats";
import { topicStrength } from "@/lib/smartPractice";
import { cn } from "@/lib/utils";

const RIGHT = "#0099ad";
const MISSED = "#ef6a45";
const TOPICS_SHOWN = 5;

const date = (key: string, opts: Intl.DateTimeFormatOptions) => new Date(`${key}T12:00:00`).toLocaleDateString("en-US", opts);
const shortDate = (key: string) => date(key, { month: "short", day: "numeric" });

export default function Stats() {
  const { progress, vip, today, kid } = usePlayer();
  const [days, setDays] = useState<Range>(7);
  const [allTopics, setAllTopics] = useState(false);

  if (!vip) return <VipGate title="V.I.P Stats Review" text="Watch your score as you answer, and see which topics are your strongest." />;

  const topics = topicStrength(progress);
  if (!topics.length)
    return (
      <AppLayout>
        <div className="px-5 pt-6 text-center text-[#15294d]">
          <Title />
          <img src={ASSETS.mascotThink} alt="" className="mx-auto mt-10 size-36" />
          <h2 className="mt-3 font-display text-2xl font-extrabold">No answers yet</h2>
          <p className="mt-1 text-[16px] font-bold text-[#5b6b85]">Finish a lesson and your stats will show up here.</p>
        </div>
      </AppLayout>
    );

  const day = totals(progress, today, today);
  const { now, before, columns } = liveStats(progress, today, days);
  const past = before && (before.pct !== null || before.xp > 0) ? before : null;
  const answered = (t: { right: number; missed: number }) => t.right + t.missed;
  const tiles = [
    { label: "Right answers", value: now.pct === null ? "–" : `${now.pct}%`, was: past && (past.pct === null ? null : `${past.pct}%`) },
    { label: "Questions", value: answered(now), was: past && answered(past) },
    { label: "XP earned", value: now.xp, was: past && past.xp },
    { label: "Minutes", value: now.minutes, was: past && past.minutes },
  ];
  const tricky = questionInsights([kid])
    .filter((q) => q.wrong > 0)
    .slice(0, 3);

  return (
    <AppLayout>
      <div className="space-y-4 px-5 pb-6 pt-6 text-[#15294d]">
        <Title />

        <section className="vip-page rounded-3xl p-4 text-white">
          <h2 className="flex items-center gap-2 text-[15px] font-extrabold">
            <span className="live-dot" aria-hidden /> Today
          </h2>
          {answered(day) ? (
            <dl className="mt-2 grid grid-cols-3 gap-2 text-center">
              {[
                [`${day.pct}%`, "right"],
                [answered(day), answered(day) === 1 ? "question" : "questions"],
                [`+${day.xp}`, "XP"],
              ].map(([v, l]) => (
                <div key={l} className="flex flex-col-reverse">
                  <dt className="text-[14px] font-bold text-white/85">{l}</dt>
                  <dd className="font-display text-[28px] font-extrabold leading-tight">{v}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-1 text-[15px] font-bold text-white/85">No questions yet. Your first answers today will show up right here.</p>
          )}
        </section>

        <div role="radiogroup" aria-label="How far back" className="flex gap-1 rounded-2xl bg-[#e4eef0] p-1.5">
          {RANGES.map((r) => (
            <button
              key={r}
              role="radio"
              aria-checked={days === r}
              onClick={() => setDays(r)}
              className={cn(
                "min-h-11 flex-1 rounded-xl text-[15px] font-extrabold outline-none focus-visible:ring-2 focus-visible:ring-[#17b8c9]",
                days === r ? "bg-white shadow-[0_2px_0_#dce7ea]" : "text-[#5b6b85]",
              )}
            >
              {r} days
            </button>
          ))}
        </div>

        <dl className="grid grid-cols-2 gap-3">
          {tiles.map((t) => (
            <div key={t.label} className="card-chunky flex flex-col px-4 py-3">
              <dt className="text-[14px] font-bold text-[#5b6b85]">{t.label}</dt>
              <dd className="font-display text-[28px] font-extrabold leading-tight">{t.value.toLocaleString("en-US")}</dd>
              {t.was !== null && <dd className="text-[13px] font-bold text-[#5b6b85]">{t.was.toLocaleString("en-US")} the {days === 7 ? "week" : "month"} before</dd>}
            </div>
          ))}
        </dl>

        <Answers key={days} columns={columns} days={days} active={activeDays(progress, today, days)} />

        <section className="card-chunky p-4">
          <h2 className="font-display text-lg font-extrabold">Your topics</h2>
          <p className="text-[14px] font-bold text-[#5b6b85]">All your answers so far. The ones that need work come first.</p>
          <ul className="mt-3 space-y-3.5">
            {(allTopics ? topics : topics.slice(0, TOPICS_SHOWN)).map((t) => (
              <li key={t.lesson.id} className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="flex items-baseline justify-between gap-2 text-[15px] font-extrabold leading-tight">
                    {t.lesson.topic} <span className="tabular-nums">{t.pct}%</span>
                  </p>
                  <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-[#e4eef0]">
                    <div className="h-full rounded-full" style={{ width: `${t.pct}%`, background: RIGHT }} />
                  </div>
                  <p className="mt-1 text-[13px] font-bold text-[#5b6b85]">
                    {t.right} of {t.right + t.wrong} right · {t.world.name}
                  </p>
                </div>
                <Link
                  href={`/practice/${t.lesson.id}`}
                  aria-label={`Practise ${t.lesson.topic}`}
                  className="grid min-h-11 shrink-0 place-items-center rounded-xl bg-[#efe6ff] px-3 text-[14px] font-extrabold text-[#5a2bbf]"
                >
                  Practise
                </Link>
              </li>
            ))}
          </ul>
          {topics.length > TOPICS_SHOWN && (
            <button onClick={() => setAllTopics(!allTopics)} className="mt-3 min-h-11 w-full rounded-xl bg-[#eef3f5] text-[15px] font-extrabold">
              {allTopics ? "Show fewer" : `Show all ${topics.length}`}
            </button>
          )}
        </section>

        {tricky.length > 0 && (
          <section className="card-chunky p-4">
            <h2 className="font-display text-lg font-extrabold">Your trickiest questions</h2>
            <ul className="mt-2 space-y-2.5">
              {tricky.map((q) => (
                <li key={q.key} className="rounded-2xl bg-[#f4fafb] px-3 py-2.5">
                  <p className="text-[15px] font-bold leading-snug">{q.question}</p>
                  <p className="mt-0.5 text-[13px] font-bold text-[#5b6b85]">
                    Missed {q.wrong} {q.wrong === 1 ? "time" : "times"}, right {q.right} {q.right === 1 ? "time" : "times"}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </AppLayout>
  );
}

const Title = () => (
  <h1 className="flex items-center gap-2 font-display text-2xl font-extrabold">
    Stats Review <VipBadge />
  </h1>
);

/** Right and missed answers over time. Tap a column to read it. */
function Answers({ columns, days, active }: { columns: Column[]; days: Range; active: number }) {
  const sum = (c: Column) => c.right + c.missed;
  const lastUsed = columns.findLastIndex(sum);
  const [open, setOpen] = useState(lastUsed < 0 ? columns.length - 1 : lastUsed);
  const top = Math.max(...columns.map(sum), 1);
  const c = columns[open];
  const when = c.from === c.to ? date(c.from, { weekday: "long" }) : `${shortDate(c.from)} to ${shortDate(c.to)}`;
  return (
    <section className="card-chunky p-4">
      <h2 className="font-display text-lg font-extrabold">Your answers</h2>
      <p className="text-[14px] font-bold text-[#5b6b85]">
        You practised on {active} of the last {days} days.
      </p>
      <div className="mt-2 flex gap-4 text-[14px] font-bold">
        {[
          [RIGHT, "Right"],
          [MISSED, "Missed"],
        ].map(([color, label]) => (
          <span key={label} className="flex items-center gap-1.5">
            <span className="size-3 rounded-[4px]" style={{ background: color }} /> {label}
          </span>
        ))}
      </div>
      <p className="mt-3 rounded-xl bg-[#eef3f5] px-3 py-2 text-[14px] font-bold" aria-live="polite">
        <strong className="font-extrabold">{when}:</strong> {sum(c) ? `${c.right} right, ${c.missed} missed` : "no questions"}
      </p>
      <div className="mt-3 flex items-end border-b border-[#c9d6dd]">
        {columns.map((col, i) => (
          <button
            key={col.from}
            onClick={() => setOpen(i)}
            onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)}
            onFocus={() => setOpen(i)}
            aria-label={`${shortDate(col.from)}${col.from === col.to ? "" : ` to ${shortDate(col.to)}`}: ${col.right} right, ${col.missed} missed`}
            className={cn("flex h-32 flex-1 flex-col items-center justify-end gap-[2px] rounded-t-lg outline-none focus-visible:ring-2 focus-visible:ring-[#17b8c9]", open === i && "bg-[#eef3f5]")}
          >
            {col.missed > 0 && <span className="w-[62%] max-w-6 rounded-t-[4px]" style={{ height: `${(col.missed / top) * 92}%`, background: MISSED }} />}
            {col.right > 0 && (
              <span className={cn("w-[62%] max-w-6", !col.missed && "rounded-t-[4px]")} style={{ height: `${(col.right / top) * 92}%`, background: RIGHT }} />
            )}
          </button>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-[13px] font-bold text-[#5b6b85]" aria-hidden>
        {days === 7 ? (
          columns.map((col) => (
            <span key={col.from} className="flex-1 text-center">
              {date(col.from, { weekday: "short" })}
            </span>
          ))
        ) : (
          <>
            <span>{shortDate(columns[0].from)}</span>
            <span>Today</span>
          </>
        )}
      </div>
    </section>
  );
}
