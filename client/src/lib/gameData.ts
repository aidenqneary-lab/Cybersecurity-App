// CyberShield Academy — central placeholder data + asset URLs.
// NOTE: All course/lesson copy here is PLACEHOLDER content for the prototype.

export const ASSETS = {
  mascotWave:
    "https://d2xsxph8kpxj0f.cloudfront.net/310519663120878977/meBdcgvftjMKqCEQJts7CD/mascot-wave-eUzATYfSAnRpaaJrDtF2it.webp",
  mascotCheer:
    "https://d2xsxph8kpxj0f.cloudfront.net/310519663120878977/meBdcgvftjMKqCEQJts7CD/mascot-cheer-YkHGYuPQVje2gmNHnjFahJ.webp",
  mascotThink:
    "https://d2xsxph8kpxj0f.cloudfront.net/310519663120878977/meBdcgvftjMKqCEQJts7CD/mascot-think-bdmgdyVnc92nVZeG7wrCwC.webp",
  mascotSad:
    "https://d2xsxph8kpxj0f.cloudfront.net/310519663120878977/meBdcgvftjMKqCEQJts7CD/mascot-sad-8td4BoGdzbDKFpiFsmGurr.webp",
  logo:
    "https://d2xsxph8kpxj0f.cloudfront.net/310519663120878977/meBdcgvftjMKqCEQJts7CD/logo-mark-74yqByWNph3srQ5Q2twwr8.webp",
  bgTech:
    "https://d2xsxph8kpxj0f.cloudfront.net/310519663120878977/meBdcgvftjMKqCEQJts7CD/bg-tech-fUNXnMzmdzBmQCRdHG8Vib.webp",
  bgSpy:
    "https://d2xsxph8kpxj0f.cloudfront.net/310519663120878977/meBdcgvftjMKqCEQJts7CD/bg-spy-jUWSRr4HwQUN4tLXP7wuKw.webp",
  bgCyber:
    "https://d2xsxph8kpxj0f.cloudfront.net/310519663120878977/meBdcgvftjMKqCEQJts7CD/bg-cyber-ZiaiLmrPYGRJnsMWWSsSyv.webp",
  bgLogin:
    "https://d2xsxph8kpxj0f.cloudfront.net/310519663120878977/meBdcgvftjMKqCEQJts7CD/bg-login-L6taRyZrJoKpJ7yCGcRCT9.webp",
  colKey:
    "https://d2xsxph8kpxj0f.cloudfront.net/310519663120878977/meBdcgvftjMKqCEQJts7CD/collectible-key-37PKfiJ4UN4SC9CtquuWCG.webp",
  colGem:
    "https://d2xsxph8kpxj0f.cloudfront.net/310519663120878977/meBdcgvftjMKqCEQJts7CD/collectible-gem-R8hiRLjatLJnoXXbLD4bjn.webp",
  colChip:
    "https://d2xsxph8kpxj0f.cloudfront.net/310519663120878977/meBdcgvftjMKqCEQJts7CD/collectible-chip-XLAZ4S6w4SuGxmvPpGEcsn.webp",
  colRobot:
    "https://d2xsxph8kpxj0f.cloudfront.net/310519663120878977/meBdcgvftjMKqCEQJts7CD/collectible-robot-6TdSwsWKQzfKyVgYCkESky.webp",
  charScout: "/manus-storage/char-detective-point_t_ee15d5d9.png",
  charSleuth: "/manus-storage/char-sleuth-hat_t_ad40cccd.png",
  charChampion: "/manus-storage/char-champion_t_8828c19a.png",
  charCape: "/manus-storage/char-hero-cape_t_50d916a3.png",
  charPointer: "/manus-storage/char-pointer_t_2f9b3fe0.png",
  charBackpack: "/manus-storage/char-backpack_t_9afdc849.png",
  charBolt: "/manus-storage/mascot-wave_t_acc50ee0.png",
  // New roster (added)
  charDj: "/manus-storage/char-dj_t_48f21282.png",
  charBinary: "/manus-storage/char-binary_t_f9f86bd2.png",
  charBlaze: "/manus-storage/char-blaze_t_03909880.png",
  charInferno: "/manus-storage/char-inferno_t_ddfc8c41.png",
  charRecon: "/manus-storage/char-recon_t_50f16188.png",
  charGolden: "/manus-storage/char-golden_t_e097f0fc.png",
  charCash: "/manus-storage/char-cash_t_249e134e.png",
  charMecha: "/manus-storage/char-mecha_t_3747540c.png",
  charSage: "/manus-storage/char-sage_t_da4cccda.png",
  charKnight: "/manus-storage/char-knight_t_a940dfa2.png",
  charCogsworth: "/manus-storage/char-cogsworth_t_33409bc6.png",
  // Angelic tier (rarest)
  charSeraph: "/manus-storage/char-angel_t_26316858.png",
  charStarlight: "/manus-storage/char-yellow-star_t_1e138d54.png",
  charSovereign: "/manus-storage/char-king_t_a1be386c.png",
  charNeon: "/manus-storage/char-neon-cyber_t_83814fc9.png",
};

