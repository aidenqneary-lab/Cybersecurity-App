/** Today's secret message: turn the dial until the letters make real words. */
import { useState } from "react";
import { Check, KeyRound, Minus, Plus } from "lucide-react";
import { ChunkyButton } from "@/components/cyber/UI";
import { readWith, secretMessage } from "@/lib/secretMessages";
import { MESSAGE_KEYS } from "@/lib/shadowSociety";

/** `onTry` says whether the dial is right. */
export function SecretMessage({ today, cracked, onTry }: { today: string; cracked: boolean; onTry: (dial: number) => boolean }) {
  const { hidden, text, tip, shift } = secretMessage(today);
  const [dial, setDial] = useState(0);
  const [missed, setMissed] = useState<number | null>(null);
  const shown = cracked ? text : readWith(hidden, dial);
  const at = cracked ? shift : dial;
  const turn = (to: number) => setDial((to + 26) % 26);
  const step = "grid size-12 shrink-0 place-items-center rounded-full bg-white/12 text-[#ffd45e] active:bg-white/25";
  return (
    <section className="shadow-panel rounded-3xl p-4 text-white">
      <h2 className="font-display text-[22px] font-extrabold leading-tight">{cracked ? "Message cracked!" : "Today's secret message"}</h2>
      <p className="mt-1 text-[15px] font-bold leading-snug text-[#c3cce6]">
        {cracked ? tip : `Every letter has moved the same number of places along the alphabet. Turn the dial until it makes sense, for ${MESSAGE_KEYS} Cyber Keys.`}
      </p>
      <p className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2" aria-label={shown.toLowerCase()} role="img">
        {shown.split(" ").map((word, w) => (
          <span key={w} className="flex gap-[3px]">
            {word.split("").map((c, i) => (
              <span key={i} className="cipher-letter" data-cracked={cracked}>
                {c}
              </span>
            ))}
          </span>
        ))}
      </p>
      {cracked ? (
        <p className="mt-4 flex items-center justify-center gap-2 text-[15px] font-extrabold text-[#ffd45e]">
          <Check size={18} strokeWidth={4} /> It was hidden {shift} places along. A new one comes tomorrow.
        </p>
      ) : (
        <>
          <div className="mt-5 flex items-center gap-3">
            <button className={step} onClick={() => turn(dial - 1)} aria-label="Turn back one">
              <Minus size={22} strokeWidth={3.5} />
            </button>
            <input
              type="range"
              min={0}
              max={25}
              value={at}
              onChange={(e) => turn(Number(e.target.value))}
              aria-label="Dial"
              aria-valuetext={`${at} places: ${shown.toLowerCase()}`}
              className="cipher-dial min-w-0 flex-1"
            />
            <button className={step} onClick={() => turn(dial + 1)} aria-label="Turn on one">
              <Plus size={22} strokeWidth={3.5} />
            </button>
          </div>
          <p className="mt-1 text-center font-display text-[17px] font-extrabold tabular-nums text-[#ffd45e]">
            {at} {at === 1 ? "place" : "places"}
          </p>
          <ChunkyButton color="sun" className="mt-3 w-full py-3.5 text-[17px]" onClick={() => setMissed(onTry(dial) ? null : dial)}>
            <KeyRound size={19} strokeWidth={3} /> That's the message
          </ChunkyButton>
          <p role="status" className="text-center text-[15px] font-extrabold text-[#ffb3a8] not-empty:mt-3">
            {missed === dial && "Not quite. Look for real words."}
          </p>
        </>
      )}
    </section>
  );
}
