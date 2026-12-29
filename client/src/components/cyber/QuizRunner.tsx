/**
 * Runs a list of questions: answer → Check → explanation → Continue.
 * Formats: multiple choice, two-bin sorting, spot the red flags, put in order,
 * match pairs, and type the answer. Any question can show a chat message or a
 * picture (Visual). Shared by lessons, Recharge Stations, Review and skip
 * tests; boss battles use the same QuestionBody and AnswerBar. With `lives`, the run ends early
 * once that many answers are wrong. V.I.P agents (`perRight`) see their score live above the question.
 */
import { useState } from "react";
import { ASSETS } from "@/lib/gameData";
import { normalizeAnswer, prepareQuestion, streakLevel, type AnswerResult, type PreparedQuestion } from "@/lib/gameRules";
import { ChatBubble, ChunkyButton } from "@/components/cyber/UI";
import { StreakBar } from "@/components/cyber/StreakBar";
import { VisualView } from "@/components/cyber/Visuals";
import { Check, Crown, Flag, Shield, X, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type Q<T extends PreparedQuestion["type"]> = Extract<PreparedQuestion, { type: T }>;

export type Response =
  | { type: "choice"; selected: number | null }
  | { type: "sort"; placed: (0 | 1 | null)[] }
  | { type: "spot"; flags: boolean[] }
  | { type: "order"; seq: number[] }
  | { type: "match"; assign: (number | null)[]; active: number | null }
  | { type: "input"; text: string };

export function initialResponse(q: PreparedQuestion | undefined): Response {
  switch (q?.type) {
    case "sort":
      return { type: "sort", placed: q.items.map(() => null) };
    case "spot":
      return { type: "spot", flags: q.parts.map(() => false) };
    case "order":
      return { type: "order", seq: [] };
    case "match":
      return { type: "match", assign: q.pairs.map(() => null), active: 0 };
    case "input":
      return { type: "input", text: "" };
    default:
      return { type: "choice", selected: null };
  }
}

export function isReady(q: PreparedQuestion, r: Response) {
  if (q.type === "choice" && r.type === "choice") return r.selected !== null;
  if (q.type === "sort" && r.type === "sort") return r.placed.every((b) => b !== null);
  if (q.type === "spot" && r.type === "spot") return r.flags.some(Boolean);
  if (q.type === "order" && r.type === "order") return r.seq.length === q.steps.length;
  if (q.type === "match" && r.type === "match") return r.assign.every((a) => a !== null);
  if (q.type === "input" && r.type === "input") return normalizeAnswer(r.text).length > 0;
  return false;
}

export function isCorrectAnswer(q: PreparedQuestion, r: Response) {
  if (q.type === "choice" && r.type === "choice") return r.selected === q.answer;
  if (q.type === "sort" && r.type === "sort") return q.items.every((it, i) => r.placed[i] === it.bin);
  if (q.type === "spot" && r.type === "spot") return q.parts.every((p, i) => r.flags[i] === !!p.flag);
  if (q.type === "order" && r.type === "order") return r.seq.every((v, i) => v === i);
  if (q.type === "match" && r.type === "match") return r.assign.every((a, i) => a === i);
  if (q.type === "input" && r.type === "input") {
    const typed = normalizeAnswer(r.text);
    return q.accept.some((a) => normalizeAnswer(a) === typed);
  }
  return false;
}

const INSTRUCTIONS: Partial<Record<PreparedQuestion["type"], string>> = {
  sort: "Tap a button under each one to sort it.",
  spot: "Tap every part that's a red flag 🚩. Tap again to unflag.",
  order: "Tap the steps in the right order. Tap a placed step to take it back.",
  match: "Tap a word on the left, then tap its match.",
};

export function QuizRunner({
  questions,
  onExit,
  onFinish,
  lives,
  perRight = 0,
  rematch = false,
  notes,
}: {
  questions: PreparedQuestion[];
  onExit: () => void;
  onFinish: (answers: AnswerResult[]) => void;
  /** Optional shields: the run stops after this many wrong answers. */
  lives?: number;
  /** V.I.P XP for each right answer. */
  perRight?: number;
  /** A missed question comes back once at the end. */
  rematch?: boolean;
  /** Why each question was picked, by key (Smart Practice). */
  notes?: Record<string, string>;
}) {
  const [queue, setQueue] = useState(questions);
  const [qi, setQi] = useState(0);
  const [response, setResponse] = useState<Response>(() => initialResponse(questions[0]));
  const [checked, setChecked] = useState(false);
  const [answers, setAnswers] = useState<AnswerResult[]>([]);

  const q = queue[qi];
  const total = queue.length;
  const again = answers.slice(0, qi).some((a) => a.key === q.key);
  const note = again ? "Second try. You've got this!" : notes?.[q.key];
  const ready = isReady(q, response);
  const correct = isCorrectAnswer(q, response);
  const mistakes = answers.filter((a) => !a.correct).length;
  // Right answers in a row, up to the latest one.
  const streak = answers.length - 1 - answers.findLastIndex((a) => !a.correct);
  const outOfLives = lives !== undefined && mistakes >= lives;

  const handleCheck = () => {
    if (!ready) return;
    setChecked(true);
    setAnswers((a) => [...a, { key: q.key, lessonId: q.lessonId, qIndex: q.qIndex, correct }]);
    // Prepared again, so its answers are in a new order.
    const back = rematch && !correct && !again && prepareQuestion(q.lessonId, q.qIndex);
    if (back) setQueue((all) => [...all, back]);
  };

  const handleNext = () => {
    if (qi < total - 1 && !outOfLives) {
      setQi(qi + 1);
      setResponse(initialResponse(queue[qi + 1]));
      setChecked(false);
    } else onFinish(answers);
  };

  return (
    <div className="relative h-full flex flex-col">
      {/* header: the space above the bar leaves room for the streak flames */}
      <div className="px-5 pt-9 flex items-center gap-3">
        <button onClick={onExit} className="text-[#6b7a90] hover:text-[#15294d]" aria-label="Quit">
          <X size={26} strokeWidth={2.6} />
        </button>
        <StreakBar done={answers.length} total={total} streak={streak} level={streakLevel(total, streak)} />
        {lives !== undefined ? (
          <span className="flex items-center gap-0.5" aria-label={`${Math.max(0, lives - mistakes)} shields left`}>
            {Array.from({ length: lives }, (_, i) => (
              <Shield
                key={i}
                size={18}
                strokeWidth={2.5}
                className={i < lives - mistakes ? "text-[#17b8c9] fill-[#bdeef3]" : "text-[#cfd9e3]"}
              />
            ))}
          </span>
        ) : (
          <span className="text-[14px] font-extrabold text-[#5b6b85]">
            {qi + 1}/{total}
          </span>
        )}
      </div>

      {perRight > 0 && <LiveScore answers={answers} perRight={perRight} />}
      {note && (
        <p className="px-5 pt-3 text-center text-[14px] font-extrabold text-[#6a3ad6]" aria-live="polite">
          {note}
        </p>
      )}
      <QuestionBody
        key={qi}
        q={q}
        response={response}
        checked={checked}
        onChange={setResponse}
        onSubmit={handleCheck}
        className={note || perRight ? "pt-4" : "pt-7"}
      />
      <AnswerBar
        q={q}
        checked={checked}
        correct={correct}
        ready={ready}
        note={outOfLives && "Out of shields! Let's see how you did."}
        perRight={perRight}
        nextLabel={qi < total - 1 && !outOfLives ? "Continue" : "Finish"}
        onCheck={handleCheck}
        onNext={handleNext}
      />
    </div>
  );
}

/** V.I.P: the score so far, updated with every answer. */
function LiveScore({ answers, perRight }: { answers: AnswerResult[]; perRight: number }) {
  const right = answers.filter((a) => a.correct).length;
  return (
    <p className="mx-5 mt-3 flex items-center justify-between rounded-full bg-[#15294d] px-4 py-1.5 text-[14px] font-extrabold tabular-nums text-white">
      <span className="flex items-center gap-2">
        <span className="live-dot" aria-hidden /> Live
      </span>
      <span>{answers.length ? `${Math.round((right / answers.length) * 100)}% right` : "Let's go!"}</span>
      <span className="flex items-center gap-1 text-[#ffd45e]">
        <Crown size={15} strokeWidth={2.8} aria-label="V.I.P" /> +{right * perRight} XP
      </span>
    </p>
  );
}

/** The question itself: Bolt asking, any chat or picture, and the answer buttons. */
export function QuestionBody({
  q,
  response,
  checked,
  onChange,
  onSubmit,
  className,
}: {
  q: PreparedQuestion;
  response: Response;
  checked: boolean;
  onChange: (r: Response) => void;
  onSubmit: () => void;
  className?: string;
}) {
  return (
    <div className={cn("flex-1 min-h-0 px-5 pb-3 overflow-y-auto app-scroll", className)}>
      <div className="flex items-end gap-2 mb-4">
        <img src={ASSETS.mascotThink} alt="" className="w-16 h-16 shrink-0" />
        <div className="card-chunky px-4 py-3 mb-2 flex-1">
          <p className="font-display font-extrabold text-[#15294d] text-[16px]">{q.q}</p>
        </div>
      </div>
      {q.chat && (
        <div className="mb-4">
          <ChatBubble from={q.chat.from} text={q.chat.text} />
        </div>
      )}
      {q.visual && (
        <div className="mb-4">
          <VisualView visual={q.visual} />
        </div>
      )}
      {INSTRUCTIONS[q.type] && <p className="mb-2.5 text-[13px] font-bold text-[#5b6b85]">{INSTRUCTIONS[q.type]}</p>}

      <div key={q.key}>
        {q.type === "choice" && response.type === "choice" && (
          <ChoiceView q={q} selected={response.selected} checked={checked} onPick={(i) => onChange({ type: "choice", selected: i })} />
        )}
        {q.type === "sort" && response.type === "sort" && (
          <SortView q={q} placed={response.placed} checked={checked} onPlace={(placed) => onChange({ type: "sort", placed })} />
        )}
        {q.type === "spot" && response.type === "spot" && (
          <SpotView q={q} flags={response.flags} checked={checked} onFlags={(flags) => onChange({ type: "spot", flags })} />
        )}
        {q.type === "order" && response.type === "order" && (
          <OrderView q={q} seq={response.seq} checked={checked} onSeq={(seq) => onChange({ type: "order", seq })} />
        )}
        {q.type === "match" && response.type === "match" && (
          <MatchView q={q} r={response} checked={checked} onChange={onChange} />
        )}
        {q.type === "input" && response.type === "input" && (
          <InputView
            q={q}
            text={response.text}
            checked={checked}
            onText={(text) => onChange({ type: "input", text })}
            onSubmit={onSubmit}
          />
        )}
      </div>
    </div>
  );
}

/** The bottom bar: Check, then the explanation and the button to move on. */
export function AnswerBar({
  q,
  checked,
  correct,
  ready,
  note,
  perRight = 0,
  nextLabel,
  onCheck,
  onNext,
}: {
  q: PreparedQuestion;
  checked: boolean;
  correct: boolean;
  ready: boolean;
  /** An extra line under the explanation. */
  note?: string | false;
  /** V.I.P XP for a right answer. */
  perRight?: number;
  nextLabel: string;
  onCheck: () => void;
  onNext: () => void;
}) {
  return (
    <div
      className={cn(
        "px-5 py-4 border-t-2 transition-colors",
        checked && correct && "bg-[#eefbe0] border-[#cdeaa3]",
        checked && !correct && "bg-[#ffecec] border-[#f6c4c4]",
        !checked && "bg-white border-[#e4eef0]",
      )}
    >
      {checked && (
        <div className="flex items-start gap-2 mb-3 animate-rise-in" aria-live="polite">
          <img src={correct ? ASSETS.mascotCheer : ASSETS.mascotSad} alt="" className="w-12 h-12 shrink-0" />
          <div className="min-w-0 flex-1">
            {correct && perRight > 0 && (
              <span className="vip-badge float-right ml-2 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[13px] font-extrabold animate-pop-in">
                <Crown size={14} strokeWidth={2.8} aria-label="V.I.P" /> +{perRight} XP
              </span>
            )}
            <p className={cn("font-display font-extrabold", correct ? "text-[#4a6d10]" : "text-[#c0262c]")}>
              {correct
                ? "Correct! Nice work, Agent."
                : q.type === "sort" || q.type === "spot" || q.type === "match" || q.type === "order"
                  ? "Almost! Check the red ones."
                  : "Not quite. Here's why:"}
            </p>
            <p className="text-[14px] font-semibold text-[#3c4a63] mt-0.5">{q.explain}</p>
            {note && (
              <p className="text-[13px] font-extrabold text-[#c0262c] mt-1">{note}</p>
            )}
          </div>
        </div>
      )}

      {!checked ? (
        <ChunkyButton color={ready ? "teal" : "white"} disabled={!ready} className="w-full py-4 text-lg" onClick={onCheck}>
          Check
        </ChunkyButton>
      ) : (
        <ChunkyButton color={correct ? "lime" : "coral"} className="w-full py-4 text-lg" onClick={onNext}>
          {nextLabel}
        </ChunkyButton>
      )}
    </div>
  );
}

/* ===================== Formats ===================== */

function ChoiceView({ q, selected, checked, onPick }: { q: Q<"choice">; selected: number | null; checked: boolean; onPick: (i: number) => void }) {
  return (
    <div className="space-y-3" role="radiogroup" aria-label="Answers">
      {q.options.map((opt, i) => {
        const chosen = selected === i;
        let state: "idle" | "correct" | "wrong" | "dim" = "idle";
        if (checked) state = i === q.answer ? "correct" : chosen ? "wrong" : "dim";
        return (
          <button
            key={i}
            role="radio"
            aria-checked={chosen}
            disabled={checked}
            onClick={() => onPick(i)}
            className={cn(
              "w-full text-left rounded-2xl border-2 px-4 py-3.5 font-bold text-[16px] flex items-center justify-between gap-2 transition-all duration-150",
              !checked && chosen && "border-[#17b8c9] bg-[#eaf7f9] shadow-[0_4px_0_#bfe7ec]",
              !checked && !chosen && "border-[#dce7ea] bg-white shadow-[0_4px_0_#dce7ea]",
              state === "correct" && "border-[#9bd42b] bg-[#eefbe0] text-[#4a6d10] shadow-[0_4px_0_#cdeaa3]",
              state === "wrong" && "border-[#ff5a5f] bg-[#ffecec] text-[#c0262c] shadow-[0_4px_0_#f6c4c4] animate-shake",
              state === "dim" && "border-[#e4eef0] bg-white text-[#8794a8] opacity-80",
            )}
          >
            <span>{opt}</span>
            {state === "correct" && <Check size={20} strokeWidth={3} className="shrink-0" />}
            {state === "wrong" && <XCircle size={20} strokeWidth={2.5} className="shrink-0" />}
          </button>
        );
      })}
    </div>
  );
}

function SortView({
  q,
  placed,
  checked,
  onPlace,
}: {
  q: Q<"sort">;
  placed: (0 | 1 | null)[];
  checked: boolean;
  onPlace: (placed: (0 | 1 | null)[]) => void;
}) {
  return (
    <div className="space-y-2.5">
      {q.items.map((item, i) => {
        const right = checked && placed[i] === item.bin;
        const wrong = checked && placed[i] !== item.bin;
        return (
          <div
            key={item.text}
            className={cn(
              "rounded-2xl border-2 bg-white p-3 transition-colors",
              !checked && "border-[#dce7ea]",
              right && "border-[#9bd42b] bg-[#f4fbe8]",
              wrong && "border-[#ff5a5f] bg-[#fff4f4]",
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-extrabold text-[15px] text-[#15294d]">{item.text}</p>
              {right && <Check size={18} strokeWidth={3} className="text-[#5f8a14] shrink-0" />}
              {wrong && <XCircle size={18} strokeWidth={2.5} className="text-[#c0262c] shrink-0" />}
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2" role="radiogroup" aria-label={`Sort: ${item.text}`}>
              {q.bins.map((bin, b) => {
                const on = placed[i] === b;
                return (
                  <button
                    key={bin}
                    role="radio"
                    aria-checked={on}
                    disabled={checked}
                    onClick={() => onPlace(placed.map((v, j) => (j === i ? (b as 0 | 1) : v)))}
                    className={cn(
                      "rounded-xl border-2 px-2 py-2 text-[13px] font-extrabold transition-colors",
                      on
                        ? q.neutral
                          ? b === 0
                            ? "bg-[#e3f6f9] border-[#17b8c9] text-[#0b5c66]"
                            : "bg-[#efe8ff] border-[#9a7be6] text-[#4b2c99]"
                          : b === 0
                            ? "bg-[#e6f8ea] border-[#9bd42b] text-[#3f5e0c]"
                            : "bg-[#fff1ec] border-[#ff9b80] text-[#a8411f]"
                        : "bg-[#f4fafb] border-[#dce7ea] text-[#5b6b85]",
                      checked && !on && "opacity-50",
                    )}
                  >
                    {bin}
                  </button>
                );
              })}
            </div>
            {wrong && (
              <p className="mt-2 text-[13px] font-bold text-[#a8302d]">
                This one goes in "{q.bins[item.bin]}". {item.why}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

function SpotView({ q, flags, checked, onFlags }: { q: Q<"spot">; flags: boolean[]; checked: boolean; onFlags: (f: boolean[]) => void }) {
  const { frame } = q;
  const header =
    frame.style === "email" ? (
      <div className="bg-[#f4f6f8] px-3 py-2 border-b-2 border-[#e4eef0]">
        <p className="text-[12.5px] font-extrabold text-[#15294d] break-words">From: {frame.from}</p>
        {frame.subject && <p className="text-[13.5px] font-extrabold text-[#15294d]">{frame.subject}</p>}
      </div>
    ) : (
      <p className="px-3 pt-2 text-[12px] font-extrabold uppercase tracking-wider text-[#5b6b85]">
        {frame.style === "sms" ? "📱 Text from " : frame.style === "post" ? "📣 Post by @" : frame.style === "chat" ? "💬 Message from " : "🔗 "}
        {frame.from}
      </p>
    );
  const missed = checked ? q.parts.map((p, i) => ({ p, i })).filter(({ p }) => p.flag) : [];

  return (
    <div>
      <div className={cn("rounded-2xl border-2 border-[#dce7ea] bg-white overflow-hidden", frame.style === "sms" && "rounded-[1.4rem]")}>
        {header}
        <p className="px-3 py-3 text-[15px] font-semibold text-[#15294d] leading-[2]">
          {q.parts.map((part, i) => {
            const on = flags[i];
            const isFlag = !!part.flag;
            const state = !checked ? (on ? "flagged" : "idle") : isFlag ? (on ? "found" : "missed") : on ? "wrong" : "idle";
            return (
              <button
                key={i}
                disabled={checked}
                aria-pressed={on}
                onClick={() => onFlags(flags.map((v, j) => (j === i ? !v : v)))}
                className={cn(
                  "inline rounded-md px-0.5 py-0.5 transition-colors text-left",
                  state === "idle" && "hover:bg-[#fff4d6]",
                  state === "flagged" && "bg-[#ffe0e0] text-[#b0262c] underline decoration-[#ff5a5f] decoration-2",
                  state === "found" && "bg-[#e6f8d4] text-[#3f6d0c] underline decoration-[#76a716] decoration-2",
                  state === "missed" && "bg-[#fff4d6] text-[#7a5300] underline decoration-dashed decoration-[#e0a400] decoration-2",
                  state === "wrong" && "bg-[#ffe0e0] text-[#b0262c] line-through",
                )}
              >
                {on && !checked && <Flag size={12} className="inline -mt-0.5 mr-0.5 fill-[#ff5a5f] text-[#ff5a5f]" />}
                {part.text}
              </button>
            );
          })}
        </p>
      </div>
      {checked && (
        <ul className="mt-3 space-y-1.5">
          {missed.map(({ p, i }) => (
            <li key={i} className="flex items-start gap-1.5 text-[13px] font-bold text-[#3c4a63]">
              <span className="shrink-0">{flags[i] ? "✅" : "⚠️"}</span>
              <span>
                <span className="font-extrabold text-[#15294d]">"{p.text.trim()}"</span> — {p.flag}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function OrderView({ q, seq, checked, onSeq }: { q: Q<"order">; seq: number[]; checked: boolean; onSeq: (s: number[]) => void }) {
  const remaining = q.shuffled.filter((i) => !seq.includes(i));
  const allRight = seq.every((v, i) => v === i);
  return (
    <div className="space-y-3">
      <ol className="space-y-2" aria-label="Your order">
        {q.steps.map((_, slot) => {
          const stepIndex = seq[slot];
          const filled = stepIndex !== undefined;
          const right = checked && stepIndex === slot;
          return (
            <li key={slot}>
              <button
                disabled={checked || !filled}
                onClick={() => onSeq(seq.slice(0, slot).concat(seq.slice(slot + 1)))}
                className={cn(
                  "w-full flex items-center gap-2 rounded-2xl border-2 px-3 py-2.5 text-left text-[15px] font-bold",
                  !filled && "border-dashed border-[#c9d6dc] bg-[#f7fafb] text-[#9aa8b9]",
                  filled && !checked && "border-[#17b8c9] bg-[#eaf7f9] text-[#15294d]",
                  checked && right && "border-[#9bd42b] bg-[#eefbe0] text-[#3f6d0c]",
                  checked && !right && "border-[#ff5a5f] bg-[#ffecec] text-[#b0262c]",
                )}
              >
                <span className="shrink-0 w-6 h-6 rounded-full bg-white border-2 border-current text-[12px] font-extrabold flex items-center justify-center">
                  {slot + 1}
                </span>
                <span className="flex-1">{filled ? q.steps[stepIndex] : "…"}</span>
                {checked && (right ? <Check size={18} strokeWidth={3} /> : <XCircle size={18} />)}
              </button>
            </li>
          );
        })}
      </ol>
      {!checked && remaining.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {remaining.map((i) => (
            <button
              key={i}
              onClick={() => onSeq([...seq, i])}
              className="rounded-xl border-2 border-[#dce7ea] bg-white px-3 py-2 text-[14px] font-extrabold text-[#15294d] shadow-[0_3px_0_#dce7ea] active:translate-y-[2px]"
            >
              {q.steps[i]}
            </button>
          ))}
        </div>
      )}
      {checked && !allRight && (
        <div className="rounded-2xl bg-[#f4fbe8] border-2 border-[#cdeaa3] px-3 py-2">
          <p className="text-[12px] font-extrabold uppercase tracking-wider text-[#4a6d10]">Right order</p>
          <ol className="mt-1 space-y-0.5 list-decimal list-inside text-[14px] font-bold text-[#15294d]">
            {q.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

const MATCH_COLORS = ["#17b8c9", "#ff7a59", "#9a5cf6", "#76a716", "#e0a400", "#e8415f"];

function MatchView({
  q,
  r,
  checked,
  onChange,
}: {
  q: Q<"match">;
  r: Extract<Response, { type: "match" }>;
  checked: boolean;
  onChange: (r: Extract<Response, { type: "match" }>) => void;
}) {
  const pickRight = (pairIndex: number) => {
    const target = r.active ?? r.assign.findIndex((a) => a === null);
    if (target < 0) return;
    const assign = r.assign.map((a, i) => (i === target ? pairIndex : a === pairIndex ? null : a));
    const nextActive = assign.findIndex((a) => a === null);
    onChange({ type: "match", assign, active: nextActive < 0 ? null : nextActive });
  };

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        {q.pairs.map((pair, i) => {
          const chosen = r.assign[i];
          const color = MATCH_COLORS[i % MATCH_COLORS.length];
          const right = checked && chosen === i;
          const active = !checked && r.active === i;
          return (
            <button
              key={pair.left}
              disabled={checked}
              onClick={() => onChange({ ...r, active: i })}
              className={cn(
                "w-full rounded-2xl border-2 bg-white px-3 py-2.5 text-left transition-colors",
                active ? "shadow-[0_4px_0_#bfe7ec]" : "border-[#dce7ea]",
                checked && right && "border-[#9bd42b] bg-[#f4fbe8]",
                checked && !right && "border-[#ff5a5f] bg-[#fff4f4]",
              )}
              style={active ? { borderColor: color } : undefined}
            >
              <p className="text-[14.5px] font-extrabold text-[#15294d] flex items-center gap-2">
                <span className="w-3 h-3 rounded-full shrink-0" style={{ background: color }} aria-hidden />
                {pair.left}
              </p>
              <p className={cn("mt-0.5 pl-5 text-[13.5px] font-bold", chosen === null ? "text-[#9aa8b9]" : "text-[#3c4a63]")}>
                → {chosen === null ? (active ? "now tap its match below" : "tap to choose") : q.pairs[chosen].right}
              </p>
              {checked && !right && <p className="mt-0.5 pl-5 text-[13px] font-extrabold text-[#4a6d10]">✓ {pair.right}</p>}
            </button>
          );
        })}
      </div>
      {!checked && (
        <div className="flex flex-wrap gap-2">
          {q.rights.map((pairIndex) => {
            const owner = r.assign.findIndex((a) => a === pairIndex);
            const color = owner >= 0 ? MATCH_COLORS[owner % MATCH_COLORS.length] : undefined;
            return (
              <button
                key={pairIndex}
                onClick={() => pickRight(pairIndex)}
                className={cn(
                  "rounded-xl border-2 px-3 py-2 text-[13.5px] font-extrabold text-[#15294d] shadow-[0_3px_0_#dce7ea] active:translate-y-[2px]",
                  owner >= 0 ? "bg-[#f4f6f8] opacity-70" : "bg-white border-[#dce7ea]",
                )}
                style={color ? { borderColor: color } : undefined}
              >
                {q.pairs[pairIndex].right}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function InputView({
  q,
  text,
  checked,
  onText,
  onSubmit,
}: {
  q: Q<"input">;
  text: string;
  checked: boolean;
  onText: (t: string) => void;
  onSubmit: () => void;
}) {
  const [showHint, setShowHint] = useState(false);
  return (
    <div className="space-y-2">
      <input
        value={text}
        disabled={checked}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        onChange={(e) => onText(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onSubmit()}
        placeholder={q.placeholder ?? "Type your answer"}
        aria-label="Your answer"
        className="w-full rounded-2xl border-2 border-[#dce7ea] bg-white px-4 py-3.5 font-mono text-xl font-extrabold uppercase tracking-wider text-[#15294d] placeholder:normal-case placeholder:tracking-normal placeholder:font-sans placeholder:text-[15px] placeholder:text-[#9aa8b9] outline-none focus:border-[#17b8c9]"
      />
      {checked ? (
        <p className="text-[13px] font-extrabold text-[#4a6d10]">Answer: {q.accept[0].toUpperCase()}</p>
      ) : (
        q.hint &&
        (showHint ? (
          <p className="rounded-xl bg-[#fff4d6] border-2 border-[#ffd86b] px-3 py-2 text-[13px] font-bold text-[#7a5300]">💡 {q.hint}</p>
        ) : (
          <button onClick={() => setShowHint(true)} className="text-[13px] font-extrabold text-[#0e8a98] underline">
            Need a hint?
          </button>
        ))
      )}
    </div>
  );
}