// ---- Character Shop ----
export type Rarity = "common" | "rare" | "epic" | "legendary" | "mythical" | "angelic";

// Rarity order for grouping/sorting in the shop (low -> high)
export const RARITY_ORDER: Rarity[] = [
  "common",
  "rare",
  "epic",
  "legendary",
  "mythical",
  "angelic",
];

export interface Character {
  id: string;
  name: string;
  img: string;
  desc: string; // fun, very short
  catchphrase: string; // short fun greeting shown on Home
  rarity: Rarity;
  cost: number; // 0 = free/starter
  currency: "keys" | "badges";
  owned: boolean; // owned by default (starter)
}

export const RARITY: Record<
  Rarity,
  { label: string; color: string; bg: string; border: string }
> = {
  common: { label: "Common", color: "#5b6b85", bg: "#eef3f5", border: "#cfdae2" },
  rare: { label: "Rare", color: "#0e8a98", bg: "#dff6f9", border: "#7fd6e0" },
  epic: { label: "Epic", color: "#7a3ad6", bg: "#efe6ff", border: "#c3a6f0" },
  legendary: { label: "Legendary", color: "#b07700", bg: "#fff4d6", border: "#ffd86b" },
  mythical: { label: "Mythical", color: "#a01ad6", bg: "#f7e6ff", border: "#e08bff" },
  angelic: { label: "Angelic", color: "#a8770a", bg: "#fff7d6", border: "#ffd24d" },
};

