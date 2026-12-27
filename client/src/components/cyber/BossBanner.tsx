/**
 * The banner a world's boss gets in the Learn list: an animated portrait on the
 * left, faint themed shapes behind the status chip, and the boss's own colours.
 *
 * Rive file: assets/animations/bosses.riv (fileId 2824189). Every boss has two
 * artboards, each with a state machine of the same name, sharing one view model:
 *  - <Boss> (640x640): the portrait. It fills a circle, so the canvas is round.
 *  - <Boss>Props (480x336): the shapes, already in the banner's muted colour.
 *  - calm (bool in): reduced motion: everything holds still
 *  - poke (trigger in, portraits only): the boss hops, for hover and focus
 */
import { useRef } from "react";
import { Check, Lock, Play, Zap } from "lucide-react";
import type { ViewModelInstance } from "@rive-app/canvas";
import { useRive } from "@/components/cyber/SignInRive";
import { prefersReducedMotion } from "@/lib/rive";
import { cn } from "@/lib/utils";
import bossesUrl from "../../../../assets/animations/bosses.riv?url";

interface BossLook {
  /** Artboard name in bosses.riv. */
  art: string;
  bg: string;
  border: string;
  /** Second line of text. */
  sub: string;
  /** The locked chip; also the colour of the shapes. */
  chip: string;
}

/** Keyed by boss lesson id. */
export const BOSS_LOOKS: Record<string, BossLook> = {
  t5: { art: "VaultLock", bg: "#044434", border: "#64cc9c", sub: "#bcf4d4", chip: "#54a48c" },
  hb: { art: "TrollStorm", bg: "#2c245c", border: "#7864b0", sub: "#dcccfc", chip: "#7864b0" },
  s5: { art: "PhantomPhisher", bg: "#0b2c4e", border: "#6fb7e6", sub: "#cfe9fa", chip: "#3a6f9c" },
  gb: { art: "BugBrigade", bg: "#042c3c", border: "#44c4bc", sub: "#d4fce4", chip: "#3c747c" },
  mb: { art: "Shapeshifter", bg: "#3c0c5c", border: "#d094fc", sub: "#e8c8fc", chip: "#742c94" },
  nb: { art: "Eavesdropper", bg: "#041c44", border: "#50b0f8", sub: "#ccecfc", chip: "#34648c" },
  xb: { art: "CountCryptic", bg: "#440c20", border: "#a83858", sub: "#f4ccd4", chip: "#8c2c4c" },
  kb: { art: "Ringmaster", bg: "#5c142c", border: "#dc5064", sub: "#fcd4cc", chip: "#8c344c" },
  cb: { art: "SystemBreach", bg: "#1c2c3c", border: "#54acc0", sub: "#ccf4f4", chip: "#2c506c" },
  wb: { art: "InjectosFortress", bg: "#942c04", border: "#e87814", sub: "#f4dcbc", chip: "#bc5414" },
  ab: { art: "FinalFlag", bg: "#042c64", border: "#3c66d8", sub: "#cce4f8", chip: "#34649c" },
  fb: { art: "GrandFinale", bg: "#240c3c", border: "#fcb008", sub: "#e4ccf4", chip: "#6c3c8c" },
};

const setCalm = (vm: ViewModelInstance) => {
  const calm = vm.boolean("calm");
  if (calm) calm.value = prefersReducedMotion();
};

function Crown() {
  return (
    <svg viewBox="0 0 120 92" aria-hidden className="inline-block w-[22px] h-[17px] ml-1.5 align-[-1px]">
      <path d="M12 26 36 46 60 18 84 46 108 26 98 86H22Z" fill="#ffc93c" stroke="#ffc93c" strokeWidth="8" strokeLinejoin="round" />
      <circle cx="10" cy="22" r="10" fill="#ffc93c" />
      <circle cx="60" cy="12" r="11" fill="#ffc93c" />
      <circle cx="110" cy="22" r="10" fill="#ffc93c" />
      <path d="m60 46 13 17-13 17-13-17Z" fill="#e8413c" />
    </svg>
  );
}

export function BossBanner({
  lessonId,
  title,
  xp,
  status,
  record,
  delay,
  onOpen,
}: {
  lessonId: string;
  title: string;
  xp: number;
  status: "done" | "current" | "locked";
  /** Set once the boss is beaten; `best` is missing if the player tested out. */
  record?: { best?: string };
  delay: number;
  onOpen: () => void;
}) {
  const look = BOSS_LOOKS[lessonId];
  const portrait = useRef<HTMLCanvasElement>(null);
  const props = useRef<HTMLCanvasElement>(null);
  const vm = useRive(bossesUrl, portrait, look.art, setCalm, [look.art]);
  useRive(bossesUrl, props, `${look.art}Props`, setCalm, [look.art]);

  const poke = () => {
    if (!prefersReducedMotion()) vm.current?.trigger("poke")?.trigger();
  };

  return (
    // The hover lives out here because a disabled (locked) button ignores the pointer.
    <div onPointerEnter={poke} className="animate-rise-in" style={{ animationDelay: `${delay}ms` }}>
      <button
        disabled={status === "locked"}
        onClick={onOpen}
        onFocus={poke}
        className="relative w-full overflow-hidden flex items-center gap-3 rounded-3xl border-[3px] border-b-[7px] py-2.5 pl-2.5 pr-3 text-left transition-transform duration-150 active:translate-y-[2px]"
        style={{ background: look.bg, borderColor: look.border }}
      >
        <canvas
          ref={props}
          aria-hidden
          className="absolute -right-2 top-1/2 -translate-y-1/2 h-[88px] max-[400px]:h-[72px] aspect-[480/336] opacity-70 pointer-events-none"
        />

        <span className="relative shrink-0 size-[72px] max-[400px]:size-[62px]">
          <canvas ref={portrait} aria-hidden className="w-full h-full rounded-full" />
          {status === "done" && (
            <span className="absolute -right-1 -bottom-0.5 w-6 h-6 rounded-full bg-[#9bd42b] border-2 border-white flex items-center justify-center">
              <Check className="text-white" size={14} strokeWidth={4.5} />
            </span>
          )}
        </span>

        <span className="relative flex-1 min-w-0">
          <span className="block font-display font-extrabold text-[17px] text-white leading-tight">
            {title}
            <Crown />
          </span>
          <span className="block mt-0.5 text-[13px] font-bold leading-snug" style={{ color: look.sub }}>
            Boss Challenge •{" "}
            {!record ? (
              <span className="text-[#ffd54a] font-extrabold">+{xp} XP</span>
            ) : record.best ? (
              `Best ${record.best} · tap to practise`
            ) : (
              <>
                Tested out <Zap size={12} aria-hidden className="inline align-[-1px] fill-[#ffc93c] text-[#ffc93c]" /> · tap to
                practise
              </>
            )}
          </span>
        </span>

        <span
          className={cn(
            "relative shrink-0 text-[13px] font-extrabold rounded-full px-3 py-1.5 flex items-center gap-1",
            status === "done" && "bg-[#9bd42b] text-[#15294d]",
            status === "current" && "bg-[#ffc93c] text-[#15294d]",
            status === "locked" && "text-white",
          )}
          style={status === "locked" ? { background: look.chip } : undefined}
        >
          {status === "done" ? (
            "Done"
          ) : status === "current" ? (
            <>
              <Play size={11} className="fill-[#15294d]" /> Start
            </>
          ) : (
            <Lock size={14} strokeWidth={3} aria-label="Locked" />
          )}
        </span>
      </button>
    </div>
  );
}
