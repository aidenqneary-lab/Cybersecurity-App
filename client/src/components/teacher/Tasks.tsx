/** Tasks the teacher has set, and how each student did on one of them. */
import { useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, Eye, Pencil, Plus } from "lucide-react";
import { ChunkyButton } from "@/components/cyber/UI";
import { useGame } from "@/contexts/GameContext";
import {
  assignmentStats, byName, classroomOf, dueLabel, formatDay, isFinished, type Assignment, type TaskStatus,
} from "@/lib/classroom";
import { findLesson } from "@/lib/gameRules";
import { questionInsights } from "@/lib/insights";
import { AssignTask } from "./AssignTask";
import { Card, ConfirmButton, Empty, LinkButton, Meter, PageHead, StatusChip, StudentLabel, Tiles, percent } from "./bits";
import { QuestionList } from "./Reports";

export function Tasks() {
  const [, navigate] = useLocation();
  const { family, today } = useGame();
  const kids = family?.kids ?? [];
  const tasks = classroomOf(family).assignments.filter((a) => findLesson(a.lessonId));
  const finished = tasks.filter((a) => assignmentStats(a, kids, today).donePct === 100);
  const current = tasks.filter((a) => !finished.includes(a));
  const set = (
    <ChunkyButton color="lime" className="py-2.5 text-[15px]" onClick={() => navigate("/teacher/library")}>
      <Plus size={17} /> Set a task
    </ChunkyButton>
  );

  return (
    <>
      <PageHead title="Tasks" sub="A task is a lesson students need to pass. It shows on their Home page until they do.">
        {tasks.length > 0 && set}
      </PageHead>
      {!tasks.length && (
        <Card>
          <Empty action={set}>No tasks yet. Choose a lesson, try it yourself, then set it for the class.</Empty>
        </Card>
      )}
      {current.length > 0 && (
        <Card title="In progress">
          <TaskRows tasks={current} />
        </Card>
      )}
      {finished.length > 0 && (
        <Card title="Finished by everyone">
          <TaskRows tasks={finished} />
        </Card>
      )}
    </>
  );
}

