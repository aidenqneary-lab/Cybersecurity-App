/**
 * Hands-on mini activities used on lesson cards ("minds-on" practice):
 * - CaesarWheel: turn the shift until a secret message becomes English.
 * - BinaryFlipper: flip bits to build a target number.
 * Nothing is saved; these are for exploring before the quiz.
 */
import { useMemo, useState } from "react";
import { CipherStrip, shiftLetter } from "@/components/cyber/Visuals";
import { Minus, Plus, Shuffle } from "lucide-react";
import { cn } from "@/lib/utils";

const SECRETS = ["AGENT", "SHIELD", "PIZZA", "ROCKET", "HELLO", "PUZZLE", "SECRET"];

export function CaesarWheel() {
  const [secretIndex, setSecretIndex] = useState(0);
  // The secret is locked with a random shift; the kid looks for the unlocking shift.
  const lockShift = useMemo(() => 3 + ((secretIndex * 7) % 20), [secretIndex]);
  const plain = SECRETS[secretIndex % SECRETS.length];
  const cipher = plain.split("").map((c) => shiftLetter(c, lockShift)).join("");
  const [guess, setGuess] = useState(0);
  const decoded = cipher.split("").map((c) => shiftLetter(c, -guess)).join("");
  const cracked = decoded === plain;

  return (
    <div className="mt-4 space-y-3">
      <div className="rounded-2xl bg-[#15294d] px-3 py-3 text-center">
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#9bd42b]">Intercepted message</p>
        <p className="font-mono text-2xl font-extrabold text-white tracking-[0.2em]">{cipher}</p>
      </div>

      <div className="flex items-center justify-center gap-3">
        <button
          aria-label="Shift back one"
          onClick={() => setGuess((g) => (g + 25) % 26)}
          className="w-11 h-11 rounded-full border-2 border-[#dce7ea] bg-white shadow-[0_3px_0_#dce7ea] flex items-center justify-center text-[#15294d]"
        >
          <Minus size={18} strokeWidth={3} />
        </button>
        <div className="text-center min-w-[96px]">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#5b6b85]">Shift back</p>
          <p className="font-display text-3xl font-extrabold text-[#15294d] leading-none">{guess}</p>
        </div>
        <button
          aria-label="Shift forward one"
          onClick={() => setGuess((g) => (g + 1) % 26)}
          className="w-11 h-11 rounded-full border-2 border-[#dce7ea] bg-white shadow-[0_3px_0_#dce7ea] flex items-center justify-center text-[#15294d]"
        >
          <Plus size={18} strokeWidth={3} />
        </button>
      </div>
      <input
        type="range"
        min={0}
        max={25}
        value={guess}
        onChange={(e) => setGuess(Number(e.target.value))}
        aria-label="Cipher shift"
        className="w-full accent-[#17b8c9]"
      />

      <div
        className={cn(
          "rounded-2xl border-2 px-3 py-3 text-center transition-colors",
          cracked ? "bg-[#eefbe0] border-[#9bd42b]" : "bg-[#f4fafb] border-dashed border-[#9fd7df]",
        )}
        aria-live="polite"
      >
        <p className="font-mono text-2xl font-extrabold tracking-[0.2em] text-[#15294d]">{decoded}</p>
        <p className={cn("text-[13px] font-extrabold mt-1", cracked ? "text-[#4a6d10]" : "text-[#5b6b85]")}>
          {cracked ? `🎉 Cracked it! The key was a shift of ${lockShift}.` : "Keep turning until it's a real word…"}
        </p>
      </div>

      <CipherStrip shift={guess} caption={`Shift ${guess}: top = plaintext, red = ciphertext`} />

      <button
        onClick={() => {
          setSecretIndex((i) => (i + 1) % SECRETS.length);
          setGuess(0);
        }}
        className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#dce7ea] bg-white py-2 text-[13px] font-extrabold text-[#5b6b85]"
      >
        <Shuffle size={14} /> New secret message
      </button>
      <p className="text-[12px] font-bold text-[#5b6b85] text-center">
        Notice: there are only 25 shifts to try. That's why Caesar ciphers are easy to crack!
      </p>
    </div>
  );
}

const PLACES = [128, 64, 32, 16, 8, 4, 2, 1];
const TARGETS = [5, 13, 42, 65, 100, 255];

export function BinaryFlipper() {
  const [bits, setBits] = useState<number[]>(() => PLACES.map(() => 0));
  const [targetIndex, setTargetIndex] = useState(0);
  const value = bits.reduce((n, b, i) => n + b * PLACES[i], 0);
  const target = TARGETS[targetIndex];
  const hit = value === target;

  return (
    <div className="mt-4 space-y-3">
      <div className="rounded-2xl bg-[#15294d] px-3 py-2 text-center">
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#9bd42b]">Mission: make the number</p>
        <p className="font-display text-3xl font-extrabold text-white leading-tight">{target}</p>
        {target === 65 && <p className="text-[12px] font-bold text-white/80">(That's the letter A in ASCII!)</p>}
      </div>

      <div className="grid grid-cols-8 gap-1">
        {PLACES.map((place, i) => (
          <div key={place} className="text-center">
            <p className="text-[10px] font-extrabold text-[#5b6b85]">{place}</p>
            <button
              aria-label={`Bit worth ${place}: ${bits[i] ? "on" : "off"}`}
              aria-pressed={!!bits[i]}
              onClick={() => setBits((b) => b.map((v, j) => (j === i ? 1 - v : v)))}
              className={cn(
                "mt-0.5 w-full aspect-[3/4] rounded-lg border-2 font-mono text-xl font-extrabold transition-all",
                bits[i]
                  ? "bg-[#ffc93c] border-[#e0a400] text-[#15294d] shadow-[0_0_12px_rgba(255,201,60,0.7)]"
                  : "bg-[#eef1f4] border-[#cfd9e3] text-[#8a98ab]",
              )}
            >
              {bits[i]}
            </button>
          </div>
        ))}
      </div>

      <div
        className={cn("rounded-2xl border-2 px-3 py-2 text-center", hit ? "bg-[#eefbe0] border-[#9bd42b]" : "bg-white border-[#dce7ea]")}
        aria-live="polite"
      >
        <p className="font-mono text-[15px] font-extrabold text-[#15294d]">
          {bits.join("")} = <span className="font-display text-xl">{value}</span>
        </p>
        <p className={cn("text-[13px] font-extrabold", hit ? "text-[#4a6d10]" : "text-[#5b6b85]")}>
          {hit ? "🎉 Perfect! You speak binary." : value > target ? "Too big! Turn some bits off." : "Add up the glowing bits…"}
        </p>
      </div>

      <button
        onClick={() => {
          setTargetIndex((i) => (i + 1) % TARGETS.length);
          setBits(PLACES.map(() => 0));
        }}
        className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#dce7ea] bg-white py-2 text-[13px] font-extrabold text-[#5b6b85]"
      >
        <Shuffle size={14} /> Next number
      </button>
    </div>
  );
}
