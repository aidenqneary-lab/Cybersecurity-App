/**
 * World 4: Gadget Garage ("Device defense"). Agent level, ages 8+.
 *
 * Goals: updates fix security holes; name and recognise the main kinds of malware;
 * install apps only from official stores and judge app permissions; lock devices
 * (screen lock, find-my-device, default passwords on smart gadgets); and back up with
 * the 3-2-1 rule, so ransomware or a lost phone isn't a disaster.
 *
 * Sources: NCSC CyberSprinters ("how to protect devices"); CISA Secure Our World
 * ("update software", automatic updates); NCSC/CISA ransomware guidance (backups,
 * don't pay); CYBER.org K-12 standards (Computing Systems + Security strands);
 * Crash Course Computer Science #31–32 on cybersecurity and malware.
 */
import type { Lesson } from "./types";

export const GADGET_GARAGE_LESSONS: Lesson[] = [
  {
    id: "g1",
    title: "Update Power-Up",
    topic: "Software updates",
    kind: "lesson",
    xp: 20,
    cards: [
      {
        emoji: "🕳️",
        heading: "Every app has tiny holes",
        body: "Apps are written by people, and people make mistakes. Some mistakes are **security holes** (called **vulnerabilities**) that attackers can sneak through.",
      },
      {
        emoji: "🩹",
        heading: "Updates patch the holes",
        body: "An **update** (or **patch**) fixes those holes. Skipping updates is like leaving a window open after someone told you the lock is broken.",
        visual: {
          kind: "flow",
          steps: [
            { icon: "🐛", label: "Hole found" },
            { icon: "🛠️", label: "Fix made" },
            { icon: "⬇️", label: "Update sent" },
            { icon: "🛡️", label: "You're safe" },
          ],
        },
      },
      {
        emoji: "🔁",
        heading: "Turn on auto-updates",
        body: "Ask a grown-up to turn on **automatic updates** for your device, apps and games. Then you get the fixes without remembering.",
      },
      {
        emoji: "👴",
        heading: "Old gadgets retire",
        body: "Very old devices stop getting updates (\"**end of support**\"). They still work, but new holes **never get fixed**, so they're riskier to use online.",
        deeper:
          "Attackers study each update to see what it fixed, then target people who haven't installed it yet. That's why the days right after an update is released matter. A \"zero-day\" is a hole attackers use before any fix exists.",
      },
    ],
    quiz: [
      {
        q: "Why do updates matter for security?",
        options: ["They fix security holes attackers could use", "They only add new emojis", "They make passwords unnecessary", "They delete viruses from other people's devices"],
        answer: 0,
        explain: "Updates patch vulnerabilities. New features are a bonus.",
      },
      {
        q: "Your tablet says \"Update available\" in Settings. What should you do?",
        options: ["Tell a grown-up and install it", "Ignore it forever", "Search for a different update online", "Turn off the tablet's Wi-Fi permanently"],
        answer: 0,
        explain: "Updates from your device's own Settings are the real deal. Install them (with a grown-up's OK).",
      },
      {
        q: "A website pop-up says \"Your phone needs an urgent update, download here!\" Is that the same thing?",
        options: ["No. Real updates come from Settings or the official app store", "Yes, any update is good", "Yes, if it says urgent", "Only if it's free"],
        answer: 0,
        explain: "Fake \"updates\" on websites are a common way to spread malware. Use Settings or the official store.",
      },
    ],
  },
  {
    id: "g2",
    title: "Meet the Malware Monsters",
    topic: "Types of malware",
    kind: "lesson",
    xp: 20,
    cards: [
      {
        emoji: "👾",
        heading: "What is malware?",
        body: "**Malware** = **mal**icious soft**ware**: programs made to cause harm, like spying, stealing or breaking things. Let's meet the monsters!",
      },
      {
        emoji: "🦠",
        heading: "The monster lineup",
        body: "Each monster has a different trick. Learn their names so you can spot their moves.",
        visual: {
          kind: "grid",
          items: [
            { icon: "🦠", label: "Virus", desc: "Hides inside files and spreads when they're opened" },
            { icon: "🪱", label: "Worm", desc: "Spreads by itself across networks" },
            { icon: "🐴", label: "Trojan", desc: "Pretends to be something good" },
            { icon: "🔐", label: "Ransomware", desc: "Locks your files and demands money" },
            { icon: "👀", label: "Spyware", desc: "Secretly watches what you do" },
            { icon: "📢", label: "Adware", desc: "Floods you with ads" },
          ],
        },
      },
      {
        emoji: "🐴",
        heading: "The Trojan horse trick",
        body: "In an old story, soldiers hid inside a giant wooden horse \"gift\". A **Trojan** does the same: a \"free game\" or \"cheat\" that hides malware inside.",
      },
      {
        emoji: "🤒",
        heading: "Signs of an infection",
        body: "Watch for: a device suddenly **super slow**, **pop-ups everywhere**, apps you didn't install, a **hot battery** that drains fast, or friends getting weird messages from you. Tell a grown-up!",
        deeper:
          "Other names you'll hear: keyloggers record what you type, botnets are armies of infected devices controlled together, and rootkits hide deep in the system. Antivirus / anti-malware tools (like the one built into most operating systems) look for known monsters and suspicious behaviour.",
      },
    ],
    quiz: [
      {
        type: "match",
        q: "Match each malware monster to its trick.",
        pairs: [
          { left: "Ransomware", right: "Locks files and demands money" },
          { left: "Trojan", right: "Pretends to be something good" },
          { left: "Spyware", right: "Secretly watches what you do" },
          { left: "Worm", right: "Spreads by itself across networks" },
        ],
        explain: "Different monsters, different tricks, but the same defenses: updates, official downloads and backups.",
      },
      {
        q: "A \"free unlimited gems\" app turns out to steal passwords. Which monster is it?",
        options: ["A Trojan", "A worm", "Adware", "A firewall"],
        answer: 0,
        explain: "It pretended to be a gift but hid something harmful, just like the wooden horse.",
      },
      {
        q: "Which could be a sign of malware?",
        options: ["Apps you never installed suddenly appear", "Your device gets an update from Settings", "Your game saves your progress", "Your battery charges overnight"],
        answer: 0,
        explain: "Surprise apps, constant pop-ups and slowdowns can be signs. Tell a grown-up.",
      },
    ],
  },
  {
    id: "g3",
    title: "App Store Smarts",
    topic: "Safe downloads and permissions",
    kind: "lesson",
    xp: 20,
    cards: [
      {
        emoji: "🏪",
        heading: "Official stores only",
        body: "Get apps from **official stores** (the one built into your device or console). They **check** apps for malware. Random websites don't.",
      },
      {
        emoji: "🕵️‍♂️",
        heading: "Check before you install",
        body: "Look at the **developer's name**, **reviews**, and **download count**. Copycat apps use names like \"Minecraft Free Pro Ultra\". When unsure, ask a grown-up.",
      },
      {
        emoji: "🎟️",
        heading: "Permissions: does it need that?",
        body: "Apps ask for **permissions** like your camera, microphone, location or contacts. Ask: **does this app really need it?** A flashlight app doesn't need your contacts!",
        visual: {
          kind: "popup",
          title: "\"Super Flashlight\" would like to:",
          text: "Access your contacts, location and microphone",
          buttons: ["Don't Allow", "Allow"],
        },
      },
      {
        emoji: "🏴‍☠️",
        heading: "Cracked = cracked open",
        body: "\"**Cracked**\" or pirated games (paid games for free) often come with **malware baked in**. The price you pay is your security.",
        deeper:
          "Browser extensions and game mods can also read a lot: some extensions can see every page you visit. Install few, from official galleries, and remove ones you don't use. On phones, \"sideloading\" apps from outside the store skips the store's checks.",
      },
    ],
    quiz: [
      {
        type: "sort",
        q: "Does the app need this permission?",
        bins: ["Makes sense", "Suspicious"],
        items: [
          { text: "A camera app asking for the camera", bin: 0, why: "It needs it to take photos." },
          { text: "A calculator asking for your contacts", bin: 1, why: "Calculators don't need contacts." },
          { text: "A maps app asking for location", bin: 0, why: "Maps need to know where you are." },
          { text: "A flashlight asking for the microphone", bin: 1, why: "A light doesn't need to hear you." },
        ],
        explain: "If the permission doesn't match what the app does, tap \"Don't Allow\" and check with a grown-up.",
      },
      {
        q: "A website offers a paid game for free as a download. What's the risk?",
        options: ["It may contain malware", "None, free is free", "It will run faster", "It comes with a bonus character"],
        answer: 0,
        explain: "Cracked and pirated games are a favourite hiding place for malware.",
      },
      {
        q: "Which app is most likely the real one?",
        options: [
          "From the official developer, with millions of downloads and good reviews",
          "\"Real Game FREE 2 PRO\", from an unknown developer",
          "An app download link in a stranger's message",
          "A file called game_hack_setup.exe from a forum",
        ],
        answer: 0,
        explain: "Check the developer, reviews and downloads in the official store.",
      },
    ],
  },
  {
    id: "gr",
    title: "Recharge Station",
    topic: "Gadget Garage review",
    kind: "review",
    xp: 20,
    cards: [
      {
        emoji: "🔋",
        heading: "Garage tune-up",
        body: "Time to pull those gadget facts back out of storage. Every recall makes your memory **stronger**.",
      },
      {
        emoji: "🩹",
        heading: "Key fact: updates",
        body: "Updates **patch holes**. Turn on **auto-updates**, and only update from **Settings** or the **official store**.",
      },
      {
        emoji: "👾",
        heading: "Key fact: monsters",
        body: "**Virus, worm, Trojan, ransomware, spyware, adware.** Most get in through fake downloads and tricks.",
      },
    ],
    quiz: [
      {
        q: "Which habit blocks the most malware monsters at once?",
        options: [
          "Updating, and installing only from official stores",
          "Using a cool wallpaper",
          "Turning the screen brightness down",
          "Closing apps by swiping them away",
        ],
        answer: 0,
        explain: "Patched devices and trusted downloads shut the two biggest doors malware uses.",
      },
    ],
  },
  {
    id: "g4",
    title: "Lock It Down",
    topic: "Locks and smart gadgets",
    kind: "lesson",
    xp: 20,
    cards: [
      {
        emoji: "📱",
        heading: "Lock your screen",
        body: "Use a **screen lock**: a PIN, passcode, fingerprint or face unlock. If your device gets lost, a lock keeps your messages, photos and accounts **safe**.",
      },
      {
        emoji: "📍",
        heading: "Find my device",
        body: "A grown-up can turn on **Find My Device**. It can show where a lost device is, make it ring, or **wipe** it if it's stolen.",
      },
      {
        emoji: "🏠",
        heading: "Smart gadgets need passwords too",
        body: "Smart speakers, cameras, toys and TVs are computers too (the **Internet of Things**). Many come with **default passwords** like \"admin\". Grown-ups should change them and keep gadgets updated.",
      },
      {
        emoji: "🎥",
        heading: "Cameras and mics",
        body: "Notice the **camera light** and the **mic icon**. Close apps you aren't using, cover the webcam when you're not on a call if you like, and turn **Bluetooth** off when you don't need it.",
        deeper:
          "Default passwords are published online for every model, so attackers try them first. In 2016 the Mirai botnet took over hundreds of thousands of cameras and routers that still used factory passwords, then used them to knock big websites offline.",
      },
    ],
    quiz: [
      {
        q: "Why should a phone have a screen lock?",
        options: ["If it's lost, strangers can't get into your stuff", "To make the battery last longer", "So apps update faster", "Screen locks aren't useful"],
        answer: 0,
        explain: "A lock protects your messages, photos and logged-in accounts.",
      },
      {
        q: "A new smart camera's password is \"admin\". What should happen?",
        options: ["A grown-up changes it to a strong, unique password", "Leave it, it's easy to remember", "Tell your friends the password", "Write it on the camera"],
        answer: 0,
        explain: "Default passwords are public. Attackers try them first.",
      },
      {
        type: "sort",
        q: "Locked down or left open?",
        bins: ["Locked down", "Left open"],
        items: [
          { text: "Phone with a 6-digit PIN", bin: 0, why: "A screen lock protects it if lost." },
          { text: "Router still using its factory password", bin: 1, why: "Factory passwords are published online." },
          { text: "Find My Device turned on", bin: 0, why: "Lets you locate or wipe a lost device." },
          { text: "Tablet left unlocked at the park", bin: 1, why: "Anyone could pick it up and use your accounts." },
        ],
        explain: "Locks, unique passwords and Find My Device keep gadgets safe.",
      },
    ],
  },
  {
    id: "g5",
    title: "Backup Bunker",
    topic: "Backups and recovery",
    kind: "lesson",
    xp: 20,
    cards: [
      {
        emoji: "💾",
        heading: "What's a backup?",
        body: "A **backup** is a **copy** of your important stuff (photos, schoolwork, game saves) kept somewhere else. If something breaks or gets locked, you still have it.",
      },
      {
        emoji: "3️⃣",
        heading: "The 3-2-1 rule",
        body: "Keep **3** copies of important files, on **2** different kinds of storage, with **1** copy somewhere else (like the cloud or another house).",
        visual: {
          kind: "grid",
          items: [
            { icon: "3️⃣", label: "3 copies", desc: "The original plus two backups" },
            { icon: "2️⃣", label: "2 kinds", desc: "e.g. laptop + external drive" },
            { icon: "1️⃣", label: "1 away", desc: "e.g. cloud backup" },
          ],
        },
      },
      {
        emoji: "🔐",
        heading: "Beat ransomware",
        body: "**Ransomware** locks files and says \"pay to get them back\". With a backup, you can **restore** your files instead. Experts say **don't pay**: it doesn't always work, and it funds more attacks.",
      },
      {
        emoji: "🚑",
        heading: "If something seems infected",
        body: "**Stop**, don't type passwords, **disconnect from Wi-Fi**, and **tell a grown-up**. They can run a security scan, restore from a backup, and change passwords from a clean device.",
        deeper:
          "Good backups are automatic, tested (try restoring one file sometimes), and at least one copy is offline or protected so ransomware can't encrypt the backup too.",
      },
    ],
    quiz: [
      {
        q: "What does the 3-2-1 backup rule mean?",
        options: [
          "3 copies, on 2 kinds of storage, with 1 kept somewhere else",
          "Back up 3 times a day for 2 days, then stop",
          "3 passwords, 2 devices, 1 account",
          "Delete 3 files, keep 2, share 1",
        ],
        answer: 0,
        explain: "Several copies in different places means one disaster can't wipe them all out.",
      },
      {
        q: "Ransomware locks your family laptop, but you have a backup. What's the best plan?",
        options: ["Tell a grown-up, clean the laptop, and restore from the backup", "Pay the ransom right away", "Keep using the laptop as normal", "Email the attackers to ask nicely"],
        answer: 0,
        explain: "Backups let you recover without paying criminals.",
      },
      {
        type: "order",
        q: "Your device is acting strangely and you think it's infected. Put the steps in order.",
        steps: ["Stop and don't type any passwords", "Disconnect from Wi-Fi", "Tell a grown-up", "Scan, clean, and restore from a backup"],
        explain: "Stop the damage, cut the connection, get help, then recover.",
      },
    ],
  },
  {
    id: "gb",
    title: "Boss: The Bug Brigade",
    topic: "Gadget Garage review",
    kind: "boss",
    xp: 60,
    cards: [
      {
        emoji: "🐛",
        heading: "The Bug Brigade is invading!",
        body: "A swarm of malware monsters is crawling through the Garage, looking for **unpatched**, **unlocked** and **un-backed-up** gadgets. Lock everything down!",
      },
    ],
    quiz: [
      {
        q: "A video comment says \"Download this mod for unlimited coins!\" with a link. What monster might be inside?",
        options: ["A Trojan hiding malware", "A helpful update", "A screen lock", "Nothing, mods are always safe"],
        answer: 0,
        explain: "\"Free stuff\" downloads are a Trojan's favourite disguise.",
      },
      {
        type: "sort",
        q: "Strong defense or weak spot?",
        bins: ["Strong defense", "Weak spot"],
        items: [
          { text: "Automatic updates turned on", bin: 0, why: "Holes get patched quickly." },
          { text: "A game console that hasn't updated in 2 years", bin: 1, why: "Unpatched holes stay open." },
          { text: "Backups in the cloud and on a drive", bin: 0, why: "That's the 3-2-1 idea." },
          { text: "An app that wants your contacts for no reason", bin: 1, why: "Over-asking permissions is suspicious." },
          { text: "Installing from the official store", bin: 0, why: "Stores check for malware." },
        ],
        explain: "Patch, lock, back up, and only install trusted apps.",
      },
      {
        q: "Why do experts advise against paying ransomware attackers?",
        options: [
          "Paying may not get your files back and funds more attacks",
          "Because ransomware is always fake",
          "Because it's cheaper to buy a new device",
          "Because backups don't work",
        ],
        answer: 0,
        explain: "Criminals don't keep promises. Backups are the real escape plan.",
      },
      {
        q: "Your friend's smart speaker uses the password it came with. What's the risk?",
        options: [
          "Default passwords are public, so attackers can take it over",
          "None, the factory picked a good one",
          "It will play music too loudly",
          "It uses more electricity",
        ],
        answer: 0,
        explain: "Change default passwords on every gadget. Attackers try them first.",
      },
    ],
  },
];
