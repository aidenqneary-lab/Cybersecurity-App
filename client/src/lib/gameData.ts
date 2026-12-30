import { IMAGE_ASSETS } from "@/lib/imageAssets";
import type { ThemeKey } from "@/lib/content/types";

// CyberShield Academy — central game data + asset URLs.
// The curriculum (12 worlds) lives in lib/content; see content/worlds.ts.

export type {
  ChatExample,
  ChoiceQuestion,
  Difficulty,
  InputQuestion,
  Lesson,
  LessonCard,
  MatchQuestion,
  OrderQuestion,
  QuizQuestion,
  SortQuestion,
  SpotQuestion,
  ThemeKey,
  Visual,
  World,
} from "@/lib/content/types";
export { WORLDS, DIFFICULTY } from "@/lib/content/worlds";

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
  xpPotion:
    IMAGE_ASSETS.xpPotion,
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
  charTrace: IMAGE_ASSETS.charTrace,
  charVector: IMAGE_ASSETS.charVector,
  charTrek: IMAGE_ASSETS.charTrek,
  charCombo: IMAGE_ASSETS.charCombo,
  charHalo: IMAGE_ASSETS.charHalo,
  charChatter: IMAGE_ASSETS.charChatter,
  charHunch: IMAGE_ASSETS.charHunch,
  charQuartz: IMAGE_ASSETS.charQuartz,
  charBounty: IMAGE_ASSETS.charBounty,
  charValor: IMAGE_ASSETS.charValor,
  charKaito: IMAGE_ASSETS.charKaito,
  charAegis: IMAGE_ASSETS.charAegis,
  charComet: IMAGE_ASSETS.charComet,
  charOrbit: IMAGE_ASSETS.charOrbit,
  charVortex: IMAGE_ASSETS.charVortex,
  charAce: IMAGE_ASSETS.charAce,
  charKindle: IMAGE_ASSETS.charKindle,
  charPhoenix: IMAGE_ASSETS.charPhoenix,
  charZenith: IMAGE_ASSETS.charZenith,
  charBeta: IMAGE_ASSETS.charBeta,
  charPixelPal: IMAGE_ASSETS.charPixelPal,
  charPrism: IMAGE_ASSETS.charPrism,
};

// ---- Hero Shop ----
export type Rarity = "common" | "rare" | "epic" | "legendary" | "mythical" | "angelic" | "exclusive" | "limited" | "streak" | "ranker" | "vip";

// Rarity order for grouping/sorting in the shop (low -> high)
export const RARITY_ORDER: Rarity[] = [
  "common",
  "rare",
  "epic",
  "legendary",
  "mythical",
  "angelic",
  "exclusive", // only in kits
  "limited", // only in the shop for a while
  "streak", // only from a long day streak
  "ranker", // only from a very high level
  "vip", // only while you have V.I.P
];

/**
 * What a hero asks for. Keys are spent; everything else only has to be reached.
 * Leave it out (or empty) for a free starter. The rules are in gameRules.ts
 * (heroRequirements), so a new kind of requirement needs a line there too.
 */
export interface Unlock {
  /** Cyber Keys to spend. */
  keys?: number;
  /** Agent level to reach. */
  level?: number;
  /** Badges to have earned. */
  badges?: number;
  /** Best day streak to have reached. */
  streak?: number;
  /** Collectibles to own (ids from COLLECTIBLES). */
  collectibles?: string[];
}

export interface Character {
  id: string;
  name: string;
  img: string;
  desc: string; // fun, very short
  catchphrase: string; // short fun greeting shown on Home
  rarity: Rarity;
  /** What it takes to get this hero. No `unlock`, `kit`, `limited` or `vip` = free, and every agent starts with it. */
  unlock?: Unlock;
  /** Only comes in this kit (an id from KITS), so it isn't sold on its own. */
  kit?: string;
  /**
   * Only in the shop's Limiteds tab, and only between these two moments, e.g.
   * "2027-02-28T23:59:59" (the player's own local time). Players keep it for good.
   * A limited hero with no `unlock` is free to pick up.
   */
  limited?: { from: string; until: string };
  /** Comes with the V.I.P subscription, for as long as it runs. It is never in `ownedCharacters`. */
  vip?: boolean;
  /** Shows a NEW ribbon in the shop. */
  isNew?: boolean;
}

