import { IMAGE_ASSETS } from "@/lib/imageAssets";
import { TECH_TOWN_LESSONS } from "@/lib/content/techTown";

// CyberShield Academy — central game data + asset URLs.
// Level 1 (Tech Town) has real content in content/techTown.ts. Spy HQ and Cyber Core
// still use the PLACEHOLDER lessons generated below.

export const ASSETS = {
  mascotWave:
    IMAGE_ASSETS.mascotWave,
  mascotCheer:
    IMAGE_ASSETS.mascotCheer,
  mascotThink:
    IMAGE_ASSETS.mascotThink,
  mascotSad:
    IMAGE_ASSETS.mascotSad,
  logo:
    IMAGE_ASSETS.logo,
  bgTech:
    IMAGE_ASSETS.bgTech,
  bgSpy:
    IMAGE_ASSETS.bgSpy,
  bgCyber:
    IMAGE_ASSETS.bgCyber,
  bgLogin:
    IMAGE_ASSETS.bgLogin,
  colKey:
    IMAGE_ASSETS.colKey,
  colGem:
    IMAGE_ASSETS.colGem,
  colChip:
    IMAGE_ASSETS.colChip,
  colRobot:
    IMAGE_ASSETS.colRobot,
  charScout: IMAGE_ASSETS.charScout,
  charSleuth: IMAGE_ASSETS.charSleuth,
  charChampion: IMAGE_ASSETS.charChampion,
  charCape: IMAGE_ASSETS.charCape,
  charPointer: IMAGE_ASSETS.charPointer,
  charBackpack: IMAGE_ASSETS.charBackpack,
  charBolt: IMAGE_ASSETS.charBolt,
  // New roster (added)
  charDj: IMAGE_ASSETS.charDj,
  charBinary: IMAGE_ASSETS.charBinary,
  charBlaze: IMAGE_ASSETS.charBlaze,
  charInferno: IMAGE_ASSETS.charInferno,
  charRecon: IMAGE_ASSETS.charRecon,
  charGolden: IMAGE_ASSETS.charGolden,
  charCash: IMAGE_ASSETS.charCash,
  charMecha: IMAGE_ASSETS.charMecha,
  charSage: IMAGE_ASSETS.charSage,
  charKnight: IMAGE_ASSETS.charKnight,
  charCogsworth: IMAGE_ASSETS.charCogsworth,
  // Angelic tier (rarest)
  charSeraph: IMAGE_ASSETS.charSeraph,
  charStarlight: IMAGE_ASSETS.charStarlight,
  charSovereign: IMAGE_ASSETS.charSovereign,
  charNeon: IMAGE_ASSETS.charNeon,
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
    cost: 4,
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
    cost: 5,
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
    cost: 6,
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
    cost: 7,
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
    cost: 8,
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
    cost: 8,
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
    cost: 9,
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
    cost: 9,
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

/** A short chat message shown as an example, e.g. a message from a stranger. */
export interface ChatExample {
  from: string;
  text: string;
}

/** Pick one answer. `answer` is the index of the right option (options are shuffled when shown). */
export interface ChoiceQuestion {
  type?: "choice";
  q: string;
  options: string[];
  answer: number;
  explain: string;
  chat?: ChatExample;
}

/** Put each item in one of two bins. Correct only if every item is in the right bin. */
export interface SortQuestion {
  type: "sort";
  q: string;
  bins: [string, string];
  items: { text: string; bin: 0 | 1; why: string }[];
  explain: string;
}

export type QuizQuestion = ChoiceQuestion | SortQuestion;

export interface LessonCard {
  heading: string;
  /** Plain text; wrap key words in **double asterisks** to highlight them. */
  body: string;
  emoji: string;
  chat?: ChatExample;
  /** An interactive mini-activity shown on this card. */
  activity?: "passphrase";
}

export interface Lesson {
  id: string;
  title: string;
  topic: string;
  kind: "lesson" | "quiz" | "boss";
  xp: number;
  cards: LessonCard[];
  quiz: QuizQuestion[];
}

export interface World {
  id: string;
  name: string;
  tagline: string;
  theme: ThemeKey;
  icon: string;
  /** Boss lesson in an earlier world that must be passed first (none = always open). */
  unlockAfter?: string;
  unlockLabel?: string;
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
  topic,
  kind,
  xp,
  cards: samplePlaceholderCards(topic),
  quiz: sampleQuiz(topic),
});