// Common starters are all FREE and owned by default; rarer ones must be unlocked.
export const CHARACTERS: Character[] = [
  {
    id: "bolt",
    name: "Bolt the Guardian",
    img: ASSETS.charBolt,
    desc: "Your trusty starter shield. Friendly, brave, always ready!",
    catchphrase: "Shields up, Agent! Let's defend the net today! ⚡",
    rarity: "common",
    cost: 0,
    currency: "keys",
    owned: true,
  },
  {
    id: "dash",
    name: "Dash the Caped",
    img: ASSETS.charCape,
    desc: "Cape on, fists up! Zooms in to save your data super fast.",
    catchphrase: "Cape's on — let's zoom past those cyber baddies! 💨",
    rarity: "common",
    cost: 0,
    currency: "keys",
    owned: true,
  },
  {
    id: "finn",
    name: "Finn the Finder",
    img: ASSETS.charPointer,
    desc: "Points out trouble and shouts 'this way!' A handy little helper.",
    catchphrase: "This way, Agent! I spotted today's quest! 👉",
    rarity: "common",
    cost: 0,
    currency: "keys",
    owned: true,
  },
  {
    id: "packs",
    name: "Packs the Ready",
    img: ASSETS.charBackpack,
    desc: "Backpack stuffed with cyber-tools. Always prepared for an adventure!",
    catchphrase: "Packed and ready — adventure awaits, let's go! 🎒",
    rarity: "common",
    cost: 0,
    currency: "keys",
    owned: true,
  },
  {
    id: "scout",
    name: "Scout the Detective",
    img: ASSETS.charScout,
    desc: "Spots sneaky scams with a magnifying glass. Nothing gets past Scout!",
    catchphrase: "On the case! No sneaky scam escapes me today! 🔍",
    rarity: "rare",
    cost: 50,
    currency: "keys",
    owned: false,
  },
  {
    id: "sleuth",
    name: "Sleuth the Thinker",
    img: ASSETS.charSleuth,
    desc: "Cool detective hat, even cooler brain. Solves every cyber mystery.",
    catchphrase: "Hmm... let's crack today's cyber mystery together! 🕵️",
    rarity: "epic",
    cost: 120,
    currency: "keys",
    owned: false,
  },
  {
    id: "champion",
    name: "Champion the Hero",
    img: ASSETS.charChampion,
    desc: "A legendary fist-pumping defender. Only top agents can unlock it!",
    catchphrase: "Champions never quit — let's win the day, hero! 🏆",
    rarity: "legendary",
    cost: 5,
    currency: "badges",
    owned: false,
  },
  // ---- New roster (all locked, none are free starters) ----
  {
    id: "dj",
    name: "DJ Bytebeat",
    img: ASSETS.charDj,
    desc: "Drops sick beats and even sicker firewalls. Turn the music UP!",
    catchphrase: "Let's drop the beat and block those hackers! 🎧",
    rarity: "rare",
    cost: 250,
    currency: "keys",
    owned: false,
  },
  {
    id: "binary",
    name: "Binary Buddy",
    img: ASSETS.charBinary,
    desc: "Speaks fluent 1s and 0s. Gives a thumbs up to safe clicks!",
    catchphrase: "01001000 i! That means hello in computer talk! 👍",
    rarity: "rare",
    cost: 300,
    currency: "keys",
    owned: false,
  },
  {
    id: "cash",
    name: "Cash Keeper",
    img: ASSETS.charCash,
    desc: "Detective of dollars. Keeps your coins safe from sneaky scams.",
    catchphrase: "Guard your gold — scammers don't get a single coin! 💰",
    rarity: "rare",
    cost: 350,
    currency: "keys",
    owned: false,
  },
  {
    id: "blaze",
    name: "Blaze Guard",
    img: ASSETS.charBlaze,
    desc: "A fiery hero in a flaming cape. Burns through bad links!",
    catchphrase: "Too hot to hack! Let's blaze through today's quest! 🔥",
    rarity: "epic",
    cost: 600,
    currency: "keys",
    owned: false,
  },
  {
    id: "recon",
    name: "Stealth Recon",
    img: ASSETS.charRecon,
    desc: "Silent cyber-ops agent in tactical gear. Sees every threat coming.",
    catchphrase: "Going stealth mode — threats won't see us coming. 🥷",
    rarity: "epic",
    cost: 700,
    currency: "keys",
    owned: false,
  },
  {
    id: "mecha",
    name: "Mecha Probe",
    img: ASSETS.charMecha,
    desc: "A robo-shield with a giant lens. Scans and zaps malware bots.",
    catchphrase: "Scanning... threat detected... target locked! 🤖",
    rarity: "epic",
    cost: 800,
    currency: "keys",
    owned: false,
  },
  {
    id: "golden",
    name: "Golden Sentinel",
    img: ASSETS.charGolden,
    desc: "A shining golden guardian. Pure shimmer, pure protection.",
    catchphrase: "Shine bright, stay safe — golden defense activated! ✨",
    rarity: "legendary",
    cost: 5,
    currency: "badges",
    owned: false,
  },
  {
    id: "sage",
    name: "Forest Sage",
    img: ASSETS.charSage,
    desc: "A wise leaf-staff druid. Grows your knowledge one lesson at a time.",
    catchphrase: "Wisdom grows like a tree — let's learn and grow! 🌿",
    rarity: "legendary",
    cost: 6,
    currency: "badges",
    owned: false,
  },
  {
    id: "knight",
    name: "Sir Shieldsworth",
    img: ASSETS.charKnight,
    desc: "A brave armored knight with a mighty sword. Defender of the data realm!",
    catchphrase: "For honor and safe passwords — onward, brave agent! ⚔️",
    rarity: "legendary",
    cost: 7,
    currency: "badges",
    owned: false,
  },
  {
    id: "cogsworth",
    name: "Professor Cogsworth",
    img: ASSETS.charCogsworth,
    desc: "A steampunk genius with gears and gadgets. The rarest mind in cyberspace!",
    catchphrase: "Tick-tock! Time to outsmart every cyber trick! 🎩",
    rarity: "mythical",
    cost: 10,
    currency: "badges",
    owned: false,
  },
  // ===== Angelic tier — the rarest heroes of all =====
  {
    id: "seraph",
    name: "Seraph the Divine",
    img: ASSETS.charSeraph,
    desc: "A haloed guardian angel with glowing wings. Blesses every agent with pure protection!",
    catchphrase: "By the light, your data is safe with me! \u2728",
    rarity: "angelic",
    cost: 15,
    currency: "badges",
    owned: false,
  },
  {
    id: "starlight",
    name: "Starlight Sentinel",
    img: ASSETS.charStarlight,
    desc: "A radiant golden star-hero that shines through any darkness. Hope itself, suited up!",
    catchphrase: "Shine bright, Agent \u2014 no threat dims our light! \u2b50",
    rarity: "angelic",
    cost: 18,
    currency: "badges",
    owned: false,
  },
  {
    id: "sovereign",
    name: "King Sovereign",
    img: ASSETS.charSovereign,
    desc: "A crowned royal defender draped in a regal cape. Rules the cyber realm with honor!",
    catchphrase: "Long live safe browsing \u2014 the kingdom is secure! \ud83d\udc51",
    rarity: "angelic",
    cost: 20,
    currency: "badges",
    owned: false,
  },
  {
    id: "neon",
    name: "Neon Overdrive",
    img: ASSETS.charNeon,
    desc: "A glowing cyber-tech hero wired with neon circuits. Detects threats in pure overdrive!",
    catchphrase: "Powering up \u2014 every byte locked and loaded! \u26a1",
    rarity: "angelic",
    cost: 22,
    currency: "badges",
    owned: false,
  },
];