/** Free heroes, owned from the start. */
export const isStarter = (c: Character) => !c.unlock && !c.kit && !c.limited && !c.vip;

/** Sold on its own in the main shop (or free from the start), so a chest can hold it too. */
export const inMainShop = (c: Character) => !c.kit && !c.limited && !c.vip && c.rarity !== "streak" && c.rarity !== "ranker";

/** False only for a limited hero that hasn't arrived yet or has already left. */
export const isAvailable = (c: Character, now = Date.now()) =>
  !c.limited || (now >= Date.parse(c.limited.from) && now <= Date.parse(c.limited.until));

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
  exclusive: { label: "Exclusive", color: "#c2143f", bg: "#ffe6ea", border: "#ff9aac" },
  limited: { label: "Limited", color: "#0a6b38", bg: "#dcf9e3", border: "#7ae69c" },
  streak: { label: "Streak", color: "#b84300", bg: "#ffeedd", border: "#ffb27a" },
  ranker: { label: "High Ranker", color: "#00707f", bg: "#dafafd", border: "#6fe6f2" },
  vip: { label: "V.I.P", color: "#8a5a00", bg: "#fff3cf", border: "#ffd45e" },
};

// Heroes with no `unlock`, `kit`, `limited` or `vip` are free starters; the rest are in the shop (/shop).
export const CHARACTERS: Character[] = [
  {
    id: "bolt",
    name: "Bolt the Guardian",
    img: ASSETS.charBolt,
    desc: "Your trusty starter shield. Friendly, brave, always ready!",
    catchphrase: "Shields up, Agent! Let's defend the net today! ⚡",
    rarity: "common",
  },
  {
    id: "dash",
    name: "Dash the Caped",
    img: ASSETS.charCape,
    desc: "Cape on, fists up! Zooms in to save your data super fast.",
    catchphrase: "Cape's on — let's zoom past those cyber baddies! 💨",
    rarity: "common",
  },
  {
    id: "finn",
    name: "Finn the Finder",
    img: ASSETS.charPointer,
    desc: "Points out trouble and shouts 'this way!' A handy little helper.",
    catchphrase: "This way, Agent! I spotted today's quest! 👉",
    rarity: "common",
  },
  {
    id: "packs",
    name: "Packs the Ready",
    img: ASSETS.charBackpack,
    desc: "Backpack stuffed with cyber-tools. Always prepared for an adventure!",
    catchphrase: "Packed and ready — adventure awaits, let's go! 🎒",
    rarity: "common",
  },
  {
    id: "scout",
    name: "Scout the Detective",
    img: ASSETS.charScout,
    desc: "Spots sneaky scams with a magnifying glass. Nothing gets past Scout!",
    catchphrase: "On the case! No sneaky scam escapes me today! 🔍",
    rarity: "rare",
    unlock: { keys: 50 },
  },
  {
    id: "sleuth",
    name: "Sleuth the Thinker",
    img: ASSETS.charSleuth,
    desc: "Cool detective hat, even cooler brain. Solves every cyber mystery.",
    catchphrase: "Hmm... let's crack today's cyber mystery together! 🕵️",
    rarity: "epic",
    unlock: { keys: 120, collectibles: ["col1"] },
  },
  {
    id: "champion",
    name: "Champion the Hero",
    img: ASSETS.charChampion,
    desc: "A legendary fist-pumping defender. Only top agents can unlock it!",
    catchphrase: "Champions never quit — let's win the day, hero! 🏆",
    rarity: "legendary",
    unlock: { badges: 4 },
  },
  // ---- New roster (all locked, none are free starters) ----
  {
    id: "dj",
    name: "DJ Bytebeat",
    img: ASSETS.charDj,
    desc: "Drops sick beats and even sicker firewalls. Turn the music UP!",
    catchphrase: "Let's drop the beat and block those hackers! 🎧",
    rarity: "rare",
    unlock: { keys: 200 },
  },
  {
    id: "binary",
    name: "Binary Buddy",
    img: ASSETS.charBinary,
    desc: "Speaks fluent 1s and 0s. Gives a thumbs up to safe clicks!",
    catchphrase: "01001000 i! That means hello in computer talk! 👍",
    rarity: "rare",
    unlock: { keys: 100, collectibles: ["col2"] },
  },
  {
    id: "cash",
    name: "Cash Keeper",
    img: ASSETS.charCash,
    desc: "Detective of dollars. Keeps your coins safe from sneaky scams.",
    catchphrase: "Guard your gold — scammers don't get a single coin! 💰",
    rarity: "rare",
    unlock: { keys: 350 },
  },
  {
    id: "blaze",
    name: "Blaze Guard",
    img: ASSETS.charBlaze,
    desc: "A fiery hero in a flaming cape. Burns through bad links!",
    catchphrase: "Too hot to hack! Let's blaze through today's quest! 🔥",
    rarity: "epic",
    unlock: { keys: 300, streak: 5 },
  },
  {
    id: "recon",
    name: "Stealth Recon",
    img: ASSETS.charRecon,
    desc: "Silent cyber-ops agent in tactical gear. Sees every threat coming.",
    catchphrase: "Going stealth mode — threats won't see us coming. 🥷",
    rarity: "epic",
    unlock: { keys: 400, collectibles: ["col3"] },
  },
  {
    id: "mecha",
    name: "Mecha Probe",
    img: ASSETS.charMecha,
    desc: "A robo-shield with a giant lens. Scans and zaps malware bots.",
    catchphrase: "Scanning... threat detected... target locked! 🤖",
    rarity: "epic",
    unlock: { keys: 500, level: 10 },
  },
  {
    id: "golden",
    name: "Golden Sentinel",
    img: ASSETS.charGolden,
    desc: "A shining golden guardian. Pure shimmer, pure protection.",
    catchphrase: "Shine bright, stay safe — golden defense activated! ✨",
    rarity: "legendary",
    unlock: { keys: 500, badges: 5 },
  },
  {
    id: "sage",
    name: "Forest Sage",
    img: ASSETS.charSage,
    desc: "A wise leaf-staff druid. Grows your knowledge one lesson at a time.",
    catchphrase: "Wisdom grows like a tree — let's learn and grow! 🌿",
    rarity: "legendary",
    unlock: { level: 12 },
  },
  {
    id: "knight",
    name: "Sir Shieldsworth",
    img: ASSETS.charKnight,
    desc: "A brave armored knight with a mighty sword. Defender of the data realm!",
    catchphrase: "For honor and safe passwords — onward, brave agent! ⚔️",
    rarity: "legendary",
    unlock: { level: 10, badges: 6 },
  },
  {
    id: "cogsworth",
    name: "Professor Cogsworth",
    img: ASSETS.charCogsworth,
    desc: "A steampunk genius with gears and gadgets. The rarest mind in cyberspace!",
    catchphrase: "Tick-tock! Time to outsmart every cyber trick! 🎩",
    rarity: "mythical",
    unlock: { keys: 700, level: 15, badges: 7 },
  },
  // ===== Angelic tier — the rarest heroes of all =====
  {
    id: "seraph",
    name: "Seraph the Divine",
    img: ASSETS.charSeraph,
    desc: "A haloed guardian angel with glowing wings. Blesses every agent with pure protection!",
    catchphrase: "By the light, your data is safe with me! \u2728",
    rarity: "angelic",
    unlock: { level: 20, badges: 8 },
  },
  {
    id: "starlight",
    name: "Starlight Sentinel",
    img: ASSETS.charStarlight,
    desc: "A radiant golden star-hero that shines through any darkness. Hope itself, suited up!",
    catchphrase: "Shine bright, Agent \u2014 no threat dims our light! \u2b50",
    rarity: "angelic",
    unlock: { badges: 8, streak: 14 },
  },
  {
    id: "sovereign",
    name: "King Sovereign",
    img: ASSETS.charSovereign,
    desc: "A crowned royal defender draped in a regal cape. Rules the cyber realm with honor!",
    catchphrase: "Long live safe browsing \u2014 the kingdom is secure! \ud83d\udc51",
    rarity: "angelic",
    unlock: { keys: 900, badges: 9, level: 18 },
  },
  {
    id: "neon",
    name: "Neon Overdrive",
    img: ASSETS.charNeon,
    desc: "A glowing cyber-tech hero wired with neon circuits. Detects threats in pure overdrive!",
    catchphrase: "Powering up \u2014 every byte locked and loaded! \u26a1",
    rarity: "angelic",
    unlock: { keys: 1000, badges: 9, collectibles: ["col4"] },
  },
  // ===== December 2026 drop =====
  {
    id: "trek",
    name: "Trek the Explorer",
    img: ASSETS.charTrek,
    desc: "Backpack on, map ready. Explores the web and always knows the safe path!",
    catchphrase: "New trail, new adventure. Stick to the safe path! 🧭",
    rarity: "rare",
    unlock: { level: 3 },
    isNew: true,
  },
  {
    id: "trace",
    name: "Trace the Tracker",
    img: ASSETS.charTrace,
    desc: "Cape flying, magnifier up! Chases down clues before the trail goes cold.",
    catchphrase: "I found a clue! Quick, Agent, follow me! 🔎",
    rarity: "rare",
    unlock: { keys: 150, streak: 3 },
    isNew: true,
  },
  {
    id: "combo",
    name: "Combo the Gamer",
    img: ASSETS.charCombo,
    desc: "Headset on, controller ready. Beats scammers on every level!",
    catchphrase: "Player one is ready. Let's go for the high score! 🎮",
    rarity: "epic",
    unlock: { keys: 450, level: 6 },
    isNew: true,
  },
  {
    id: "vector",
    name: "Vector Holo",
    img: ASSETS.charVector,
    desc: "Taps glowing holograms to scan the future. Spots a threat before it loads!",
    catchphrase: "Hologram online. I can see the next threat coming! 🔮",
    rarity: "legendary",
    unlock: { level: 14, collectibles: ["col2", "col3"] },
    isNew: true,
  },
  {
    id: "halo",
    name: "Halo the Wishmaker",
    img: ASSETS.charHalo,
    desc: "Floats in on a cloud with a star wand. Grants wishes for a kinder internet!",
    catchphrase: "I wish you a safe and kind day online! 🌟",
    rarity: "angelic",
    unlock: { keys: 600, collectibles: ["col1", "col2", "col3", "col4"] },
    isNew: true,
  },
  {
    id: "chatter",
    name: "Chatter the Helper",
    img: ASSETS.charChatter,
    desc: "Headset on, tablet ready. Always happy to help when something online feels wrong!",
    catchphrase: "Not sure about something? Just ask, I'm all ears! 🎧",
    rarity: "rare",
    unlock: { keys: 250 },
    isNew: true,
  },
  {
    id: "hunch",
    name: "Inspector Hunch",
    img: ASSETS.charHunch,
    desc: "Stops, thinks and trusts that funny feeling. Fake messages don't stand a chance!",
    catchphrase: "I have a hunch today will be a great day! 🤔",
    rarity: "epic",
    unlock: { keys: 400, badges: 3 },
    isNew: true,
  },
  {
    id: "quartz",
    name: "Quartz the Unbreakable",
    img: ASSETS.charQuartz,
    desc: "Made of solid crystal, just like a super strong passphrase. Impossible to crack!",
    catchphrase: "Crystal clear and tough to crack. Let's shine! 💎",
    rarity: "mythical",
    unlock: { keys: 800, level: 16, streak: 10 },
    isNew: true,
  },
  {
    id: "bounty",
    name: "Bounty the Bug Hunter",
    img: ASSETS.charBounty,
    desc: "Finds bugs with permission, reports them and earns rewards. That's a real job!",
    catchphrase: "Found a bug, reported it, got a reward! 💰",
    rarity: "mythical",
    unlock: { keys: 1200, badges: 8 },
    isNew: true,
  },
  // ===== Kit heroes (see KITS) =====
  {
    id: "valor",
    name: "Valor the Knight",
    img: ASSETS.charValor,
    desc: "Sword up, visor down! Guards the castle gate from every sneaky hacker.",
    catchphrase: "My sword is sharp and my passphrase is long! ⚔️",
    rarity: "exclusive",
    kit: "warrior",
  },
  {
    id: "kaito",
    name: "Kaito the Samurai",
    img: ASSETS.charKaito,
    desc: "Calm, quick and always training. Slices through scams in one swift move!",
    catchphrase: "Stay calm, look twice, then strike! 🌸",
    rarity: "exclusive",
    kit: "warrior",
  },
  {
    id: "aegis",
    name: "Aegis the Spearguard",
    img: ASSETS.charAegis,
    desc: "Giant shield, golden spear. Nothing gets past this guardian!",
    catchphrase: "Stand behind me, Agent. Nothing gets through! 🛡️",
    rarity: "exclusive",
    kit: "warrior",
  },
  {
    id: "comet",
    name: "Comet the Star Scout",
    img: ASSETS.charComet,
    desc: "Leaps from star to star, searching the whole galaxy for clues.",
    catchphrase: "I followed the clue all the way to the stars! ☄️",
    rarity: "exclusive",
    kit: "cosmic",
  },
  {
    id: "orbit",
    name: "Orbit the Stargazer",
    img: ASSETS.charOrbit,
    desc: "Planets spin around this hero! Maps the galaxy to find the safest path.",
    catchphrase: "The stars are lined up. Time to learn! 🪐",
    rarity: "exclusive",
    kit: "cosmic",
  },
  {
    id: "vortex",
    name: "Vortex the Black Hole",
    img: ASSETS.charVortex,
    desc: "A black hole in a shield! Swallows viruses and never lets them out.",
    catchphrase: "Viruses check in, but they never check out! 🌀",
    rarity: "exclusive",
    kit: "cosmic",
  },
  // ===== Limited heroes: here for a while, then gone =====
  {
    id: "beta",
    name: "Beta the First Agent",
    img: ASSETS.charBeta,
    desc: "A thank-you for our very first agents. You were here from the start!",
    catchphrase: "We were here first, Agent! Let's go exploring! 🌟",
    rarity: "limited",
    limited: { from: "2026-12-28T00:00:00", until: "2027-01-31T23:59:59" },
  },
  {
    id: "pixelpal",
    name: "PixelPal",
    img: ASSETS.charPixelPal,
    desc: "Glowing goggles that see every hidden pixel. No fake photo fools this pal!",
    catchphrase: "Goggles on! I can see right through that fake! 🥽",
    rarity: "limited",
    unlock: { keys: 2200 },
    limited: { from: "2026-12-28T00:00:00", until: "2027-02-28T23:59:59" },
  },
  {
    id: "prism",
    name: "Prism the Dazzler",
    img: ASSETS.charPrism,
    desc: "Swoops in on a rainbow trail and shines a light on every sneaky trick!",
    catchphrase: "Shine bright, Agent! Tricks can't hide from the light! 🌈",
    rarity: "limited",
    unlock: { keys: 2500 },
    limited: { from: "2026-12-28T00:00:00", until: "2027-02-28T23:59:59" },
  },
  // ===== The V.I.P hero (see vip.ts) =====
  {
    id: "ace",
    name: "Ace the V.I.P",
    img: ASSETS.charAce,
    desc: "Gold trim, cool shades and a cape. Only V.I.P agents train with Ace!",
    catchphrase: "Looking sharp, V.I.P! Let's show those hackers how it's done! 👑",
    rarity: "vip",
    vip: true,
  },
  // Streak heroes can't be bought. They join the team by themselves when the day streak gets there.
  {
    id: "kindle",
    name: "Kindle the Flamecape",
    img: ASSETS.charKindle,
    desc: "Lit by 100 days of training in a row. That cape never goes out!",
    catchphrase: "100 days strong! You kept the fire going, Agent! 🔥",
    rarity: "streak",
    unlock: { streak: 100 },
  },
  {
    id: "phoenix",
    name: "Phoenix the Everflame",
    img: ASSETS.charPhoenix,
    desc: "A whole year of training turned this shield to pure fire!",
    catchphrase: "365 days! Nothing can put out a fire like yours! 🔥",
    rarity: "streak",
    unlock: { streak: 365 },
  },
  // Can't be bought either: it takes level 100 (see rankSociety.ts).
  {
    id: "zenith",
    name: "Zenith the Top Agent",
    img: ASSETS.charZenith,
    desc: "Guards the roof of the High Rankers tower. Nothing gets past that visor!",
    catchphrase: "Level 100! You can see the whole net from up here, Agent! 🔭",
    rarity: "ranker",
    unlock: { level: 100 },
  },
];

