/**
 * Opening a chest: it drops onto its stand, then takes three taps. The first makes
 * it jump, the second somersault, and on the third it bursts and the prize flies
 * out. The sky, the light and the shaking are all in Rive too ("Opening").
 *
 * Every chest starts blue. A rare one turns orange on the first or second tap; a
 * legendary one turns orange, then red. What's inside is rolled and saved on the
 * first tap, so closing it early loses nothing.
 */
import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { toast } from "sonner";
import { ChunkyButton } from "@/components/cyber/UI";
import { BOOST_MINUTES, type ChestTier, type OpenedChest } from "@/lib/chests";
import { CHARACTERS, RARITY } from "@/lib/gameData";
import { prefersReducedMotion } from "@/lib/rive";
import { cn } from "@/lib/utils";
import { ChestArt, TIER_NUMBER, type ChestArtHandle } from "./ChestArt";

const TAPS = 3;
/**
 * How long to wait before each tap counts, to match the Rive timelines: the chest
 * has to drop in, then land its jump, then land its somersault.
 */
const TAP_GAP_MS = [700, 420, 850];
/** From the last tap to the prize leaving the chest: it swells up for a second first. */
const BURST_MS = 1030;

/** bg is the edge of the Rive sky in the same colour, seen while the sky opens. */
const LOOKS: Record<ChestTier, { name: string; bg: string }> = {
  common: { name: "Common chest", bg: "#0b1d5e" },
  rare: { name: "Rare chest!", bg: "#571c05" },
  legendary: { name: "Legendary chest!!", bg: "#3f0526" },
};
const HINTS = ["Tap the chest!", "Again!", "One more!", ""];

const buzz = (pattern: number | number[]) => {
  if (!prefersReducedMotion()) navigator.vibrate?.(pattern);
};

/** The colour the chest shows after each tap, ending on its real one. */
function colourSteps(tier: ChestTier): ChestTier[] {
  if (tier === "legendary") return ["rare", "legendary", "legendary"];
  if (tier === "rare") return Math.random() < 0.5 ? ["rare", "rare", "rare"] : ["common", "rare", "rare"];
  return ["common", "common", "common"];
}