export type ThemeKey = "tech" | "spy" | "cyber";

export interface WorldTheme {
  bg: string;
  accent: string;
  accentDark: string;
  panel: string; // tailwind classes for header band
  text: string;
  glow: string;
}

export const WORLD_THEMES: Record<ThemeKey, WorldTheme> = {
  tech: {
    bg: ASSETS.bgTech,
    accent: "#17b8c9",
    accentDark: "#0e8a98",
    panel: "from-[#17b8c9] to-[#5fd6e3]",
    text: "#15294d",
    glow: "rgba(23,184,201,0.35)",
  },
  spy: {
    bg: ASSETS.bgSpy,
    accent: "#3aa0d6",
    accentDark: "#1f5f86",
    panel: "from-[#15294d] to-[#2a4474]",
    text: "#eaf7f9",
    glow: "rgba(58,160,214,0.4)",
  },
  cyber: {
    bg: ASSETS.bgCyber,
    accent: "#9bd42b",
    accentDark: "#5f8a14",
    panel: "from-[#0c1a14] to-[#14351f]",
    text: "#d8ffb0",
    glow: "rgba(155,212,43,0.45)",
  },
};

export interface QuizQuestion {
  q: string;
  options: string[];
  answer: number;
  explain: string;
}

export interface Lesson {
  id: string;
  title: string;
  kind: "lesson" | "quiz" | "boss";
  xp: number;
  cards: { heading: string; body: string; emoji: string }[];
  quiz: QuizQuestion[];
}

export interface World {
  id: string;
  name: string;
  tagline: string;
  theme: ThemeKey;
  icon: string;
  unlocked: boolean;
  lessons: Lesson[];
}

// ---- Placeholder lesson factory ----
const ph = (heading: string, body: string, emoji: string) => ({ heading, body, emoji });

const samplePlaceholderCards = (topic: string) => [
  ph(
    `What is ${topic}?`,
    `[Placeholder lesson text] This is where the lesson for "${topic}" will go. You can swap this for your own kid-friendly explanation later. For now, imagine Bolt explaining ${topic} in a simple, fun way with a short story and a clear example.`,
    "📘",
  ),
  ph(
    "Why it matters",
    `[Placeholder] A couple of sentences on why ${topic} keeps you safe online. Moderate reading length — just enough for a 7–13 year old to follow without getting bored.`,
    "🛡️",
  ),
  ph(
    "Bolt's Top Tip",
    `[Placeholder] One memorable rule kids can repeat. Example: "When in doubt, ask a grown-up!" Replace with your real tip for ${topic}.`,
    "💡",
  ),
];

const sampleQuiz = (topic: string): QuizQuestion[] => [
  {
    q: `[Placeholder] Quick check: which one is the smart choice about ${topic}?`,
    options: [
      "The safe, smart option (correct)",
      "A tricky-looking wrong option",
      "Another wrong option",
      "A silly wrong option",
    ],
    answer: 0,
    explain: `[Placeholder explanation] The first option is correct because it's the safe choice for ${topic}. Replace this with the real reason so kids learn from their mistake.`,
  },
  {
    q: `[Placeholder] True or false — Bolt always double-checks before clicking links about ${topic}?`,
    options: ["True (correct)", "False"],
    answer: 0,
    explain:
      "[Placeholder] True! Double-checking links helps you avoid traps. Swap in your real explanation here.",
  },
  {
    q: `[Placeholder] What should you do if something about ${topic} feels weird?`,
    options: [
      "Keep it secret",
      "Tell a trusted grown-up (correct)",
      "Click everything",
      "Ignore it forever",
    ],
    answer: 1,
    explain:
      "[Placeholder] Telling a trusted grown-up is always a strong move. Replace with your real guidance.",
  },
];

