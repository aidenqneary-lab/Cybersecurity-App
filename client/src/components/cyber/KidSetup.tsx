/**
 * Create an agent profile: a generated agent name (kids can't type their real
 * name) plus a free starter hero. Used in first-time setup and the parent dashboard.
 */
import { useState } from "react";
import { CHARACTERS } from "@/lib/gameData";
import { generateUsername } from "@/lib/gameRules";
import { ChunkyButton } from "@/components/cyber/UI";
import { Dices, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const STARTERS = CHARACTERS.filter((c) => c.rarity === "common" && c.cost === 0);

export function KidSetup({
  onDone,
  cta = "Start Training",
  taken = [],
}: {
  onDone: (username: string, starter: string) => void;
  cta?: string;
  taken?: string[];
}) {
  const roll = () => {
    let name = generateUsername();
    while (taken.includes(name)) name = generateUsername();
    return name;
  };
  const [username, setUsername] = useState(roll);
  const [hero, setHero] = useState(STARTERS[0]?.id ?? "bolt");
  const selectedHero = STARTERS.find((s) => s.id === hero);

  return (
    <div>
      <div className="card-chunky p-5">
        <p className="text-[13px] font-extrabold uppercase tracking-wider text-[#5b6b85]">Your agent name</p>
        <div className="mt-1.5 flex items-center gap-2">
          <div className="flex-1 rounded-xl border-2 border-[#dce7ea] bg-[#f4fafb] px-4 py-3 font-display font-extrabold text-lg text-[#15294d] truncate">
            {username}
          </div>
          <button
            type="button"
            onClick={() => setUsername(roll())}
            aria-label="Pick a different agent name"
            className="shrink-0 w-12 h-12 rounded-xl bg-[#17b8c9] text-white grid place-items-center shadow-[0_4px_0_#0e8a98] active:translate-y-[2px] active:shadow-[0_2px_0_#0e8a98] transition"
          >
            <Dices size={22} />
          </button>
        </div>
        <p className="mt-1.5 text-[13px] font-bold text-[#5b6b85]">
          Secret agents never use their real names online. Tap the dice for a new one!
        </p>

        <p className="mt-4 text-[13px] font-extrabold uppercase tracking-wider text-[#5b6b85]">
          Choose your starter hero
        </p>
        <div className="mt-2 grid grid-cols-2 gap-2.5">
          {STARTERS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setHero(s.id)}
              aria-pressed={hero === s.id}
              className={cn(
                "rounded-2xl p-2 flex flex-col items-center border-2 transition-all duration-150",
                hero === s.id
                  ? "bg-[#e6f8ea] border-[#9bd42b] scale-[1.03] shadow-[0_3px_0_#76a716]"
                  : "bg-white border-[#dce7ea]",
              )}
            >
              <div className="w-16 h-16 rounded-xl bg-[#f1f7f9] flex items-center justify-center">
                <img src={s.img} alt="" className="w-14 h-14 object-contain" />
              </div>
              <span className="mt-1 text-[13px] font-extrabold text-[#15294d] leading-tight text-center">
                {s.name}
              </span>
            </button>
          ))}
        </div>
        {selectedHero && (
          <p className="mt-2 text-[13px] font-bold text-[#5b6b85] text-center leading-snug">{selectedHero.desc}</p>
        )}
        <p className="mt-1 text-[12px] font-bold text-[#7c8aa0] text-center">
          You can unlock more heroes later in the shop!
        </p>
      </div>

      <ChunkyButton color="lime" className="mt-5 w-full py-4 text-lg" onClick={() => onDone(username, hero)}>
        <ShieldCheck size={20} /> {cta}
      </ChunkyButton>
    </div>
  );
}
