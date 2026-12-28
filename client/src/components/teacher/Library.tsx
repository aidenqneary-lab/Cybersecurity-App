/** Every lesson in the app: browse, read the content and answers, try it, and set it as a task. */
import { useState } from "react";
import { useLocation } from "wouter";
import { Check, ChevronDown, ChevronLeft, ClipboardList, Play, Search, X } from "lucide-react";
import { ChatBubble, ChunkyButton, RichText } from "@/components/cyber/UI";
import { VisualView } from "@/components/cyber/Visuals";
import { useGame } from "@/contexts/GameContext";
import { classroomOf, lessonMinutes } from "@/lib/classroom";
import { DIFFICULTY, WORLDS, type Lesson, type QuizQuestion, type World } from "@/lib/gameData";
import { RECHARGE_QUESTION_COUNT, passMark } from "@/lib/gameRules";
import { cn } from "@/lib/utils";
import { AssignTask } from "./AssignTask";
import { Card, Empty, INPUT, LinkButton, PageHead } from "./bits";

export const KIND: Record<Lesson["kind"], string> = { lesson: "Lesson", quiz: "Quiz", review: "Review", boss: "Boss battle" };

const howMany = (l: Lesson) =>
  l.kind === "boss"
    ? "questions from the whole module"
    : l.kind === "review"
      ? `${RECHARGE_QUESTION_COUNT} mixed questions`
      : `${l.quiz.length} questions`;

