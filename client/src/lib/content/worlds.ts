/**
 * The CyberShield world map: twelve worlds in order of difficulty.
 *
 * Rookie worlds (ages 7+) cover the online-safety basics every kids' curriculum
 * starts with. Agent and Specialist worlds explain how devices, the internet and
 * codes work. Expert and Master worlds reach the material of introductory security
 * courses and certifications (CompTIA Security+, OWASP, NIST CSF), for older kids,
 * teens and adults. Each world unlocks after the previous world's boss, or straight
 * away by passing its skip test. See docs/curriculum.md.
 */
import type { Difficulty, World } from "./types";
import { TECH_TOWN_LESSONS } from "./techTown";
import { SPY_HQ_LESSONS } from "./spyHQ";
import { FRIENDSHIP_HARBOR_LESSONS } from "./friendshipHarbor";
import { GADGET_GARAGE_LESSONS } from "./gadgetGarage";
import { MIRROR_MAZE_LESSONS } from "./mirrorMaze";
import { NETWORK_CITY_LESSONS } from "./networkCity";
import { CIPHER_CITADEL_LESSONS } from "./cipherCitadel";
import { TRICKSTER_CARNIVAL_LESSONS } from "./tricksterCarnival";
import { CYBER_CORE_LESSONS } from "./cyberCore";
import { CODE_FORTRESS_LESSONS } from "./codeFortress";
import { HACKER_ARENA_LESSONS } from "./hackerArena";
import { FUTURE_FRONTIER_LESSONS } from "./futureFrontier";

export const DIFFICULTY: Record<Difficulty, { label: string; color: string; bg: string }> = {
  rookie: { label: "Rookie", color: "#3f6d0c", bg: "#e6f8d4" },
  agent: { label: "Agent", color: "#0e6b78", bg: "#d9f4f7" },
  specialist: { label: "Specialist", color: "#5a2bb0", bg: "#ece3ff" },
  expert: { label: "Expert", color: "#a3470f", bg: "#ffe8d6" },
  master: { label: "Master", color: "#a3141d", bg: "#ffdfe0" },
};

type WorldInfo = Omit<World, "unlockAfter" | "unlockLabel">;

