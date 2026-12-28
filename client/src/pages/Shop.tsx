/**
 * Hero Shop. Three tabs:
 *  - Store: every hero the player doesn't have yet, by rarity
 *  - My Heroes: the ones they own, ready to equip
 *  - Coming Soon: teasers from COMING_SOON in gameData.ts
 * To add a hero, add it to CHARACTERS there; it shows up here by itself. To add a
 * tab, add it to TABS and give it a section below.
 */
import { useRef, useState } from "react";
import { Link, useParams } from "wouter";
import { Award, Sparkles, Star } from "lucide-react";
import { toast } from "sonner";
import { AppLayout } from "@/components/cyber/AppLayout";
import { StatPill } from "@/components/cyber/UI";
import { HeroCard, lookVars } from "@/components/shop/HeroCard";
import { HeroDetail } from "@/components/shop/HeroDetail";
import { HeroOnStage, RARITY_LOOK, ShopArt, useNearScreen, type ShopArtHandle } from "@/components/shop/ShopArt";
import { UnlockScene } from "@/components/shop/UnlockScene";
import { usePlayer } from "@/contexts/GameContext";
import { ASSETS, CHARACTERS, COMING_SOON, FEATURED_POOL, RARITY, RARITY_ORDER, type Character, type ComingSoon } from "@/lib/gameData";
import { heroRequirements } from "@/lib/gameRules";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "store", label: "Store" },
  { id: "mine", label: "My Heroes" },
  { id: "soon", label: "Coming Soon" },
] as const;
type TabId = (typeof TABS)[number]["id"];

const byRarity = (heroes: Character[]) =>
  RARITY_ORDER.map((rarity) => ({ rarity, heroes: heroes.filter((c) => c.rarity === rarity) })).filter((s) => s.heroes.length);

export default function Shop() {
  const params = useParams<{ tab?: string }>();
  const tab: TabId = TABS.find((t) => t.id === params.tab)?.id ?? "store";
  const { keys, level, badgeCount, progress, featuredId, selectCharacter, unlockCharacter } = usePlayer();
  const [openId, setOpenId] = useState<string | null>(null);
  const [unlocked, setUnlocked] = useState<Character | null>(null);
  const front = useRef<ShopArtHandle>(null);
  const tabsTop = useRef<HTMLDivElement>(null);

  const isOwned = (c: Character) => progress.ownedCharacters.includes(c.id);
  const mine = CHARACTERS.filter(isOwned);
  const forSale = CHARACTERS.filter((c) => !isOwned(c));
  const isReady = (c: Character) => heroRequirements(progress, c).every((r) => r.met);
  const readyCount = forSale.filter(isReady).length;

  // Home changes its featured hero as you leave it. Keeping the one from the first
  // render means the shop shows the hero that was just tapped.
  const [startId] = useState(() => featuredId);
  const start = Math.max(0, FEATURED_POOL.findIndex((c) => c.id === startId));
  const featured = [...FEATURED_POOL.slice(start), ...FEATURED_POOL.slice(0, start)].find((c) => !isOwned(c));

  const open = CHARACTERS.find((c) => c.id === openId);

  const equip = (c: Character) => {
    selectCharacter(c.id);
    setOpenId(null);
    toast.success(`${c.name} equipped!`, { description: c.catchphrase });
  };
  const unlock = (c: Character) => {
    const r = unlockCharacter(c.id);
    if (!r.ok) {
      toast.error("Not yet, Agent!", { description: r.reason });
      return;
    }
    setOpenId(null);
    setUnlocked(c);
  };

  const card = (c: Character, i: number) => (
    <HeroCard
      key={c.id}
      hero={c}
      requirements={heroRequirements(progress, c)}
      owned={isOwned(c)}
      equipped={progress.selectedCharacter === c.id}
      delay={Math.min(i, 5) * 50}
      onOpen={() => setOpenId(c.id)}
      onEquip={() => equip(c)}
    />
  );

  return (
    <AppLayout bg="#ffffff">
      <h1 className="sr-only">Hero Shop</h1>
      <button
        onClick={() => front.current?.fire("poke")}
        aria-label="The shop front. Tap to make it jingle!"
        className="block w-full aspect-[1000/440] outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#17b8c9]"
      >
        <ShopArt ref={front} art="Storefront" />
      </button>

      <div ref={tabsTop} />
      <div className="sticky top-0 z-20 bg-white/95 px-4 pb-3 pt-2 backdrop-blur">
        <div className="flex justify-center gap-2">
          <StatPill icon={<img src={ASSETS.colKey} alt="Cyber Keys" className="size-5 object-contain" />} value={keys} color="#0e8a98" />
          <StatPill icon={<Star size={16} className="fill-[#76a716] text-[#76a716]" aria-label="Level" />} value={`Lv ${level}`} color="#5f8a14" />
          <StatPill icon={<Award size={17} className="text-[#b07700]" aria-label="Badges" />} value={badgeCount} color="#b07700" />
        </div>
        <nav aria-label="Shop sections" className="mt-3 grid grid-cols-3 gap-1 rounded-2xl bg-[#eef3f5] p-1.5">
          {TABS.map((t) => (
            <Link
              key={t.id}
              href={t.id === "store" ? "/shop" : `/shop/${t.id}`}
              replace
              aria-current={tab === t.id ? "page" : undefined}
              onClick={() => {
                if (tabsTop.current!.getBoundingClientRect().top < 0) tabsTop.current!.scrollIntoView();
              }}
              className={cn(
                "flex min-h-11 items-center justify-center rounded-xl px-1 text-[14px] font-extrabold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#17b8c9]",
                tab === t.id ? "bg-white text-[#15294d] shadow-[0_2px_0_#dce7ea]" : "text-[#5b6b85]",
              )}
            >
              {t.label}
            </Link>
          ))}
        </nav>
      </div>

      <div key={tab} className="px-4 pb-6 pt-4">
        {tab === "store" && (
          <>
            {readyCount > 0 && (
              <p className="mb-4 flex items-center justify-center gap-2 rounded-2xl bg-[#9bd42b] px-4 py-2.5 text-[15px] font-extrabold text-[#15294d]">
                <Sparkles size={17} /> {readyCount === 1 ? "1 hero is ready to unlock!" : `${readyCount} heroes are ready to unlock!`}
              </p>
            )}
            {featured ? (
              <Featured hero={featured} onOpen={() => setOpenId(featured.id)} />
            ) : (
              <div className="py-10 text-center text-[#15294d]">
                <img src={ASSETS.mascotCheer} alt="" className="mx-auto size-32 animate-bob" />
                <p className="mt-3 font-display text-2xl font-extrabold">You got every hero!</p>
                <p className="mt-1 text-[15px] font-bold text-[#5b6b85]">New ones are on the way. Peek at Coming Soon.</p>
              </div>
            )}
            {byRarity(forSale).map((s) => (
              <Section key={s.rarity} rarity={s.rarity} title={RARITY[s.rarity].label}>
                {s.heroes.map(card)}
              </Section>
            ))}
          </>
        )}

        {tab === "mine" && (
          <>
            <p className="text-center text-[15px] font-bold text-[#5b6b85]">
              <strong className="font-extrabold text-[#15294d]">
                {mine.length} of {CHARACTERS.length}
              </strong>{" "}
              heroes on your team
            </p>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#eef3f5]">
              <div className="h-full rounded-full bg-[#9bd42b]" style={{ width: `${(mine.length / CHARACTERS.length) * 100}%` }} />
            </div>
            {byRarity(mine)
              .reverse()
              .map((s) => (
                <Section key={s.rarity} rarity={s.rarity} title={RARITY[s.rarity].label}>
                  {s.heroes.map(card)}
                </Section>
              ))}
          </>
        )}

        {tab === "soon" && (
          <>
            <p className="text-center text-[15px] font-bold text-[#5b6b85]">Who's inside? New heroes are on their way!</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {COMING_SOON.map((c, i) => (
                <MysteryCard key={c.id} teaser={c} delay={i * 60} />
              ))}
            </div>
          </>
        )}
      </div>

      {open && (
        <HeroDetail
          hero={open}
          requirements={heroRequirements(progress, open)}
          owned={isOwned(open)}
          equipped={progress.selectedCharacter === open.id}
          onClose={() => setOpenId(null)}
          onEquip={() => equip(open)}
          onUnlock={() => unlock(open)}
        />
      )}
      {unlocked && <UnlockScene hero={unlocked} onClose={() => setUnlocked(null)} />}
    </AppLayout>
  );
}

