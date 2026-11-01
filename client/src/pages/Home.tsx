/**
 * CyberShield Academy — Home Dashboard
 * Design: friendly Duolingo-style kids cyber-security app.
 * Brand palette: teal #17b8c9 / lime #9bd42b / navy #15294d / purple #6a3ad6 / sun #ffc93c.
 * Fonts: Baloo 2 (display) + Nunito (body). Chunky 3D buttons, soft cards.
 * Layout: header + stat pills → hero tip of the day → Daily Mission card → Review card
 *   (when there are missed questions) → Character Shop "Featured Agent" card → streak bar.
 *   Paid upgrades are never shown to kids; "Agent Plus" lives in the parent dashboard.
 */
import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { ASSETS, CHARACTERS, COLLECTIBLES, SHOP_THEMES, RARITY } from "@/lib/gameData";
import { FREEZE_COST, MAX_FREEZES, MISSIONS, missionStatus, nextLesson, tipForDay } from "@/lib/gameRules";
import { AppLayout } from "@/components/cyber/AppLayout";
import { ChunkyButton, ReadAloud, StatPill } from "@/components/cyber/UI";
import { CharacterShop } from "@/components/cyber/CharacterShop";
import { usePlayer } from "@/contexts/GameContext";
import { toast } from "sonner";
import { Award, Flame, Gift, Lightbulb, Play, RotateCcw, ShoppingBag, Snowflake, Star, Target } from "lucide-react";