/** The heroes only a very high level earns. */
export const RANK_HEROES = CHARACTERS.filter((c) => c.rarity === "ranker");
/** The heroes a day streak earns, shortest streak first. */
export const STREAK_HEROES = CHARACTERS.filter((c) => c.rarity === "streak").sort((a, b) => a.unlock!.streak! - b.unlock!.streak!);

/**
 * Kits: a team of Exclusive heroes sold together. Nothing can be bought yet: there is
 * no checkout, so opening a kit only explains that. To add one, add it here, give its
 * heroes `kit: "<id>"` above, and draw its scene in shop.riv (`art`).
 */
export interface Kit {
  id: string;
  name: string;
  tagline: string;
  price: string;
  /** Artboard in shop.riv. */
  art: "KitWarrior" | "KitCosmic";
}

export const KITS: Kit[] = [
  { id: "cosmic", name: "Cosmic Kit", tagline: "Three star heroes from the edge of a black hole!", price: "$4.99", art: "KitCosmic" },
  { id: "warrior", name: "Warrior Kit", tagline: "Three brave fighters step into the ring!", price: "$4.99", art: "KitWarrior" },
];

export const kitHeroes = (kitId: string) => CHARACTERS.filter((c) => c.kit === kitId);

/**
 * The key packs in the shop's Keys section. Nothing can be bought yet: there is no
 * checkout, so tapping one only explains that. Amounts and prices are placeholders.
 */