const makeLesson = (
  id: string,
  title: string,
  kind: Lesson["kind"],
  xp: number,
  topic: string,
): Lesson => ({
  id,
  title,
  kind,
  xp,
  cards: samplePlaceholderCards(topic),
  quiz: sampleQuiz(topic),
});

export const WORLDS: World[] = [
  {
    id: "tech-town",
    name: "Tech Town",
    tagline: "Learn the basics of staying safe online.",
    theme: "tech",
    icon: "🏙️",
    unlocked: true,
    lessons: [
      makeLesson("t1", "Strong Passwords", "lesson", 15, "Strong Passwords"),
      makeLesson("t2", "Password Quiz", "quiz", 20, "Strong Passwords"),
      makeLesson("t3", "Personal Info", "lesson", 15, "Personal Information"),
      makeLesson("t4", "Safe Sharing", "lesson", 15, "Safe Sharing"),
      makeLesson("t5", "Town Boss: Vault Lock", "boss", 40, "Online Safety Basics"),
    ],
  },
  {
    id: "spy-hq",
    name: "Spy Agency HQ",
    tagline: "Become a secret agent and spot the tricks.",
    theme: "spy",
    icon: "🕵️",
    unlocked: true,
    lessons: [
      makeLesson("s1", "Spot the Phish", "lesson", 15, "Phishing Scams"),
      makeLesson("s2", "Phishing Mission", "quiz", 20, "Phishing Scams"),
      makeLesson("s3", "Secret Messages", "lesson", 15, "Encryption Basics"),
      makeLesson("s4", "Trust No Stranger", "lesson", 15, "Online Strangers"),
      makeLesson("s5", "HQ Boss: The Imposter", "boss", 40, "Spotting Scams"),
    ],
  },
  {
    id: "cyber-core",
    name: "Cyber Core",
    tagline: "Enter the hacker grid. For top agents only!",
    theme: "cyber",
    icon: "💾",
    unlocked: false,
    lessons: [
      makeLesson("c1", "Malware Monsters", "lesson", 20, "Malware & Viruses"),
      makeLesson("c2", "Firewall Defense", "quiz", 25, "Firewalls"),
      makeLesson("c3", "Hacker Tricks", "lesson", 20, "Social Engineering"),
      makeLesson("c4", "Core Boss: System Breach", "boss", 50, "Cyber Defense"),
    ],
  },
];

export interface Badge {
  id: string;
  name: string;
  desc: string;
  icon: string; // emoji fallback
  img?: string; // optional custom badge image
  earned: boolean;
}

export const BADGES: Badge[] = [
  { id: "b1", name: "First Steps", desc: "Finish your first lesson", icon: "👣", img: "/manus-storage/badge-first-steps_clean_57a19d86.png", earned: true },
  { id: "b2", name: "Password Pro", desc: "Master strong passwords", icon: "🔑", earned: true },
  { id: "b3", name: "Phish Spotter", desc: "Catch 5 phishing tricks", icon: "🎣", earned: false },
  { id: "b4", name: "Streak Star", desc: "Reach a 3-day streak", icon: "🔥", earned: true },
  { id: "b5", name: "Quiz Whiz", desc: "Ace a quiz with no mistakes", icon: "🧠", earned: false },
  { id: "b6", name: "Agent Rank", desc: "Unlock Spy Agency HQ", icon: "🕵️", earned: true },
  { id: "b7", name: "Code Breaker", desc: "Solve a secret message", icon: "🔐", earned: false },
  { id: "b8", name: "Cyber Hero", desc: "Unlock Cyber Core", icon: "🦸", earned: false },
  { id: "b9", name: "Collector", desc: "Find 4 collectibles", icon: "💎", earned: false },
];

