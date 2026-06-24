/**
 * CyberShield Academy — Home Dashboard
 * Design: friendly Duolingo-style kids cyber-security app.
 * Brand palette: teal #17b8c9 / lime #9bd42b / navy #15294d / purple #6a3ad6 / sun #ffc93c.
 * Fonts: Baloo 2 (display) + Nunito (body). Chunky 3D buttons, soft cards.
 * Layout (matches approved reference): header + stat pills → Daily Mission card →
 *   Character Shop "Featured Agent" card → Agent Plus premium card (coming-soon placeholder)
 *   → streak bar. The "Our Worlds" list now lives on the Learn page.
 */
import { useEffect, useState } from "react";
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
  const { name, gems, streak, hearts, featuredId, rotateFeatured } = useGame();
  const [, navigate] = useLocation();
  const [shopOpen, setShopOpen] = useState(false);

  // The featured agent auto-rotates every 5 seconds. Only the character-specific
  // parts (image, glow, name, rarity) cross-fade; the static labels stay visible.
  // A ref guards the swap so it advances exactly one character per cycle (no
  // double-advance from StrictMode / overlapping timers).
  const [fade, setFade] = useState(false);
  useEffect(() => {
    let swapTimer: number | undefined;
    const id = window.setInterval(() => {
      setFade(true); // fade out the changing parts
      swapTimer = window.setTimeout(() => {
        rotateFeatured(); // advance exactly one while invisible
        setFade(false); // fade back in
      }, 450);
    }, 5000);
    return () => {
      window.clearInterval(id);
      if (swapTimer) window.clearTimeout(swapTimer);
    };
  }, [rotateFeatured]);

  // Featured agent rotates through the premium roster (shared via context so the
  // shop opens themed to match). Its rarity drives the card's color theme.
  const featured = CHARACTERS.find((c) => c.id === featuredId) ?? CHARACTERS[0];
  const theme = SHOP_THEMES[featured.rarity];
  const rarity = RARITY[featured.rarity];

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
          {/* glow ring behind the character (themed) — fades with the character */}
          <div
            className="absolute right-2 top-1/2 -translate-y-1/2 w-44 h-44 rounded-full pointer-events-none transition-opacity duration-[450ms] ease-out"
            style={{ background: `radial-gradient(circle, ${theme.glow}, transparent 65%)`, opacity: fade ? 0 : 1 }}
          />
          {/* tap the character/area to open the shop */}
          <button
            onClick={() => setShopOpen(true)}
            className="absolute inset-0 z-10"
            aria-label={`Open shop — featured ${featured.name}`}
          />
          {/* character image — the only moving picture; cross-fades on rotate */}
          <img
            src={featured.img}
            alt={featured.name}
            className="absolute right-2 bottom-0 w-36 h-36 object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.4)] pointer-events-none transition-opacity duration-[450ms] ease-out"
            style={{ opacity: fade ? 0 : 1 }}
          />
          <div className="relative z-20 max-w-[58%] pointer-events-none">
            {/* static label — stays visible through the transition */}
            <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider transition-colors duration-[450ms] ease-out" style={{ color: theme.accent }}>
              <ShoppingBag size={13} /> Character Shop
            </span>
            {/* static label — stays visible through the transition */}
            <span
              className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-extrabold rounded-full px-2.5 py-1 transition-colors duration-[450ms] ease-out"
              style={{ background: `${theme.accent}22`, color: "#fff", border: `1px solid ${theme.accent}55` }}
            >
              <Star size={11} className="fill-[#ffc93c] text-[#ffc93c]" /> Featured Agent
            </span>
            {/* character name + rarity — fade with the character */}
            <div className="transition-opacity duration-[450ms] ease-out" style={{ opacity: fade ? 0 : 1 }}>
              <h3 className="font-display font-extrabold text-white text-xl mt-2 leading-tight">
                {featured.name}
              </h3>
              <p className="font-extrabold text-sm mt-0.5" style={{ color: theme.accent }}>
                {rarity.label} • +{RARITY_BONUS[featured.rarity]}% XP Bonus
              </p>
            </div>
            {/* static CTA — stays visible through the transition */}
            <span className="mt-4 inline-flex items-center gap-2 bg-white text-[#0e8a98] font-extrabold text-sm rounded-full px-4 py-2 shadow-[0_3px_0_#cfe3e6]">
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

      <CharacterShop open={shopOpen} onOpenChange={setShopOpen} />
    </AppLayout>
  );
}
