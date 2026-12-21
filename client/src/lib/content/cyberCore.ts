/**
 * World 9: Cyber Core ("Run the defense"). Expert, ages 12+.
 *
 * Goals: the CIA triad; authentication vs authorization, factors, least privilege;
 * defense in depth and zero trust; logs, alerts, SIEM and the SOC; incident response
 * mapped to NIST CSF 2.0 and SP 800-61r3; and risk (likelihood × impact) with the
 * four treatments.
 *
 * Sources: NSA GenCyber First Principles (e.g. least privilege, layering, domain
 * separation); NIST CSF 2.0 (Govern, Identify, Protect, Detect, Respond, Recover);
 * NIST SP 800-61 Rev. 3 (April 2025); CISA zero-trust and MFA guidance; CompTIA
 * Security+ SY0-701 Domains 1 and 4 (general concepts, security operations); Crash
 * Course Computer Science #31.
 */
import type { Lesson } from "./types";

export const CYBER_CORE_LESSONS: Lesson[] = [
  {
    id: "c1",
    title: "The CIA Triad",
    topic: "Confidentiality, integrity, availability",
    kind: "lesson",
    xp: 30,
    cards: [
      {
        emoji: "🔺",
        heading: "Security's three goals",
        body: "Defenders protect three things, known as the **CIA triad** (nothing to do with spies!): **Confidentiality**, **Integrity** and **Availability**.",
        visual: {
          kind: "grid",
          items: [
            { icon: "🤫", label: "Confidentiality", desc: "Only the right people can see it" },
            { icon: "✅", label: "Integrity", desc: "Nobody changed it without permission" },
            { icon: "⚡", label: "Availability", desc: "It works when you need it" },
          ],
        },
      },
      {
        emoji: "🤫",
        heading: "Confidentiality & integrity",
        body: "A leaked report card breaks **confidentiality**. Someone secretly changing your grade from B to F breaks **integrity**. Encryption protects the first; hashes and signatures protect the second.",
      },
      {
        emoji: "⚡",
        heading: "Availability",
        body: "If the school website crashes during exam sign-ups, **availability** is broken. A **DDoS** attack floods a site with fake traffic to knock it offline.",
      },
      {
        emoji: "🧨",
        heading: "Attacks hit the triad",
        body: "Every attack breaks at least one goal. **Ransomware** can hit **all three**: it locks files (availability), may change them (integrity), and often steals copies (confidentiality).",
        deeper:
          "Security teams often add more goals: authenticity (it really came from who it says), non-repudiation (you can't deny you sent it, thanks to signatures) and privacy. Trade-offs are real: more locks can hurt availability, so good security balances all three.",
      },
    ],
    quiz: [
      {
        type: "match",
        q: "Which part of the triad was broken?",
        pairs: [
          { left: "Medical records leaked online", right: "Confidentiality" },
          { left: "Bank balance changed by an attacker", right: "Integrity" },
          { left: "Game servers knocked offline by a flood", right: "Availability" },
        ],
        explain: "Leaks = confidentiality, tampering = integrity, outages = availability.",
      },
      {
        q: "What does a DDoS attack mainly target?",
        options: ["Availability", "Confidentiality", "Integrity", "Passwords"],
        answer: 0,
        explain: "Flooding a service with traffic stops real users reaching it.",
      },
      {
        q: "Which tool mainly protects integrity?",
        options: ["Hashes and digital signatures", "Bigger screens", "Faster Wi-Fi", "Cookie banners"],
        answer: 0,
        explain: "If data changes, its hash or signature won't match, so tampering is detected.",
      },
    ],
  },
  {
    id: "c2",
    title: "Who Gets the Keys?",
    topic: "Authentication, authorization and least privilege",
    kind: "lesson",
    xp: 30,
    cards: [
      {
        emoji: "🪪",
        heading: "AuthN vs AuthZ",
        body: "**Authentication** asks \"**who are you?**\" (logging in). **Authorization** asks \"**what are you allowed to do?**\" (permissions). A student and a teacher both log in, but only teachers can edit grades.",
      },
      {
        emoji: "🧩",
        heading: "Three kinds of factors",
        body: "Something you **know** (password), something you **have** (phone, security key), something you **are** (fingerprint, face). **MFA** combines two or more **different kinds**.",
        visual: {
          kind: "grid",
          items: [
            { icon: "🧠", label: "Know", desc: "Password, PIN" },
            { icon: "📱", label: "Have", desc: "Phone, security key" },
            { icon: "🫆", label: "Are", desc: "Fingerprint, face" },
          ],
        },
      },
      {
        emoji: "🤏",
        heading: "Least privilege",
        body: "Give every person and program the **smallest** set of permissions they need, and **no more**. If an account gets hacked, the damage stays small.",
      },
      {
        emoji: "👑",
        heading: "Admin accounts are crown jewels",
        body: "**Admin** accounts can change anything. Use them only when needed, protect them with the strongest MFA, and use a normal account for everyday stuff.",
        deeper:
          "Role-based access control (RBAC) gives permissions to roles (\"teacher\", \"student\") instead of individuals. Separation of duties means no single person can do a risky thing alone, like creating and approving a payment. Access reviews remove permissions people no longer need (\"privilege creep\").",
      },
    ],
    quiz: [
      {
        type: "sort",
        q: "Authentication or authorization?",
        bins: ["Authentication (who?)", "Authorization (what?)"],
        neutral: true,
        items: [
          { text: "Typing your password", bin: 0, why: "Proving who you are." },
          { text: "Only teachers can edit grades", bin: 1, why: "Deciding what you're allowed to do." },
          { text: "Scanning your fingerprint", bin: 0, why: "Proving who you are." },
          { text: "Guests can view but not delete files", bin: 1, why: "A permission rule." },
        ],
        explain: "AuthN proves identity; AuthZ decides permissions.",
      },
      {
        q: "Which pair is true multi-factor authentication?",
        options: ["Password + fingerprint", "Password + PIN", "Two different passwords", "Username + password"],
        answer: 0,
        explain: "Password and PIN are both \"know\". MFA needs different kinds, like know + are.",
      },
      {
        q: "A new intern needs to read the team calendar. What does least privilege say?",
        options: ["Give read-only access to the calendar only", "Give full admin access to be safe", "Share the boss's password", "Give access to everything for a week"],
        answer: 0,
        explain: "Only what's needed. If the intern's account is phished, little is exposed.",
      },
    ],
  },
  {
    id: "c3",
    title: "Defense in Depth",
    topic: "Layered security and zero trust",
    kind: "lesson",
    xp: 30,
    cards: [
      {
        emoji: "🏰",
        heading: "Castle thinking",
        body: "Castles had a **moat**, **walls**, **gates**, **guards** and a **keep**. If one layer failed, the next held. **Defense in depth** means stacking many security layers.",
        visual: {
          kind: "layers",
          items: [
            { icon: "🧑‍🏫", label: "Training" },
            { icon: "🧱", label: "Firewall" },
            { icon: "🔑", label: "MFA" },
            { icon: "🛡️", label: "Anti-malware" },
            { icon: "🔒", label: "Encryption" },
          ],
          core: { icon: "💎", label: "Data" },
        },
      },
      {
        emoji: "🧀",
        heading: "The Swiss cheese model",
        body: "Every layer has **holes** (no defense is perfect). Stack enough slices and the holes rarely line up, so attacks get **stopped somewhere**.",
      },
      {
        emoji: "🙅",
        heading: "Zero trust",
        body: "Old networks trusted anything **inside** the walls. **Zero trust** says: **never trust, always verify**. Every user, device and request is checked, every time, wherever it comes from.",
      },
      {
        emoji: "🧰",
        heading: "Three kinds of controls",
        body: "**Technical** (firewalls, MFA, encryption), **physical** (locks, badges, cameras) and **administrative** (policies, training, background checks). Strong defense uses all three.",
        deeper:
          "Zero-trust architectures use strong identity, device health checks, micro-segmentation (splitting networks so attackers can't roam), and continuous monitoring. Controls are also grouped by purpose: preventive (stop it), detective (notice it), corrective (fix it) and deterrent (discourage it).",
      },
    ],
    quiz: [
      {
        q: "What is defense in depth?",
        options: ["Using many layers so one failure doesn't mean a breach", "Hiding servers underground", "Using one really strong password", "Defending only the deepest folder"],
        answer: 0,
        explain: "Layers back each other up because every single layer has holes.",
      },
      {
        q: "What's the motto of zero trust?",
        options: ["Never trust, always verify", "Trust everyone inside the office", "Trust but never check", "Zero passwords needed"],
        answer: 0,
        explain: "Being \"inside the network\" no longer earns automatic trust.",
      },
      {
        type: "sort",
        q: "Technical or physical control?",
        bins: ["Technical", "Physical"],
        neutral: true,
        items: [
          { text: "Firewall", bin: 0, why: "Software/hardware filtering traffic." },
          { text: "Badge-only doors", bin: 1, why: "Controls who enters a space." },
          { text: "Encryption", bin: 0, why: "A technical protection for data." },
          { text: "Locked server room", bin: 1, why: "A physical barrier." },
        ],
        explain: "And don't forget administrative controls: policies and training!",
      },
    ],
  },
  {
    id: "cr",
    title: "Recharge Station",
    topic: "Cyber Core review",
    kind: "review",
    xp: 30,
    cards: [
      {
        emoji: "🔋",
        heading: "Core recharge",
        body: "Defenders train constantly. Recall these and lock them into long-term memory.",
      },
      {
        emoji: "🔺",
        heading: "Key fact: CIA",
        body: "**Confidentiality** (secret), **Integrity** (unchanged), **Availability** (working).",
      },
      {
        emoji: "🏰",
        heading: "Key fact: layers",
        body: "**Least privilege**, **MFA** (know/have/are), **defense in depth** and **zero trust**.",
      },
    ],
    quiz: [
      {
        q: "An attacker steals one employee's password but still can't reach the payroll database. Which ideas probably helped?",
        options: ["MFA and least privilege", "A bigger monitor", "Turning off updates", "Sharing admin accounts"],
        answer: 0,
        explain: "MFA blocks the stolen password, and least privilege limits what one account can reach.",
      },
    ],
  },
  {
    id: "c4",
    title: "Watchtower: Logs & the SOC",
    topic: "Monitoring and detection",
    kind: "lesson",
    xp: 35,
    cards: [
      {
        emoji: "📜",
        heading: "Logs are the security camera",
        body: "Computers write **logs**: records of logins, file access, errors and network connections. When something goes wrong, logs show **what happened** and **when**.",
        visual: {
          kind: "terminal",
          title: "auth.log",
          lines: [
            "09:14:02  LOGIN OK    user=maya   ip=10.0.0.21",
            "02:11:40  LOGIN FAIL  user=admin  ip=185.22.4.9",
            "02:11:41  LOGIN FAIL  user=admin  ip=185.22.4.9",
            "02:11:41  LOGIN FAIL  user=admin  ip=185.22.4.9",
            "# 3 failures in 2 seconds at 2am... suspicious!",
          ],
        },
      },
      {
        emoji: "🚨",
        heading: "Alerts and the SIEM",
        body: "There are **millions** of log lines. A **SIEM** (Security Information and Event Management) gathers them and raises **alerts** for patterns like hundreds of failed logins.",
      },
      {
        emoji: "🧑‍💻",
        heading: "The SOC",
        body: "A **Security Operations Center** (SOC) is the team that watches alerts 24/7, **investigates**, and responds. SOC analyst is a classic first cyber job!",
      },
      {
        emoji: "🎯",
        heading: "True or false alarm?",
        body: "Not every alert is an attack. A **false positive** is an alarm with no real threat. A **false negative** is a real attack that **wasn't** noticed, the scarier kind. Analysts tune rules to balance them.",
        deeper:
          "Indicators of compromise (IoCs) are clues an attack happened: known-bad IPs, file hashes, odd process names. EDR (endpoint detection and response) tools watch behaviour on each device. OWASP lists \"Security Logging & Alerting Failures\" in its Top 10, because attacks that aren't logged can't be investigated.",
      },
    ],
    quiz: [
      {
        q: "In the log above, what looks suspicious?",
        options: [
          "Repeated failed admin logins at 2 a.m. from an unknown IP",
          "Maya logging in at 9 a.m.",
          "The log having timestamps",
          "Nothing, it's all normal",
        ],
        answer: 0,
        explain: "Rapid failed logins to \"admin\" at night look like a password-guessing attack.",
      },
      {
        type: "match",
        q: "Match the term to its meaning.",
        pairs: [
          { left: "SIEM", right: "Collects logs and raises alerts" },
          { left: "SOC", right: "Team that watches and responds" },
          { left: "False positive", right: "An alarm with no real threat" },
          { left: "False negative", right: "A real attack nobody noticed" },
        ],
        explain: "These words come up in every security team.",
      },
      {
        q: "Why is a false negative usually worse than a false positive?",
        options: ["A real attack goes unnoticed", "It wastes paper", "It makes logs longer", "It's always the same"],
        answer: 0,
        explain: "False alarms cost time; missed attacks cost data.",
      },
    ],
  },
  {
    id: "c5",
    title: "Incident Response",
    topic: "Handling an attack, step by step",
    kind: "lesson",
    xp: 35,
    cards: [
      {
        emoji: "🚒",
        heading: "When the alarm is real",
        body: "An **incident** is a security event that causes or threatens harm. Like firefighters, defenders follow a **plan** practised in advance, so nobody panics.",
      },
      {
        emoji: "🔁",
        heading: "The response steps",
        body: "**Prepare** → **Detect & analyze** → **Contain** → **Eradicate** → **Recover** → **Lessons learned**. Then improve and prepare again.",
        visual: {
          kind: "flow",
          steps: [
            { icon: "📋", label: "Prepare" },
            { icon: "🔎", label: "Detect & analyze" },
            { icon: "🧯", label: "Contain" },
            { icon: "🧹", label: "Eradicate" },
            { icon: "🔄", label: "Recover" },
            { icon: "📝", label: "Lessons learned" },
          ],
        },
      },
      {
        emoji: "🧭",
        heading: "The big-picture framework",
        body: "NIST's **Cybersecurity Framework 2.0** groups all security work into six functions: **Govern, Identify, Protect, Detect, Respond, Recover**. Incident response lives mostly in the last three.",
        visual: {
          kind: "grid",
          items: [
            { icon: "🏛️", label: "Govern", desc: "Set strategy and rules" },
            { icon: "🗂️", label: "Identify", desc: "Know your assets and risks" },
            { icon: "🛡️", label: "Protect", desc: "Put safeguards in place" },
            { icon: "🔎", label: "Detect", desc: "Spot attacks" },
            { icon: "🚒", label: "Respond", desc: "Act on incidents" },
            { icon: "🔄", label: "Recover", desc: "Restore and improve" },
          ],
        },
      },
      {
        emoji: "🧯",
        heading: "Contain first",
        body: "Stop it **spreading** before cleaning up: isolate infected machines, disable stolen accounts, block bad IPs. And **preserve evidence**: don't just wipe everything straight away.",
        deeper:
          "NIST SP 800-61 Revision 3 (April 2025) maps incident response onto CSF 2.0: Govern, Identify and Protect are preparation, Detect/Respond/Recover are the response itself, and lessons learned feed improvement everywhere. Good plans include who to call (legal, leadership, police), how to communicate, and when regulators or customers must be told.",
      },
    ],
    quiz: [
      {
        type: "order",
        q: "Put the incident response steps in order.",
        steps: ["Prepare", "Detect & analyze", "Contain", "Eradicate", "Recover", "Lessons learned"],
        explain: "Prepare, spot, stop the spread, remove it, restore, then improve.",
      },
      {
        q: "Ransomware is spreading across a school network. What's the first response step?",
        options: [
          "Contain it: isolate infected computers from the network",
          "Pay the ransom immediately",
          "Wipe every computer without saving evidence",
          "Wait to see if it stops",
        ],
        answer: 0,
        explain: "Containment stops the damage growing. Then eradicate and recover from backups.",
      },
      {
        type: "match",
        q: "Match each CSF 2.0 function to an example.",
        pairs: [
          { left: "Identify", right: "Listing every laptop the school owns" },
          { left: "Protect", right: "Turning on MFA for staff" },
          { left: "Detect", right: "An alert for strange logins" },
          { left: "Recover", right: "Restoring files from backups" },
        ],
        explain: "CSF 2.0 covers security from planning through recovery, with Govern over everything.",
      },
    ],
  },
  {
    id: "c6",
    title: "Risk & Threat Modeling",
    topic: "Thinking like a security planner",
    kind: "lesson",
    xp: 35,
    cards: [
      {
        emoji: "⚖️",
        heading: "Risk = likelihood × impact",
        body: "You can't protect everything equally. **Risk** combines **how likely** something is with **how bad** it would be. High likelihood and high impact gets fixed **first**.",
        visual: {
          kind: "meter",
          title: "Which risk first?",
          rows: [
            { label: "Staff phished (likely, bad)", value: 95, note: "Fix first" },
            { label: "Laptop stolen (possible, medium)", value: 55, note: "Plan for it" },
            { label: "Meteor hits server (rare, bad)", value: 10, note: "Accept / insure" },
          ],
        },
      },
      {
        emoji: "🧩",
        heading: "Assets, threats, vulnerabilities",
        body: "An **asset** is something valuable (data, devices). A **threat** is something that could harm it (an attacker, a flood). A **vulnerability** is a weakness the threat could use (an unpatched server).",
      },
      {
        emoji: "🎚️",
        heading: "Four ways to handle a risk",
        body: "**Reduce** it (add controls), **transfer** it (insurance, a vendor), **avoid** it (stop the risky activity), or **accept** it (if it's small).",
      },
      {
        emoji: "🗺️",
        heading: "Threat modeling",
        body: "Before building something, ask: **What are we building? What could go wrong? What will we do about it? Did we do a good job?** Finding problems on paper is cheaper than after a breach.",
        deeper:
          "Microsoft's STRIDE model lists threat types: Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege. Each maps to a security goal (authentication, integrity, non-repudiation, confidentiality, availability, authorization). The four questions come from Adam Shostack's threat modeling work.",
      },
    ],
    quiz: [
      {
        type: "match",
        q: "Match each word to the example.",
        pairs: [
          { left: "Asset", right: "Student records database" },
          { left: "Threat", right: "A criminal group" },
          { left: "Vulnerability", right: "An unpatched web server" },
        ],
        explain: "Threats exploit vulnerabilities to harm assets.",
      },
      {
        q: "A company buys cyber insurance. Which risk treatment is that?",
        options: ["Transfer", "Avoid", "Accept", "Reduce"],
        answer: 0,
        explain: "Insurance moves (transfers) some of the financial impact to someone else.",
      },
      {
        q: "Which risk should a small school fix first?",
        options: [
          "Staff clicking phishing emails, which is likely and harmful",
          "A meteor hitting the server room",
          "The lunch menu website having an old font",
          "Squirrels chewing a backup cable",
        ],
        answer: 0,
        explain: "Highest likelihood × highest impact goes first. Phishing is both common and damaging.",
      },
    ],
  },
  {
    id: "cb",
    title: "Boss: System Breach",
    topic: "Cyber Core review",
    kind: "boss",
    xp: 100,
    cards: [
      {
        emoji: "🚨",
        heading: "BREACH ALERT in the Core!",
        body: "**Nullbyte** has slipped inside. You're the SOC lead now. Read the logs, contain the damage, and get the Core **back online**!",
        visual: {
          kind: "terminal",
          title: "SIEM alert",
          lines: ["ALERT  high  Mass file renames on FILESRV-02", "ALERT  high  Note \"HOW_TO_DECRYPT.txt\" created", "ALERT  med   admin login from new country"],
        },
      },
    ],
    quiz: [
      {
        q: "Files are being renamed and a \"HOW_TO_DECRYPT\" note appeared. What's happening?",
        options: ["A ransomware attack", "A normal software update", "A DNS lookup", "A backup running"],
        answer: 0,
        explain: "Mass renames plus a ransom note are classic ransomware signs.",
      },
      {
        type: "order",
        q: "Respond to Nullbyte! Put your next moves in order.",
        steps: [
          "Isolate FILESRV-02 from the network",
          "Disable the suspicious admin account",
          "Remove the malware and fix how it got in",
          "Restore files from clean backups",
          "Write up lessons learned",
        ],
        explain: "Contain, eradicate, recover, improve. The incident response cycle in action.",
      },
      {
        q: "The attacker got in with a stolen admin password. Which two controls would most likely have stopped it?",
        options: ["Phishing-resistant MFA and least privilege", "A faster server and more RAM", "Longer log files", "Turning off the firewall"],
        answer: 0,
        explain: "MFA blocks stolen passwords; least privilege limits what any one account can wreck.",
      },
      {
        q: "Ransomware encrypted files AND the attackers stole copies. Which parts of the CIA triad were hit?",
        options: ["Availability and confidentiality", "Only availability", "Only integrity", "None"],
        answer: 0,
        explain: "Locked files hurt availability; stolen copies hurt confidentiality.",
      },
    ],
  },
];