const MAP: WorldInfo[] = [
  {
    id: "tech-town",
    name: "Tech Town",
    tagline: "Guard your secrets and share with care.",
    summary: "Private info, safe sharing, digital footprints, strong passphrases and two-step login.",
    talkAbout: "What info should stay private online? What makes a strong passphrase?",
    theme: "tech",
    icon: "🏙️",
    difficulty: "rookie",
    ages: "7+",
    lessons: TECH_TOWN_LESSONS,
  },
  {
    id: "spy-hq",
    name: "Spy Agency HQ",
    tagline: "Become a secret agent and spot the tricks.",
    summary: "Phishing red flags, free-stuff scams, reading web addresses, scary pop-ups and hacked friends.",
    talkAbout: "How can you tell when a message or link might be a trick? Who owns this web address?",
    theme: "spy",
    icon: "🕵️",
    difficulty: "rookie",
    ages: "7+",
    lessons: SPY_HQ_LESSONS,
  },
  {
    id: "friendship-harbor",
    name: "Friendship Harbor",
    tagline: "Friends, strangers and being kind online.",
    summary: "Who's really online, block-report-tell, cyberbullying, being an upstander, and getting help with threats.",
    talkAbout: "Who are your three trusted grown-ups? What would you do if someone online asked you to keep a secret?",
    theme: "harbor",
    icon: "⚓",
    difficulty: "rookie",
    ages: "7+",
    lessons: FRIENDSHIP_HARBOR_LESSONS,
  },
  {
    id: "gadget-garage",
    name: "Gadget Garage",
    tagline: "Keep your devices patched, locked and backed up.",
    summary: "Updates, the malware monsters, safe downloads and permissions, screen locks, smart gadgets and backups.",
    talkAbout: "Are our devices set to update automatically? Where are our family photos backed up?",
    theme: "garage",
    icon: "🔧",
    difficulty: "agent",
    ages: "8+",
    lessons: GADGET_GARAGE_LESSONS,
  },
  {
    id: "mirror-maze",
    name: "Mirror Maze",
    tagline: "Real or fake? See through every disguise.",
    summary: "Misinformation, lateral reading (SIFT), deepfakes and voice clones, using AI chatbots safely, and algorithms.",
    talkAbout: "Should our family have a safe word? How do you check if a video is real?",
    theme: "mirror",
    icon: "🪞",
    difficulty: "agent",
    ages: "9+",
    lessons: MIRROR_MAZE_LESSONS,
  },
  {
    id: "network-city",
    name: "Network City",
    tagline: "Discover how the internet really works.",
    summary: "Packets and routers, IP addresses and DNS, HTTPS and certificates, Wi-Fi and VPNs, cookies, ports and firewalls.",
    talkAbout: "What does the padlock in the browser actually mean? Is it safe to use café Wi-Fi?",
    theme: "network",
    icon: "🌐",
    difficulty: "specialist",
    ages: "10+",
    lessons: NETWORK_CITY_LESSONS,
  },
  {
    id: "cipher-citadel",
    name: "Cipher Citadel",
    tagline: "Crack codes and build unbreakable locks.",
    summary: "Caesar ciphers, code cracking, binary and encoding, hashes, public-key padlocks, passkeys and end-to-end encryption.",
    talkAbout: "Can you send me a secret message in Caesar code? Should we try passkeys on our accounts?",
    theme: "cipher",
    icon: "🏰",
    difficulty: "specialist",
    ages: "10+",
    lessons: CIPHER_CITADEL_LESSONS,
  },
  {
    id: "trickster-carnival",
    name: "Trickster's Carnival",
    tagline: "Inside the hacker's playbook of mind tricks.",
    summary: "Persuasion levers, spear phishing and business email scams, vishing, physical tricks, account takeovers and OSINT.",
    talkAbout: "What would you do if 'the bank' called and asked for a code? What could a stranger learn from your posts?",
    theme: "carnival",
    icon: "🎪",
    difficulty: "expert",
    ages: "11+",
    lessons: TRICKSTER_CARNIVAL_LESSONS,
  },
  {
    id: "cyber-core",
    name: "Cyber Core",
    tagline: "Run the defense like a real security team.",
    summary: "The CIA triad, access control and least privilege, defense in depth, logs and the SOC, incident response and risk.",
    talkAbout: "If our home network were a castle, what would its layers be?",
    theme: "cyber",
    icon: "💾",
    difficulty: "expert",
    ages: "12+",
    lessons: CYBER_CORE_LESSONS,
  },
  {
    id: "code-fortress",
    name: "Code Fortress",
    tagline: "How apps break, and how to fix them.",
    summary: "How websites work, injection, cross-site scripting, broken access control, secure coding and hacker ethics.",
    talkAbout: "What's the difference between a white-hat and a black-hat hacker? Why does permission matter?",
    theme: "fortress",
    icon: "🧱",
    difficulty: "expert",
    ages: "13+",
    lessons: CODE_FORTRESS_LESSONS,
  },
  {
    id: "hacker-arena",
    name: "Hacker Arena",
    tagline: "Think like an ethical hacker. Capture the flag!",
    summary: "The command line, the pen-test playbook, recon and scanning, password cracking, digital forensics and CTFs.",
    talkAbout: "Want to try a picoCTF challenge together this weekend?",
    theme: "arena",
    icon: "🚩",
    difficulty: "master",
    ages: "13+",
    lessons: HACKER_ARENA_LESSONS,
  },
  {
    id: "future-frontier",
    name: "Future Frontier",
    tagline: "AI, cloud, smart things and the road ahead.",
    summary: "Attacks on AI, AI-powered scams and defenses, cloud security, the Internet of Things, quantum-safe crypto and cyber careers.",
    talkAbout: "Which cyber job sounds most fun to you? How should AI assistants be kept safe?",
    theme: "frontier",
    icon: "🚀",
    difficulty: "master",
    ages: "13+",
    lessons: FUTURE_FRONTIER_LESSONS,
  },
];

/** Every world after the first unlocks when the previous world's boss (its last lesson) is beaten. */
export const WORLDS: World[] = MAP.map((w, i) => {
  if (i === 0) return w;
  const prev = MAP[i - 1];
  return {
    ...w,
    unlockAfter: prev.lessons[prev.lessons.length - 1].id,
    unlockLabel: `Beat the ${prev.name} boss to unlock`,
  };
});