export interface Achievement {
  id: string;
  name: string;
  desc: string;
  progress: number; // 0-100
  icon: string;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: "a1", name: "Lesson Marathon", desc: "Complete 10 lessons", progress: 40, icon: "🏃" },
  { id: "a2", name: "Perfect Week", desc: "7-day streak", progress: 43, icon: "📅" },
  { id: "a3", name: "XP Champion", desc: "Earn 1000 XP", progress: 24, icon: "⭐" },
  { id: "a4", name: "World Explorer", desc: "Unlock all worlds", progress: 66, icon: "🗺️" },
];

export interface Collectible {
  id: string;
  name: string;
  img: string;
  owned: boolean;
}

export const COLLECTIBLES: Collectible[] = [
  { id: "col1", name: "Cyber Key", img: ASSETS.colKey, owned: true },
  { id: "col2", name: "Data Gem", img: ASSETS.colGem, owned: true },
  { id: "col3", name: "Chip Buddy", img: ASSETS.colChip, owned: false },
  { id: "col4", name: "Guardian Bot", img: ASSETS.colRobot, owned: false },
];

export interface LeaderEntry {
  rank: number;
  name: string;
  xp: number;
  avatar: string; // character image url
  isMe?: boolean;
}

export const LEADERBOARD: LeaderEntry[] = [
  { rank: 1, name: "PixelNinja", xp: 1420, avatar: ASSETS.charScout },
  { rank: 2, name: "CaptainByte", xp: 1180, avatar: ASSETS.charChampion },
  { rank: 3, name: "You", xp: 240, avatar: ASSETS.charBolt, isMe: true },
  { rank: 4, name: "LunaCode", xp: 990, avatar: ASSETS.charSleuth },
  { rank: 5, name: "ZapDragon", xp: 870, avatar: ASSETS.charCape },
  { rank: 6, name: "MintFox", xp: 760, avatar: ASSETS.charPointer },
  { rank: 7, name: "SkyWolf", xp: 640, avatar: ASSETS.charBackpack },
  { rank: 8, name: "BsubZero", xp: 520, avatar: ASSETS.charBolt },
].sort((a, b) => b.xp - a.xp).map((e, i) => ({ ...e, rank: i + 1 }));

export function levelFromXp(xp: number) {
  const level = Math.floor(xp / 100) + 1;
  const into = xp % 100;
  return { level, into, need: 100 };
}

/**
 * Shop theming — the Character Shop header background and the Home "Featured Agent"
 * card both adapt to the featured character's rarity, so the look changes as the
 * featured hero rotates.
 */
export interface ShopTheme {
  /** dark gradient for the Character Shop header */
  header: string;
  /** dark radial gradient for the Home featured-agent card */
  card: string;
  /** glow color behind the character */
  glow: string;
  /** small accent (chips, sparkles) */
  accent: string;
}

export const SHOP_THEMES: Record<Rarity, ShopTheme> = {
  common: {
    header: "linear-gradient(135deg,#15294d,#1c3766)",
    card: "radial-gradient(120% 140% at 85% 30%, #1c3357 0%, #0c1730 55%, #08101f 100%)",
    glow: "rgba(23,184,201,0.35)",
    accent: "#9bd42b",
  },
  rare: {
    header: "linear-gradient(135deg,#06323a,#0e6b78)",
    card: "radial-gradient(120% 140% at 85% 30%, #0e5b67 0%, #07303a 55%, #04181e 100%)",
    glow: "rgba(95,214,227,0.45)",
    accent: "#5fd6e3",
  },
  epic: {
    header: "linear-gradient(135deg,#2a1457,#4a23a0)",
    card: "radial-gradient(120% 140% at 85% 30%, #3d1f7a 0%, #21114a 55%, #120826 100%)",
    glow: "rgba(160,90,240,0.5)",
    accent: "#c3a6f0",
  },
  legendary: {
    header: "linear-gradient(135deg,#4a3206,#8a6310)",
    card: "radial-gradient(120% 140% at 85% 30%, #6e4f0e 0%, #3a2906 55%, #1e1503 100%)",
    glow: "rgba(255,200,60,0.5)",
    accent: "#ffd86b",
  },
  mythical: {
    header: "linear-gradient(135deg,#3a0654,#7a14a6)",
    card: "radial-gradient(120% 140% at 85% 30%, #5e0d8a 0%, #350650 55%, #1d0330 100%)",
    glow: "rgba(224,139,255,0.55)",
    accent: "#e08bff",
  },
  // Angelic — shiny golden-yellow, the rarest tier of all.
  angelic: {
    header: "linear-gradient(135deg,#b8860b,#ffd24d 55%,#fff3b0)",
    card: "radial-gradient(120% 140% at 85% 28%, #ffe48a 0%, #f3b716 45%, #b8810a 100%)",
    glow: "rgba(255,231,120,0.75)",
    accent: "#7a5300",
  },
};