export const WORLDS: World[] = [
  {
    id: "tech-town",
    name: "Tech Town",
    tagline: "Guard your secrets and share with care.",
    theme: "tech",
    icon: "🏙️",
    lessons: TECH_TOWN_LESSONS,
  },
  {
    id: "spy-hq",
    name: "Spy Agency HQ",
    tagline: "Become a secret agent and spot the tricks.",
    theme: "spy",
    icon: "🕵️",
    unlockAfter: "t5",
    unlockLabel: "Beat the Tech Town boss to unlock",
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
    unlockAfter: "s5",
    unlockLabel: "Beat the Spy HQ boss to unlock",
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
}

// Badges are earned automatically; the rules live in gameRules.ts (BADGE_RULES).
export const BADGES: Badge[] = [
  { id: "b1", name: "First Steps", desc: "Finish your first lesson", icon: "👣", img: IMAGE_ASSETS.firstStepsBadge },
  { id: "b2", name: "Password Pro", desc: "Pass Password Power and Passphrase Lab", icon: "🔑" },
  { id: "b3", name: "Phish Spotter", desc: "Answer 5 phishing questions right", icon: "🎣" },
  { id: "b4", name: "Streak Star", desc: "Reach a 3-day streak", icon: "🔥" },
  { id: "b5", name: "Quiz Whiz", desc: "Ace a quiz with no mistakes", icon: "🧠" },
  { id: "b6", name: "Agent Rank", desc: "Unlock Spy Agency HQ", icon: "🕵️" },
  { id: "b7", name: "Code Breaker", desc: "Pass the Secret Messages lesson", icon: "🔐" },
  { id: "b8", name: "Cyber Hero", desc: "Unlock Cyber Core", icon: "🦸" },
  { id: "b9", name: "Collector", desc: "Find all 4 collectibles", icon: "💎" },
];

export interface Achievement {
  id: string;
  name: string;
  desc: string;
  icon: string;
}

// Progress for each achievement is calculated in gameRules.ts (achievementProgress).
export const ACHIEVEMENTS: Achievement[] = [
  { id: "a1", name: "Lesson Marathon", desc: "Pass 10 lessons", icon: "🏃" },
  { id: "a2", name: "Perfect Week", desc: "Reach a 7-day streak", icon: "📅" },
  { id: "a3", name: "XP Champion", desc: "Earn 1000 XP", icon: "⭐" },
  { id: "a4", name: "World Explorer", desc: "Unlock all worlds", icon: "🗺️" },
];

export interface Collectible {
  id: string;
  name: string;
  img: string;
  howTo: string;
}

export const COLLECTIBLES: Collectible[] = [
  { id: "col1", name: "Cyber Key", img: ASSETS.colKey, howTo: "Beat the Tech Town boss" },
  { id: "col2", name: "Data Gem", img: ASSETS.colGem, howTo: "Claim your first Daily Drill" },
  { id: "col3", name: "Chip Buddy", img: ASSETS.colChip, howTo: "Beat the Spy HQ boss" },
  { id: "col4", name: "Guardian Bot", img: ASSETS.colRobot, howTo: "Beat the Cyber Core boss" },
];

/** Boss lessons that award a collectible the first time they're passed. */
export const BOSS_COLLECTIBLES: Record<string, string> = {
  t5: "col1",
  s5: "col3",
  c4: "col4",
};

/** Lessons whose correct answers count toward phishing goals. */
export const PHISHING_LESSONS = ["s1", "s2", "s5"];

/** Short, general online-safety tips shown one per day on Home. */
export const DAILY_TIPS: string[] = [
  "Never share your password, not even with your best friend. Grown-ups you trust are the exception.",
  "A long passphrase like \"purple-tiger-eats-tacos\" is stronger than a short, tricky password.",
  "If a message says you won free game coins, it's almost always a trick. Don't click!",
  "Ask a grown-up before downloading a new app or game.",
  "Your home address, school and phone number are private. Keep them off the internet.",
  "Someone online making you feel uncomfortable? Stop chatting and tell a trusted grown-up.",
  "Check who really sent a message before you click any link in it.",
  "Updates fix security holes, so say yes when your device asks to update (with a grown-up's OK).",
  "Be kind online. If you wouldn't say it face to face, don't type it.",
  "Pictures can show more than you think, like your school logo or street sign.",
];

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

/** The pool of characters eligible to be "featured" (everything except free starters). */
export const FEATURED_POOL: Character[] = CHARACTERS.filter((c) => c.cost > 0);

/* ============================================================
 * SHIELD LEAGUES — ranked competitive ladder
 * 10 leagues from Bronze (entry) to Ultimate (top). Each week the board
 * resets: the top players promote up a league, the bottom players demote
 * down a league. Until online accounts exist, the other players are clearly
 * labelled practice bots (plus any family profiles on this device).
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
    logo: IMAGE_ASSETS.leagueBronze,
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
    logo: IMAGE_ASSETS.leagueSilver,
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
    logo: IMAGE_ASSETS.leagueGold,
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
    logo: IMAGE_ASSETS.leaguePlatinum,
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
    logo: IMAGE_ASSETS.leagueDiamond,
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
    logo: IMAGE_ASSETS.leagueMaster,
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
    logo: IMAGE_ASSETS.leagueGrandmaster,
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
    logo: IMAGE_ASSETS.leagueChampion,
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
    logo: IMAGE_ASSETS.leagueLegend,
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
    logo: IMAGE_ASSETS.leagueUltimate,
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

/** Names and avatars for the practice bots that fill out each league board. */
export const BOT_NAMES = [
  "PixelNinja", "CaptainByte", "LunaCode", "ZapDragon", "MintFox",
  "SkyWolf", "BsubZero", "NeonHawk", "GlitchCat", "VaultRaven",
  "CipherOwl", "TurboLynx", "EchoViper", "QuartzFox", "BinaryBear",
  "DataDingo", "RogueWren", "PatchPanda",
];

export const BOT_AVATARS = [
  ASSETS.charScout, ASSETS.charChampion, ASSETS.charSleuth, ASSETS.charCape,
  ASSETS.charPointer, ASSETS.charBackpack, ASSETS.charDj, ASSETS.charBinary,
  ASSETS.charCash, ASSETS.charBlaze, ASSETS.charRecon, ASSETS.charMecha,
  ASSETS.charGolden, ASSETS.charSage, ASSETS.charKnight, ASSETS.charCogsworth,
];

/** Players on every league board (you + family + bots). */
export const LEAGUE_SIZE = 18;
