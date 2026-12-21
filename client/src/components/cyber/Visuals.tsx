/**
 * Draws a lesson's example pictures (lib/content/types.ts → Visual): fake emails,
 * texts and posts, web addresses taken apart, flows of steps, terminals, code,
 * a Caesar alphabet strip, bar meters, tile grids and defense layers.
 * Everything is plain HTML/CSS so it stays sharp, light and readable at any size.
 */
import type { CompareColumn, Tone, Visual } from "@/lib/content/types";
import { RichText } from "@/components/cyber/UI";
import { cn } from "@/lib/utils";
import { Lock, LockOpen, ArrowRight, ArrowDown, TriangleAlert } from "lucide-react";

const TONE: Record<Tone, { fg: string; bg: string; border: string }> = {
  good: { fg: "#3f6d0c", bg: "#eefbe0", border: "#b8e07a" },
  bad: { fg: "#b0262c", bg: "#ffecec", border: "#f4a9a9" },
  info: { fg: "#0e6b78", bg: "#e6f7f9", border: "#a6e3ec" },
};

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function shiftLetter(ch: string, shift: number) {
  const i = ALPHABET.indexOf(ch.toUpperCase());
  if (i < 0) return ch;
  return ALPHABET[(((i + shift) % 26) + 26) % 26];
}