/** XP bonus shown for a featured character, scaled by rarity (fun flavor only). */
export const RARITY_BONUS: Record<Rarity, number> = {
  common: 5,
  rare: 10,
  epic: 15,
  legendary: 20,
  mythical: 25,
  angelic: 30,
};

/** The pool of characters eligible to be "featured" (everything except free starters). */
export const FEATURED_POOL: Character[] = CHARACTERS.filter((c) => c.cost > 0);

/**
 * Pick a featured character that rotates over time. Rotates roughly every few
 * hours so the shop feels alive without changing on every render.
 */
export function getFeaturedCharacter(seed = Date.now()): Character {
  const pool = FEATURED_POOL.length ? FEATURED_POOL : CHARACTERS;
  const slot = Math.floor(seed / (1000 * 60 * 60 * 3)); // changes every 3 hours
  return pool[slot % pool.length];
}


/* ============================================================
 * SHIELD LEAGUES — ranked competitive ladder
 * 10 leagues from Bronze (entry) to Ultimate (top). Each week the
 * leaderboard resets: the top players promote up a league, the bottom
 * players demote down a league.
 * ========================================================== */

export interface League {
  id: string;
  name: string;
  tagline: string;
  logo: string; // shield emblem image
  /** primary brand color for the league */
  color: string;
  /** lighter accent used for glows/highlights */
  glow: string;
  /** deep background base color for the themed animation */
  bgFrom: string;
  bgTo: string;
  /** cyber-themed animation style for the backdrop */
  bgStyle:
    | "circuit"
    | "bricks"
    | "lock"
    | "radar"
    | "binary"
    | "hood"
    | "bug"
    | "crown"
    | "fingerprint"
    | "terminal";
}

export const LEAGUES: League[] = [
  {
    id: "bronze",
    name: "Bronze League",
    tagline: "Every journey starts here.",
    logo: "/manus-storage/league-bronze_64afa484.png",
    color: "#c87f3a",
    glow: "#f0a958",
    bgFrom: "#1c1108",
    bgTo: "#3a2410",
    bgStyle: "circuit",
  },
  {
    id: "silver",
    name: "Silver League",
    tagline: "Build your defenses. Strengthen your skills.",
    logo: "/manus-storage/league-silver_cc37d185.png",
    color: "#aab8c6",
    glow: "#dce6f0",
    bgFrom: "#10161d",
    bgTo: "#2a3642",
    bgStyle: "bricks",
  },
  {
    id: "gold",
    name: "Gold League",
    tagline: "Stronger strategies. Higher stakes.",
    logo: "/manus-storage/league-gold_cf5c76d4.png",
    color: "#f3b81f",
    glow: "#ffd95e",
    bgFrom: "#1c1604",
    bgTo: "#3d300a",
    bgStyle: "lock",
  },
  {
    id: "platinum",
    name: "Platinum League",
    tagline: "Elite performance. Unstoppable progress.",
    logo: "/manus-storage/league-platinum_55c23527.png",
    color: "#34c6c6",
    glow: "#7defe8",
    bgFrom: "#041818",
    bgTo: "#0b3636",
    bgStyle: "radar",
  },
  {
    id: "diamond",
    name: "Diamond League",
    tagline: "Precision. Intelligence. Top of the network.",
    logo: "/manus-storage/league-diamond_13ee31fd.png",
    color: "#3b82f6",
    glow: "#7eb6ff",
    bgFrom: "#060f24",
    bgTo: "#0f2350",
    bgStyle: "binary",
  },
  {
    id: "master",
    name: "Master League",
    tagline: "Master the system. Lead with expertise.",
    logo: "/manus-storage/league-master_482937d0.png",
    color: "#9a5cf6",
    glow: "#c79bff",
    bgFrom: "#120829",
    bgTo: "#291050",
    bgStyle: "hood",
  },
  {
    id: "grandmaster",
    name: "Grandmaster League",
    tagline: "Outthink. Outmaneuver. Outsecure.",
    logo: "/manus-storage/league-grandmaster_68f8ab5b.png",
    color: "#ef3e3e",
    glow: "#ff7d7d",
    bgFrom: "#1f0606",
    bgTo: "#451010",
    bgStyle: "bug",
  },
  {
    id: "champion",
    name: "Champion League",
    tagline: "The best of the best. Champions defend.",
    logo: "/manus-storage/league-champion_1f6a5031.png",
    color: "#22a7f1",
    glow: "#7fd0ff",
    bgFrom: "#041423",
    bgTo: "#0b2f4f",
    bgStyle: "crown",
  },
  {
    id: "legend",
    name: "Legend League",
    tagline: "Rare. Skilled. Respected by all.",
    logo: "/manus-storage/league-legend_19dae0da.png",
    color: "#b14bf0",
    glow: "#e29bff",
    bgFrom: "#160826",
    bgTo: "#34114f",
    bgStyle: "fingerprint",
  },
  {
    id: "ultimate",
    name: "Ultimate League",
    tagline: "Above the system. Only the elite.",
    logo: "/manus-storage/league-ultimate_ca7e316f.png",
    color: "#f5c518",
    glow: "#ffe680",
    bgFrom: "#16130a",
    bgTo: "#1d1a0d",
    bgStyle: "terminal",
  },
];