export default function Home() {
  const {
    name,
    keys,
    streak,
    progress,
    today,
    featuredId,
    rotateFeatured,
    characterImg,
    level,
    claimMission,
    buyFreeze,
  } = usePlayer();
  const selectedCharacter = progress.selectedCharacter;
  const [, navigate] = useLocation();
  const [shopOpen, setShopOpen] = useState(false);

  // The featured agent advances ONLY off-screen, so the player never watches the
  // transition on Home: once when they leave Home (unmount) and once when they
  // open the shop. By the time they return, the new hero is already in place.
  const rotateRef = useRef(rotateFeatured);
  rotateRef.current = rotateFeatured;
  useEffect(() => {
    // rotate on unmount (i.e. when navigating away to another tab)
    return () => rotateRef.current();
  }, []);

  // No cross-fade: the swap happens while Home is unmounted / behind the shop
  // overlay, so we render the current featured agent directly.
  const featured = CHARACTERS.find((c) => c.id === featuredId) ?? CHARACTERS[0];
  const theme = SHOP_THEMES[featured.rarity];
  const rarity = RARITY[featured.rarity];
  // The Angelic theme uses a light/shiny-gold card, so text must be dark to stay readable.
  const isLightTheme = featured.rarity === "angelic";
  const featInk = isLightTheme ? "#5a3d00" : "#ffffff";

  // ---- Personalized greeting from the player's currently selected hero ----
  const myHero = CHARACTERS.find((c) => c.id === selectedCharacter) ?? CHARACTERS[0];
  const tip = tipForDay(today);

  // ---- Daily mission + where "Continue Training" goes ----
  const drill = MISSIONS.find((m) => m.id === "daily-drill")!;
  const drillStatus = missionStatus(drill, progress, today);
  const hasDataGem = progress.collectibles.includes("col2");
  const drillReward = `+${drill.reward.xp} XP, +${drill.reward.keys} Cyber Keys${hasDataGem ? "" : ` and the ${COLLECTIBLES.find((c) => c.id === "col2")!.name} 💎`}`;
  const up = nextLesson(progress);
  const continueTraining = () =>
    navigate(up ? (up.lesson.kind === "lesson" ? `/lesson/${up.world.id}/${up.lesson.id}` : `/quiz/${up.world.id}/${up.lesson.id}`) : "/learn");
  const reviewCount = progress.mistakes.length;
  const freezes = progress.streak.freezes;

  return (
    <AppLayout>
      {/* ===== Header ===== */}
      <div className="sticky top-0 z-20 bg-[#f4fafb]/90 backdrop-blur px-5 pt-5 pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <img src={ASSETS.logo} alt="" className="w-10 h-10 shrink-0" />
            <div className="min-w-0">
              <p className="text-[13px] font-bold text-[#5b6b85] leading-none">Welcome back,</p>
              <p className="font-display font-extrabold text-[#15294d] leading-tight truncate text-lg">
                {name}!
              </p>
            </div>
          </div>
          <div className="flex gap-1.5 shrink-0">
            <StatPill
              icon={<Flame size={16} className="text-[#ff7a59]" aria-label="Day streak" />}
              value={streak}
              color="#ff7a59"
            />
            <StatPill
              icon={<img src={ASSETS.colKey} alt="Cyber Keys" className="w-[20px] h-[20px] object-contain drop-shadow-sm" />}
              value={keys}
              color="#0e8a98"
            />
          </div>
        </div>
      </div>

      <div className="px-5 pt-1 space-y-4 pb-4">
        {/* ===== Hero tip of the day ===== */}
        {/* The equipped hero shares one short safety tip each day. */}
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
            <span className="absolute -bottom-1.5 -right-1.5 inline-flex items-center gap-0.5 text-[12px] font-extrabold text-white bg-[#9bd42b] rounded-full pl-1 pr-1.5 py-0.5 shadow-[0_2px_0_#6f9e16] border-2 border-white">
              <Star size={9} className="fill-white text-white" />Lv {level}
            </span>
          </div>
          {/* speech bubble greeting */}
          <div className="relative flex-1 bg-white rounded-2xl rounded-tl-sm px-4 py-3 shadow-[0_3px_0_#e2ecef]">
            <span
              className="absolute -left-1.5 top-4 w-3 h-3 bg-white rotate-45"
              style={{ boxShadow: "-2px 2px 0 #e2ecef" }}
            />
            <div className="flex items-center justify-between gap-2">
              <p className="text-[12px] font-extrabold uppercase tracking-wider text-[#76a716] leading-none flex items-center gap-1">
                <Lightbulb size={13} /> {myHero.name.split(" ")[0]}'s tip of the day
              </p>
              <ReadAloud text={tip} className="w-8 h-8" />
            </div>
            <p className="font-display font-bold text-[#15294d] text-[15px] leading-snug mt-1">{tip}</p>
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
            <span className="inline-flex items-center gap-1.5 text-[12px] font-extrabold uppercase tracking-wider bg-white/20 rounded-full px-3 py-1">
              <Target size={13} /> Daily Mission
            </span>
            <h3 className="font-display font-extrabold text-[22px] mt-3 leading-tight max-w-[260px]">
              {drillStatus.claimed
                ? "Mission done! New one tomorrow."
                : drillStatus.done
                  ? "Mission complete. Claim your reward!"
                  : "Suit up, Agent! Pass 1 lesson today."}
            </h3>
            <p className="text-sm font-bold text-white/85 mt-1">
              {drillStatus.claimed ? "Keep training to climb your league." : `Reward: ${drillReward}`}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {drillStatus.done && !drillStatus.claimed ? (
                <ChunkyButton color="sun" onClick={() => claimMission(drill.id)}>
                  <Gift size={16} /> Claim Reward
                </ChunkyButton>
              ) : (
                <ChunkyButton color="lime" onClick={continueTraining}>
                  <Play size={16} /> {up ? "Continue Training" : "Practise a Lesson"}
                </ChunkyButton>
              )}
            </div>
            {up && !drillStatus.claimed && !(drillStatus.done && !drillStatus.claimed) && (
              <p className="mt-2 text-[13px] font-bold text-white/80">Up next: {up.lesson.title}</p>
            )}
          </div>
        </div>

        {/* ===== Review missed questions ===== */}
        {reviewCount > 0 && (
          <button
            onClick={() => navigate("/review")}
            className="w-full text-left rounded-3xl p-4 flex items-center gap-3 bg-white border-2 border-[#e2d6fb] shadow-[0_4px_0_#e2d6fb] animate-rise-in active:translate-y-[2px] transition-transform"
          >
            <span className="w-12 h-12 rounded-2xl grid place-items-center bg-[#efe6ff] text-[#6a3ad6] shrink-0">
              <RotateCcw size={24} strokeWidth={2.6} />
            </span>
            <span className="flex-1">
              <span className="block font-display font-extrabold text-[#15294d] leading-tight">
                Review {reviewCount} tricky question{reviewCount === 1 ? "" : "s"}
              </span>
              <span className="block text-[13px] font-bold text-[#5b6b85]">
                Practise what you missed and earn bonus XP.
              </span>
            </span>
          </button>
        )}

        {/* ===== Character Shop — Featured Agent ===== */}
        {/* The featured agent only changes off-screen (on leaving Home or opening
            the shop), so the card simply renders the current hero — no fade. */}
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
          {/* character image — part of the whole-card fade */}
          <img
            src={featured.img}
            alt={featured.name}
            className="absolute right-2 bottom-0 w-36 h-36 object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.4)] pointer-events-none"
          />
          <div className="relative z-20 max-w-[58%] pointer-events-none">
            {/* static label — stays visible through the transition */}
            <span className="inline-flex items-center gap-1.5 text-[12px] font-extrabold uppercase tracking-wider transition-colors duration-[450ms] ease-out" style={{ color: theme.accent }}>
              <ShoppingBag size={13} /> Character Shop
            </span>
            {/* static label — stays visible through the transition */}
            <span
              className="mt-2 inline-flex items-center gap-1.5 text-[12px] font-extrabold rounded-full px-2.5 py-1 transition-colors duration-[450ms] ease-out"
              style={{ background: isLightTheme ? "rgba(90,61,0,0.12)" : `${theme.accent}22`, color: featInk, border: `1px solid ${isLightTheme ? "rgba(90,61,0,0.35)" : `${theme.accent}55`}` }}
            >
              <Star size={11} className="fill-[#ffb300] text-[#ffb300]" /> Featured Agent
            </span>
            {/* character name + rarity — part of the whole-card fade */}
            <div>
              <h3 className="font-display font-extrabold text-xl mt-2 leading-tight" style={{ color: featInk }}>
                {featured.name}
              </h3>
              <p className="font-extrabold text-sm mt-0.5 flex items-center gap-1" style={{ color: theme.accent }}>
                {rarity.label} •{" "}
                {featured.currency === "keys" ? (
                  <>
                    <img src={ASSETS.colKey} alt="" className="w-4 h-4" /> {featured.cost} Keys
                  </>
                ) : (
                  <>
                    <Award size={14} /> {featured.cost} badges
                  </>
                )}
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

        {/* ===== Streak bar + streak freezes ===== */}
        <div className="rounded-3xl bg-white border-2 border-[#dce7ea] shadow-[0_4px_0_#dce7ea] p-3 animate-rise-in">
          <div className="flex items-center gap-2">
            <img src={ASSETS.mascotCheer} alt="" className="w-14 h-14 shrink-0 animate-bob" />
            <p className="flex-1 text-sm font-bold text-[#15294d] leading-snug">
              {streak > 0 ? (
                <>
                  You're on a <span className="text-[#ff7a59] font-extrabold">{streak}-day streak</span>. Keep it going,
                  superstar!
                </>
              ) : (
                <>Pass a lesson today to start a new streak!</>
              )}
            </p>
            <div className="shrink-0 flex flex-col items-center rounded-2xl bg-[#fff4ee] border-2 border-[#ffd9c7] px-3 py-1.5">
              <span className="flex items-center gap-1 text-[#ff7a59] font-display font-extrabold leading-none">
                <Flame size={16} className="fill-[#ff7a59]" /> {streak}
              </span>
              <span className="text-[12px] font-extrabold text-[#5b6b85] mt-0.5">Day Streak</span>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 rounded-2xl bg-[#eef8fb] px-3 py-2">
            <Snowflake size={18} className="text-[#3aa0d6] shrink-0" />
            <p className="flex-1 text-[13px] font-bold text-[#3c4a63] leading-snug">
              Streak freezes: <strong>{freezes}/{MAX_FREEZES}</strong>. A freeze saves your streak if you miss a day.
            </p>
            <button
              disabled={freezes >= MAX_FREEZES}
              onClick={() => {
                const r = buyFreeze();
                if (r.ok) toast.success("Streak freeze ready! ❄️");
                else toast.error("Not yet, Agent!", { description: r.reason });
              }}
              className="shrink-0 inline-flex items-center gap-1 rounded-full bg-white border-2 border-[#bfe0ef] px-2.5 py-1 text-[13px] font-extrabold text-[#1f5f86] disabled:opacity-50"
            >
              <img src={ASSETS.colKey} alt="" className="w-4 h-4" /> {FREEZE_COST}
            </button>
          </div>
        </div>
      </div>

      <CharacterShop
        open={shopOpen}
        onOpenChange={(next) => {
          // When the shop OPENS, advance to a fresh featured agent. The card is
          // already covered by the shop overlay, so the change is unseen — the
          // player simply finds a new hero on the card after closing the shop.
          if (next && !shopOpen) rotateFeatured();
          setShopOpen(next);
        }}
      />
    </AppLayout>
  );
}