function Section({ rarity, title, children }: { rarity: Character["rarity"]; title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6" aria-label={`${title} heroes`}>
      <h2 className="mb-3 font-display text-xl font-extrabold" style={{ color: RARITY[rarity].color }}>
        {title}
      </h2>
      <div className="grid grid-cols-2 gap-3">{children}</div>
    </section>
  );
}

/** The wide spotlight card at the top of the store. */
function Featured({ hero, onOpen }: { hero: Character; onOpen: () => void }) {
  const [box, near] = useNearScreen<HTMLButtonElement>();
  const art = useRef<ShopArtHandle>(null);
  return (
    <button
      ref={box}
      onClick={onOpen}
      onPointerEnter={() => art.current?.fire("poke")}
      data-rarity={hero.rarity}
      data-live={near}
      style={lookVars(hero.rarity)}
      className="hero-featured relative flex w-full items-center overflow-hidden rounded-3xl text-left text-[#15294d] outline-none transition-transform active:scale-[0.98] focus-visible:ring-4 focus-visible:ring-[#17b8c9]"
    >
      <span className="w-[46%] shrink-0">
        <HeroOnStage hero={hero} live={near} artRef={art} />
      </span>
      <span className="relative min-w-0 flex-1 py-4 pl-3 pr-4">
        <span className="block text-[13px] font-extrabold text-[var(--ink)]">Featured {RARITY[hero.rarity].label.toLowerCase()} hero</span>
        <span className="mt-0.5 block font-display text-[21px] font-extrabold leading-tight">{hero.name}</span>
        <span className="mt-1 block text-[13px] font-bold leading-snug text-[#5b6b85]">{hero.desc}</span>
        <span className="hero-card-cta mt-3 inline-block rounded-xl px-4 py-2 text-[14px] font-extrabold">Take a look</span>
      </span>
    </button>
  );
}

function MysteryCard({ teaser, delay }: { teaser: ComingSoon; delay: number }) {
  const [box, near] = useNearScreen<HTMLButtonElement>();
  const art = useRef<ShopArtHandle>(null);
  return (
    <button
      ref={box}
      onClick={() => art.current?.fire("poke")}
      style={{ ...lookVars(teaser.rarity), animationDelay: `${delay}ms` }}
      className="mystery-card animate-rise-in rounded-3xl p-1.5 pb-4 text-center text-[#15294d] outline-none focus-visible:ring-4 focus-visible:ring-[#17b8c9]"
    >
      <span className="block aspect-square overflow-hidden rounded-[1.15rem]">{near && <ShopArt ref={art} art="Mystery" tint={RARITY_LOOK[teaser.rarity].tint} />}</span>
      <span className="mt-2 block text-[13px] font-extrabold text-[var(--ink)]">{RARITY[teaser.rarity].label}</span>
      <span className="mt-0.5 block px-1 text-[14px] font-bold leading-snug">{teaser.hint}</span>
    </button>
  );
}