export interface KeyPack {
  id: string;
  name: string;
  keys: number;
  price: string;
  /** Artboard in shop.riv. */
  art: "KeyOne" | "KeyPile" | "KeyChest";
  /** The card borrows this rarity's colours. */
  look: Rarity;
}

export const KEY_PACKS: KeyPack[] = [
  { id: "keys-100", name: "Starter Keys", keys: 100, price: "$0.99", art: "KeyOne", look: "rare" },
  { id: "keys-500", name: "Key Pile", keys: 500, price: "$3.99", art: "KeyPile", look: "epic" },
  { id: "keys-1200", name: "Key Chest", keys: 1200, price: "$7.99", art: "KeyChest", look: "legendary" },
];

export interface WorldTheme {
  /** CSS background-image for the world's banner: a picture or a gradient. */
  bg: string;
  accent: string;
  accentDark: string;
  panel: string; // tailwind classes for header band
  text: string;
  glow: string;
}

const art = (url: string) => `url(${url})`;
const sky = (spot: string, from: string, to: string) =>
  `radial-gradient(circle at 85% 15%, ${spot}, transparent 45%), radial-gradient(circle at 10% 110%, rgba(255,255,255,0.18), transparent 40%), linear-gradient(135deg, ${from}, ${to})`;

export const WORLD_THEMES: Record<ThemeKey, WorldTheme> = {
  tech: { bg: art(ASSETS.bgTech), accent: "#17b8c9", accentDark: "#0e8a98", panel: "from-[#17b8c9] to-[#5fd6e3]", text: "#15294d", glow: "rgba(23,184,201,0.35)" },
  spy: { bg: art(ASSETS.bgSpy), accent: "#3aa0d6", accentDark: "#1f5f86", panel: "from-[#15294d] to-[#2a4474]", text: "#eaf7f9", glow: "rgba(58,160,214,0.4)" },
  harbor: { bg: sky("rgba(255,214,120,0.75)", "#0d6e8c", "#43c0cf"), accent: "#1aa7b8", accentDark: "#0b6f80", panel: "from-[#0d6e8c] to-[#43c0cf]", text: "#ffffff", glow: "rgba(67,192,207,0.4)" },
  garage: { bg: sky("rgba(255,170,60,0.7)", "#3b3f52", "#6b5d4a"), accent: "#f08a24", accentDark: "#b15d0d", panel: "from-[#3b3f52] to-[#6b5d4a]", text: "#ffffff", glow: "rgba(240,138,36,0.4)" },
  mirror: { bg: sky("rgba(255,255,255,0.6)", "#7b4fd6", "#e06fb6"), accent: "#9a5cf6", accentDark: "#6a35c2", panel: "from-[#7b4fd6] to-[#e06fb6]", text: "#ffffff", glow: "rgba(154,92,246,0.4)" },
  network: { bg: sky("rgba(120,220,255,0.6)", "#0b2a5b", "#1673c9"), accent: "#2f8de4", accentDark: "#165ba3", panel: "from-[#0b2a5b] to-[#1673c9]", text: "#ffffff", glow: "rgba(47,141,228,0.4)" },
  cipher: { bg: sky("rgba(255,215,90,0.65)", "#3a2a12", "#8a5a1c"), accent: "#d99a1e", accentDark: "#8f620d", panel: "from-[#3a2a12] to-[#8a5a1c]", text: "#fff6dc", glow: "rgba(217,154,30,0.4)" },
  carnival: { bg: sky("rgba(255,220,90,0.7)", "#b3173c", "#ef6a3a"), accent: "#e8415f", accentDark: "#a3203a", panel: "from-[#b3173c] to-[#ef6a3a]", text: "#ffffff", glow: "rgba(232,65,95,0.4)" },
  cyber: { bg: art(ASSETS.bgCyber), accent: "#9bd42b", accentDark: "#5f8a14", panel: "from-[#0c1a14] to-[#14351f]", text: "#d8ffb0", glow: "rgba(155,212,43,0.45)" },
  fortress: { bg: sky("rgba(160,180,210,0.6)", "#1d2433", "#4a5670"), accent: "#6b8bd6", accentDark: "#3e5aa0", panel: "from-[#1d2433] to-[#4a5670]", text: "#e8eeff", glow: "rgba(107,139,214,0.4)" },
  arena: { bg: sky("rgba(255,80,80,0.55)", "#120a0a", "#4a1414"), accent: "#ef3e3e", accentDark: "#a31f1f", panel: "from-[#120a0a] to-[#4a1414]", text: "#ffe0e0", glow: "rgba(239,62,62,0.45)" },
  frontier: { bg: sky("rgba(180,140,255,0.7)", "#060b26", "#2a1b6e"), accent: "#7d6bff", accentDark: "#4b3bc4", panel: "from-[#060b26] to-[#2a1b6e]", text: "#ece8ff", glow: "rgba(125,107,255,0.45)" },
};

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
  { id: "b7", name: "Code Breaker", desc: "Pass the Secret Codes lesson", icon: "🔐" },
  { id: "b8", name: "Cyber Hero", desc: "Unlock Cyber Core", icon: "🦸" },
  { id: "b9", name: "Collector", desc: "Find all 4 collectibles", icon: "💎" },
  { id: "b10", name: "Upstander", desc: "Beat the Friendship Harbor boss", icon: "⚓" },
  { id: "b11", name: "Gadget Guru", desc: "Beat the Gadget Garage boss", icon: "🔧" },
  { id: "b12", name: "Truth Seeker", desc: "Beat the Mirror Maze boss", icon: "🪞" },
  { id: "b13", name: "Net Navigator", desc: "Beat the Network City boss", icon: "🌐" },
  { id: "b14", name: "Trick Buster", desc: "Beat the Trickster's Carnival boss", icon: "🎪" },
  { id: "b15", name: "Code Guardian", desc: "Beat the Code Fortress boss", icon: "🧱" },
  { id: "b16", name: "Flag Capturer", desc: "Beat the Hacker Arena boss", icon: "🚩" },
  { id: "b17", name: "Cyber Legend", desc: "Beat the Grand Finale", icon: "🏆" },
  { id: "b18", name: "Fast Tracker", desc: "Pass a skip test", icon: "⚡" },
  { id: "b19", name: "Recharged", desc: "Finish 3 Recharge Stations", icon: "🔋" },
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
  cb: "col4",
};

