/** The Shadow Shield Society (V.I.P). Only a teaser for now: what it does is still to be decided. */
import { useLocation } from "wouter";
import { VenetianMask } from "lucide-react";
import { VipGate, VipPage } from "@/components/vip/VipGate";
import { usePlayer } from "@/contexts/GameContext";

export default function Society() {
  const { vip, name } = usePlayer();
  const [, navigate] = useLocation();
  if (!vip) return <VipGate title="Shadow Shield Society" text="A secret club for V.I.P agents. It's opening soon." onBack={() => navigate("/societies")} />;
  return (
    <VipPage onBack={() => navigate("/societies")}>
      <div className="flex flex-[1_0_auto] flex-col items-center justify-center pb-10 text-center">
        <span className="grid size-36 place-items-center rounded-full border-4 border-[#ffd45e] bg-[#0b1022] text-[#ffd45e] shadow-[0_0_60px_rgb(255_212_94_/_0.45)] animate-pop-in">
          <VenetianMask size={76} strokeWidth={1.8} />
        </span>
        <h1 className="mt-6 font-display text-3xl font-extrabold leading-tight">Shadow Shield Society</h1>
        <p className="mt-2 max-w-[300px] text-balance text-[17px] font-bold leading-snug text-white/85">
          Shhh, {name}. You're on the list. The doors aren't open yet, so keep training until they are.
        </p>
      </div>
    </VipPage>
  );
}
