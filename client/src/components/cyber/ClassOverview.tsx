/**
 * Class / family overview for the grown-up dashboard: everyone at a glance, a
 * Level 1 progress grid, the questions agents miss most, lesson ratings, bulk
 * agent creation and the test-data export.
 */
import { useState } from "react";
import { toast } from "sonner";
import { ChunkyButton } from "@/components/cyber/UI";
import { useGame } from "@/contexts/GameContext";
import { CHARACTERS, WORLDS } from "@/lib/gameData";
import { isPassed } from "@/lib/gameRules";
import { agentSummary, buildTestCsv, lessonRatings, questionInsights } from "@/lib/insights";
import { BUILD_LABEL } from "@/lib/version";
import { AlertTriangle, BarChart3, CheckCircle2, Circle, Download, FlaskConical, Minus, Plus, Users, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const LEVEL_ONE = WORLDS[0];

export function ClassOverview({ onOpenAgent }: { onOpenAgent: (id: string) => void }) {
  const { family, today, addKids } = useGame();
  const kids = family?.kids ?? [];
  const isTeacher = family?.role === "teacher";
  const summaries = kids.map((k) => ({ kid: k, ...agentSummary(k, today) }));
  const activeThisWeek = summaries.filter((s) => s.weekMinutes > 0 || s.weekXp > 0).length;
  const avgPassed = kids.length ? (summaries.reduce((n, s) => n + s.passed, 0) / kids.length).toFixed(1) : "0";
  const totalMinutes = summaries.reduce((n, s) => n + s.weekMinutes, 0);
  const insights = questionInsights(kids).filter((q) => q.right + q.wrong > 0);
  const ratings = lessonRatings(kids);
  const [addCount, setAddCount] = useState(5);

  const exportCsv = () => {
    // The byte-order mark makes Excel read the file as UTF-8.
    const blob = new Blob(["\ufeff" + buildTestCsv(kids, today)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `cybershield-test-data-${today}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        {[
          { v: kids.length, l: isTeacher ? "Students" : "Agents" },
          { v: activeThisWeek, l: "Active this week" },
          { v: avgPassed, l: "Avg lessons passed" },
          { v: `${totalMinutes}m`, l: "Minutes this week" },
        ].map((s) => (
          <div key={s.l} className="card-chunky py-3 px-3">
            <p className="font-display font-extrabold text-[#15294d] leading-none text-xl">{s.v}</p>
            <p className="text-[12px] font-bold text-[#5b6b85] mt-1">{s.l}</p>
          </div>
        ))}
      </div>

      {/* everyone */}
      <div className="card-chunky p-4">
        <h2 className="font-display font-extrabold text-[#15294d] flex items-center gap-2">
          <Users size={18} className="text-[#17b8c9]" /> {isTeacher ? "Your Class" : "Your Agents"}
        </h2>
        <p className="text-[13px] font-bold text-[#5b6b85]">Tap an agent for their full report.</p>
        <div className="mt-2 divide-y-2 divide-[#eef3f5]">
          {summaries.map((s) => {
            const hero = CHARACTERS.find((c) => c.id === s.kid.progress.selectedCharacter) ?? CHARACTERS[0];
            return (
              <button
                key={s.kid.id}
                onClick={() => onOpenAgent(s.kid.id)}
                className="w-full flex items-center gap-2 py-2 text-left"
              >
                <img src={hero.img} alt="" className="w-8 h-8 object-contain shrink-0" />
                <span className="flex-1 min-w-0">
                  <span className="block font-extrabold text-[14px] text-[#15294d] truncate">{s.kid.username}</span>
                  <span className="block text-[12px] font-bold text-[#5b6b85]">
                    Lv {s.level} · {s.passed} passed · {s.weekMinutes}m this week
                  </span>
                </span>
                <span className="text-[12px] font-bold text-[#5b6b85] shrink-0">
                  {s.lastActive ? `Last: ${s.lastActive.slice(5)}` : "Not started"}
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-3 pt-3 border-t-2 border-[#eef3f5] flex items-center gap-2">
          <button onClick={() => setAddCount((c) => Math.max(1, c - 1))} aria-label="Fewer" className="w-9 h-9 rounded-full bg-[#eef3f5] grid place-items-center">
            <Minus size={16} />
          </button>
          <span className="w-8 text-center font-display font-extrabold text-lg text-[#15294d]">{addCount}</span>
          <button onClick={() => setAddCount((c) => Math.min(40, c + 1))} aria-label="More" className="w-9 h-9 rounded-full bg-[#eef3f5] grid place-items-center">
            <Plus size={16} />
          </button>
          <ChunkyButton
            color="teal"
            className="flex-1 py-2.5 text-sm"
            onClick={() => {
              addKids(addCount);
              toast.success(`Added ${addCount} agent${addCount === 1 ? "" : "s"}.`);
            }}
          >
            Add {addCount} agent{addCount === 1 ? "" : "s"}
          </ChunkyButton>
        </div>
      </div>

      {/* Level 1 grid */}
      {kids.length > 0 && (
        <div className="card-chunky p-4 overflow-x-auto">
          <h2 className="font-display font-extrabold text-[#15294d]">Level 1 progress</h2>
          <p className="text-[13px] font-bold text-[#5b6b85]">{LEVEL_ONE.icon} {LEVEL_ONE.name}: ✓ passed · ✗ tried · ○ not yet</p>
          <table className="mt-2 w-full text-[13px]">
            <thead>
              <tr className="text-[#5b6b85]">
                <th className="text-left font-extrabold py-1 pr-2">Agent</th>
                {LEVEL_ONE.lessons.map((l, i) => (
                  <th key={l.id} className="font-extrabold px-1" title={l.title}>
                    {i + 1}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {kids.map((k) => (
                <tr key={k.id} className="border-t border-[#eef3f5]">
                  <td className="py-1 pr-2 font-bold text-[#15294d] truncate max-w-[130px]">{k.username}</td>
                  {LEVEL_ONE.lessons.map((l) => {
                    const done = isPassed(k.progress, l.id);
                    const tried = !!k.progress.lessons[l.id] && !done;
                    return (
                      <td key={l.id} className="text-center px-1">
                        {done ? (
                          <CheckCircle2 size={16} className="inline text-[#5f8a14]" aria-label="passed" />
                        ) : tried ? (
                          <XCircle size={16} className="inline text-[#e0603a]" aria-label="tried" />
                        ) : (
                          <Circle size={16} className="inline text-[#cfd9e3]" aria-label="not yet" />
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <ol className="mt-2 text-[12px] font-bold text-[#5b6b85] list-decimal list-inside">
            {LEVEL_ONE.lessons.map((l) => (
              <li key={l.id}>{l.title}</li>
            ))}
          </ol>
        </div>
      )}

      {/* hardest questions */}
      <div className="card-chunky p-4">
        <h2 className="font-display font-extrabold text-[#15294d] flex items-center gap-2">
          <BarChart3 size={18} className="text-[#6a3ad6]" /> Trickiest Questions
        </h2>
        <p className="text-[13px] font-bold text-[#5b6b85]">Share of answers that were right, across all agents.</p>
        {insights.length ? (
          <ul className="mt-2 space-y-2">
            {insights.slice(0, 6).map((q) => (
              <li key={q.key}>
                <div className="flex items-start gap-2">
                  {q.pct < 60 && <AlertTriangle size={15} className="text-[#e0603a] shrink-0 mt-0.5" aria-label="Many wrong answers" />}
                  <p className="flex-1 text-[13px] font-bold text-[#3c4a63] leading-snug">
                    {q.question} <span className="text-[#5b6b85]">({q.lessonTitle})</span>
                  </p>
                  <span className="text-[13px] font-extrabold text-[#15294d] shrink-0">{q.pct}%</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-[#eef3f5] overflow-hidden">
                  <div
                    className={cn("h-full rounded-full", q.pct < 60 ? "bg-[#ff9b80]" : "bg-[#9bd42b]")}
                    style={{ width: `${q.pct}%` }}
                  />
                </div>
                <p className="text-[11px] font-bold text-[#6b7a90] mt-0.5">
                  {q.right} right · {q.wrong} wrong
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-[14px] font-bold text-[#5b6b85]">No answers yet.</p>
        )}
      </div>

      {/* lesson ratings */}
      <div className="card-chunky p-4">
        <h2 className="font-display font-extrabold text-[#15294d]">How agents rated lessons</h2>
        {ratings.size ? (
          <ul className="mt-2 space-y-1.5">
            {LEVEL_ONE.lessons
              .concat(WORLDS.slice(1).flatMap((w) => w.lessons))
              .filter((l) => ratings.has(l.id))
              .map((l) => {
                const r = ratings.get(l.id)!;
                return (
                  <li key={l.id} className="flex items-center gap-2 text-[13px] font-bold text-[#3c4a63]">
                    <span className="flex-1">{l.title}</span>
                    <span>😀 {r.fun}</span>
                    <span>😐 {r.ok}</span>
                    <span className={r.confusing ? "text-[#c0262c]" : ""}>😕 {r.confusing}</span>
                  </li>
                );
              })}
          </ul>
        ) : (
          <p className="mt-1 text-[14px] font-bold text-[#5b6b85]">Agents rate each lesson after the quiz.</p>
        )}
      </div>

      {/* testing */}
      <div className="card-chunky p-4 space-y-2">
        <h2 className="font-display font-extrabold text-[#15294d] flex items-center gap-2">
          <FlaskConical size={18} className="text-[#0e8a98]" /> Testing
        </h2>
        <p className="text-[13px] font-bold text-[#5b6b85]">{BUILD_LABEL}. Only Level 1 (Tech Town) has real lessons so far.</p>
        <ol className="list-decimal list-inside text-[13px] font-bold text-[#3c4a63] space-y-1">
          <li>Let each tester play Tech Town on their own agent.</li>
          <li>Watch where they hesitate, and ask them to rate each lesson.</li>
          <li>Download the test data and send it to the CyberShield team.</li>
        </ol>
        <ChunkyButton color="navy" className="w-full py-3 text-sm" onClick={exportCsv} disabled={!kids.length}>
          <Download size={16} /> Download test data (CSV)
        </ChunkyButton>
        <p className="text-[12px] font-bold text-[#6b7a90]">
          The file includes agent names, scores, ratings and right/wrong counts. No real names or contact details.
        </p>
      </div>
    </>
  );
}
