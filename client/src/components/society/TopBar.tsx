/** The back button and title at the top of every society's page. */
import { ChevronLeft } from "lucide-react";

export function TopBar({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div className="relative z-10 flex items-center gap-2">
      <button
        onClick={onBack}
        aria-label="Back to Societies"
        className="grid size-11 shrink-0 place-items-center rounded-full bg-white/15 text-white outline-none transition-transform active:scale-90 focus-visible:ring-4 focus-visible:ring-white"
      >
        <ChevronLeft size={24} strokeWidth={3} />
      </button>
      {/* As much room on the right as the button takes on the left, so the title stays in the middle. */}
      <h1 className="min-w-0 flex-1 pr-[52px] text-center font-display text-[22px] font-extrabold leading-none">{title}</h1>
    </div>
  );
}