/** Lessons whose correct answers count toward phishing goals. */
export const PHISHING_LESSONS = ["s1", "s2", "s3", "s4", "s6", "s5", "k2", "k3"];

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
  "Read a link before you trust it: the real owner is the part just before the first single slash.",
  "A padlock means the connection is private, not that the website is honest.",
  "Make a family safe word, so nobody can fake a call from someone you love.",
  "Never approve a login request you didn't start, even if your phone keeps buzzing.",
  "Back up the things you love: 3 copies, 2 kinds of storage, 1 somewhere else.",
  "AI chatbots can be confidently wrong. Double-check facts that matter.",
  "Seeing something mean online? Be an upstander: don't share it, report it, check on the person.",
  "Only hack with permission. That's what makes a hacker a hero.",
];

export function levelFromXp(xp: number) {
  const level = Math.floor(xp / 100) + 1;
  const into = xp % 100;
  return { level, into, need: 100 };
}

/**
 * The Home "Featured Agent" card takes its colours from the featured hero's rarity.
 * (The shop's own colours are RARITY_LOOK in components/shop/ShopArt.tsx.)
 */
export interface ShopTheme {
  /** dark radial gradient for the Home featured-agent card */
  card: string;
  /** glow color behind the character */
  glow: string;
  /** small accent (chips, sparkles) */
  accent: string;
}

