/**
 * Teacher portal (/teacher/...), behind a 5-digit PIN.
 *
 *  /teacher                     overview: class numbers, who needs help, current tasks
 *  /teacher/students(/:id)      add and name students; one student's full report
 *  /teacher/tasks(/:id)         tasks set, and how each student did
 *  /teacher/library(/:lesson)   every lesson, with its content and answers
 *  /teacher/try/:lesson         play a lesson as a student would; nothing is saved
 *  /teacher/modules(/:student)  which modules the class, or one student, can open
 *  /teacher/reports             class-wide results and the gradebook
 *  /teacher/settings            class name, PIN, delete data
 */
import { useEffect, useRef, type ReactNode } from "react";
import { Link, Redirect, useLocation } from "wouter";
import { BarChart3, BookOpen, ClipboardList, Home, LayoutGrid, Lock, Settings as Cog, Users } from "lucide-react";
import { useGame } from "@/contexts/GameContext";
import { ASSETS } from "@/lib/gameData";
import { TEACHER_PIN_LENGTH, classroomOf } from "@/lib/classroom";
import { findLesson } from "@/lib/gameRules";
import { TeacherGate } from "@/components/teacher/TeacherGate";
import { Overview } from "@/components/teacher/Overview";
import { StudentReport, Students } from "@/components/teacher/Students";
import { TaskReport, Tasks } from "@/components/teacher/Tasks";
import { LessonPreview, Library } from "@/components/teacher/Library";
import { TryLesson } from "@/components/teacher/TryLesson";
import { Modules } from "@/components/teacher/Modules";
import { Reports } from "@/components/teacher/Reports";
import { Settings } from "@/components/teacher/Settings";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "", label: "Overview", icon: Home },
  { to: "students", label: "Students", icon: Users },
  { to: "tasks", label: "Tasks", icon: ClipboardList },
  { to: "library", label: "Lessons", icon: BookOpen },
  { to: "modules", label: "Modules", icon: LayoutGrid },
  { to: "reports", label: "Reports", icon: BarChart3 },
  { to: "settings", label: "Settings", icon: Cog },
];

/** A shared device left open on the portal locks itself. */
const IDLE_MS = 10 * 60_000;

export default function Teacher() {
  const { family, parentUnlocked, lockParent } = useGame();
  const [location] = useLocation();
  const [, , section = "", id] = location.split("/");
  const open = parentUnlocked && family?.role === "teacher" && family.pinLength === TEACHER_PIN_LENGTH;

  useEffect(() => {
    if (!open) return;
    let timer = setTimeout(lockParent, IDLE_MS);
    const awake = () => {
      clearTimeout(timer);
      timer = setTimeout(lockParent, IDLE_MS);
    };
    const events = ["pointerdown", "keydown", "wheel", "touchmove"];
    events.forEach((e) => window.addEventListener(e, awake, { passive: true }));
    return () => {
      clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, awake));
    };
  }, [open, lockParent]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [location, open]);

  if (!open) return <TeacherGate />;
  if (section === "try") {
    const found = findLesson(id);
    return found ? <TryLesson key={id} {...found} /> : <Redirect to="/teacher/library" />;
  }
  return <Shell section={section}>{renderPage(section, id)}</Shell>;

  function renderPage(section: string, id?: string): ReactNode {
    const kid = family!.kids.find((k) => k.id === id);
    switch (section) {
      case "":
        return <Overview />;
      case "students":
        if (!id) return <Students />;
        return kid ? <StudentReport key={id} kid={kid} /> : <Redirect to="/teacher/students" />;
      case "tasks": {
        if (!id) return <Tasks />;
        const task = classroomOf(family).assignments.find((a) => a.id === id);
        return task ? <TaskReport key={id} task={task} /> : <Redirect to="/teacher/tasks" />;
      }
      case "library": {
        if (!id) return <Library />;
        const found = findLesson(id);
        return found ? <LessonPreview key={id} {...found} /> : <Redirect to="/teacher/library" />;
      }
      case "modules":
        return <Modules kid={kid} />;
      case "reports":
        return <Reports />;
      case "settings":
        return <Settings />;
      default:
        return <Redirect to="/teacher" />;
    }
  }
}

function Shell({ section, children }: { section: string; children: ReactNode }) {
  const [, navigate] = useLocation();
  const { family, lockParent } = useGame();
  const nav = useRef<HTMLElement>(null);

  // On phones the tabs scroll sideways: keep the current one in view.
  useEffect(() => {
    const tab = nav.current?.querySelector<HTMLElement>("[aria-current]");
    if (nav.current && tab) nav.current.scrollLeft = tab.offsetLeft - (nav.current.clientWidth - tab.offsetWidth) / 2;
  }, [section]);

  const lock = (
    <button
      onClick={() => {
        lockParent();
        navigate("/login");
      }}
      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 px-3 py-2 text-[14px] font-extrabold text-white"
    >
      <Lock size={15} /> Lock<span className="hidden md:inline"> portal</span>
    </button>
  );
  return (
    <div className="min-h-[100dvh] bg-[#f4fafb] md:grid md:grid-cols-[224px_minmax(0,1fr)]">
      <aside className="sticky top-0 z-30 bg-[#15294d] text-white md:h-[100dvh] md:flex md:flex-col md:p-4">
        <div className="flex items-center gap-3 px-4 pt-3 md:p-0 md:mb-5">
          <img src={ASSETS.logo} alt="" className="w-9 h-9 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="font-display font-extrabold text-[17px] leading-tight truncate">{classroomOf(family).name}</p>
            <p className="text-[12px] font-bold text-white/75">Teacher portal</p>
          </div>
          <div className="md:hidden">{lock}</div>
        </div>
        <nav ref={nav} aria-label="Teacher portal" className="flex md:flex-col gap-1 overflow-x-auto app-scroll px-3 py-2 md:p-0">
          {NAV.map(({ to, label, icon: Icon }) => {
            const active = section === to;
            return (
              <Link
                key={to}
                href={to ? `/teacher/${to}` : "/teacher"}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "shrink-0 flex items-center gap-2.5 rounded-xl px-3 py-2 md:py-2.5 text-[15px] font-extrabold focus-visible:outline-white!",
                  active ? "bg-white text-[#15294d]" : "text-white/85 hover:bg-white/10",
                )}
              >
                <Icon size={19} strokeWidth={2.4} /> {label}
              </Link>
            );
          })}
        </nav>
        <div className="hidden md:grid mt-auto">{lock}</div>
      </aside>
      <main className="px-4 md:px-8 py-6 md:py-8 min-w-0">
        <div className="max-w-6xl mx-auto space-y-5">{children}</div>
      </main>
    </div>
  );
}
