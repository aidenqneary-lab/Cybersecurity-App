import { useState } from "react";
import { useLocation } from "wouter";
import { ASSETS, CHARACTERS } from "@/lib/gameData";
import { PhoneShell, ChunkyButton, MascotBubble } from "@/components/cyber/UI";
import { useGame } from "@/contexts/GameContext";
import { ShieldCheck, UserRound, Users } from "lucide-react";
import { cn } from "@/lib/utils";

// Free Common starter heroes the kid can pick at sign-up.
const STARTERS = CHARACTERS.filter((c) => c.rarity === "common" && c.cost === 0);

export default function Login() {
  const [, navigate] = useLocation();
  const { login, selectCharacter } = useGame();
  const [mode, setMode] = useState<"kid" | "parent">("kid");
  const [name, setName] = useState("");
  const [hero, setHero] = useState(STARTERS[0]?.id ?? "bolt");

  const handleEnter = () => {
    login(name, mode);
    if (mode === "kid") selectCharacter(hero);
    navigate(mode === "parent" ? "/parent" : "/home");
  };

  const selectedHero = STARTERS.find((s) => s.id === hero);

  return (
    <PhoneShell>
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${ASSETS.bgLogin})` }}
      />
      <div className="absolute inset-0 bg-white/30" />

      <div className="relative h-full flex flex-col px-6 pt-10 pb-8 app-scroll overflow-y-auto">
        <div className="flex flex-col items-center">
          <img src={ASSETS.logo} alt="" className="w-16 h-16 animate-float-y" />
          <h1 className="mt-2 font-display font-extrabold text-2xl text-[#15294d]">
            CyberShield Academy
          </h1>
        </div>

        <div className="mt-4">
          <MascotBubble
            src={ASSETS.mascotWave}
            size={72}
            hideImage
            text={
              mode === "kid"
                ? "Hi Agent! What should I call you?"
                : "Welcome! Sign in to check your child's progress."
            }
          />
        </div>

        {/* Account type toggle */}
        <div className="mt-2 grid grid-cols-2 gap-3">
          <button
            onClick={() => setMode("kid")}
            className={cn(
              "card-chunky p-4 text-center transition-all duration-150",
              mode === "kid"
                ? "ring-4 ring-[#9bd42b] border-[#9bd42b]"
                : "opacity-80",
            )}
          >
            <UserRound className="mx-auto mb-1 text-[#17b8c9]" />
            <div className="font-display font-extrabold text-[#15294d] text-sm">
              I'm a Kid
            </div>
            <div className="text-[11px] text-[#5b6b85] font-bold">Start training</div>
          </button>
          <button
            onClick={() => setMode("parent")}
            className={cn(
              "card-chunky p-4 text-center transition-all duration-150",
              mode === "parent"
                ? "ring-4 ring-[#9bd42b] border-[#9bd42b]"
                : "opacity-80",
            )}
          >
            <Users className="mx-auto mb-1 text-[#ff7a59]" />
            <div className="font-display font-extrabold text-[#15294d] text-sm">
              I'm a Parent
            </div>
            <div className="text-[11px] text-[#5b6b85] font-bold">View progress</div>
          </button>
        </div>

        {/* Form */}
        <div className="mt-5 card-chunky p-5">
          <label className="text-xs font-extrabold uppercase tracking-wider text-[#5b6b85]">
            {mode === "kid" ? "Choose your agent name" : "Parent name"}
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={mode === "kid" ? "e.g. CaptainByte" : "Your name"}
            className="mt-1.5 w-full rounded-xl border-2 border-[#dce7ea] bg-[#f4fafb] px-4 py-3 font-bold text-[#15294d] placeholder:text-[#aab6c7] outline-none focus:border-[#17b8c9]"
          />

          {mode === "kid" && (
            <>
              <p className="mt-4 text-xs font-extrabold uppercase tracking-wider text-[#5b6b85]">
                Choose your starter hero
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2.5">
                {STARTERS.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setHero(s.id)}
                    className={cn(
                      "rounded-2xl p-2 flex flex-col items-center border-2 transition-all duration-150",
                      hero === s.id
                        ? "bg-[#e6f8ea] border-[#9bd42b] scale-[1.03] shadow-[0_3px_0_#76a716]"
                        : "bg-white border-[#dce7ea]",
                    )}
                  >
                    <div className="w-16 h-16 rounded-xl bg-[#f1f7f9] flex items-center justify-center">
                      <img src={s.img} alt={s.name} className="w-14 h-14 object-contain" />
                    </div>
                    <span className="mt-1 text-[11px] font-extrabold text-[#15294d] leading-tight text-center">
                      {s.name}
                    </span>
                  </button>
                ))}
              </div>
              {selectedHero && (
                <p className="mt-2 text-[11px] font-bold text-[#5b6b85] text-center leading-snug">
                  {selectedHero.desc}
                </p>
              )}
              <p className="mt-1 text-[10px] font-bold text-[#9aa7bd] text-center">
                You can unlock more heroes later in the shop!
              </p>
            </>
          )}

          {mode === "parent" && (
            <input
              type="password"
              placeholder="Password (demo — any value)"
              className="mt-3 w-full rounded-xl border-2 border-[#dce7ea] bg-[#f4fafb] px-4 py-3 font-bold text-[#15294d] placeholder:text-[#aab6c7] outline-none focus:border-[#17b8c9]"
            />
          )}
        </div>

        <ChunkyButton
          color="lime"
          className="mt-5 w-full py-4 text-lg"
          onClick={handleEnter}
        >
          <ShieldCheck size={20} />
          {mode === "kid" ? "Start Training" : "View Dashboard"}
        </ChunkyButton>

        <p className="mt-3 text-center text-[11px] font-bold text-[#5b6b85]">
          Prototype • no real account needed
        </p>
      </div>
    </PhoneShell>
  );
}
