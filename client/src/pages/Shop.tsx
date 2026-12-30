/**
 * The shop. Five sections, and Heroes has tabs of its own:
 *  - Heroes: Shop (heroes to unlock, by rarity, then COMING_SOON teasers),
 *    My Heroes, Kits and Limiteds
 *  - Freezes: streak freezes, for keys
 *  - Subscriptions: V.I.P, for one or a family (vip.ts)
 *  - Banners: the ones in banners.ts. They are earned in the societies, not sold
 *  - Keys: KEY_PACKS from gameData.ts
 * Limited heroes are only in Limiteds, and only between their dates. The V.I.P hero is
 * under My Heroes while the subscription runs.
 * Limiteds shows its EMPTY message when no hero is visiting.
 * Streak heroes can't be bought either: the shop shows them, and a long day streak earns them.
 * To add a hero, add it to CHARACTERS in gameData.ts; it shows up here by itself.
 */
import { useRef, useState } from "react";
import { Link, useParams } from "wouter";
import { Award, ChevronRight, Crown, Flag, KeyRound, Shield, Snowflake, Sparkles, Star } from "lucide-react";
import { toast } from "sonner";
import { AppLayout } from "@/components/cyber/AppLayout";
import { StatPill } from "@/components/cyber/UI";
import { HeroCard, lookVars } from "@/components/shop/HeroCard";
import { HeroDetail } from "@/components/shop/HeroDetail";
import { HeroOnStage, RARITY_LOOK, ShopArt, useNearScreen, type ShopArtHandle } from "@/components/shop/ShopArt";
import { Freezes } from "@/components/shop/Freezes";
import { Kits } from "@/components/shop/Kits";
import { Limiteds } from "@/components/shop/Limiteds";
import { KeyPacks } from "@/components/shop/KeyPacks";
import { BannerPicker } from "@/components/society/BannerPicker";
import { Vip } from "@/components/shop/Vip";
import { UnlockScene } from "@/components/shop/UnlockScene";
import { usePlayer } from "@/contexts/GameContext";
import { ASSETS, CHARACTERS, COMING_SOON, FEATURED_POOL, RARITY, RARITY_ORDER, STREAK_HEROES, inMainShop, isAvailable, type Character, type ComingSoon, type Rarity } from "@/lib/gameData";
import { heroRequirements } from "@/lib/gameRules";
import { cn } from "@/lib/utils";

const HERO_TABS = [
  { id: "store", label: "Shop" },
  { id: "mine", label: "My Heroes" },
  { id: "kits", label: "Kits" },
  { id: "limiteds", label: "Limiteds" },
] as const;
const SECTIONS = [
  { id: "store", label: "Heroes", icon: Shield },
  { id: "freezes", label: "Freezes", icon: Snowflake },
  { id: "subscriptions", label: "Subscriptions", icon: Crown },
  { id: "banners", label: "Banners", icon: Flag },
  { id: "keys", label: "Keys", icon: KeyRound },
] as const;
type TabId = (typeof HERO_TABS)[number]["id"] | (typeof SECTIONS)[number]["id"];

const EMPTY: Partial<Record<TabId, { title: string; text: string; look: Rarity }>> = {
  limiteds: { title: "No visitors right now", text: "Special heroes that only visit for a short time will show up here.", look: "legendary" },
};

const tabHref = (id: TabId) => (id === "store" ? "/shop" : `/shop/${id}`);

const byRarity = (heroes: Character[]) =>
  RARITY_ORDER.map((rarity) => ({ rarity, heroes: heroes.filter((c) => c.rarity === rarity) })).filter((s) => s.heroes.length);