export function Library() {
  const [, navigate] = useLocation();
  const { family } = useGame();
  const [find, setFind] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [assigning, setAssigning] = useState(false);
  const [openIds, setOpenIds] = useState<string[]>([WORLDS[0].id]);
  const set = new Set(classroomOf(family).assignments.map((a) => a.lessonId));
  const q = find.trim().toLowerCase();
  const worlds = WORLDS.map((w) => ({
    world: w,
    lessons: !q || `${w.name} ${w.summary}`.toLowerCase().includes(q) ? w.lessons : w.lessons.filter((l) => `${l.title} ${l.topic}`.toLowerCase().includes(q)),
  })).filter((w) => w.lessons.length);

  return (
    <>
      <PageHead title="Lessons" sub="Open a lesson to read it or play it yourself. Tick the ones you want to set as tasks." />
      <label className="relative block max-w-md">
        <span className="sr-only">Search lessons</span>
        <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5b6b85]" />
        <input type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search, for example phishing" className={`${INPUT} pl-10! bg-white!`} />
      </label>
      {!worlds.length && <Card><Empty>No lessons match "{find}".</Empty></Card>}
      {worlds.map(({ world: w, lessons }) => {
        const open = !!q || openIds.includes(w.id);
        const diff = DIFFICULTY[w.difficulty];
        return (
          <section key={w.id} className="card-chunky overflow-hidden">
            <button
              onClick={() => setOpenIds(open ? openIds.filter((id) => id !== w.id) : [...openIds, w.id])}
              aria-expanded={open}
              className="w-full flex items-center gap-3 p-4 text-left"
            >
              <span className="text-3xl" aria-hidden>{w.icon}</span>
              <span className="flex-1 min-w-0">
                <span className="flex flex-wrap items-center gap-x-2 font-display font-extrabold text-lg leading-tight text-[#15294d]">
                  {w.name}
                  <span className="rounded-full px-2 py-0.5 text-[12px] font-sans" style={{ color: diff.color, background: diff.bg }}>
                    {diff.label}, ages {w.ages}
                  </span>
                </span>
                <span className="block text-[13px] font-bold text-[#5b6b85]">{w.summary}</span>
              </span>
              <ChevronDown size={22} className={cn("shrink-0 text-[#5b6b85] transition-transform", open && "rotate-180")} />
            </button>
            {open && (
              <ul className="border-t-2 border-[#eef3f5] divide-y-2 divide-[#eef3f5]">
                {lessons.map((l) => {
                  const on = picked.includes(l.id);
                  return (
                    <li key={l.id} className={cn("flex items-center gap-3 pl-4 pr-3", on && "bg-[#eaf7f9]")}>
                      <input
                        type="checkbox"
                        checked={on}
                        aria-label={`Choose ${l.title}`}
                        onChange={() => setPicked(on ? picked.filter((id) => id !== l.id) : [...picked, l.id])}
                        className="w-5 h-5 accent-[#0e8a98] shrink-0"
                      />
                      <button onClick={() => navigate(`/teacher/library/${l.id}`)} className="flex-1 min-w-0 py-3 text-left">
                        <span className="block font-extrabold text-[15px] text-[#15294d]">{l.title}</span>
                        <span className="block text-[13px] font-bold text-[#5b6b85]">
                          {KIND[l.kind]} · about {lessonMinutes(l)} min · {howMany(l)}
                          {set.has(l.id) && <span className="text-[#5a2bb0] font-extrabold"> · Already a task</span>}
                        </span>
                      </button>
                      <button
                        onClick={() => navigate(`/teacher/try/${l.id}`)}
                        aria-label={`Try ${l.title}`}
                        className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-[#e8f0f2] px-3 py-2 text-[13px] font-extrabold text-[#15294d] hover:bg-[#dbe7ea]"
                      >
                        <Play size={13} className="fill-[#15294d]" /> Try
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
      {picked.length > 0 && (
        <div className="sticky bottom-4 z-20 flex items-center justify-between gap-3 rounded-2xl bg-[#15294d] p-3 pl-5 text-white shadow-[0_12px_30px_-10px_rgba(21,41,77,0.6)]">
          <span className="font-extrabold text-[15px]">{picked.length} chosen</span>
          <span className="flex items-center gap-3">
            <button onClick={() => setPicked([])} className="inline-flex items-center gap-1 text-[14px] font-extrabold text-white/85">
              <X size={16} /> Clear
            </button>
            <ChunkyButton color="lime" className="py-2.5 text-[15px]" onClick={() => setAssigning(true)}>
              <ClipboardList size={17} /> Set as task{picked.length === 1 ? "" : "s"}
            </ChunkyButton>
          </span>
        </div>
      )}
      <AssignTask
        what={assigning ? { lessonIds: picked } : null}
        onClose={(saved) => {
          setAssigning(false);
          if (saved) setPicked([]);
        }}
      />
    </>
  );
}

/* ============================================================
 * One lesson: everything a student will see, with the answers
 * ========================================================== */

export function LessonPreview({ world, lesson }: { world: World; lesson: Lesson }) {
  const [, navigate] = useLocation();
  const [assigning, setAssigning] = useState(false);
  const boss = lesson.kind === "boss";
  return (
    <>
      <LinkButton onClick={() => navigate("/teacher/library")}>
        <ChevronLeft size={18} /> Lessons
      </LinkButton>
      <PageHead
        title={lesson.title}
        sub={`${world.icon} ${world.name} · ${KIND[lesson.kind]} · ages ${world.ages} · about ${lessonMinutes(lesson)} min`}
      >
        <ChunkyButton color="teal" className="py-2.5 text-[15px]" style={{ "--btn": "#0b7482", "--btn-d": "#075561" } as React.CSSProperties} onClick={() => navigate(`/teacher/try/${lesson.id}`)}>
          <Play size={16} className="fill-white" /> Try it
        </ChunkyButton>
        <ChunkyButton color="lime" className="py-2.5 text-[15px]" onClick={() => setAssigning(true)}>
          <ClipboardList size={17} /> Set as task
        </ChunkyButton>
      </PageHead>
      <p className="text-[15px] font-bold text-[#3c4a63]">
        {boss
          ? "Students answer questions to beat the boss. It mixes the questions below with others from this module and earlier ones, so every battle is different."
          : lesson.kind === "review"
            ? "Recap cards, then the questions below mixed with others from earlier in this module."
            : `Topic: ${lesson.topic}. To pass, students need ${passMark(lesson.quiz.length)} of ${lesson.quiz.length} questions right. They can try again as often as they like.`}
      </p>

      {lesson.cards.length > 0 && (
        <Card title={boss ? "The story" : "What students read"} sub={`${lesson.cards.length} card${lesson.cards.length === 1 ? "" : "s"}`}>
          <ol className="grid gap-4 lg:grid-cols-2">
            {lesson.cards.map((card, i) => (
              <li key={i} className="rounded-2xl bg-[#f4fafb] p-4 min-w-0">
                <h3 className="font-display font-extrabold text-[17px] leading-tight text-[#15294d]">{card.emoji} {card.heading}</h3>
                <p className="mt-1.5 text-[15px] font-semibold leading-relaxed text-[#3c4a63]"><RichText text={card.body} /></p>
                {card.chat && <div className="mt-3"><ChatBubble {...card.chat} /></div>}
                {card.visual && <div className="mt-3"><VisualView visual={card.visual} /></div>}
                {card.activity && <p className="mt-3 text-[13px] font-extrabold text-[#0b6f7b]">Includes a hands-on activity. Try the lesson to see it.</p>}
                {card.deeper && (
                  <p className="mt-3 text-[14px] font-semibold leading-relaxed text-[#3c3463]">
                    <strong className="text-[#5a2bb0]">Go deeper (optional):</strong> <RichText text={card.deeper} />
                  </p>
                )}
              </li>
            ))}
          </ol>
        </Card>
      )}

      <Card title="Questions and answers" sub="The answers are shuffled each time a student plays.">
        <ol className="divide-y-2 divide-[#eef3f5] -my-3">
          {lesson.quiz.map((q, i) => (
            <li key={i} className="py-4 grid gap-3 md:grid-cols-[28px_minmax(0,1fr)]">
              <span className="font-display font-extrabold text-lg leading-tight text-[#5b6b85]">{i + 1}</span>
              <div className="min-w-0 max-w-2xl space-y-3">
                <p className="font-extrabold text-[16px] leading-snug text-[#15294d]">{q.q}</p>
                {q.chat && <ChatBubble {...q.chat} />}
                {q.visual && <VisualView visual={q.visual} />}
                <Answers q={q} />
                <p className="text-[14px] font-bold text-[#5b6b85]">Why: {q.explain}</p>
              </div>
            </li>
          ))}
        </ol>
      </Card>
      <AssignTask what={assigning ? { lessonIds: [lesson.id] } : null} onClose={() => setAssigning(false)} />
    </>
  );
}

const Right = ({ children }: { children: React.ReactNode }) => (
  <li className="flex items-start gap-2 font-extrabold text-[#3f6d0c]">
    <Check size={18} strokeWidth={3} className="shrink-0 mt-0.5" aria-label="Right answer" /> <span>{children}</span>
  </li>
);

function Answers({ q }: { q: QuizQuestion }) {
  const list = "space-y-1.5 text-[15px] font-bold text-[#3c4a63]";
  switch (q.type) {
    case "sort":
      return (
        <div className="grid sm:grid-cols-2 gap-3">
          {q.bins.map((bin, b) => (
            <div key={bin} className="rounded-xl bg-[#f4fafb] p-3">
              <p className="mb-1.5 text-[14px] font-extrabold text-[#15294d]">{bin}</p>
              <ul className={list}>{q.items.filter((it) => it.bin === b).map((it) => <Right key={it.text}>{it.text}</Right>)}</ul>
            </div>
          ))}
        </div>
      );
    case "spot":
      return (
        <div>
          <p className="rounded-xl bg-[#f4fafb] p-3 text-[15px] font-semibold leading-relaxed text-[#15294d]">
            {q.parts.map((p, i) => (p.flag ? <mark key={i} className="rounded bg-[#ffe3e1] px-0.5 text-[#a3141d]">{p.text}</mark> : <span key={i}>{p.text}</span>))}
          </p>
          <p className="mt-1.5 text-[14px] font-bold text-[#5b6b85]">Students tap the {q.parts.filter((p) => p.flag).length} red flags, marked here.</p>
        </div>
      );
    case "order":
      return <ol className={`${list} list-decimal list-inside`}>{q.steps.map((s) => <li key={s}>{s}</li>)}</ol>;
    case "match":
      return <ul className={list}>{q.pairs.map((p) => <Right key={p.left}>{p.left} → {p.right}</Right>)}</ul>;
    case "input":
      return <ul className={list}><Right>{q.accept.join(" or ")}</Right></ul>;
    default:
      return (
        <ul className={list}>
          {q.options.map((o, i) => {
            const text = o.replace(" (correct)", "");
            return i === q.answer ? <Right key={i}>{text}</Right> : <li key={i} className="pl-[26px]">{text}</li>;
          })}
        </ul>
      );
  }
}