/** Number of players who promote (top) / demote (bottom) each weekly reset. */
export const PROMOTE_COUNT = 5;
export const DEMOTE_COUNT = 5;

export interface LeagueRanker {
  rank: number;
  name: string;
  xp: number;
  avatar: string;
  isMe?: boolean;
}

const RANK_NAMES = [
  "PixelNinja", "CaptainByte", "LunaCode", "ZapDragon", "MintFox",
  "SkyWolf", "BsubZero", "NeonHawk", "GlitchCat", "VaultRaven",
  "CipherOwl", "TurboLynx", "EchoViper", "QuartzFox", "BinaryBear",
  "DataDingo", "RogueWren", "PatchPanda",
];

const RANK_AVATARS = [
  ASSETS.charScout, ASSETS.charChampion, ASSETS.charSleuth, ASSETS.charCape,
  ASSETS.charPointer, ASSETS.charBackpack, ASSETS.charDj, ASSETS.charBinary,
  ASSETS.charCash, ASSETS.charBlaze, ASSETS.charRecon, ASSETS.charMecha,
  ASSETS.charGolden, ASSETS.charSage, ASSETS.charKnight, ASSETS.charCogsworth,
];

/** Simple deterministic PRNG so each league roster is stable per week. */
function seeded(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/**
 * Build a 18-agent leaderboard for a given league.
 * Higher leagues have higher baseline XP. The player ("You") is injected at a
 * position derived from their XP so promotion/demotion zones are demonstrable.
 * `myXp` and `myAvatar` describe the current player; `myName` their agent name.
 */
export function buildLeagueBoard(
  leagueIndex: number,
  opts: { myXp: number; myName: string; myAvatar: string; isCurrent: boolean },
): LeagueRanker[] {
  const rng = seeded((leagueIndex + 1) * 9973);
  const base = 400 + leagueIndex * 650; // baseline XP grows per league
  const spread = 520;

  // 17 simulated agents
  const bots: LeagueRanker[] = [];
  for (let i = 0; i < 17; i++) {
    const xp = Math.round(base + rng() * spread + (16 - i) * 28);
    bots.push({
      rank: 0,
      name: RANK_NAMES[i % RANK_NAMES.length],
      xp: Math.max(60, xp),
      avatar: RANK_AVATARS[i % RANK_AVATARS.length],
    });
  }

  // The player: real XP if this is their current league, otherwise a
  // representative mid-pack XP so other leagues still preview sensibly.
  const meXp = opts.isCurrent
    ? opts.myXp
    : Math.round(base + spread * 0.45);
  bots.push({
    rank: 0,
    name: opts.myName,
    xp: meXp,
    avatar: opts.myAvatar,
    isMe: true,
  });

  return bots
    .sort((a, b) => b.xp - a.xp)
    .map((e, i) => ({ ...e, rank: i + 1 }));
}

/** Milliseconds until the next weekly reset (Monday 00:00 UTC). */
export function msUntilWeeklyReset(now = Date.now()): number {
  const d = new Date(now);
  const day = d.getUTCDay(); // 0 Sun .. 6 Sat
  const daysUntilMon = (8 - day) % 7 || 7;
  const next = Date.UTC(
    d.getUTCFullYear(),
    d.getUTCMonth(),
    d.getUTCDate() + daysUntilMon,
    0, 0, 0, 0,
  );
  return next - now;
}
