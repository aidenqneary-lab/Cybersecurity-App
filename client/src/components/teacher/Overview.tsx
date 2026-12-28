/** Teacher portal home: class numbers, who needs help, practice per day and current tasks. */
import { useLocation } from "wouter";
import { CheckCircle2, ChevronRight, Circle, ClipboardList, UserPlus } from "lucide-react";
import { ChunkyButton } from "@/components/cyber/UI";
import { useGame } from "@/contexts/GameContext";
import { assignmentStats, classStats, classroomOf, dailyMinutes, needsAttention } from "@/lib/classroom";
import { Card, DayBars, Empty, LinkButton, PageHead, StudentLabel, Tiles, percent } from "./bits";
import { TaskRows } from "./Tasks";

export function Overview() {
  const [, navigate] = useLocation();
  const { family, today } = useGame();
  const kids = family?.kids ?? [];
  const c = classroomOf(family);
  const s = classStats(kids, c, today);
  const flagged = needsAttention(kids, c, today);
  const current = c.assignments.filter((a) => assignmentStats(a, kids, today).donePct < 100);

  const steps = [
    { done: kids.length > 0, label: "Add your students", detail: "Share a class code, or type a list of names.", to: "/teacher/students" },
    { done: c.assignments.length > 0, label: "Look through the lessons and set a task", detail: "Read or play any lesson first.", to: "/teacher/library" },
    { done: Object.keys(c.modules).length > 0 || !c.allowSkip, label: "Choose which modules are open (optional)", detail: "By default, each one unlocks by beating the last boss.", to: "/teacher/modules" },
  ];

  return (
    <>
      <PageHead title={c.name} sub={new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}>
        <ChunkyButton color="white" className="py-2.5 text-[15px]" onClick={() => navigate("/teacher/students")}>
          <UserPlus size={17} /> Add students
        </ChunkyButton>
        <ChunkyButton color="lime" className="py-2.5 text-[15px]" onClick={() => navigate("/teacher/library")}>
          <ClipboardList size={17} /> Set a task
        </ChunkyButton>
      </PageHead>

      {!!family?.online?.waiting.length && (
        <button
          onClick={() => navigate("/teacher/students")}
          className="w-full rounded-2xl border-2 border-[#d8ccf5] bg-[#f6f2ff] px-4 py-3 flex items-center gap-3 text-left font-extrabold text-[15px] text-[#5227b8]"
        >
          <UserPlus size={20} />
          <span className="flex-1">
            {family.online.waiting.length === 1 ? "1 student is" : `${family.online.waiting.length} students are`} waiting to join your class
          </span>
          <ChevronRight size={20} />
        </button>
      )}

      {!(steps[0].done && steps[1].done) && (
        <Card title="Get your class ready">
          <ul className="space-y-1">
            {steps.map((st) => (
              <li key={st.label}>
                <button
                  onClick={() => navigate(st.to)}
                  className="w-full flex items-center gap-3 rounded-xl px-2 py-2.5 text-left hover:bg-[#f4fafb]"
                >
                  {st.done ? (
                    <CheckCircle2 size={24} className="text-[#4f7a0d] shrink-0" aria-label="Done" />
                  ) : (
                    <Circle size={24} className="text-[#8a98ab] shrink-0" aria-label="To do" />
                  )}
                  <span className="flex-1">
                    <span className="block font-extrabold text-[15px] text-[#15294d]">{st.label}</span>
                    <span className="block text-[13px] font-bold text-[#5b6b85]">{st.detail}</span>
                  </span>
                  <ChevronRight size={20} className="text-[#5b6b85]" />
                </button>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {kids.length > 0 && (
        <>
          <Tiles
            items={[
              { label: "Students", value: s.students },
              { label: "Active this week", value: s.active, note: `of ${s.students}` },
              { label: "Tasks finished", value: percent(s.tasksDonePct), note: s.tasks ? "of all tasks set" : "No tasks set yet" },
              { label: "Answers right", value: percent(s.accuracy), note: "class average" },
              { label: "Practice this week", value: `${s.minutes}m`, note: "all students" },
            ]}
          />

          <div className="grid gap-5 lg:grid-cols-2">
            <Card title="May need help" sub="Overdue tasks, under 60% right, or a week without practice">
              {flagged.length ? (
                <ul className="divide-y-2 divide-[#eef3f5] -my-2 max-h-72 overflow-y-auto">
                  {flagged.map(({ kid, reasons }) => (
                    <li key={kid.id}>
                      <button
                        onClick={() => navigate(`/teacher/students/${kid.id}`)}
                        className="w-full py-2 flex items-center justify-between gap-3 text-left"
                      >
                        <StudentLabel kid={kid} />
                        <span className="shrink-0 max-w-[55%] text-right text-[13px] font-bold text-[#3c4a63]">{reasons.join(" · ")}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty>Nobody is flagged right now.</Empty>
              )}
            </Card>
            <Card title="Practice per day" sub="Minutes across the class, last 14 days">
              <DayBars days={dailyMinutes(kids, today)} />
            </Card>
          </div>
        </>
      )}

      {c.assignments.length > 0 && (
        <Card
          title="Tasks still in progress"
          action={<LinkButton onClick={() => navigate("/teacher/tasks")}>All tasks</LinkButton>}
        >
          {current.length ? <TaskRows tasks={current.slice(0, 5)} /> : <Empty>Every task is finished.</Empty>}
        </Card>
      )}
    </>
  );
}
