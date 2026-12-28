/** Class-wide results: modules by student, hardest lessons and questions, and the gradebook file. */
import { useState } from "react";
import { useLocation } from "wouter";
import { Download } from "lucide-react";
import { ChunkyButton } from "@/components/cyber/UI";
import { useGame } from "@/contexts/GameContext";
import { buildGradebookCsv, byName, classroomOf, classStats, hardestLessons, moduleStats, studentName } from "@/lib/classroom";
import { WORLDS } from "@/lib/gameData";
import { questionInsights, type QuestionInsight } from "@/lib/insights";
import { AssignTask } from "./AssignTask";
import { Card, Empty, LinkButton, Meter, PageHead, Segmented, Tiles, percent } from "./bits";

export function QuestionList({ questions }: { questions: QuestionInsight[] }) {
  return (
    <ul className="space-y-3.5">
      {questions.map((q) => (
        <li key={q.key}>
          <div className="mb-1 flex items-baseline justify-between gap-4 text-[14px] font-bold text-[#3c4a63]">
            <span>{q.question}</span>
            <span className="shrink-0 font-extrabold text-[#15294d] tabular-nums">{q.pct}%</span>
          </div>
          <Meter value={q.pct} label={`${q.question}: answers right`} />
          <p className="mt-0.5 text-[12px] font-bold text-[#5b6b85]">
            {q.lessonTitle} · {q.right} right, {q.wrong} wrong
          </p>
        </li>
      ))}
    </ul>
  );
}

/** One hue, light to dark. */
const SHADES = [
  { from: 0, bg: "#e3f3f5", ink: "#15294d" },
  { from: 50, bg: "#b9e0e5", ink: "#15294d" },
  { from: 65, bg: "#7cc4cd", ink: "#15294d" },
  { from: 80, bg: "#0b7482", ink: "#ffffff" },
  { from: 95, bg: "#084c57", ink: "#ffffff" },
];

export function Reports() {
  const [, navigate] = useLocation();
  const { family, today } = useGame();
  const c = classroomOf(family);
  const kids = [...(family?.kids ?? [])].sort(byName);
  const [show, setShow] = useState<"accuracy" | "passed">("accuracy");
  const [assigning, setAssigning] = useState<string | null>(null);

  if (!kids.length) {
    return (
      <>
        <PageHead title="Reports" />
        <Card>
          <Empty action={<ChunkyButton color="lime" className="py-2.5" onClick={() => navigate("/teacher/students")}>Add students</ChunkyButton>}>
            Results appear here once your students start playing.
          </Empty>
        </Card>
      </>
    );
  }

  const s = classStats(kids, c, today);
  const hard = hardestLessons(kids).slice(0, 5);
  const questions = questionInsights(kids).filter((q) => q.wrong > 0).slice(0, 6);

  const download = () => {
    // The byte-order mark makes Excel read the file as UTF-8.
    const blob = new Blob(["\ufeff" + buildGradebookCsv(kids, c, today)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `cybershield-gradebook-${today}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <>
      <PageHead title="Reports" sub="How the whole class is doing.">
        <ChunkyButton color="navy" className="py-2.5 text-[15px]" onClick={download}>
          <Download size={17} /> Download gradebook
        </ChunkyButton>
      </PageHead>
      <Tiles
        items={[
          { label: "Answers right", value: percent(s.accuracy), note: "class average" },
          { label: "Tasks finished", value: percent(s.tasksDonePct) },
          { label: "Active this week", value: `${s.active}/${s.students}` },
        ]}
      />

      <Card
        title="Modules by student"
        sub={show === "accuracy" ? "Percent of answers right. Darker is higher." : "Percent of lessons passed. Darker is higher."}
      >
        <Segmented
          label="Show"
          value={show}
          onChange={setShow}
          options={[
            { value: "accuracy", label: "Answers right" },
            { value: "passed", label: "Lessons passed" },
          ]}
        />
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[760px] text-[13px] font-extrabold tabular-nums border-separate border-spacing-[2px]">
            <thead>
              <tr>
                <th className="text-left text-[#5b6b85]">Student</th>
                {WORLDS.map((w) => (
                  <th key={w.id} className="px-0.5 pb-1 align-bottom text-[11px] leading-tight text-[#5b6b85] w-[7%]">
                    <span className="block text-lg" aria-hidden>{w.icon}</span>
                    {w.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {kids.map((k) => (
                <tr key={k.id}>
                  <th className="text-left max-w-[150px]">
                    <button onClick={() => navigate(`/teacher/students/${k.id}`)} className="block max-w-full truncate py-1.5 pr-2 text-[14px] text-[#15294d] hover:underline">
                      {studentName(k)}
                    </button>
                  </th>
                  {WORLDS.map((w) => {
                    const m = moduleStats(k, w);
                    const v = show === "accuracy" ? m.accuracy : m.passed ? Math.round((m.passed / m.total) * 100) : null;
                    const shade = v === null ? null : SHADES.findLast((x) => v >= x.from)!;
                    return (
                      <td
                        key={w.id}
                        title={`${studentName(k)}, ${w.name}: ${m.passed} of ${m.total} lessons passed${m.accuracy === null ? "" : `, ${m.accuracy}% right`}`}
                        className="h-9 rounded text-center"
                        style={shade ? { background: shade.bg, color: shade.ink } : { background: "#f6f9fa", color: "#6b7a90" }}
                      >
                        {v ?? "–"}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2 items-start">
        <Card title="Lessons to go over again" sub="Under 75% of answers right across the class">
          {hard.length ? (
            <ul className="divide-y-2 divide-[#eef3f5] -my-2">
              {hard.map(({ found: { world, lesson }, accuracy }) => (
                <li key={lesson.id} className="py-2.5 flex items-center justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block font-extrabold text-[14px] text-[#15294d]">{world.icon} {lesson.title}</span>
                    <span className="block text-[13px] font-bold text-[#5b6b85]">{accuracy}% right</span>
                  </span>
                  <LinkButton className="shrink-0" onClick={() => setAssigning(lesson.id)}>Set as task</LinkButton>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>No lesson stands out as hard yet.</Empty>
          )}
        </Card>
        <Card title="Most missed questions" sub="Share of answers that were right, hardest first">
          {questions.length ? <QuestionList questions={questions} /> : <Empty>Nobody has missed a question yet.</Empty>}
        </Card>
      </div>
      <AssignTask what={assigning ? { lessonIds: [assigning] } : null} onClose={() => setAssigning(null)} />
    </>
  );
}
