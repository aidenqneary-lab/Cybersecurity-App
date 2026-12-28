/** One hero up close: the big stage, what they ask for, and the unlock or equip button. */
import { useRef } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Check, Lock, X } from "lucide-react";
import { ChunkyButton } from "@/components/cyber/UI";
import { ASSETS, type Character } from "@/lib/gameData";
import type { HeroRequirement } from "@/lib/gameRules";
import { lookVars, RarityBadge, ReqIcon } from "./HeroCard";
import { TimeLeft } from "./Limiteds";
import { HeroOnStage, type ShopArtHandle } from "./ShopArt";

export function HeroDetail({
  hero,
  requirements,
  owned,
  equipped,
  onClose,
  onEquip,
  onUnlock,
}: {
  hero: Character;
  requirements: HeroRequirement[];
  owned: boolean;
  equipped: boolean;
  onClose: () => void;
  onEquip: () => void;
  onUnlock: () => void;
}) {
  const art = useRef<ShopArtHandle>(null);
  const left = requirements.filter((r) => !r.met).length;
  const price = requirements.find((r) => r.kind === "keys")?.need;

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#15294d]/55 backdrop-blur-sm animate-shop-fade" />
        <Dialog.Content
          data-rarity={hero.rarity}
          data-live="true"
          style={lookVars(hero.rarity)}
          className="hero-detail fixed left-1/2 top-1/2 z-50 w-[calc(100%-1.5rem)] max-w-[400px] max-h-[calc(100dvh-1.5rem)] overflow-y-auto app-scroll rounded-[1.8rem] outline-none"
        >
          <button
            onClick={() => art.current?.fire("poke")}
            aria-label={`Make ${hero.name} dance`}
            className="hero-dance relative block w-full outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[var(--tint)]"
          >
            <HeroOnStage hero={hero} artRef={art} className="mx-auto w-full max-w-[min(100%,42dvh)]" />
          </button>
          <Dialog.Close
            aria-label="Close"
            className="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-white/95 text-[#15294d] shadow-[0_2px_6px_rgba(21,41,77,0.25)] active:scale-95 transition-transform"
          >
            <X size={20} strokeWidth={3} />
          </Dialog.Close>
          <span className="absolute left-3 top-3 flex">
            <RarityBadge rarity={hero.rarity} className="px-3 py-1.5 text-[12px]" />
          </span>

          <div className="px-5 pb-5 pt-2 text-center text-[#15294d]">
            <Dialog.Title className="font-display text-2xl font-extrabold leading-tight">{hero.name}</Dialog.Title>
            <Dialog.Description className="mt-1 text-[15px] font-bold leading-snug text-[#5b6b85]">{hero.desc}</Dialog.Description>

            {owned ? (
              <p className="mt-4 rounded-2xl bg-[var(--soft)] px-4 py-3 text-[15px] font-extrabold text-[var(--ink)]">“{hero.catchphrase}”</p>
            ) : requirements.length > 0 && (
              <ul className="mt-4 space-y-2 text-left">
                {requirements.map((r) => (
                  <li key={r.label} className="flex items-center gap-3 rounded-2xl border-2 border-[#e4eef0] bg-[#f4fafb] px-3 py-2.5">
                    <span className="grid size-9 shrink-0 place-items-center">
                      <ReqIcon req={r} size={26} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2 text-[15px] font-extrabold leading-tight">
                        {r.label}
                        {!r.met && r.need > 1 && (
                          <span className="shrink-0 text-[13px] text-[#5b6b85] tabular-nums">
                            {r.have.toLocaleString("en-US")}/{r.need.toLocaleString("en-US")}
                          </span>
                        )}
                      </span>
                      {!r.met && (
                        <>
                          {r.need > 1 && (
                            <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-[#dfe9ec]">
                              <span
                                className="block h-full rounded-full bg-[var(--tint)]"
                                style={{ width: `${Math.max(3, (r.have / r.need) * 100)}%` }}
                              />
                            </span>
                          )}
                          <span className="mt-1 block text-[13px] font-bold leading-snug text-[#5b6b85]">{r.howTo}</span>
                        </>
                      )}
                    </span>
                    {r.met && (
                      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#9bd42b] text-[#15294d]">
                        <Check size={17} strokeWidth={4} aria-label="Done" />
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}

            {hero.limited && !owned && <TimeLeft until={hero.limited.until} className="mt-3" />}

            {equipped ? (
              <p className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-[#eef8df] py-3.5 font-extrabold text-[#4f7a0c]">
                <Check size={18} strokeWidth={4} /> Equipped
              </p>
            ) : owned ? (
              <ChunkyButton color="lime" className="mt-4 w-full" onClick={onEquip}>
                Equip {hero.name.split(" ")[0]}
              </ChunkyButton>
            ) : left ? (
              <p className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-[#eef3f5] py-3.5 font-extrabold text-[#5b6b85]">
                <Lock size={17} strokeWidth={3} /> {left === 1 ? "1 thing to go!" : `${left} things to go!`}
              </p>
            ) : (
              <ChunkyButton color="lime" className="mt-4 w-full" onClick={onUnlock}>
                {price ? (
                  <>
                    Unlock for <img src={ASSETS.colKey} alt="Cyber Keys" className="size-5" /> {price.toLocaleString("en-US")}
                  </>
                ) : hero.unlock ? (
                  "Unlock hero"
                ) : (
                  "Get for free"
                )}
              </ChunkyButton>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
