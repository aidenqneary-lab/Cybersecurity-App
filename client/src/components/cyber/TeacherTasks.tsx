/** "From your teacher" on a student's Home: unfinished tasks, soonest due first. */
import { useLocation } from "wouter";
import { AlarmClock, CalendarDays, ClipboardList, Play } from "lucide-react";
import { dueLabel, type openTasks } from "@/lib/classroom";
import { lessonPath } from "@/lib/gameRules";
import { cn } from "@/lib/utils";

export function TeacherTasks({ tasks, today }: { tasks: ReturnType<typeof openTasks>; today: string }) {
  const [, navigate] = useLocation();
  if (!tasks.length) return null;
  return (
    <section className="rounded-3xl bg-white border-2 border-[#d8ccf5] shadow-[0_4px_0_#d8ccf5] p-4 animate-rise-in">
      <h2 className="font-display font-extrabold text-[#15294d] text-lg flex items-center gap-2">
        <ClipboardList size={20} className="text-[#6a3ad6]" /> From your teacher
      </h2>
      <ul className="mt-2 space-y-2">
        {tasks.map(({ assignment: a, status, found: { world, lesson } }) => (
          <li key={a.id}>
            <button
              onClick={() => navigate(lessonPath(world, lesson))}
              className="w-full rounded-2xl bg-[#f6f2ff] p-3 flex items-center gap-3 text-left active:translate-y-[2px] transition-transform"
            >
              <span className="text-2xl" aria-hidden>{world.icon}</span>
              <span className="flex-1 min-w-0">
                <span className="block font-display font-extrabold text-[#15294d] leading-tight">{lesson.title}</span>
                {a.note && <span className="block text-[13px] font-bold text-[#3c4a63] leading-snug">"{a.note}"</span>}
                <span
                  className={cn(
                    "mt-0.5 flex items-center gap-1 text-[13px] font-extrabold",
                    status === "overdue" ? "text-[#b3261e]" : "text-[#5b6b85]",
                  )}
                >
                  {status === "overdue" ? <AlarmClock size={14} /> : <CalendarDays size={14} />}
                  {dueLabel(a.dueOn, today)}
                </span>
              </span>
              <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-[#6a3ad6] text-white text-[13px] font-extrabold px-3 py-1.5">
                <Play size={12} className="fill-white" /> {status === "started" ? "Retry" : "Start"}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
