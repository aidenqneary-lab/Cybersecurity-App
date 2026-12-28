/** The Kits tab: teams of heroes bought together, each with its own animated scene. */
import { useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Check, Lock, X } from "lucide-react";
import { toast } from "sonner";
import { ChunkyButton } from "@/components/cyber/UI";
import { usePlayer } from "@/contexts/GameContext";
import { ASSETS, KITS, RARITY, kitHeroes, type Character, type Kit } from "@/lib/gameData";
import { cn } from "@/lib/utils";
import { lookVars } from "./HeroCard";
import { ShopArt, useNearScreen, type ShopArtHandle } from "./ShopArt";
import { UnlockScene } from "./UnlockScene";

const amount = (n: number) => n.toLocaleString("en-US");
/** The middle hero of the scene goes in the middle here too. */
const lineUp = (kit: Kit) => {
  const [a, lead, b] = kitHeroes(kit.id);
  return [a, lead, b];
};

export function Kits() {
  const { progress, keys, buyKit, selectCharacter } = usePlayer();
  const [open, setOpen] = useState<Kit | null>(null);
  const [unlocked, setUnlocked] = useState<Kit | null>(null);
  const isOwned = (kit: Kit) => kitHeroes(kit.id).every((c) => progress.ownedCharacters.includes(c.id));

  const buy = (kit: Kit) => {
    const r = buyKit(kit.id);
    if (!r.ok) {
      toast.error("Not yet, Agent!", { description: r.reason });
      return;
    }
    setOpen(null);
    setUnlocked(kit);
  };

  return (
    <>
      <p className="text-balance text-center text-[15px] font-bold leading-snug text-[#5b6b85]">Get a whole team at once! These heroes only come in kits.</p>
      <div className="mt-4 space-y-4">
        {KITS.map((kit, i) => (
          <KitCard key={kit.id} kit={kit} owned={isOwned(kit)} delay={i * 80} onOpen={() => setOpen(kit)} />
        ))}
      </div>

      {open && (
        <KitDetail
          kit={open}
          owned={isOwned(open)}
          keys={keys}
          equippedId={progress.selectedCharacter}
          onEquip={selectCharacter}
          onBuy={() => buy(open)}
          onClose={() => setOpen(null)}
        />
      )}
      {unlocked && (
        <UnlockScene
          imgs={lineUp(unlocked).map((c) => c.img)}
          look={unlocked.look}
          title={`${unlocked.name} unlocked!`}
          subtitle="Who do you want to play as?"
          onClose={() => setUnlocked(null)}
        >
          <div className="mx-auto mt-3 grid max-w-[340px] grid-cols-3 gap-2">
            {lineUp(unlocked).map((c) => {
              const on = progress.selectedCharacter === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => selectCharacter(c.id)}
                  aria-pressed={on}
                  className={cn(
                    "flex min-h-11 items-center justify-center gap-1 rounded-xl border-2 px-1 text-[15px] font-extrabold outline-none transition-colors focus-visible:ring-4 focus-visible:ring-[#17b8c9]",
                    on ? "border-[#0b7a87] bg-[#0b7a87] text-white" : "border-[#cfdde1] bg-white text-[#15294d]",
                  )}
                >
                  {on && <Check size={15} strokeWidth={4} />} {c.name.split(" ")[0]}
                </button>
              );
            })}
          </div>
        </UnlockScene>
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
      style={{ ...lookVars(kit.look), animationDelay: `${delay}ms` }}
      className="mystery-card block w-full animate-rise-in rounded-3xl p-1.5 text-left text-[#15294d] outline-none transition-transform active:scale-[0.98] focus-visible:ring-4 focus-visible:ring-[#17b8c9]"
    >
      <span className="block aspect-[760/620] overflow-hidden rounded-[1.15rem] bg-[var(--soft)]">{near && <ShopArt ref={art} art={kit.art} />}</span>
      <span className="flex items-center justify-between gap-3 px-2.5 pb-3 pt-2.5">
        <span className="min-w-0">
          <span className="block font-display text-2xl font-extrabold leading-tight">{kit.name}</span>
          <span className="block text-balance text-[14px] font-bold leading-snug text-[#5b6b85]">{kit.tagline}</span>
        </span>
        {owned ? (
          <span className="flex shrink-0 items-center gap-1.5 rounded-xl bg-[#eef8df] px-3.5 py-2 text-[15px] font-extrabold text-[#4f7a0c]">
            <Check size={16} strokeWidth={4} /> Yours
          </span>
        ) : (
          <span className="hero-card-cta flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-[16px] font-extrabold tabular-nums">
            <img src={ASSETS.colKey} alt="Cyber Keys" className="size-5 object-contain" /> {amount(kit.keys)}
          </span>
        )}
      </span>
    </button>
  );
}

function KitDetail({
  kit,
  owned,
  keys,
  equippedId,
  onEquip,
  onBuy,
  onClose,
}: {
  kit: Kit;
  owned: boolean;
  keys: number;
  equippedId: string;
  onEquip: (id: string) => void;
  onBuy: () => void;
  onClose: () => void;
}) {
  const art = useRef<ShopArtHandle>(null);
  const short = kit.keys - keys;
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#15294d]/55 backdrop-blur-sm animate-shop-fade" />
        <Dialog.Content
          style={lookVars(kit.look)}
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
            <Dialog.Description className="mt-1 text-center text-[15px] font-bold leading-snug text-[#5b6b85]">{kit.tagline}</Dialog.Description>
            <ul className="mt-3 space-y-2">
              {kitHeroes(kit.id).map((c) => (
                <KitHero key={c.id} hero={c} owned={owned} equipped={equippedId === c.id} onEquip={() => onEquip(c.id)} />
              ))}
            </ul>
            {owned ? null : short > 0 ? (
              <div className="mt-4 rounded-2xl bg-[#eef3f5] px-4 py-3 text-center">
                <p className="flex items-center justify-center gap-2 font-extrabold text-[#5b6b85]">
                  <Lock size={17} strokeWidth={3} /> {amount(short)} more keys to go!
                </p>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#d5e0e4]">
                  <div className="h-full rounded-full bg-[var(--tint)]" style={{ width: `${Math.max(3, (keys / kit.keys) * 100)}%` }} />
                </div>
                <p className="mt-1.5 text-[13px] font-bold tabular-nums text-[#5b6b85]">
                  {amount(keys)} of {amount(kit.keys)} Cyber Keys
                </p>
              </div>
            ) : (
              <ChunkyButton color="lime" className="mt-4 w-full" onClick={onBuy}>
                Unlock all 3 for <img src={ASSETS.colKey} alt="Cyber Keys" className="size-5" /> {amount(kit.keys)}
              </ChunkyButton>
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