/** One line per task: what, when, and how many students have finished. */
export function TaskRows({ tasks }: { tasks: Assignment[] }) {
  const [, navigate] = useLocation();
  const { family, today } = useGame();
  return (
    <ul className="divide-y-2 divide-[#eef3f5] -my-2">
      {tasks.map((a) => {
        const found = findLesson(a.lessonId);
        if (!found) return null;
        const s = assignmentStats(a, family?.kids ?? [], today);
        return (
          <li key={a.id}>
            <button onClick={() => navigate(`/teacher/tasks/${a.id}`)} className="w-full py-3 flex items-center gap-3 text-left">
              <span className="text-2xl" aria-hidden>{found.world.icon}</span>
              <span className="flex-1 min-w-0 grid gap-x-6 gap-y-1.5 md:grid-cols-[1fr_260px] md:items-center">
                <span className="min-w-0">
                  <span className="block font-extrabold text-[15px] text-[#15294d]">{found.lesson.title}</span>
                  <span className="block text-[13px] font-bold text-[#5b6b85]">
                    {dueLabel(a.dueOn, today)} · {a.kidIds ? `${s.rows.length} student${s.rows.length === 1 ? "" : "s"}` : "Whole class"}
                  </span>
                </span>
                <span className="block">
                  <span className="mb-1 flex justify-between gap-2 text-[13px] font-bold text-[#3c4a63]">
                    <span>{s.done} of {s.rows.length} done</span>
                    {s.overdue > 0 && <span className="font-extrabold text-[#a3141d]">{s.overdue} overdue</span>}
                  </span>
                  <Meter value={s.donePct} label={`${found.lesson.title}: students done`} />
                </span>
              </span>
              <ChevronRight size={20} className="shrink-0 text-[#5b6b85]" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

const ORDER: TaskStatus[] = ["overdue", "started", "todo", "late", "done"];

export function TaskReport({ task }: { task: Assignment }) {
  const [, navigate] = useLocation();
  const { family, today, updateClassroom } = useGame();
  const [editing, setEditing] = useState(false);
  const { world, lesson } = findLesson(task.lessonId)!;
  const s = assignmentStats(task, family?.kids ?? [], today);
  const rows = [...s.rows].sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || byName(a.kid, b.kid));
  const questions = questionInsights(s.rows.map((r) => r.kid)).filter((q) => q.lessonId === lesson.id);

  return (
    <>
      <LinkButton onClick={() => navigate("/teacher/tasks")}>
        <ChevronLeft size={18} /> Tasks
      </LinkButton>
      <PageHead
        title={`${world.icon} ${lesson.title}`}
        sub={`${dueLabel(task.dueOn, today)} · Set ${formatDay(task.assignedOn)} · ${task.kidIds ? "Chosen students" : "Whole class"}`}
      >
        <ChunkyButton color="white" className="py-2.5 text-[15px]" onClick={() => navigate(`/teacher/library/${lesson.id}`)}>
          <Eye size={17} /> See lesson
        </ChunkyButton>
        <ChunkyButton color="white" className="py-2.5 text-[15px]" onClick={() => setEditing(true)}>
          <Pencil size={16} /> Edit
        </ChunkyButton>
      </PageHead>
      {task.note && <p className="text-[15px] font-bold text-[#3c4a63]">Note to students: "{task.note}"</p>}

      <Tiles
        items={[
          { label: "Finished", value: `${s.done}/${s.rows.length}`, note: s.overdue ? `${s.overdue} overdue` : undefined },
          { label: "Average first try", value: percent(s.avgFirst) },
          { label: "Average best score", value: percent(s.avgBest) },
          { label: "Average time", value: s.avgMinutes === null ? null : `${s.avgMinutes}m` },
        ]}
      />

      <Card title="Students">
        {rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-[14px] font-bold text-[#3c4a63] tabular-nums">
              <thead>
                <tr className="text-left text-[13px] text-[#5b6b85]">
                  <th className="font-extrabold pb-2">Student</th>
                  <th className="font-extrabold pb-2">Status</th>
                  <th className="font-extrabold pb-2 text-right">First try</th>
                  <th className="font-extrabold pb-2 text-right">Best</th>
                  <th className="font-extrabold pb-2 text-right">Tries</th>
                  <th className="font-extrabold pb-2 text-right">Finished</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ kid, status, result }) => (
                  <tr key={kid.id} className="border-t-2 border-[#eef3f5]">
                    <td className="py-2 pr-3">
                      <button className="text-left" onClick={() => navigate(`/teacher/students/${kid.id}`)}>
                        <StudentLabel kid={kid} />
                      </button>
                    </td>
                    <td className="py-2 pr-3"><StatusChip status={status} /></td>
                    <td className="py-2 text-right">{result ? `${result.firstPct}%` : "–"}</td>
                    <td className="py-2 text-right text-[#15294d] font-extrabold">{result ? `${result.bestPct}%` : "–"}</td>
                    <td className="py-2 text-right">{result?.attempts ?? "–"}</td>
                    <td className="py-2 text-right">{isFinished(status) && result?.completedOn ? formatDay(result.completedOn) : "–"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>No students have this task yet.</Empty>
        )}
      </Card>

      {questions.length > 0 && (
        <Card title="Question by question" sub="Share of answers that were right, hardest first. Counts every time these students answered.">
          <QuestionList questions={questions} />
        </Card>
      )}

      <ConfirmButton
        title="Delete this task?"
        detail="It disappears from students' Home pages, and its scores here are deleted. Lessons they passed stay passed. This can't be undone."
        confirm="Delete task"
        onConfirm={() => {
          navigate("/teacher/tasks");
          updateClassroom((c) => ({ ...c, assignments: c.assignments.filter((a) => a.id !== task.id) }));
          toast("Task deleted.");
        }}
      >
        Delete task
      </ConfirmButton>
      <AssignTask what={editing ? { task } : null} onClose={() => setEditing(false)} />
    </>
  );
}