export function VisualView({ visual }: { visual: Visual }) {
  switch (visual.kind) {
    case "email":
      return (
        <figure className="rounded-2xl border-2 border-[#dce7ea] bg-white overflow-hidden" aria-label="Example email">
          <div className="bg-[#f4f6f8] px-3 py-2 border-b-2 border-[#e4eef0]">
            <p className="text-[13px] font-extrabold text-[#15294d] truncate">
              {visual.from} <span className="font-bold text-[#6b7a90]">&lt;{visual.address}&gt;</span>
            </p>
            <p className="text-[14px] font-extrabold text-[#15294d] truncate">{visual.subject}</p>
          </div>
          <div className="px-3 py-3 text-[14px] font-semibold text-[#3c4a63] leading-relaxed">
            <RichText text={visual.body} />
            {visual.button && (
              <span className="mt-3 block w-max rounded-lg bg-[#2f6fe4] px-4 py-2 text-[13px] font-extrabold text-white">
                {visual.button}
              </span>
            )}
          </div>
        </figure>
      );

    case "sms":
      return (
        <figure className="rounded-[1.6rem] border-[5px] border-[#15294d] bg-[#f4f6f8] px-3 py-3 max-w-[300px] mx-auto" aria-label="Example text message">
          <p className="text-center text-[12px] font-extrabold text-[#6b7a90]">{visual.from}</p>
          <p className="mt-2 rounded-2xl rounded-bl-sm bg-[#e4e7ec] px-3 py-2 text-[14px] font-semibold text-[#15294d] break-words">
            {visual.text}
          </p>
        </figure>
      );

    case "post":
      return (
        <figure className="rounded-2xl border-2 border-[#dce7ea] bg-white overflow-hidden" aria-label="Example social media post">
          <div className="flex items-center gap-2 px-3 pt-3">
            <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#ff7a59] to-[#ffc93c]" aria-hidden />
            <p className="text-[13px] font-extrabold text-[#15294d]">@{visual.author}</p>
          </div>
          <p className="px-3 py-2 text-[14px] font-semibold text-[#15294d]">{visual.text}</p>
          {visual.image && (
            <div className="mx-3 mb-2 rounded-xl bg-[#e9f5f7] h-24 flex items-center justify-center text-5xl" aria-hidden>
              {visual.image}
            </div>
          )}
          {visual.stats && <p className="px-3 pb-3 text-[13px] font-bold text-[#6b7a90]">{visual.stats}</p>}
        </figure>
      );

    case "url":
      return (
        <figure aria-label="A web address taken apart">
          <div className="rounded-2xl border-2 border-[#dce7ea] bg-white px-2 py-3 overflow-x-auto">
            <div className="flex w-max mx-auto items-start gap-0.5 font-mono text-[14px] font-bold">
              {visual.parts.map((part, i) => {
                const t = TONE[part.tone ?? "info"];
                return (
                  <div key={i} className="flex flex-col items-center">
                    <span className="rounded-md px-1 py-0.5 border-b-[3px]" style={{ color: t.fg, background: t.bg, borderColor: t.border }}>
                      {part.text}
                    </span>
                    {part.label && (
                      <span className="mt-1 text-[11px] font-sans font-extrabold text-center leading-tight max-w-[90px]" style={{ color: t.fg }}>
                        {part.label}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          {visual.caption && <figcaption className="mt-1.5 text-center text-[13px] font-extrabold text-[#5b6b85]">{visual.caption}</figcaption>}
        </figure>
      );

    case "browser":
      return (
        <figure className="rounded-2xl border-2 border-[#dce7ea] bg-white overflow-hidden" aria-label="Example web page">
          <div className="flex items-center gap-1.5 bg-[#eef1f4] px-2 py-2 border-b-2 border-[#e4eef0]">
            <span className="flex gap-1" aria-hidden>
              <i className="w-2.5 h-2.5 rounded-full bg-[#ff6159]" />
              <i className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
              <i className="w-2.5 h-2.5 rounded-full bg-[#28c941]" />
            </span>
            <span className="flex-1 min-w-0 flex items-center gap-1 rounded-full bg-white px-2 py-1 text-[12px] font-bold text-[#3c4a63]">
              {visual.secure ? <Lock size={12} className="shrink-0 text-[#3f6d0c]" /> : <LockOpen size={12} className="shrink-0 text-[#b0262c]" />}
              <span className="truncate font-mono">{visual.url}</span>
            </span>
          </div>
          <div className="px-3 py-3">
            <p className="font-display font-extrabold text-[#15294d]">{visual.title}</p>
            <p className="text-[14px] font-semibold text-[#3c4a63] mt-0.5">{visual.body}</p>
            {visual.warning && (
              <p className="mt-2 flex items-center gap-1.5 rounded-lg bg-[#fff4d6] px-2 py-1.5 text-[12px] font-extrabold text-[#7a5300]">
                <TriangleAlert size={14} /> {visual.warning}
              </p>
            )}
          </div>
        </figure>
      );

    case "popup":
      return (
        <figure className="rounded-2xl border-[3px] border-[#ff5a5f] bg-white overflow-hidden shadow-[0_6px_0_#f6c4c4]" aria-label="Example pop-up">
          <p className="bg-[#ff5a5f] px-3 py-2 text-[14px] font-extrabold text-white">{visual.title}</p>
          <p className="px-3 pt-3 text-[14px] font-bold text-[#3c4a63]">{visual.text}</p>
          <div className="flex gap-2 px-3 py-3">
            {visual.buttons.map((b) => (
              <span key={b} className="flex-1 rounded-lg border-2 border-[#dce7ea] bg-[#f4f6f8] py-1.5 text-center text-[13px] font-extrabold text-[#15294d]">
                {b}
              </span>
            ))}
          </div>
        </figure>
      );

    case "flow": {
      const vertical = visual.steps.length > 4;
      return (
        <figure aria-label="Steps">
          <ol className={cn("flex gap-1.5", vertical ? "flex-col items-stretch" : "items-stretch")}>
            {visual.steps.map((s, i) => (
              <li key={i} className={cn("flex items-center gap-1.5", vertical ? "flex-col" : "flex-1 min-w-0")}>
                <div
                  className={cn(
                    "rounded-2xl border-2 border-[#dce7ea] bg-white text-center shadow-[0_3px_0_#dce7ea]",
                    vertical ? "w-full flex items-center gap-2 px-3 py-2 text-left" : "flex-1 min-w-0 px-1.5 py-2",
                  )}
                >
                  <span className={cn("block leading-none", vertical ? "text-2xl" : "text-2xl mb-1")} aria-hidden>
                    {s.icon}
                  </span>
                  <span className="block text-[12px] font-extrabold text-[#15294d] leading-tight break-words">{s.label}</span>
                </div>
                {i < visual.steps.length - 1 &&
                  (vertical ? (
                    <ArrowDown size={16} className="text-[#17b8c9] shrink-0" aria-hidden />
                  ) : (
                    <ArrowRight size={16} className="text-[#17b8c9] shrink-0" aria-hidden />
                  ))}
              </li>
            ))}
          </ol>
          {visual.caption && <figcaption className="mt-1.5 text-center text-[13px] font-extrabold text-[#5b6b85]">{visual.caption}</figcaption>}
        </figure>
      );
    }

    case "compare":
      return (
        <div className="grid grid-cols-2 gap-2">
          <Column col={visual.left} />
          <Column col={visual.right} />
        </div>
      );

    case "terminal":
      return (
        <figure className="rounded-2xl bg-[#0c1420] overflow-hidden border-2 border-[#1d2a3c]" aria-label="Terminal">
          {visual.title && (
            <p className="bg-[#1d2a3c] px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#8fa3bf]">{visual.title}</p>
          )}
          <pre className="px-3 py-2.5 text-[12.5px] leading-relaxed font-mono whitespace-pre-wrap break-words">
            {visual.lines.map((line, i) => (
              <div
                key={i}
                className={cn(
                  line.startsWith("$ ") ? "text-[#9bd42b]" : line.startsWith("# ") ? "text-[#ffc93c]" : "text-[#d8e3f0]",
                )}
              >
                {line || " "}
              </div>
            ))}
          </pre>
        </figure>
      );

    case "code":
      return (
        <figure className="rounded-2xl bg-[#14182a] overflow-hidden border-2 border-[#232a45]" aria-label="Code example">
          {visual.title && (
            <p className="bg-[#232a45] px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#a3add6]">{visual.title}</p>
          )}
          <pre className="py-2 text-[12.5px] leading-relaxed font-mono whitespace-pre-wrap break-words">
            {visual.lines.map((line, i) => {
              const bad = visual.bad?.includes(i);
              const good = visual.good?.includes(i);
              return (
                <div
                  key={i}
                  className={cn(
                    "px-3 border-l-4",
                    bad ? "bg-[#ff5a5f]/15 border-[#ff5a5f] text-[#ffd0d0]" : good ? "bg-[#9bd42b]/15 border-[#9bd42b] text-[#e2ffc0]" : "border-transparent text-[#d6dcf5]",
                    line.trim().startsWith("#") || line.trim().startsWith("//") ? "text-[#ffc93c]" : "",
                  )}
                >
                  {line || " "}
                </div>
              );
            })}
          </pre>
        </figure>
      );

    case "cipher":
      return <CipherStrip shift={visual.shift} caption={visual.caption} />;

    case "meter":
      return (
        <figure className="rounded-2xl border-2 border-[#dce7ea] bg-white px-3 py-3" aria-label={visual.title ?? "Comparison bars"}>
          {visual.title && <p className="text-[12px] font-extrabold uppercase tracking-wider text-[#5b6b85] mb-2">{visual.title}</p>}
          <div className="space-y-2">
            {visual.rows.map((r) => {
              const color = r.value >= 70 ? "#76a716" : r.value >= 35 ? "#f0a030" : "#ff5a5f";
              return (
                <div key={r.label}>
                  <div className="flex justify-between gap-2 text-[12.5px] font-extrabold">
                    <span className="text-[#15294d] font-mono truncate">{r.label}</span>
                    <span className="shrink-0" style={{ color }}>
                      {r.note}
                    </span>
                  </div>
                  <div className="mt-0.5 h-2.5 rounded-full bg-[#e4eef0] overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${Math.max(3, r.value)}%`, background: color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </figure>
      );

    case "grid": {
      const cols = visual.items.length <= 3 ? "grid-cols-3" : visual.items.length === 4 ? "grid-cols-2" : visual.items.length > 6 ? "grid-cols-2" : "grid-cols-3";
      return (
        <div className={cn("grid gap-2", cols)}>
          {visual.items.map((it) => (
            <div key={it.label} className="rounded-2xl border-2 border-[#dce7ea] bg-white px-2 py-2 text-center shadow-[0_3px_0_#dce7ea]">
              <span className="block text-2xl leading-none" aria-hidden>
                {it.icon}
              </span>
              <span className="mt-1 block text-[12.5px] font-extrabold text-[#15294d] leading-tight">{it.label}</span>
              {it.desc && <span className="mt-0.5 block text-[11.5px] font-bold text-[#5b6b85] leading-tight">{it.desc}</span>}
            </div>
          ))}
        </div>
      );
    }

    case "layers": {
      const rings = ["#dff6f9", "#c6eef3", "#a6e3ec", "#86d8e3", "#5fcbd8", "#3bbccc"];
      const nest = (i: number): React.ReactNode =>
        i === visual.items.length ? (
          <div className="rounded-full bg-[#15294d] text-white w-20 h-20 mx-auto flex flex-col items-center justify-center">
            <span className="text-2xl leading-none" aria-hidden>
              {visual.core.icon}
            </span>
            <span className="text-[11px] font-extrabold">{visual.core.label}</span>
          </div>
        ) : (
          <div className="rounded-[2rem] px-2.5 pt-1 pb-2.5" style={{ background: rings[i % rings.length] }}>
            <p className="text-center text-[11.5px] font-extrabold text-[#15294d] pb-1">
              {visual.items[i].icon} {visual.items[i].label}
            </p>
            {nest(i + 1)}
          </div>
        );
      return <figure aria-label="Layers of defense">{nest(0)}</figure>;
    }
  }
}

function Column({ col }: { col: CompareColumn }) {
  const t = TONE[col.tone];
  return (
    <div className="rounded-2xl border-2 px-2.5 py-2.5" style={{ background: t.bg, borderColor: t.border }}>
      <p className="text-[13px] font-extrabold mb-1" style={{ color: t.fg }}>
        {col.tone === "good" ? "✅ " : col.tone === "bad" ? "⛔ " : "ℹ️ "}
        {col.title}
      </p>
      <ul className="space-y-0.5">
        {col.items.map((it) => (
          <li key={it} className="text-[12.5px] font-bold text-[#15294d] leading-snug">
            • {it}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Two rows: plain alphabet on top, shifted alphabet underneath. */
export function CipherStrip({ shift, caption, highlight }: { shift: number; caption?: string; highlight?: string }) {
  return (
    <figure aria-label={`Caesar cipher alphabet with a shift of ${shift}`}>
      <div className="rounded-2xl border-2 border-[#dce7ea] bg-white px-1.5 py-2">
        <div className="grid w-full max-w-[32rem] mx-auto" style={{ gridTemplateColumns: "repeat(26, minmax(0, 1fr))" }}>
          {ALPHABET.split("").map((ch) => (
            <span
              key={`p${ch}`}
              className={cn("text-center font-mono text-[11px] sm:text-[12px] font-extrabold text-[#15294d]", highlight?.includes(ch) && "bg-[#ffe9a8] rounded")}
            >
              {ch}
            </span>
          ))}
          {ALPHABET.split("").map((ch) => (
            <span key={`c${ch}`} className="text-center font-mono text-[11px] sm:text-[12px] font-extrabold text-[#c0262c]">
              {shiftLetter(ch, shift)}
            </span>
          ))}
        </div>
      </div>
      <figcaption className="mt-1 text-center text-[12px] font-extrabold text-[#5b6b85]">
        {caption ?? `Shift ${shift}: top = plaintext, red = ciphertext`}
      </figcaption>
    </figure>
  );
}