export default function Shop() {
  const params = useParams<{ tab?: string }>();
  const tab: TabId = [...HERO_TABS, ...SECTIONS].find((t) => t.id === params.tab)?.id ?? "store";
  const inHeroes = HERO_TABS.some((t) => t.id === tab);
  const { keys, level, badgeCount, progress, vip, featuredId, name, characterImg, selectCharacter, unlockCharacter, wearBanner } = usePlayer();
  const [openId, setOpenId] = useState<string | null>(null);
  const [unlocked, setUnlocked] = useState<Character | null>(null);
  const front = useRef<ShopArtHandle>(null);
  const tabsTop = useRef<HTMLDivElement>(null);

  const isOwned = (c: Character) => progress.ownedCharacters.includes(c.id) || (!!c.vip && vip);
  const mine = CHARACTERS.filter(isOwned);
  const forSale = CHARACTERS.filter((c) => inMainShop(c) && !isOwned(c));
  const toEarn = STREAK_HEROES.filter((c) => !isOwned(c));
  const visiting = CHARACTERS.filter((c) => c.limited && isAvailable(c));
  const empty = tab === "limiteds" && visiting.length ? undefined : EMPTY[tab];
  // Limited heroes that can't be had any more don't count as missing, and nor does the V.I.P hero.
  const teamSize = CHARACTERS.filter((c) => isOwned(c) || (isAvailable(c) && !c.vip)).length;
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

  // A new tab starts at its top, but the shop front stays where it is if it's showing.
  const toTop = () => {
    if (tabsTop.current!.getBoundingClientRect().top < 0) tabsTop.current!.scrollIntoView();
  };

  return (
    <AppLayout bg="#ffffff">
      <h1 className="sr-only">Shop</h1>
      <button
        onClick={() => front.current?.fire("poke")}
        aria-label="The shop front. Tap to make it jingle!"
        className="block w-full aspect-[1000/440] outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#17b8c9]"
      >
        <ShopArt ref={front} art="Storefront" />
      </button>

      <div className="flex justify-center gap-2 px-4 pb-2 pt-2">
        <StatPill icon={<img src={ASSETS.colKey} alt="Cyber Keys" className="size-5 object-contain" />} value={keys} color="#0e8a98" />
        <StatPill icon={<Star size={16} className="fill-[#76a716] text-[#76a716]" aria-label="Level" />} value={`Lv ${level}`} color="#5f8a14" />
        <StatPill icon={<Award size={17} className="text-[#b07700]" aria-label="Badges" />} value={badgeCount} color="#b07700" />
      </div>

      {/* While shopping, only the tabs stay in view. */}
      <div ref={tabsTop} />
      <div className="sticky top-0 z-20 bg-white/95 px-4 pb-3 pt-2 backdrop-blur">
        <nav aria-label="Shop sections" className="flex gap-1 rounded-2xl bg-[#eef3f5] p-1.5">
          {SECTIONS.map(({ id, label, icon: Icon }) => {
            const active = id === tab || (id === "store" && inHeroes);
            return (
              <Link
                key={id}
                href={tabHref(id)}
                replace
                aria-current={active ? "page" : undefined}
                onClick={toTop}
                className={cn(
                  "flex min-h-13 flex-auto flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[13px] font-extrabold max-[374px]:px-0 max-[374px]:text-[11px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#17b8c9]",
                  active ? "bg-white text-[#15294d] shadow-[0_2px_0_#dce7ea]" : "text-[#5b6b85]",
                )}
              >
                <Icon size={19} strokeWidth={2.6} className={active ? "text-[#0e8a98]" : undefined} />
                {label}
              </Link>
            );
          })}
        </nav>
        {inHeroes && (
          <nav aria-label="Heroes" className="mt-2.5 flex justify-center gap-1.5">
            {HERO_TABS.map(({ id, label }) => (
              <Link
                key={id}
                href={tabHref(id)}
                replace
                aria-current={tab === id ? "page" : undefined}
                onClick={toTop}
                className={cn(
                  "flex min-h-10 flex-auto items-center justify-center rounded-full border-2 px-2 text-[14px] font-extrabold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#17b8c9]",
                  tab === id ? "border-[#0b7a87] bg-[#0b7a87] text-white" : "border-[#dce7ea] bg-white text-[#5b6b85]",
                )}
              >
                {label}
              </Link>
            ))}
          </nav>
        )}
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
                <p className="mt-3 font-display text-2xl font-extrabold">You got every hero here!</p>
                <p className="mt-1 text-[15px] font-bold text-[#5b6b85]">New ones are on the way.</p>
              </div>
            )}
            {byRarity(forSale).map((s) => (
              <Section key={s.rarity} rarity={s.rarity} title={RARITY[s.rarity].label}>
                {s.heroes.map(card)}
              </Section>
            ))}
            {toEarn.length > 0 && (
              <Section rarity="streak" title="Streak heroes" note="Keys can't buy them. Play every day to earn them!">
                {toEarn.map(card)}
              </Section>
            )}
            <section className="mt-8" aria-label="Coming soon">
              <h2 className="font-display text-xl font-extrabold text-[#15294d]">Coming soon</h2>
              <p className="mb-3 text-[15px] font-bold text-[#5b6b85]">Who's inside? New heroes are on their way!</p>
              <div className="grid grid-cols-2 gap-3">
                {COMING_SOON.map((c, i) => (
                  <MysteryCard key={c.id} teaser={c} delay={i * 60} />
                ))}
              </div>
            </section>
          </>
        )}

        {tab === "mine" && (
          <>
            <p className="text-center text-[15px] font-bold text-[#5b6b85]">
              <strong className="font-extrabold text-[#15294d]">
                {mine.length} of {teamSize}
              </strong>{" "}
              heroes on your team
            </p>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#eef3f5]">
              <div className="h-full rounded-full bg-[#9bd42b]" style={{ width: `${(mine.length / teamSize) * 100}%` }} />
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

        {tab === "kits" && <Kits />}
        {tab === "limiteds" && visiting.length > 0 && (
          <Limiteds heroes={visiting} isOwned={isOwned} equippedId={progress.selectedCharacter} onOpen={(c) => setOpenId(c.id)} />
        )}
        {tab === "freezes" && <Freezes />}
        {tab === "subscriptions" && <Vip onEquip={equip} />}
        {tab === "keys" && <KeyPacks />}
        {tab === "banners" && (
          <div className="text-[#15294d]">
            <h2 className="font-display text-2xl font-extrabold leading-tight">Banners</h2>
            <p className="mb-4 text-[15px] font-bold leading-snug text-[#5b6b85]">They light up your row in the Shield Leagues. Keys can't buy these. They come from the societies.</p>
            <BannerPicker vip={vip} progress={progress} name={name} avatar={characterImg} onWear={wearBanner} />
            <Link href="/societies/streak" className="society-night mt-4 flex items-center gap-2 rounded-2xl px-5 py-4 text-[16px] font-extrabold text-white">
              <span className="flex-1">See the Streak Society</span> <ChevronRight size={20} strokeWidth={3} />
            </Link>
            <Link href="/societies/shadow" className="shadow-panel mt-3 flex items-center gap-2 rounded-2xl px-5 py-4 text-[16px] font-extrabold text-white">
              <span className="flex-1">See the Shadow Shield Society</span> <ChevronRight size={20} strokeWidth={3} />
            </Link>
          </div>
        )}
        {empty && <EmptyShelf {...empty} />}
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

function Section({ rarity, title, note, children }: { rarity: Character["rarity"]; title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="mt-6" aria-label={note ? title : `${title} heroes`}>
      <h2 className="font-display text-xl font-extrabold" style={{ color: RARITY[rarity].color }}>
        {title}
      </h2>
      {note && <p className="text-[15px] font-bold text-[#5b6b85]">{note}</p>}
      <div className="mt-3 grid grid-cols-2 gap-3">{children}</div>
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

/** A section with nothing on sale yet: a locked chest and a line about what's coming. */
function EmptyShelf({ title, text, look }: { title: string; text: string; look: Rarity }) {
  const art = useRef<ShopArtHandle>(null);
  return (
    <div className="py-4 text-center text-[#15294d]" style={lookVars(look)}>
      <button
        onClick={() => art.current?.fire("poke")}
        aria-label="A locked chest. Tap to make it jump!"
        className="mystery-card mx-auto block w-[min(68%,260px)] animate-rise-in rounded-3xl p-1.5 outline-none focus-visible:ring-4 focus-visible:ring-[#17b8c9]"
      >
        <span className="block aspect-square overflow-hidden rounded-[1.15rem]">
          <ShopArt ref={art} art="Mystery" tint={RARITY_LOOK[look].tint} />
        </span>
      </button>
      <h2 className="mt-5 font-display text-2xl font-extrabold leading-tight">{title}</h2>
      <p className="mx-auto mt-1 max-w-[300px] text-[15px] font-bold leading-snug text-[#5b6b85]">{text}</p>
    </div>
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
