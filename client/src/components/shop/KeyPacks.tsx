/** The Keys section: packs of Cyber Keys, and the pop-up for one of them. */
import { useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useLocation } from "wouter";
import { ChunkyButton } from "@/components/cyber/UI";
import { ASSETS, KEY_PACKS, type KeyPack } from "@/lib/gameData";
import { cn } from "@/lib/utils";
import { lookVars } from "./HeroCard";
import { ShopArt, useNearScreen, type ShopArtHandle } from "./ShopArt";

const isWide = (p: KeyPack) => p.art === "KeyChest";
const amount = (p: KeyPack) => p.keys.toLocaleString("en-US");

export function KeyPacks() {
  const [open, setOpen] = useState<KeyPack | null>(null);
  return (
    <>
      <p className="text-center text-[15px] font-bold leading-snug text-[#5b6b85]">
        Key packs aren't open yet. You can win keys from lessons and missions right now!
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {KEY_PACKS.map((p, i) => (
          <PackCard key={p.id} pack={p} delay={i * 70} onOpen={() => setOpen(p)} />
        ))}
      </div>
      {open && <PackDetail pack={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function PackCard({ pack, delay, onOpen }: { pack: KeyPack; delay: number; onOpen: () => void }) {
  const [box, near] = useNearScreen<HTMLButtonElement>();
  const art = useRef<ShopArtHandle>(null);
  const wide = isWide(pack);
  return (
    <button
      ref={box}
      onClick={onOpen}
      onPointerEnter={() => art.current?.fire("poke")}
      style={{ ...lookVars(pack.look), animationDelay: `${delay}ms` }}
      className={cn(
        "mystery-card animate-rise-in rounded-3xl p-1.5 text-[#15294d] outline-none transition-transform active:scale-[0.98] focus-visible:ring-4 focus-visible:ring-[#17b8c9]",
        wide && "col-span-2",
      )}
    >
      <span className={cn("block overflow-hidden rounded-[1.15rem] bg-[var(--soft)]", wide ? "aspect-[760/440]" : "aspect-square")}>
        {near && <ShopArt ref={art} art={pack.art} />}
      </span>
      <span className={cn("block px-2 pb-3 pt-2.5", wide ? "flex items-center justify-between gap-3 text-left" : "text-center")}>
        <span className="block">
          <span className="block text-[13px] font-extrabold text-[var(--ink)]">{pack.name}</span>
          <span className={cn("block font-display font-extrabold leading-tight", wide ? "text-2xl" : "text-xl")}>{amount(pack)} keys</span>
        </span>
        <span className={cn("hero-card-cta rounded-xl px-5 py-2 text-[16px] font-extrabold tabular-nums", wide ? "shrink-0" : "mt-2 block")}>
          {pack.price}
        </span>
      </span>
    </button>
  );
}

function PackDetail({ pack, onClose }: { pack: KeyPack; onClose: () => void }) {
  const [, navigate] = useLocation();
  const art = useRef<ShopArtHandle>(null);
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#15294d]/55 backdrop-blur-sm animate-shop-fade" />
        <Dialog.Content
          style={lookVars(pack.look)}
          className="hero-detail fixed left-1/2 top-1/2 z-50 w-[calc(100%-1.5rem)] max-w-[400px] max-h-[calc(100dvh-1.5rem)] overflow-y-auto app-scroll rounded-[1.8rem] outline-none"
        >
          <button
            onClick={() => art.current?.fire("poke")}
            aria-label={`Make the ${pack.name} jump`}
            className="block w-full outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[var(--tint)]"
          >
            <span className={cn("mx-auto block w-full", isWide(pack) ? "aspect-[760/440]" : "aspect-square max-w-[min(100%,42dvh)]")}>
              <ShopArt ref={art} art={pack.art} onReady={() => art.current?.fire("poke")} />
            </span>
          </button>
          <Dialog.Close
            aria-label="Close"
            className="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-white/95 text-[#15294d] shadow-[0_2px_6px_rgba(21,41,77,0.25)] active:scale-95 transition-transform"
          >
            <X size={20} strokeWidth={3} />
          </Dialog.Close>
          <div className="px-5 pb-5 pt-3 text-center text-[#15294d]">
            <Dialog.Title className="font-display text-2xl font-extrabold leading-tight">{pack.name}</Dialog.Title>
            <p className="mt-1 flex items-center justify-center gap-1.5 text-[17px] font-extrabold text-[var(--ink)]">
              <img src={ASSETS.colKey} alt="" className="size-5 object-contain" /> {amount(pack)} keys for {pack.price}
            </p>
            <Dialog.Description className="mt-3 rounded-2xl bg-[var(--soft)] px-4 py-3 text-[15px] font-bold leading-snug text-balance">
              Key packs aren't open yet. When they are, you'll need a grown-up to say yes first.
            </Dialog.Description>
            <ChunkyButton color="lime" className="mt-4 w-full" onClick={() => navigate("/missions")}>
              Win keys in missions
            </ChunkyButton>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
