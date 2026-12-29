/** What agents without V.I.P see on a V.I.P page: what it is, and the way to the plans. */
import type { ReactNode } from "react";
import { useLocation } from "wouter";
import { ChevronLeft } from "lucide-react";
import { ChunkyButton, PhoneShell } from "@/components/cyber/UI";
import { VIP_HERO } from "@/lib/vip";
import { VipBadge } from "./VipBadge";

export function VipGate({ title, text, onBack }: { title: string; text: string; onBack?: () => void }) {
  const [, navigate] = useLocation();
  return (
    <VipPage onBack={onBack}>
      <div className="flex flex-[1_0_auto] flex-col items-center justify-center text-center">
        <img src={VIP_HERO.img} alt="" className="h-[min(17rem,36dvh)] object-contain animate-bob" />
        <VipBadge className="mt-4 text-[14px]" />
        <h1 className="mt-2 font-display text-3xl font-extrabold leading-tight">{title}</h1>
        <p className="mt-2 max-w-[300px] text-balance text-[16px] font-bold leading-snug text-white/85">{text}</p>
      </div>
      <ChunkyButton color="sun" className="mt-5 w-full shrink-0 py-4 text-lg" onClick={() => navigate("/shop/subscriptions")}>
        See what V.I.P gives you
      </ChunkyButton>
    </VipPage>
  );
}

/** A midnight and gold page with a back button. */
export function VipPage({ children, onBack }: { children: ReactNode; onBack?: () => void }) {
  const [, navigate] = useLocation();
  return (
    <PhoneShell>
      <div className="vip-page absolute inset-0" />
      <div className="relative flex h-full flex-col overflow-y-auto app-scroll px-6 pb-6 pt-5 text-white">
        <button
          onClick={onBack ?? (() => navigate("/home"))}
          aria-label="Back"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-white/15"
        >
          <ChevronLeft size={24} strokeWidth={3} />
        </button>
        {children}
      </div>
    </PhoneShell>
  );
}
