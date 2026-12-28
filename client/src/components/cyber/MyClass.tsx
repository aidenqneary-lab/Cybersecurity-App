/** On a student's Profile: the class they joined with a code, and leaving it. */
import { useState } from "react";
import { toast } from "sonner";
import { GraduationCap } from "lucide-react";
import { ChunkyButton } from "@/components/cyber/UI";
import { usePlayer } from "@/contexts/GameContext";

export function MyClass() {
  const { kid, online } = usePlayer();
  const [asking, setAsking] = useState(false);
  if (!kid.joined) return null;
  const { approved, classroom } = kid.joined;
  const leave = () =>
    online.leaveClass(kid.id).then(
      () => toast(`You left ${classroom.name}.`),
      (e) => toast.error(e instanceof Error ? e.message : "Couldn't leave the class. Please try again."),
    );
  return (
    <div className="card-chunky p-4">
      <h2 className="font-display font-extrabold text-[#15294d] flex items-center gap-2">
        <GraduationCap size={20} className="text-[#6a3ad6]" /> {classroom.name}
      </h2>
      <p className="mt-0.5 text-[14px] font-bold text-[#5b6b85]">
        {approved ? "Your teacher can see your lessons and scores." : `Waiting for your teacher. Tell them you're ${kid.username}.`}
      </p>
      {asking ? (
        <div className="mt-3">
          <p className="text-[14px] font-bold text-[#3c4a63]">Leave this class? You keep everything you've earned, but your teacher won't see new results.</p>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <ChunkyButton color="white" className="py-2.5" onClick={() => setAsking(false)}>Stay</ChunkyButton>
            <ChunkyButton color="coral" className="py-2.5" onClick={leave}>Leave</ChunkyButton>
          </div>
        </div>
      ) : (
        <button onClick={() => setAsking(true)} className="mt-2 text-[14px] font-extrabold text-[#0b6f7b] underline">
          Leave class
        </button>
      )}
    </div>
  );
}
