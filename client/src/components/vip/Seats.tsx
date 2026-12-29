/** Who has a place on a V.I.P plan. With `onChange` (a grown-up), places can be given and taken. */
import { Plus, X } from "lucide-react";
import { CHARACTERS } from "@/lib/gameData";
import type { KidProfile } from "@/lib/storage";
import { VIP_PLANS, setMember, type VipPlan } from "@/lib/vip";

const heroOf = (k: KidProfile) => (CHARACTERS.find((c) => c.id === k.progress.selectedCharacter) ?? CHARACTERS[0]).img;

export function Seats({ vip, kids, youId, onChange }: { vip: VipPlan; kids: KidProfile[]; youId?: string; onChange?: (vip: VipPlan) => void }) {
  const { seats } = VIP_PLANS[vip.plan];
  const members = vip.members.flatMap((id) => kids.find((k) => k.id === id) ?? []);
  const others = kids.filter((k) => !vip.members.includes(k.id));
  const free = seats - members.length;
  return (
    <div>
      <ul className="grid grid-cols-3 gap-2">
        {Array.from({ length: seats }, (_, i) => {
          const k = members[i];
          return k ? (
            <li key={k.id} className="relative rounded-2xl border-2 border-[#ffd45e] bg-[#fff8e1] px-1 pb-2 pt-1.5 text-center">
              <img src={heroOf(k)} alt="" className="mx-auto size-14 object-contain" />
              <span className="block break-words text-[12px] font-extrabold leading-tight text-[#15294d]">{k.username}</span>
              {k.id === youId && <span className="block text-[12px] font-bold text-[#8a5a00]">You</span>}
              {onChange && (
                <button
                  onClick={() => onChange(setMember(vip, k.id, false))}
                  aria-label={`Take V.I.P away from ${k.username}`}
                  className="absolute -right-1.5 -top-1.5 grid size-8 place-items-center rounded-full border-2 border-[#dce7ea] bg-white text-[#5b6b85]"
                >
                  <X size={16} strokeWidth={3} />
                </button>
              )}
            </li>
          ) : (
            <li key={i} className="grid min-h-[5.5rem] place-items-center rounded-2xl border-2 border-dashed border-[#c9d6dd] text-center text-[13px] font-bold text-[#5b6b85]">
              Free place
            </li>
          );
        })}
      </ul>
      {onChange && others.length > 0 && (free > 0 || seats === 1) && (
        <div className="mt-3">
          <p className="text-[14px] font-extrabold text-[#15294d]">{seats === 1 ? "Give it to" : "Add someone"}</p>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {others.map((k) => (
              <button
                key={k.id}
                onClick={() => onChange(setMember(vip, k.id, true))}
                className="flex min-h-11 items-center gap-1.5 rounded-full border-2 border-[#dce7ea] bg-white pl-1.5 pr-3 text-[14px] font-extrabold text-[#15294d]"
              >
                <img src={heroOf(k)} alt="" className="size-8 object-contain" />
                {k.username}
                <Plus size={16} strokeWidth={3} className="text-[#0e8a98]" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
