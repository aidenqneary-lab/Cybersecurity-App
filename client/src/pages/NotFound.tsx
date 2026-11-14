import { useLocation } from "wouter";
import { ASSETS } from "@/lib/gameData";
import { PhoneShell, ChunkyButton } from "@/components/cyber/UI";

export default function NotFound() {
  const [, navigate] = useLocation();
  return (
    <PhoneShell>
      <div className="absolute inset-0 bg-[#f4fafb]" />
      <div className="relative h-full flex flex-col items-center justify-center px-8 text-center">
        <img src={ASSETS.mascotThink} alt="" className="w-36 h-36" />
        <h1 className="font-display font-extrabold text-3xl text-[#15294d] mt-2">Page not found</h1>
        <p className="mt-1 text-[15px] font-bold text-[#5b6b85]">
          Hmm, Agent, this page went off the map. Let's head back to base.
        </p>
        <ChunkyButton color="lime" className="mt-6 w-full max-w-xs py-4 text-lg" onClick={() => navigate("/")}>
          Back to base
        </ChunkyButton>
      </div>
    </PhoneShell>
  );
}
