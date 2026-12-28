/** The "Set a task" window: who it's for, when it's due and a note. Also edits a task that's already set. */
import { useState } from "react";
import { Link } from "wouter";
import { toast } from "sonner";
import { ClipboardList } from "lucide-react";
import { ChunkyButton } from "@/components/cyber/UI";
import { useGame } from "@/contexts/GameContext";
import { byName, dueLabel, studentName, type Assignment } from "@/lib/classroom";
import { WORLDS } from "@/lib/gameData";
import { addDays, findLesson } from "@/lib/gameRules";
import { newId } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { INPUT, LinkButton, Modal, Segmented } from "./bits";

interface Props {
  /** Lessons to set (none = choose one in the window), or the task to edit. Null keeps the window closed. */
  what: { lessonIds: string[]; kidIds?: string[] } | { task: Assignment } | null;
  onClose: (saved: boolean) => void;
}

export function AssignTask({ what, onClose }: Props) {
  const editing = !!what && "task" in what;
  const lessons = what ? ("task" in what ? [what.task.lessonId] : what.lessonIds).flatMap((id) => findLesson(id) ?? []) : [];
  return (
    <Modal
      open={!!what}
      onClose={() => onClose(false)}
      title={editing ? "Edit task" : lessons.length > 1 ? `Set ${lessons.length} tasks` : "Set a task"}
      sub={lessons.map((l) => `${l.world.icon} ${l.lesson.title}`).join(" · ") || undefined}
    >
      {what && <Form what={what} onClose={onClose} />}
    </Modal>
  );
}

function Form({ what, onClose }: { what: NonNullable<Props["what"]>; onClose: Props["onClose"] }) {
  const { family, today, updateClassroom } = useGame();
  const kids = [...(family?.kids ?? [])].sort(byName);
  const task = "task" in what ? what.task : null;
  const startIds = task ? task.kidIds : (("kidIds" in what && what.kidIds) || null);
  const [who, setWho] = useState<"all" | "some">(startIds ? "some" : "all");
  const [picked, setPicked] = useState<string[]>(startIds ?? []);
  const [due, setDue] = useState(task ? (task.dueOn ?? "") : addDays(today, 7));
  const [note, setNote] = useState(task?.note ?? "");
  const [chosen, setChosen] = useState("");
  const lessonIds = "lessonIds" in what ? (what.lessonIds.length ? what.lessonIds : chosen ? [chosen] : []) : [];
  const nobody = who === "some" && !picked.length;
  const ready = !nobody && (!!task || lessonIds.length > 0);

  const save = () => {
    const details = { kidIds: who === "all" ? null : picked, dueOn: due || null, note: note.trim() };
    if (task) {
      updateClassroom((c) => ({ ...c, assignments: c.assignments.map((a) => (a.id === task.id ? { ...a, ...details } : a)) }));
      toast.success("Task updated.");
    } else {
      const fresh = lessonIds.map((lessonId) => ({ id: newId(), lessonId, assignedOn: today, results: {}, ...details }));
      updateClassroom((c) => ({ ...c, assignments: [...fresh, ...c.assignments] }));
      toast.success(fresh.length === 1 ? "Task set." : `${fresh.length} tasks set.`, {
        description: "Students will see it on their Home page.",
      });
    }
    onClose(true);
  };

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (ready) save();
      }}
    >
      {"lessonIds" in what && !what.lessonIds.length && (
        <div>
          <label htmlFor="task-lesson" className="block mb-1.5 text-[14px] font-extrabold text-[#15294d]">
            Lesson
          </label>
          <select id="task-lesson" value={chosen} onChange={(e) => setChosen(e.target.value)} className={INPUT}>
            <option value="">Choose a lesson</option>
            {WORLDS.map((w) => (
              <optgroup key={w.id} label={`${w.name} (ages ${w.ages})`}>
                {w.lessons.map((l) => (
                  <option key={l.id} value={l.id}>{l.title}</option>
                ))}
              </optgroup>
            ))}
          </select>
          <p className="mt-1.5 text-[13px] font-bold text-[#5b6b85]">
            {chosen ? (
              <Link href={`/teacher/library/${chosen}`} className="text-[#0b6f7b] font-extrabold hover:underline">See what's in this lesson</Link>
            ) : (
              "You can read or try every lesson on the Lessons page."
            )}
          </p>
        </div>
      )}
      <div>
        <p className="mb-1.5 text-[14px] font-extrabold text-[#15294d]">Who is it for?</p>
        <Segmented
          label="Who is it for?"
          value={who}
          onChange={setWho}
          options={[
            { value: "all", label: "Whole class" },
            { value: "some", label: "Choose students" },
          ]}
        />
        {who === "all" ? (
          <p className="mt-1.5 text-[13px] font-bold text-[#5b6b85]">Students you add later get it too.</p>
        ) : kids.length ? (
          <div className="mt-2 max-h-48 overflow-y-auto rounded-xl border-2 border-[#dce7ea] p-1.5 grid sm:grid-cols-2">
            {kids.map((k) => {
              const on = picked.includes(k.id);
              return (
                <label key={k.id} className={cn("flex items-center gap-2 rounded-lg px-2 py-1.5 text-[14px] font-bold text-[#15294d] cursor-pointer min-w-0", on && "bg-[#eaf7f9]")}>
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() => setPicked(on ? picked.filter((id) => id !== k.id) : [...picked, k.id])}
                    className="w-4.5 h-4.5 accent-[#0e8a98] shrink-0"
                  />
                  <span className="truncate">{studentName(k)}</span>
                </label>
              );
            })}
          </div>
        ) : (
          <p className="mt-1.5 text-[13px] font-bold text-[#5b6b85]">No students yet.</p>
        )}
      </div>

      <div>
        <label htmlFor="task-due" className="block mb-1.5 text-[14px] font-extrabold text-[#15294d]">
          Due date
        </label>
        <input id="task-due" type="date" min={task ? undefined : today} value={due} onChange={(e) => setDue(e.target.value)} className={INPUT} />
        <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[13px] font-bold text-[#5b6b85]">
          <span>{dueLabel(due || null, today)}</span>
          {[
            ["Tomorrow", addDays(today, 1)],
            ["In a week", addDays(today, 7)],
            ["No due date", ""],
          ].map(([label, day]) => (
            <LinkButton key={label} className="text-[13px]" onClick={() => setDue(day)}>
              {label}
            </LinkButton>
          ))}
        </p>
      </div>

      <div>
        <label htmlFor="task-note" className="block mb-1.5 text-[14px] font-extrabold text-[#15294d]">
          Note for students (optional)
        </label>
        <input
          id="task-note"
          value={note}
          maxLength={120}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Read the cards before the quiz"
          className={INPUT}
        />
      </div>

      <ChunkyButton type="submit" color="lime" className="w-full py-3.5" disabled={!ready}>
        <ClipboardList size={18} /> {task ? "Save changes" : "Set task"}
      </ChunkyButton>
      {nobody && <p className="text-center text-[13px] font-bold text-[#5b6b85]">Choose at least one student.</p>}
    </form>
  );
}
