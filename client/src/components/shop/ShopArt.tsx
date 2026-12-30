/**
 * The animated art of the shop, drawn by Rive.
 *
 * Rive file: assets/animations/shop.riv (fileId 2825504). Artboard, state
 * machine and view model share one name each time:
 *  - Storefront (1000x440): the shop front. Server racks, cameras and a scan
 *    beam guard the chests, and viruses bounce off the firewall dome. Its sky
 *    fades to white at the bottom, to run into the page.
 *  - StageCommon / Rare / Epic / Legendary / Mythical / Angelic / Exclusive /
 *    Limited / Vip (400x400): the pedestal and backdrop a hero stands on. The hero is a
 *    picture the page puts on top (see HeroOnStage).
 *  - Mystery (400x400): a locked chest, for a shelf with nothing on it
 *  - KeyOne, KeyPile (400x400) and KeyChest (760x440): the key packs
 *  - KitCosmic, KitWarrior (760x620): a kit's three heroes in their own scene
 *  - Capsule (600x600): the chest that bursts open when a hero is unlocked
 * The chest is the player's artwork in three pieces (lid, base, shield lock) with
 * the glow cut out, so the tint shape behind it lights it up in any colour.
 * The key packs are built from the keyart-* pictures, cut from the key artwork, and
 * the kits from kitart-*, smaller copies of the hero pictures.
 * Inputs: calm (bool: reduced motion, everything holds still), poke (trigger:
 * the art jumps and sparkles), tint (color, Mystery and Capsule),
 * open (trigger, Capsule).
 */
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { Alignment, Fit, Layout, Rive, RiveFile, EventType, type ViewModelInstance } from "@rive-app/canvas";
import { prefersReducedMotion, riveColor } from "@/lib/rive";
import type { Character, Rarity } from "@/lib/gameData";
import { cn } from "@/lib/utils";
import shopUrl from "../../../../assets/animations/shop.riv?url";

/** When the chest bursts open, in ms after the `open` trigger. */
export const REVEAL_MS = 1750;

/** Each rarity's stage, and the bright colour of its frame, chest glow and buttons. */
export const RARITY_LOOK: Record<Rarity, { stage: string; tint: string }> = {
  common: { stage: "StageCommon", tint: "#7fb2d9" },
  rare: { stage: "StageRare", tint: "#25d0e2" },
  epic: { stage: "StageEpic", tint: "#a366ff" },
  legendary: { stage: "StageLegendary", tint: "#ffb020" },
  mythical: { stage: "StageMythical", tint: "#f05be0" },
  angelic: { stage: "StageAngelic", tint: "#ffd84a" },
  exclusive: { stage: "StageExclusive", tint: "#ff5f7d" },
  limited: { stage: "StageLimited", tint: "#2fd672" },
  streak: { stage: "StageLegendary", tint: "#ff8a1f" },
  ranker: { stage: "StageRare", tint: "#12dcf0" },
  vip: { stage: "StageVip", tint: "#ffc93c" },
};

/** Many canvases show this file at once, so it is fetched and parsed only once. */
let shopFile: Promise<RiveFile> | null = null;
function loadShopFile() {
  shopFile ??= new Promise<RiveFile>((resolve, reject) => {
    const file = new RiveFile({
      src: shopUrl,
      onLoad: () => {
        file.getInstance(); // our own hold, so it isn't freed when the last canvas goes
        resolve(file);
      },
      onLoadError: (e) => {
        shopFile = null; // let the next canvas try again
        reject(e);
      },
    });
    void file.init();
  });
  return shopFile;
}

export interface ShopArtHandle {
  fire: (trigger: "poke" | "open") => void;
}

export function ShopArt({
  art,
  tint,
  className,
  onReady,
  ref,
}: {
  art: string;
  tint?: string;
  className?: string;
  onReady?: () => void;
  ref?: Ref<ShopArtHandle>;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const vm = useRef<ViewModelInstance | null>(null);
  const ready = useRef(onReady);
  ready.current = onReady;

  useImperativeHandle(ref, () => ({ fire: (name) => vm.current?.trigger(name)?.trigger() }), []);

  useEffect(() => {
    let rive: Rive | null = null;
    let gone = false;
    const el = canvas.current!;
    const observer = new ResizeObserver(() => rive?.resizeDrawingSurfaceToCanvas());

    loadShopFile()
      .then((riveFile) => {
        if (gone) return;
        const r = new Rive({
          riveFile,
          canvas: el,
          artboard: art,
          stateMachine: art,
          autoplay: true,
          autoBind: true,
          layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
        });
        rive = r;
        const start = () => {
          if (gone) return;
          r.resizeDrawingSurfaceToCanvas();
          vm.current = r.viewModelInstance;
          const calm = vm.current?.boolean("calm");
          if (calm) calm.value = prefersReducedMotion();
          const color = tint ? vm.current?.color("tint") : null;
          if (color) color.value = riveColor(tint!);
          ready.current?.();
        };
        if (r.viewModelInstance) start();
        else r.on(EventType.Load, start);
        observer.observe(el);
      })
      .catch(() => {}); // the shop still works without its art

    return () => {
      gone = true;
      observer.disconnect();
      vm.current = null;
      rive?.cleanup();
    };
  }, [art, tint]);

  return <canvas ref={canvas} aria-hidden className={cn("block w-full h-full", className)} />;
}

/** True while the element is on (or just off) the screen, so only those cards animate. */
export function useNearScreen<T extends Element>() {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const watcher = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "120px 0px" });
    watcher.observe(ref.current!);
    return () => watcher.disconnect();
  }, []);
  return [ref, near] as const;
}

/** A hero standing on their rarity's stage. Fills a square parent. */
export function HeroOnStage({
  hero,
  live = true,
  artRef,
  className,
}: {
  hero: Character;
  live?: boolean;
  artRef?: Ref<ShopArtHandle>;
  className?: string;
}) {
  return (
    <div className={cn("relative aspect-square", className)}>
      {live && <ShopArt ref={artRef} art={RARITY_LOOK[hero.rarity].stage} className="absolute inset-0" />}
      {/* The pictures have about 12% of empty space under the feet; 1.5% puts them on the pedestal. */}
      <div className="hero-move absolute inset-x-0 bottom-[1.5%] h-[92%]">
        <img src={hero.img} alt="" loading="lazy" draggable={false} className="hero-figure w-full h-full object-contain" />
      </div>
    </div>
  );
}
