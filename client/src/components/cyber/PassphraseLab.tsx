/**
 * Passphrase Lab: kids tap random word tiles to build a practice passphrase and
 * watch a length meter fill up. Nothing is saved, and the screen says plainly
 * that this practice phrase must not be used as a real password.
 */
import { useState } from "react";
import { PASSPHRASE_WORDS } from "@/lib/content/techTown";
import { shuffle } from "@/lib/gameRules";
import { RotateCcw, Shuffle } from "lucide-react";
import { cn } from "@/lib/utils";

const GOAL = 15; // characters, per NIST SP 800-63B-4 for passwords used on their own
const MAX_WORDS = 4;

export function PassphraseLab() {
  const [tiles, setTiles] = useState(() => shuffle(PASSPHRASE_WORDS).slice(0, 8));
  const [picked, setPicked] = useState<string[]>([]);
  const phrase = picked.join("");
  const pct = Math.min(100, Math.round((phrase.length / GOAL) * 100));
  const strong = phrase.length >= GOAL;

  return (
    <div className="mt-4 space-y-3">
      <div className="rounded-2xl border-2 border-dashed border-[#9fd7df] bg-[#f4fbfc] px-3 py-3 min-h-[56px] flex items-center justify-center text-center">
        {phrase ? (
          <span className="font-display font-extrabold text-xl text-[#15294d] break-all">{phrase}</span>
        ) : (
          <span className="text-[14px] font-bold text-[#6b7a90]">Your practice passphrase appears here</span>
        )}
      </div>

      <div>
        <div className="flex justify-between text-[13px] font-extrabold">
          <span className="text-[#5b6b85]">{phrase.length} letters</span>
          <span className={strong ? "text-[#4a6d10]" : "text-[#5b6b85]"}>
            {strong ? "Super long! 💪" : `Goal: ${GOAL}+`}
          </span>
        </div>
        <div className="mt-1 h-3 rounded-full bg-[#e4eef0] overflow-hidden" role="meter" aria-valuemin={0} aria-valuemax={GOAL} aria-valuenow={Math.min(phrase.length, GOAL)} aria-label="Passphrase length">
          <div
            className="h-full rounded-full transition-[width] duration-300"
            style={{ width: `${pct}%`, background: strong ? "linear-gradient(90deg,#9bd42b,#76a716)" : "linear-gradient(90deg,#ffc93c,#ff9b4a)" }}
          />
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {tiles.map((w) => {
          const used = picked.includes(w);
          return (
            <button
              key={w}
              disabled={used || picked.length >= MAX_WORDS}
              onClick={() => setPicked((p) => [...p, w])}
              className={cn(
                "rounded-xl border-2 py-2 text-[13px] font-extrabold transition-all",
                used ? "bg-[#e6f8ea] border-[#9bd42b] text-[#3f5e0c]" : "bg-white border-[#dce7ea] text-[#15294d] shadow-[0_3px_0_#dce7ea] active:translate-y-[2px]",
                !used && picked.length >= MAX_WORDS && "opacity-40",
              )}
            >
              {w}
            </button>
          );
        })}
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setPicked([])}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#dce7ea] bg-white py-2 text-[13px] font-extrabold text-[#5b6b85]"
        >
          <RotateCcw size={14} /> Clear
        </button>
        <button
          onClick={() => {
            setTiles(shuffle(PASSPHRASE_WORDS).slice(0, 8));
            setPicked([]);
          }}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#dce7ea] bg-white py-2 text-[13px] font-extrabold text-[#5b6b85]"
        >
          <Shuffle size={14} /> New words
        </button>
      </div>

      <p className="rounded-xl bg-[#fff4d6] border-2 border-[#ffd86b] px-3 py-2 text-[13px] font-bold text-[#7a5300]">
        This one is just for practice, so don't use it for real! Make your real passphrase with a grown-up, and keep it secret.
      </p>
    </div>
  );
}
