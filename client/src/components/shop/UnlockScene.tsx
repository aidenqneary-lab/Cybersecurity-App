/**
 * The big moment after unlocking a hero or a kit: a chest drops in, rattles and
 * bursts (Rive "Capsule"), then the heroes jump out. They are already saved by the
 * time this plays, so closing it early loses nothing.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ChunkyButton, Confetti } from "@/components/cyber/UI";
import type { Rarity } from "@/lib/gameData";
import { prefersReducedMotion } from "@/lib/rive";
import { lookVars } from "./HeroCard";
import { RARITY_LOOK, REVEAL_MS, ShopArt, type ShopArtHandle } from "./ShopArt";

/** Where each of a kit's three heroes lands. The middle one stands in front. */
const TRIO = ["left-[-6%] bottom-[14%]", "left-[21%] bottom-[2%] z-10", "right-[-6%] bottom-[14%]"];

export function UnlockScene({
  imgs,
  look,
  title,
  subtitle,
  children,
  onClose,
}: {
  /** One hero, or three. */
  imgs: string[];
  look: Rarity;
  title: string;
  subtitle: string;
  children: ReactNode;
  onClose: () => void;
}) {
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
        <Dialog.Overlay style={lookVars(look)} className="unlock-backdrop fixed inset-0 z-50 animate-shop-fade" />
        <Dialog.Content
          aria-describedby={undefined}
          onInteractOutside={(e) => e.preventDefault()}
          style={lookVars(look)}
          className="unlock-scene fixed inset-0 z-50 mx-auto flex max-w-[460px] flex-col items-center justify-center overflow-hidden px-5 text-center text-[#15294d] outline-none"
        >
          {revealed && !prefersReducedMotion() && <Confetti />}
          <div className="relative aspect-square w-full max-w-[min(100%,58dvh)]">
            <ShopArt
              ref={art}
              art="Capsule"
              tint={RARITY_LOOK[look].tint}
              className="unlock-chest absolute"
              onReady={() => {
                art.current?.fire("open");
                setOpening(true);
              }}
            />
            {revealed &&
              (imgs.length === 1 ? (
                <img src={imgs[0]} alt="" className="unlock-hero absolute inset-0 h-full w-full object-contain" />
              ) : (
                imgs.map((src, i) => (
                  <div key={src} className={`absolute size-[58%] ${TRIO[i]}`}>
                    <img src={src} alt="" className="unlock-hero h-full w-full object-contain" style={{ animationDelay: `${[90, 0, 180][i]}ms` }} />
                  </div>
                ))
              ))}
          </div>
          <div className="min-h-[190px] w-full" aria-live="polite">
            <Dialog.Title className={revealed ? "unlock-text font-display text-[2rem] font-extrabold leading-tight" : "sr-only"}>
              {revealed ? title : "Opening your chest"}
            </Dialog.Title>
            {revealed && (
              <div className="unlock-text" style={{ animationDelay: "120ms" }}>
                <p className="mt-0.5 text-[17px] font-extrabold text-[var(--ink)]">{subtitle}</p>
                {children}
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
