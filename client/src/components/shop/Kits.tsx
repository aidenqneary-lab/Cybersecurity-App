/** The Kits tab: teams of heroes bought together, each with its own animated scene. */
import { useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Check, X } from "lucide-react";
import { usePlayer } from "@/contexts/GameContext";
import { KITS, RARITY, kitHeroes, type Character, type Kit } from "@/lib/gameData";
import { lookVars } from "./HeroCard";
import { ShopArt, useNearScreen, type ShopArtHandle } from "./ShopArt";

export function Kits() {
  const { progress, selectCharacter } = usePlayer();
  const [open, setOpen] = useState<Kit | null>(null);
  const isOwned = (kit: Kit) => kitHeroes(kit.id).every((c) => progress.ownedCharacters.includes(c.id));

  return (
    <>
      <p className="text-balance text-center text-[15px] font-bold leading-snug text-[#5b6b85]">
        Kits aren't open yet, but you can meet the heroes! They only come in kits.
      </p>
      <div className="mt-4 space-y-4">
        {KITS.map((kit, i) => (
          <KitCard key={kit.id} kit={kit} owned={isOwned(kit)} delay={i * 80} onOpen={() => setOpen(kit)} />
        ))}
      </div>
      {open && (
        <KitDetail
          kit={open}
          owned={isOwned(open)}
          equippedId={progress.selectedCharacter}
          onEquip={selectCharacter}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}

function KitCard({ kit, owned, delay, onOpen }: { kit: Kit; owned: boolean; delay: number; onOpen: () => void }) {
  const [box, near] = useNearScreen<HTMLButtonElement>();
  const art = useRef<ShopArtHandle>(null);
  return (
    <button
      ref={box}
      onClick={onOpen}
      onPointerEnter={() => art.current?.fire("poke")}
      style={{ ...lookVars("exclusive"), animationDelay: `${delay}ms` }}
      className="mystery-card block w-full animate-rise-in rounded-3xl p-1.5 text-left text-[#15294d] outline-none transition-transform active:scale-[0.98] focus-visible:ring-4 focus-visible:ring-[#17b8c9]"
    >
      <span className="block aspect-[760/620] overflow-hidden rounded-[1.15rem] bg-[var(--soft)]">{near && <ShopArt ref={art} art={kit.art} />}</span>
      <span className="flex items-center justify-between gap-3 px-2.5 pb-3 pt-2.5">
        <span className="min-w-0">
          <span className="block text-[13px] font-extrabold text-[var(--ink)]">{RARITY.exclusive.label}</span>
          <span className="block font-display text-2xl font-extrabold leading-tight">{kit.name}</span>
          <span className="block text-balance text-[14px] font-bold leading-snug text-[#5b6b85]">{kit.tagline}</span>
        </span>
        {owned ? (
          <span className="flex shrink-0 items-center gap-1.5 rounded-xl bg-[#eef8df] px-3.5 py-2 text-[15px] font-extrabold text-[#4f7a0c]">
            <Check size={16} strokeWidth={4} /> Yours
          </span>
        ) : (
          <span className="hero-card-cta shrink-0 rounded-xl px-4 py-2 text-[16px] font-extrabold tabular-nums">{kit.price}</span>
        )}
      </span>
    </button>
  );
}

function KitDetail({
  kit,
  owned,
  equippedId,
  onEquip,
  onClose,
}: {
  kit: Kit;
  owned: boolean;
  equippedId: string;
  onEquip: (id: string) => void;
  onClose: () => void;
}) {
  const art = useRef<ShopArtHandle>(null);
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#15294d]/55 backdrop-blur-sm animate-shop-fade" />
        <Dialog.Content
          style={lookVars("exclusive")}
          className="hero-detail fixed left-1/2 top-1/2 z-50 w-[calc(100%-1.5rem)] max-w-[420px] max-h-[calc(100dvh-1.5rem)] overflow-y-auto app-scroll rounded-[1.8rem] outline-none"
        >
          <button
            onClick={() => art.current?.fire("poke")}
            aria-label={`Make the ${kit.name} heroes jump`}
            className="kit-scene block aspect-[760/620] w-full outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[var(--tint)]"
          >
            <ShopArt ref={art} art={kit.art} onReady={() => art.current?.fire("poke")} />
          </button>
          <Dialog.Close
            aria-label="Close"
            className="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-white/95 text-[#15294d] shadow-[0_2px_6px_rgba(21,41,77,0.25)] active:scale-95 transition-transform"
          >
            <X size={20} strokeWidth={3} />
          </Dialog.Close>

          <div className="px-4 pb-5 pt-3 text-[#15294d]">
            <Dialog.Title className="text-center font-display text-2xl font-extrabold leading-tight">{kit.name}</Dialog.Title>
            <Dialog.Description className="mt-1 text-balance text-center text-[15px] font-bold leading-snug text-[#5b6b85]">{kit.tagline}</Dialog.Description>
            <ul className="mt-3 space-y-2">
              {kitHeroes(kit.id).map((c) => (
                <KitHero key={c.id} hero={c} owned={owned} equipped={equippedId === c.id} onEquip={() => onEquip(c.id)} />
              ))}
            </ul>
            {!owned && (
              <div className="mt-4 rounded-2xl bg-[var(--soft)] px-4 py-3 text-center">
                <p className="text-[17px] font-extrabold text-[var(--ink)]">All 3 heroes for {kit.price}</p>
                <p className="mt-0.5 text-balance text-[15px] font-bold leading-snug">
                  Kits aren't open yet. When they are, you'll need a grown-up to say yes first.
                </p>
              </div>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function KitHero({ hero, owned, equipped, onEquip }: { hero: Character; owned: boolean; equipped: boolean; onEquip: () => void }) {
  return (
    <li style={lookVars(hero.rarity)} className="flex items-center gap-3 rounded-2xl border-2 border-[#e4eef0] bg-[#f4fafb] p-2">
      <span className="grid size-16 shrink-0 place-items-center rounded-xl bg-[var(--soft)]">
        <img src={hero.img} alt="" className="size-[60px] object-contain" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-extrabold leading-tight">{hero.name}</span>
        <span className="block text-[12px] font-extrabold text-[var(--ink)]">{RARITY[hero.rarity].label}</span>
        <span className="mt-0.5 block text-[13px] font-bold leading-snug text-[#5b6b85]">{hero.desc}</span>
      </span>
      {owned &&
        (equipped ? (
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#9bd42b] text-[#15294d]">
            <Check size={19} strokeWidth={4} aria-label="Equipped" />
          </span>
        ) : (
          <button
            onClick={onEquip}
            aria-label={`Equip ${hero.name}`}
            className="hero-card-cta min-h-11 shrink-0 rounded-xl px-3 text-[14px] font-extrabold"
          >
            Equip
          </button>
        ))}
    </li>
  );
}
