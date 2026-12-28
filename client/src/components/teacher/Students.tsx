/** The class list (add and name students) and one student's full report. */
import { useMemo, useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { ChevronLeft, ClipboardList, LayoutGrid, Pencil, UserPlus } from "lucide-react";
import { ChunkyButton } from "@/components/cyber/UI";
import { useGame } from "@/contexts/GameContext";
import {
  MAX_NAME_LENGTH, MAX_STUDENTS, accessFor, byName, canOpenWorld, classroomOf, cleanName, dailyMinutes, dueLabel, formatDay, moduleMode,
  moduleStats, parseNames, studentName, studentStats, taskStatus, tasksFor,
} from "@/lib/classroom";
import { BADGES, WORLDS } from "@/lib/gameData";
import { findLesson, weakAreas } from "@/lib/gameRules";
import type { KidProfile } from "@/lib/storage";
import { AssignTask } from "./AssignTask";
import { ClassCode } from "./ClassCode";
import { Avatar, Card, ConfirmButton, DayBars, Empty, INPUT, LinkButton, Meter, PageHead, StatusChip, StudentLabel, Tiles, percent } from "./bits";

type Sort = "name" | "accuracy" | "tasks" | "active";

export function Students() {
  const [, navigate] = useLocation();
  const { family, today } = useGame();
  const c = classroomOf(family);
  const kids = family?.kids ?? [];
  const [sort, setSort] = useState<Sort>("name");
  const rows = kids
    .map((kid) => ({ kid, s: studentStats(kid, c, today) }))
    .sort((a, b) => {
      const by =
        sort === "accuracy" ? (a.s.accuracy ?? 101) - (b.s.accuracy ?? 101)
        : sort === "tasks" ? b.s.tasksOverdue - a.s.tasksOverdue || b.s.tasks - b.s.tasksDone - (a.s.tasks - a.s.tasksDone)
        : sort === "active" ? (b.s.daysAway ?? 999) - (a.s.daysAway ?? 999)
        : 0;
      return by || byName(a.kid, b.kid);
    });

  return (
    <>
      <PageHead title="Students" sub={kids.length ? `${kids.length} in your class` : "Add your class to get started."} />
      <ClassCode />
      <AddStudents />
      {kids.length > 0 && (
        <Card
          title="Your class"
          sub="Choose a student for their full report."
          action={
            <label className="shrink-0 flex items-center gap-2 text-[13px] font-bold text-[#5b6b85]">
              Sort by
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="rounded-lg border-2 border-[#dce7ea] bg-white px-2 py-1.5 font-extrabold text-[#15294d]">
                <option value="name">Name</option>
                <option value="accuracy">Lowest answers right</option>
                <option value="tasks">Most tasks left</option>
                <option value="active">Longest away</option>
              </select>
            </label>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-[14px] font-bold text-[#3c4a63] tabular-nums">
              <thead>
                <tr className="text-left text-[13px] text-[#5b6b85]">
                  <th className="font-extrabold pb-2">Student</th>
                  <th className="font-extrabold pb-2 text-right">Answers right</th>
                  <th className="font-extrabold pb-2 text-right">Tasks done</th>
                  <th className="font-extrabold pb-2 text-right">Lessons passed</th>
                  <th className="font-extrabold pb-2 text-right">This week</th>
                  <th className="font-extrabold pb-2 text-right">Last active</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ kid, s }) => (
                  <tr key={kid.id} className="border-t-2 border-[#eef3f5] hover:bg-[#f9fcfd]">
                    <td className="py-2 pr-3">
                      <button className="text-left" onClick={() => navigate(`/teacher/students/${kid.id}`)}>
                        <StudentLabel kid={kid} />
                      </button>
                    </td>
                    <td className="py-2 text-right">{percent(s.accuracy) ?? "–"}</td>
                    <td className="py-2 text-right">
                      {s.tasksOverdue > 0 && (
                        <span className="mr-2 text-[12px] font-extrabold text-[#a3141d]">{s.tasksOverdue} overdue</span>
                      )}
                      {s.tasksDone}/{s.tasks}
                    </td>
                    <td className="py-2 text-right">{s.passed}</td>
                    <td className="py-2 text-right">{s.weekMinutes}m</td>
                    <td className="py-2 text-right">{s.lastActive ? (s.daysAway === 0 ? "Today" : formatDay(s.lastActive)) : "Not started"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </>
  );
}

function AddStudents() {
  const { family, addStudents } = useGame();
  const kids = family?.kids ?? [];
  const [text, setText] = useState("");
  const { names, repeats } = parseNames(text, kids);
  const over = kids.length + names.length > MAX_STUDENTS;
  return (
    <Card title="Add students yourself" sub="For students who share this device. You can also list names here first, then match them as students join with the code.">
      <form
        className="grid gap-4 md:grid-cols-[1fr_260px]"
        onSubmit={(e) => {
          e.preventDefault();
          addStudents(names);
          setText("");
          toast.success(names.length === 1 ? `${names[0]} is in your class.` : `${names.length} students added.`);
        }}
      >
        <div>
          <label htmlFor="new-names" className="block mb-1.5 text-[14px] font-extrabold text-[#15294d]">
            Names, one per line
          </label>
          <textarea
            id="new-names"
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={"Maya R\nLeo\nTeam Table 3"}
            className={`${INPUT} resize-y`}
          />
          {repeats.length > 0 && (
            <p className="mt-1 text-[13px] font-bold text-[#8a4b00]">
              Left out because the name is already used: {repeats.join(", ")}. Add an initial to tell them apart.
            </p>
          )}
          {over && <p className="mt-1 text-[13px] font-bold text-[#a3141d]">A class can have up to {MAX_STUDENTS} students.</p>}
        </div>
        <div className="flex flex-col justify-between gap-3">
          <p className="text-[13px] font-bold text-[#5b6b85]">
            Use first names, initials or nicknames. On this device, students find their name when they start; in the game and on
            leaderboards everyone sees only a made-up agent name.
          </p>
          <ChunkyButton type="submit" color="lime" className="w-full py-3" disabled={!names.length || over}>
            <UserPlus size={18} /> {names.length > 1 ? `Add ${names.length} students` : "Add student"}
          </ChunkyButton>
        </div>
      </form>
    </Card>
  );
}

/* ============================================================
 * One student
 * ========================================================== */

export function StudentReport({ kid }: { kid: KidProfile }) {
  const [, navigate] = useLocation();
  const { family, today, resetKid, removeKid } = useGame();
  const c = classroomOf(family);
  const s = studentStats(kid, c, today);
  const access = accessFor(family, kid);
  const tasks = tasksFor(c, kid.id).filter((a) => findLesson(a.lessonId));
  const weak = weakAreas(kid.progress).slice(0, 5);
  const recent = [...kid.progress.activity].reverse().filter((a) => a.kind !== "mission").slice(0, 8);
  const badges = BADGES.filter((b) => kid.progress.badges.includes(b.id));
  const days = useMemo(() => dailyMinutes([kid], today), [kid, today]);
  const [assigning, setAssigning] = useState<string[] | null>(null);
  const name = studentName(kid);

  return (
    <>
      <LinkButton onClick={() => navigate("/teacher/students")}>
        <ChevronLeft size={18} /> Students
      </LinkButton>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <Avatar kid={kid} size={72} />
          <div className="min-w-0">
            <NameEditor kid={kid} />
            <p className="text-[14px] font-bold text-[#5b6b85]">
              Agent {kid.username} · Level {s.level} · {s.xp} XP{kid.remote && " · Plays on their own device"}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <ChunkyButton color="white" className="py-2.5 text-[15px]" onClick={() => navigate(`/teacher/modules/${kid.id}`)}>
            <LayoutGrid size={17} /> Module access
          </ChunkyButton>
          <ChunkyButton color="lime" className="py-2.5 text-[15px]" onClick={() => setAssigning([])}>
            <ClipboardList size={17} /> Set a task
          </ChunkyButton>
        </div>
      </div>

      <Tiles
        items={[
          { label: "Answers right", value: percent(s.accuracy) },
          { label: "Tasks done", value: `${s.tasksDone}/${s.tasks}`, note: s.tasksOverdue ? `${s.tasksOverdue} overdue` : undefined },
          { label: "Average task score", value: percent(s.taskScore) },
          { label: "Lessons passed", value: s.passed },
          { label: "Practice", value: `${s.weekMinutes}m`, note: `this week · ${s.totalMinutes}m in 90 days` },
          { label: "Day streak", value: s.streak, note: s.lastActive ? `Last active ${s.daysAway === 0 ? "today" : formatDay(s.lastActive)}` : "Not started yet" },
        ]}
      />

      <div className="grid gap-5 lg:grid-cols-2 items-start">
        <Card title="Tasks">
          {tasks.length ? (
            <ul className="divide-y-2 divide-[#eef3f5] -my-2">
              {tasks.map((a) => {
                const { world, lesson } = findLesson(a.lessonId)!;
                const r = a.results[kid.id];
                return (
                  <li key={a.id}>
                    <button onClick={() => navigate(`/teacher/tasks/${a.id}`)} className="w-full py-2.5 flex items-center gap-3 text-left">
                      <span className="text-xl" aria-hidden>{world.icon}</span>
                      <span className="flex-1 min-w-0">
                        <span className="block font-extrabold text-[14px] text-[#15294d]">{lesson.title}</span>
                        <span className="block text-[13px] font-bold text-[#5b6b85]">
                          {r ? `Best ${r.bestPct}%, first try ${r.firstPct}%` : dueLabel(a.dueOn, today)}
                        </span>
                      </span>
                      <StatusChip status={taskStatus(a, kid.id, today)} />
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <Empty>No tasks for {name} yet.</Empty>
          )}
        </Card>

        <Card title="Practice per day" sub="Minutes, last 14 days">
          <DayBars days={days} />
        </Card>

        <Card title="Needs practice" sub="Lessons with missed questions, or not passed yet">
          {weak.length ? (
            <ul className="divide-y-2 divide-[#eef3f5] -my-2">
              {weak.map((w) => (
                <li key={w.lesson.id} className="py-2.5 flex items-center justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block font-extrabold text-[14px] text-[#15294d]">{w.world.icon} {w.lesson.title}</span>
                    <span className="block text-[13px] font-bold text-[#5b6b85]">
                      {w.openQuestions ? `${w.openQuestions} missed question${w.openQuestions === 1 ? "" : "s"}` : "Not passed yet"}
                    </span>
                  </span>
                  <LinkButton className="shrink-0" onClick={() => setAssigning([w.lesson.id])}>Set as task</LinkButton>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>Nothing yet. Missed questions show up here.</Empty>
          )}
        </Card>

        <Card title="Recent activity">
          {recent.length ? (
            <ul className="divide-y-2 divide-[#eef3f5] -my-2">
              {recent.map((a, i) => (
                <li key={i} className="py-2 flex items-center justify-between gap-3 text-[14px] font-bold text-[#3c4a63]">
                  <span className="min-w-0">
                    <span className="block font-extrabold text-[#15294d]">
                      {a.kind === "review" ? "Practised missed questions" : a.kind === "skip" ? "Took a test-out" : (findLesson(a.lessonId ?? "")?.lesson.title ?? "Lesson")}
                    </span>
                    <span className="text-[13px] text-[#5b6b85]">{formatDay(a.date, true)} · {Math.max(1, Math.round(a.seconds / 60))}m</span>
                  </span>
                  <span className="shrink-0">{a.correct}/{a.total} right{a.kind !== "review" && (a.passed ? "" : ", not passed")}</span>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>{name} hasn't played yet.</Empty>
          )}
        </Card>
      </div>

      <Card title="Modules">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-[14px] font-bold text-[#3c4a63] tabular-nums">
            <thead>
              <tr className="text-left text-[13px] text-[#5b6b85]">
                <th className="font-extrabold pb-2">Module</th>
                <th className="font-extrabold pb-2 w-[34%]">Lessons passed</th>
                <th className="font-extrabold pb-2 text-right">Answers right</th>
                <th className="font-extrabold pb-2 text-right">Access</th>
              </tr>
            </thead>
            <tbody>
              {WORLDS.map((w) => {
                const m = moduleStats(kid, w);
                return (
                  <tr key={w.id} className="border-t-2 border-[#eef3f5]">
                    <td className="py-2 pr-3 font-extrabold text-[#15294d]">{w.icon} {w.name}</td>
                    <td className="py-2 pr-3">
                      <span className="grid grid-cols-[1fr_auto] items-center gap-2">
                        <Meter value={Math.round((m.passed / m.total) * 100)} label={`${w.name} lessons passed`} />
                        {m.passed}/{m.total}
                      </span>
                    </td>
                    <td className="py-2 text-right">{percent(m.accuracy) ?? "–"}</td>
                    <td className="py-2 text-right">
                      {moduleMode(access, w.id) === "closed" ? "Closed" : canOpenWorld(w, kid.progress, access) ? "Open" : "Not unlocked yet"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {badges.length > 0 && (
        <Card title={`Badges (${badges.length})`}>
          <ul className="flex flex-wrap gap-2">
            {badges.map((b) => (
              <li key={b.id} className="rounded-xl bg-[#fff4d6] px-3 py-1.5 text-[14px] font-extrabold text-[#5f4300]">{b.icon} {b.name}</li>
            ))}
          </ul>
        </Card>
      )}

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <ConfirmButton
          title={`Reset ${name}'s progress?`}
          detail="Their lessons, XP, rewards and task scores are erased, and they start from the beginning. This can't be undone."
          confirm="Reset progress"
          onConfirm={() => {
            resetKid(kid.id);
            toast(`${name}'s progress was reset.`);
          }}
        >
          Reset progress
        </ConfirmButton>
        <ConfirmButton
          title={`Remove ${name} from the class?`}
          detail={
            kid.remote
              ? "They leave your class, and their results are erased here and online. They keep their own progress on their device. This can't be undone."
              : "Their agent and all their progress are erased. This can't be undone."
          }
          confirm="Remove student"
          onConfirm={() => {
            navigate("/teacher/students");
            removeKid(kid.id);
            toast(`${name} was removed.`);
          }}
        >
          Remove student
        </ConfirmButton>
      </div>
      <AssignTask what={assigning && { lessonIds: assigning, kidIds: [kid.id] }} onClose={() => setAssigning(null)} />
    </>
  );
}

function NameEditor({ kid }: { kid: KidProfile }) {
  const { family, updateStudent } = useGame();
  const [draft, setDraft] = useState<string | null>(null);
  if (draft === null) {
    return (
      <h1 className="flex items-center gap-2 font-display font-extrabold text-[1.75rem] leading-tight text-[#15294d]">
        <span className="truncate">{studentName(kid)}</span>
        <button onClick={() => setDraft(studentName(kid))} aria-label="Change name" className="shrink-0 w-9 h-9 rounded-full bg-[#eaf0f3] grid place-items-center">
          <Pencil size={16} />
        </button>
      </h1>
    );
  }
  const name = cleanName(draft);
  const taken = !!family?.kids.some((k) => k.id !== kid.id && studentName(k).toLowerCase() === name.toLowerCase());
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!name || taken) return;
        updateStudent(kid.id, { displayName: name });
        setDraft(null);
      }}
    >
      <div className="flex gap-2">
        <input autoFocus aria-label="Student's name" maxLength={MAX_NAME_LENGTH} value={draft} onChange={(e) => setDraft(e.target.value)} className={INPUT} />
        <ChunkyButton type="submit" className="py-2 px-4 text-[15px]" disabled={!name || taken}>Save</ChunkyButton>
        <LinkButton onClick={() => setDraft(null)}>Cancel</LinkButton>
      </div>
      {taken && <p className="mt-1 text-[13px] font-bold text-[#a3141d]">Another student has that name.</p>}
    </form>
  );
}