/** Counts up to n while the keys fly out. */
function CountUp({ n }: { n: number }) {
  const [shown, setShown] = useState(prefersReducedMotion() ? n : 0);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const t = Math.min(1, Math.max(0, now - start - 250) / 900);
      setShown(Math.round(n * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [n]);
  return <span className="tabular-nums">{shown}</span>;
}

export function ChestScene({
  openChest,
  startBoost,
  test = false,
  onClose,
}: {
  /** Called on the first tap. Gives what's inside, or null if the chest can't open. */
  openChest: () => OpenedChest | null;
  /** Called when a booster is to start straight away. */
  startBoost: () => void;
  /** On the test page nothing is saved, so the messages say so. */
  test?: boolean;
  onClose: () => void;
}) {
  const [taps, setTaps] = useState(0);
  const [tier, setTier] = useState<ChestTier>("common");
  const [opened, setOpened] = useState<OpenedChest | null>(null);
  const [revealed, setRevealed] = useState(false);
  const steps = useRef<ChestTier[]>([]);
  /** When the last tap counted. At first, when the chest began to drop in. */
  const lastTap = useRef(Infinity);
  const prize = useRef<ChestArtHandle>(null);

  const tap = () => {
    const now = performance.now();
    if (taps >= TAPS || now - lastTap.current < (prefersReducedMotion() ? 250 : TAP_GAP_MS[taps])) return;
    lastTap.current = now;
    if (taps === 0) {
      const result = openChest();
      if (!result) return onClose();
      steps.current = colourSteps(result.tier);
      setOpened(result);
    }
    setTaps(taps + 1);
    setTier(steps.current[taps]);
    buzz([25, [30, 640, 45], [20, 180, 20, 140, 25, 110, 25, 80, 30, 50, 30, 280, 180]][taps]);
  };

  useEffect(() => {
    lastTap.current = performance.now();
  }, []);

  useEffect(() => {
    if (taps < TAPS) return;
    const t = setTimeout(() => setRevealed(true), prefersReducedMotion() ? 200 : BURST_MS);
    return () => clearTimeout(t);
  }, [taps]);

  const look = LOOKS[tier];
  const reward = revealed ? opened?.reward : undefined;
  const hero = reward?.kind === "hero" ? CHARACTERS.find((c) => c.id === reward.heroId) : undefined;
  const title =
    reward?.kind === "keys" ? (
      <>
        +<CountUp n={reward.keys} /> Cyber Keys
      </>
    ) : reward?.kind === "boost" ? (
      "XP booster!"
    ) : (
      hero?.name
    );
  const detail =
    reward?.kind === "keys"
      ? "Spend them on agents in the shop."
      : reward?.kind === "boost"
        ? `Double XP for ${BOOST_MINUTES} minutes!`
        : hero && `${RARITY[hero.rarity].label} agent unlocked!`;

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay
          style={{ background: look.bg }}
          className="fixed inset-0 z-50 animate-shop-fade"
        />
        <Dialog.Content
          aria-describedby={undefined}
          onInteractOutside={(e) => e.preventDefault()}
          className="chest-scene fixed inset-0 z-50 overflow-hidden text-center text-white outline-none"
        >
          <ChestArt art="Opening" inputs={{ taps, tier: TIER_NUMBER[tier] }} className="absolute inset-0" />

          {reward && (
            <button
              type="button"
              tabIndex={-1}
              aria-hidden
              onClick={() => prize.current?.poke()}
              className={cn("chest-prize absolute", (tier === "legendary" || reward.kind === "keys") && "chest-prize-big")}
            >
              {reward.kind === "keys" ? (
                <ChestArt ref={prize} art="Keys" inputs={{ size: TIER_NUMBER[tier] }} />
              ) : reward.kind === "boost" ? (
                <ChestArt ref={prize} art="Potion" />
              ) : (
                <img src={hero?.img} alt="" draggable={false} className="chest-hero h-full w-full object-contain" />
              )}
            </button>
          )}

          <div className="chest-top absolute inset-x-0 top-0 flex flex-col justify-center px-11" aria-live="polite">
            {reward ? (
              <div className="chest-text">
                <p className="text-[15px] font-extrabold">
                  {look.name}
                </p>
                <Dialog.Title className="font-display text-[clamp(1.5rem,4dvh,2.1rem)] font-extrabold leading-tight">{title}</Dialog.Title>
                <p className="mx-auto max-w-[340px] text-[15px] font-bold leading-snug text-white/90">{detail}</p>
              </div>
            ) : (
              <>
                <Dialog.Title key={taps} className="animate-pop-in font-display text-[clamp(1.5rem,4dvh,2.1rem)] font-extrabold leading-tight">
                  {HINTS[taps] || <span className="sr-only">Opening…</span>}
                </Dialog.Title>
                {taps < TAPS && (
                  <p className="mt-2 flex justify-center gap-2" aria-hidden>
                    {Array.from({ length: TAPS }, (_, i) => (
                      <span
                        key={i}
                        className="h-3 w-9 rounded-full transition-colors duration-200"
                        style={{ background: i < taps ? "#ffe45c" : "#ffffff40" }}
                      />
                    ))}
                  </p>
                )}
              </>
            )}
          </div>

          {/* The whole screen is the tap target, so a small finger can't miss. */}
          {taps < TAPS && (
            <button
              type="button"
              autoFocus
              onClick={tap}
              aria-label={`Tap the chest, ${TAPS - taps} to go`}
              className="absolute inset-0 cursor-pointer touch-manipulation outline-none [-webkit-tap-highlight-color:transparent]"
            />
          )}

          {reward && (
            <div className="chest-buttons absolute inset-x-0 bottom-0 flex flex-wrap content-center items-center justify-center gap-3 px-6">
              {hero && <p className="w-full text-[15px] font-bold leading-snug text-balance text-white/90">“{hero.catchphrase}”</p>}
              {reward.kind === "boost" ? (
                <>
                  <ChunkyButton
                    color="sun"
                    className="w-full max-w-[280px]"
                    onClick={() => {
                      startBoost();
                      if (test) toast("Just a test, so no booster was started.");
                      else toast.success(`Double XP is on for ${BOOST_MINUTES} minutes. Go, go, go!`);
                      onClose();
                    }}
                  >
                    Start double XP now
                  </ChunkyButton>
                  <ChunkyButton
                    color="white"
                    className="w-full max-w-[280px]"
                    onClick={() => {
                      toast(test ? "Just a test, so no booster was saved." : "Booster saved. Tap the potion on Home or Learn to use it.");
                      onClose();
                    }}
                  >
                    Save it for later
                  </ChunkyButton>
                </>
              ) : (
                <ChunkyButton color="lime" className="w-full max-w-[280px]" onClick={onClose}>
                  {hero ? "Welcome to the team!" : "Collect"}
                </ChunkyButton>
              )}
            </div>
          )}

          <Dialog.Close
            aria-label="Close"
            className="absolute right-3 top-3 grid size-11 place-items-center rounded-full bg-white/15 text-white outline-none focus-visible:ring-4 focus-visible:ring-white/60"
          >
            <X size={22} strokeWidth={3} />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
