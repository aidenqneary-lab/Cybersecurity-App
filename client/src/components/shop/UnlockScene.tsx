/**
 * The big moment after unlocking a hero: a chest drops in, rattles and bursts
 * (Rive "Capsule"), then the hero jumps out. The hero is already saved by the
 * time this plays, so closing it early loses nothing.
 */
import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ChunkyButton, Confetti } from "@/components/cyber/UI";
import { RARITY, type Character } from "@/lib/gameData";
import { prefersReducedMotion } from "@/lib/rive";
import { lookVars } from "./HeroCard";
import { RARITY_LOOK, REVEAL_MS, ShopArt, type ShopArtHandle } from "./ShopArt";

export function UnlockScene({ hero, onClose }: { hero: Character; onClose: () => void }) {
  const art = useRef<ShopArtHandle>(null);
  const [opening, setOpening] = useState(false);
  const [revealed, setRevealed] = useState(prefersReducedMotion);

  useEffect(() => {
    if (revealed) return;
    // If the animation can't load, the hero still shows up.
    const t = setTimeout(() => setRevealed(true), opening ? REVEAL_MS : 4000);
    return () => clearTimeout(t);
  }, [opening, revealed]);

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay style={lookVars(hero.rarity)} className="unlock-backdrop fixed inset-0 z-50 animate-shop-fade" />
        <Dialog.Content
          aria-describedby={undefined}
          onInteractOutside={(e) => e.preventDefault()}
          style={lookVars(hero.rarity)}
          className="unlock-scene fixed inset-0 z-50 mx-auto flex max-w-[460px] flex-col items-center justify-center overflow-hidden px-5 text-center text-[#15294d] outline-none"
        >
          {revealed && !prefersReducedMotion() && <Confetti />}
          <div className="relative aspect-square w-full max-w-[min(100%,58dvh)]">
            <ShopArt
              ref={art}
              art="Capsule"
              tint={RARITY_LOOK[hero.rarity].tint}
              className="unlock-chest absolute"
              onReady={() => {
                art.current?.fire("open");
                setOpening(true);
              }}
            />
            {revealed && <img src={hero.img} alt="" className="unlock-hero absolute inset-0 h-full w-full object-contain" />}
          </div>
          <div className="min-h-[190px] w-full" aria-live="polite">
            <Dialog.Title className={revealed ? "unlock-text font-display text-[2rem] font-extrabold leading-tight" : "sr-only"}>
              {revealed ? hero.name : "Opening your chest"}
            </Dialog.Title>
            {revealed && (
              <div className="unlock-text" style={{ animationDelay: "120ms" }}>
                <p className="mt-0.5 text-[17px] font-extrabold text-[var(--ink)]">{RARITY[hero.rarity].label} hero unlocked!</p>
                <p className="mx-auto mt-2 max-w-[320px] text-[15px] font-bold leading-snug text-[#5b6b85]">“{hero.catchphrase}”</p>
                <ChunkyButton color="lime" className="mt-5 w-full max-w-[280px]" onClick={onClose}>
                  Let's go!
                </ChunkyButton>
              </div>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
