/**
 * CyberShield Academy — Home Dashboard
 * Design: friendly Duolingo-style kids cyber-security app.
 * Brand palette: teal #17b8c9 / lime #9bd42b / navy #15294d / purple #6a3ad6 / sun #ffc93c.
 * Fonts: Baloo 2 (display) + Nunito (body). Chunky 3D buttons, soft cards.
 * Layout (matches approved reference): header + stat pills → Daily Mission card →
 *   Character Shop "Featured Agent" card → Agent Plus premium card (coming-soon placeholder)
 *   → streak bar. The "Our Worlds" list now lives on the Learn page.
 */
import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { ASSETS, CHARACTERS, SHOP_THEMES, RARITY, RARITY_BONUS } from "@/lib/gameData";
import { AppLayout } from "@/components/cyber/AppLayout";
import { ChunkyButton, StatPill } from "@/components/cyber/UI";
import { CharacterShop } from "@/components/cyber/CharacterShop";
import { useGame } from "@/contexts/GameContext";
import { toast } from "sonner";
import {
  Flame,
  Heart,
  Target,
  Play,
  ShoppingBag,
  Star,
  Crown,
  Check,
} from "lucide-react";

export default function Home() {
  const {
    name,
    gems,
    streak,
    hearts,
    featuredId,
    rotateFeatured,
    selectedCharacter,
    characterImg,
    level,
  } = useGame();
  const [, navigate] = useLocation();
  const [shopOpen, setShopOpen] = useState(false);

  // The featured agent no longer rotates on a timer. Instead it advances by one
  // each time the player lands on Home (navigates away and returns) and each
  // time the shop is closed. A ref guards against StrictMode double-mount.
  const rotatedOnMount = useRef(false);
  useEffect(() => {
    if (rotatedOnMount.current) return;
    rotatedOnMount.current = true;
    rotateFeatured();
  }, [rotateFeatured]);

  // ---- Smooth cross-fade for the featured agent ----
  // `displayId` lags behind the context `featuredId`. When they differ we fade
  // the card content out, swap to the new agent at full transparency, then fade
  // back in. CSS transitions (not keyframes) keep the motion interruptible and
  // buttery even if the agent changes again mid-fade.
  const [displayId, setDisplayId] = useState(featuredId);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (featuredId === displayId) return;
    setVisible(false); // start fade-out
    const t = setTimeout(() => {
      setDisplayId(featuredId); // swap while invisible
      setVisible(true); // fade the new agent in
    }, 320);
    return () => clearTimeout(t);
  }, [featuredId, displayId]);

  // Featured agent (cross-fade source) — rarity drives the card's color theme.
  const featured = CHARACTERS.find((c) => c.id === displayId) ?? CHARACTERS[0];
  const theme = SHOP_THEMES[featured.rarity];
  const rarity = RARITY[featured.rarity];
  // The Angelic theme uses a light/shiny-gold card, so text must be dark to stay readable.
  const isLightTheme = featured.rarity === "angelic";
  const featInk = isLightTheme ? "#5a3d00" : "#ffffff";

  // ---- Personalized greeting from the player's currently selected hero ----
  const myHero = CHARACTERS.find((c) => c.id === selectedCharacter) ?? CHARACTERS[0];

  return (
    <AppLayout>
      {/* ===== Header ===== */}
      <div className="sticky top-0 z-20 bg-[#f4fafb]/90 backdrop-blur px-5 pt-5 pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <img src={ASSETS.logo} alt="" className="w-10 h-10 shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-[#5b6b85] leading-none">Welcome back,</p>
              <p className="font-display font-extrabold text-[#15294d] leading-tight truncate text-lg">
                {name}!
              </p>
            </div>
          </div>
          <div className="flex gap-1.5 shrink-0">
            <StatPill icon={<Flame size={15} className="text-[#ff7a59]" />} value={streak} color="#ff7a59" />
            <StatPill
              icon={
                <img
                  src="/manus-storage/gem-badge_f680dabb.png"
                  alt="gems"
                  className="w-[20px] h-[20px] object-contain drop-shadow-sm"
                />
              }
              value={gems}
              color="#0e8a98"
            />
            <StatPill icon={<Heart size={15} className="text-[#ff5a5f]" />} value={hearts} color="#ff5a5f" />
          </div>
        </div>
      </div>

      <div className="px-5 pt-1 space-y-4 pb-4">
        {/* ===== Personalized hero greeting ===== */}
        {/* Shows the player's currently equipped hero "talking" to them with its
            own catchphrase, plus the player's level. Updates whenever the player
            equips a different hero in the shop. */}
        <div className="flex items-center gap-3 animate-rise-in">
          <div className="relative shrink-0">
            <div
              className="w-16 h-16 rounded-2xl grid place-items-center"
              style={{ background: "linear-gradient(135deg,#e9fbff,#d3f3f8)", boxShadow: "0 4px 0 #bfe7ee" }}
            >
              <img
                key={myHero.id}
                src={characterImg}
                alt={myHero.name}
                className="w-14 h-14 object-contain drop-shadow-[0_3px_6px_rgba(0,0,0,0.25)] animate-feature-fade"
              />
            </div>
            {/* level badge */}
            <span className="absolute -bottom-1.5 -right-1.5 inline-flex items-center gap-0.5 text-[10px] font-extrabold text-white bg-[#9bd42b] rounded-full pl-1 pr-1.5 py-0.5 shadow-[0_2px_0_#6f9e16] border-2 border-white">
              <Star size={9} className="fill-white text-white" />Lv {level}
            </span>
          </div>
          {/* speech bubble greeting */}
          <div className="relative flex-1 bg-white rounded-2xl rounded-tl-sm px-4 py-3 shadow-[0_3px_0_#e2ecef]">
            <span
              className="absolute -left-1.5 top-4 w-3 h-3 bg-white rotate-45"
              style={{ boxShadow: "-2px 2px 0 #e2ecef" }}
            />
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#9bd42b] leading-none">
              {myHero.name} • Level {level}
            </p>
            <p key={myHero.id} className="font-display font-extrabold text-[#15294d] text-[15px] leading-snug mt-1 animate-feature-fade">
              {myHero.catchphrase}
            </p>
          </div>
        </div>

        {/* ===== Daily Mission card ===== */}
        <div
          className="rounded-3xl p-5 text-white relative overflow-hidden animate-rise-in"
          style={{ background: "linear-gradient(135deg,#17b8c9,#0e8a98)" }}
        >
          {/* faint mascot peeking from the right */}
          <img
            src={ASSETS.mascotThink}
            alt=""
            className="absolute -right-5 bottom-0 w-36 h-36 opacity-25 pointer-events-none select-none"
          />
          <div className="relative">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider bg-white/20 rounded-full px-3 py-1">
              <Target size={12} /> Daily Mission
            </span>
            <h3 className="font-display font-extrabold text-[22px] mt-3 leading-tight max-w-[260px]">
              Suit up, Agent — finish 1 lesson today!
            </h3>
            <p className="text-sm font-bold text-white/85 mt-1">Reward: +20 XP and a Data Gem 💎</p>
            <ChunkyButton color="lime" className="mt-4" onClick={() => navigate("/learn")}>
              <Play size={16} /> Continue Training
            </ChunkyButton>
          </div>
        </div>

        {/* ===== Character Shop — Featured Agent ===== */}
        <div
          className="w-full text-left rounded-3xl p-5 relative overflow-hidden animate-rise-in transition-[background] duration-[450ms] ease-out"
          style={{ background: theme.card }}
        >
          {/* glow ring behind the character (themed) */}
          <div
            className="absolute right-2 top-1/2 -translate-y-1/2 w-44 h-44 rounded-full pointer-events-none"
            style={{ background: `radial-gradient(circle, ${theme.glow}, transparent 65%)` }}
          />
          {/* tap the character/area to open the shop */}
          <button
            onClick={() => setShopOpen(true)}
            className="absolute inset-0 z-10"
            aria-label={`Open shop — featured ${featured.name}`}
          />
          {/* character image — cross-fades smoothly whenever the featured agent changes */}
          <img
            src={featured.img}
            alt={featured.name}
            className="absolute right-2 bottom-0 w-36 h-36 object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.4)] pointer-events-none transition-all duration-[320ms] ease-out"
            style={{
              opacity: visible ? 1 : 0,
              transform: visible ? "translateY(0) scale(1)" : "translateY(6px) scale(0.96)",
            }}
          />
          <div className="relative z-20 max-w-[58%] pointer-events-none">
            {/* static label — stays visible through the transition */}
            <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider transition-colors duration-[450ms] ease-out" style={{ color: theme.accent }}>
              <ShoppingBag size={13} /> Character Shop
            </span>
            {/* static label — stays visible through the transition */}
            <span
              className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-extrabold rounded-full px-2.5 py-1 transition-colors duration-[450ms] ease-out"
              style={{ background: isLightTheme ? "rgba(90,61,0,0.12)" : `${theme.accent}22`, color: featInk, border: `1px solid ${isLightTheme ? "rgba(90,61,0,0.35)" : `${theme.accent}55`}` }}
            >
              <Star size={11} className="fill-[#ffb300] text-[#ffb300]" /> Featured Agent
            </span>
            {/* character name + rarity — cross-fades in sync with the image */}
            <div
              className="transition-opacity duration-[320ms] ease-out"
              style={{ opacity: visible ? 1 : 0 }}
            >
              <h3 className="font-display font-extrabold text-xl mt-2 leading-tight" style={{ color: featInk }}>
                {featured.name}
              </h3>
              <p className="font-extrabold text-sm mt-0.5" style={{ color: theme.accent }}>
                {rarity.label} • +{RARITY_BONUS[featured.rarity]}% XP Bonus
              </p>
            </div>
            {/* static CTA — stays visible through the transition */}
            <span
              className="mt-4 inline-flex items-center gap-2 font-extrabold text-sm rounded-full px-4 py-2"
              style={
                isLightTheme
                  ? { background: "#5a3d00", color: "#fff7d6", boxShadow: "0 3px 0 #3d2900" }
                  : { background: "#fff", color: "#0e8a98", boxShadow: "0 3px 0 #cfe3e6" }
              }
            >
              <ShoppingBag size={15} /> Visit Shop
            </span>
          </div>
        </div>

        {/* ===== Agent Plus — premium (coming-soon placeholder) ===== */}
        <div
          className="rounded-3xl p-5 relative overflow-hidden animate-rise-in"
          style={{
            background: "linear-gradient(135deg,#6a3ad6,#4521a6)",
          }}
        >
          <img
            src={ASSETS.mascotCheer}
            alt=""
            className="absolute right-1 bottom-0 w-32 h-32 object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.35)]"
          />
          <div className="relative max-w-[64%]">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#ffd86b]">
              <Crown size={13} className="fill-[#ffd86b] text-[#ffd86b]" /> Agent Plus
            </span>
            <h3 className="font-display font-extrabold text-white text-xl mt-2 leading-tight">
              Unlock the Ultimate Cyber Advantage
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5">
              {["Double XP", "Monthly Gems", "Exclusive Characters", "Special Missions"].map((p) => (
                <li key={p} className="flex items-center gap-1.5 text-white text-[12px] font-bold">
                  <span className="w-4 h-4 rounded-full bg-[#9bd42b] flex items-center justify-center shrink-0">
                    <Check size={11} strokeWidth={4} className="text-[#15294d]" />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
            <ChunkyButton
              color="sun"
              className="mt-4 w-full"
              onClick={() =>
                toast("Agent Plus is coming soon!", {
                  description: "Premium memberships aren't available in this prototype yet.",
                })
              }
            >
              <Crown size={16} className="fill-[#15294d]" /> Try Free for 7 Days
            </ChunkyButton>
          </div>
        </div>

        {/* ===== Streak bar ===== */}
        <div className="flex items-center gap-2 rounded-3xl bg-white border-2 border-[#dce7ea] shadow-[0_4px_0_#dce7ea] p-3 animate-rise-in">
          <img src={ASSETS.mascotCheer} alt="" className="w-14 h-14 shrink-0 animate-bob" />
          <p className="flex-1 text-sm font-bold text-[#15294d] leading-snug">
            You're on a <span className="text-[#ff7a59] font-extrabold">{streak}-day streak</span> — keep it going, superstar!
          </p>
          <div className="shrink-0 flex flex-col items-center rounded-2xl bg-[#fff4ee] border-2 border-[#ffd9c7] px-3 py-1.5">
            <span className="flex items-center gap-1 text-[#ff7a59] font-display font-extrabold leading-none">
              <Flame size={16} className="fill-[#ff7a59]" /> {streak}
            </span>
            <span className="text-[9px] font-extrabold text-[#5b6b85] mt-0.5">Day Streak</span>
          </div>
        </div>
      </div>

      <CharacterShop
        open={shopOpen}
        onOpenChange={(next) => {
          // When the shop closes, advance to a fresh featured agent so the
          // player returns to find a new hero on the card.
          if (!next && shopOpen) rotateFeatured();
          setShopOpen(next);
        }}
      />
    </AppLayout>
  );
}
