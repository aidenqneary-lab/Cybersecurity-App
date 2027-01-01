/** Friends is off until a grown-up agrees: what other players will see, then the PIN or a tick. */
import { useState } from "react";
import { Link } from "wouter";
import { toast } from "sonner";
import { Check, Dices, UserPlus, X } from "lucide-react";
import { ChunkyButton, PinField } from "@/components/cyber/UI";
import { usePlayer } from "@/contexts/GameContext";
import { generateUsername } from "@/lib/agentNames";
import { OnlineError } from "@/lib/online";

const SEEN = ["Your agent name and hero", "Your streak, XP and top 3 finishes", "Your badges, modules and unlocked pages"];
const NEVER = ["Your real name, email or age", "Messages: nobody can write to you"];

export function TurnOnFriends() {
  const { kid, family, friends, unlockParent, lockParent } = usePlayer();
  const [agent, setAgent] = useState(kid.username);
  const [taken, setTaken] = useState(false);
  const [pin, setPin] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const needsPin = !!family?.pinHash;

  const roll = () => {
    const mine = new Set(family?.kids.map((k) => k.username));
    let name = generateUsername();
    while (mine.has(name)) name = generateUsername();
    setAgent(name);
    setError("");
  };

  const start = async () => {
    setBusy(true);
    setError("");
    try {
      if (needsPin) {
        const { ok, wait } = await unlockParent(pin);
        lockParent(); // the PIN was only for this
        if (!ok) {
          setPin("");
          return setError(wait ? `Too many tries. Wait ${wait} seconds, then try again.` : "That PIN isn't right.");
        }
      }
      await friends.turnOn(kid.id, agent);
      toast.success("Friends is on! 🎉", { description: `Other agents can find you as ${agent}.` });
    } catch (e) {
      if (e instanceof OnlineError && e.code === "name-taken") setTaken(true);
      setError(e instanceof Error ? e.message : "That didn't work. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="card-chunky p-5">
        <h2 className="font-display text-xl font-extrabold text-[#15294d]">Train with friends</h2>
        <p className="mt-1 text-[15px] font-bold text-[#5b6b85]">Find other agents, see their profiles and follow them.</p>
        <p className="mt-4 text-[14px] font-extrabold text-[#15294d]">Other agents will see:</p>
        <List items={SEEN} ok />
        <p className="mt-3 text-[14px] font-extrabold text-[#15294d]">Never shared:</p>
        <List items={NEVER} />
      </div>

      <div className="card-chunky space-y-4 p-5">
        {taken && (
          <div>
            <p className="text-[14px] font-extrabold text-[#15294d]">Your new agent name</p>
            <div className="mt-1.5 flex items-center gap-2">
              <p className="min-w-0 flex-1 truncate rounded-xl border-2 border-[#dce7ea] bg-[#f4fafb] px-4 py-3 font-display text-lg font-extrabold text-[#15294d]">{agent}</p>
              <button type="button" onClick={roll} aria-label="Roll a new agent name" className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#17b8c9] text-white shadow-[0_4px_0_#0e8a98] active:translate-y-[2px]">
                <Dices size={22} />
              </button>
            </div>
          </div>
        )}
        <div>
          <h3 className="font-display text-[17px] font-extrabold text-[#15294d]">Ask a grown-up</h3>
          <p className="text-[14px] font-bold text-[#5b6b85]">
            A parent or guardian has to say yes. Read our <Link href="/privacy" className="text-[#0b6f7b] underline">privacy policy</Link>.
          </p>
        </div>
        {needsPin ? (
          <PinField label="Grown-up PIN" value={pin} onChange={setPin} />
        ) : (
          <label className="flex items-start gap-3 text-[14px] font-bold text-[#3c4a63]">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-[#17b8c9]" />
            I'm a parent or guardian, and I agree to turn on Friends for {kid.username}.
          </label>
        )}
        {error && <p role="alert" className="text-[14px] font-extrabold text-[#c42f35]">{error}</p>}
        <ChunkyButton color="lime" className="w-full py-3.5" disabled={busy || (needsPin ? pin.length !== 4 : !agreed)} onClick={start}>
          <UserPlus size={19} strokeWidth={3} /> Turn on Friends
        </ChunkyButton>
      </div>
    </div>
  );
}

function List({ items, ok = false }: { items: string[]; ok?: boolean }) {
  return (
    <ul className="mt-1.5 space-y-1.5">
      {items.map((t) => (
        <li key={t} className="flex items-start gap-2 text-[14px] font-bold text-[#3c4a63]">
          {ok ? <Check size={18} strokeWidth={3.5} className="mt-px shrink-0 text-[#5f8a14]" /> : <X size={18} strokeWidth={3.5} className="mt-px shrink-0 text-[#c42f35]" />}
          {t}
        </li>
      ))}
    </ul>
  );
}