export const SHOP_THEMES: Record<Rarity, ShopTheme> = {
  common: {
    card: "radial-gradient(120% 140% at 85% 30%, #1c3357 0%, #0c1730 55%, #08101f 100%)",
    glow: "rgba(23,184,201,0.35)",
    accent: "#9bd42b",
  },
  rare: {
    card: "radial-gradient(120% 140% at 85% 30%, #0e5b67 0%, #07303a 55%, #04181e 100%)",
    glow: "rgba(95,214,227,0.45)",
    accent: "#5fd6e3",
  },
  epic: {
    card: "radial-gradient(120% 140% at 85% 30%, #3d1f7a 0%, #21114a 55%, #120826 100%)",
    glow: "rgba(160,90,240,0.5)",
    accent: "#c3a6f0",
  },
  legendary: {
    card: "radial-gradient(120% 140% at 85% 30%, #6e4f0e 0%, #3a2906 55%, #1e1503 100%)",
    glow: "rgba(255,200,60,0.5)",
    accent: "#ffd86b",
  },
  mythical: {
    card: "radial-gradient(120% 140% at 85% 30%, #5e0d8a 0%, #350650 55%, #1d0330 100%)",
    glow: "rgba(224,139,255,0.55)",
    accent: "#e08bff",
  },
  // Angelic — shiny golden-yellow, the rarest tier of all.
  angelic: {
    card: "radial-gradient(120% 140% at 85% 28%, #ffe48a 0%, #f3b716 45%, #b8810a 100%)",
    glow: "rgba(255,231,120,0.75)",
    accent: "#7a5300",
  },
  exclusive: {
    card: "radial-gradient(120% 140% at 85% 30%, #8c0a30 0%, #55061f 55%, #2c0310 100%)",
    glow: "rgba(255,95,125,0.5)",
    accent: "#ff9aac",
  },
  limited: {
    card: "radial-gradient(120% 140% at 85% 30%, #0f8a48 0%, #065a2f 55%, #022e19 100%)",
    glow: "rgba(80,230,130,0.5)",
    accent: "#8df5a6",
  },
  streak: {
    card: "radial-gradient(120% 140% at 85% 30%, #b84300 0%, #6b1f04 55%, #2e0c02 100%)",
    glow: "rgba(255,138,31,0.55)",
    accent: "#ffc04d",
  },
  ranker: {
    card: "radial-gradient(120% 140% at 85% 30%, #045a78 0%, #022b45 55%, #001326 100%)",
    glow: "rgba(18,236,251,0.5)",
    accent: "#78e3ff",
  },
  vip: {
    card: "radial-gradient(120% 140% at 85% 30%, #5a4322 0%, #241c33 50%, #0b1022 100%)",
    glow: "rgba(255,212,94,0.55)",
    accent: "#ffd45e",
  },
};

/** The heroes that can be "featured": everything in the main shop. */
export const FEATURED_POOL: Character[] = CHARACTERS.filter((c) => c.unlock && inMainShop(c));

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
