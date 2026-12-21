/**
 * World 11: Hacker Arena ("Think like an ethical hacker"). Master, ages 13+.
 *
 * Goals: Linux command-line basics and file permissions; the penetration-test
 * lifecycle (scope and rules of engagement first) and the Cyber Kill Chain / MITRE
 * ATT&CK; reconnaissance and scanning, CVEs and CVSS; how password hashes get
 * cracked and why salting, slow hashes and length defeat it; digital forensics
 * (chain of custody, metadata, file signatures, timelines); and CTF skills.
 *
 * Everything here is framed as practice on systems you own or are authorised to
 * test. Sources: TryHackMe Pre Security (Linux fundamentals, networking); picoCTF
 * categories (general skills, crypto, web, forensics, reverse engineering); NIST SP
 * 800-115 (technical security testing); Lockheed Martin Cyber Kill Chain; MITRE
 * ATT&CK; NIST SP 800-63B-4 on password storage; CompTIA Security+ SY0-701.
 */
import type { Lesson } from "./types";

export const HACKER_ARENA_LESSONS: Lesson[] = [
  {
    id: "a1",
    title: "The Command Line",
    topic: "Linux basics and permissions",
    kind: "lesson",
    xp: 40,
    cards: [
      {
        emoji: "⌨️",
        heading: "Talking to computers directly",
        body: "Hackers and defenders use the **terminal**: you type **commands** instead of clicking. Most servers run **Linux**, so its commands are a security superpower.",
      },
      {
        emoji: "🧭",
        heading: "Your first commands",
        body: "**pwd** shows where you are, **ls** lists files, **cd** moves folders, **cat** prints a file, **whoami** shows your user.",
        visual: {
          kind: "terminal",
          title: "agent@arena:~",
          lines: ["$ whoami", "agent", "$ pwd", "/home/agent", "$ ls", "notes.txt  missions/  flag.txt", "$ cat flag.txt", "CTF{you_can_read_files}"],
        },
      },
      {
        emoji: "🔐",
        heading: "File permissions",
        body: "Every file has permissions for its **owner**, the **group**, and **others**: **r**ead, **w**rite and e**x**ecute. **-rw-r-----** means the owner can read and write, the group can read, and others get nothing.",
        visual: {
          kind: "url",
          parts: [
            { text: "-", label: "file type", tone: "info" },
            { text: "rw-", label: "owner", tone: "good" },
            { text: "r--", label: "group", tone: "info" },
            { text: "---", label: "others", tone: "bad" },
          ],
          caption: "-rw-r-----  secrets.txt",
        },
      },
      {
        emoji: "🦸",
        heading: "Root and sudo",
        body: "**root** is Linux's all-powerful admin. **sudo** runs one command with admin power. Attackers try to \"**escalate privileges**\" to root, so defenders keep sudo access **tiny** (least privilege again!).",
        deeper:
          "Other everyday tools: grep (search text), find (search files), chmod (change permissions), ps (list processes), and man (read the manual for any command). Permissions also have number form: chmod 640 = rw-r-----. Practise on your own machine, a virtual machine, or free browser labs.",
      },
    ],
    quiz: [
      {
        type: "match",
        q: "Match the command to what it does.",
        pairs: [
          { left: "ls", right: "List files" },
          { left: "cd", right: "Change folder" },
          { left: "cat", right: "Print a file's contents" },
          { left: "whoami", right: "Show your username" },
        ],
        explain: "These four will get you through your first CTF challenges.",
      },
      {
        q: "A file shows -rwx------. Who can read it?",
        options: ["Only the owner", "Everyone", "Only the group", "Nobody"],
        answer: 0,
        explain: "rwx for the owner, then --- for group and --- for others.",
      },
      {
        q: "Why should few accounts have sudo access?",
        options: [
          "Least privilege: a hacked account can't take over the whole system",
          "sudo makes computers slow",
          "sudo deletes files",
          "It's a type of malware",
        ],
        answer: 0,
        explain: "Admin power is exactly what attackers want. Give it to as few as possible.",
      },
    ],
  },
  {
    id: "a2",
    title: "The Pen Test Playbook",
    topic: "Penetration testing and attack frameworks",
    kind: "lesson",
    xp: 40,
    cards: [
      {
        emoji: "📝",
        heading: "Rules of engagement first",
        body: "A **penetration test** is a hired, **legal** attack to find weaknesses before criminals do. It starts with a signed agreement: **scope** (what's allowed), **timing**, and **who to call** if something breaks.",
      },
      {
        emoji: "🧗",
        heading: "The phases",
        body: "Plan → **Recon** → **Scan** → **Exploit** → **Post-exploit** (see how far access goes) → **Report**. The report is the real product: it tells the client how to **fix** everything.",
        visual: {
          kind: "flow",
          steps: [
            { icon: "📝", label: "Plan & scope" },
            { icon: "🔭", label: "Recon" },
            { icon: "📡", label: "Scan" },
            { icon: "🗝️", label: "Exploit" },
            { icon: "🧗", label: "Post-exploit" },
            { icon: "📊", label: "Report" },
          ],
        },
      },
      {
        emoji: "⛓️",
        heading: "The Cyber Kill Chain",
        body: "Defenders map real attacks as a **chain**: recon, weaponize, deliver, exploit, install, command & control, act on objectives. **Break any link** and the attack fails.",
      },
      {
        emoji: "🗺️",
        heading: "MITRE ATT&CK",
        body: "**MITRE ATT&CK** is a giant, free map of real attacker **tactics** (goals, like \"initial access\") and **techniques** (methods, like \"phishing\"). Red and blue teams use it as a shared language.",
        deeper:
          "Red teams emulate attackers; blue teams defend; purple teams combine them to improve detection. Pen tests can be black-box (no inside info), white-box (full info) or grey-box. Testers avoid damaging systems, protect any data they touch, and stop immediately if they find something out of scope.",
      },
    ],
    quiz: [
      {
        type: "order",
        q: "Put the pen-test phases in order.",
        steps: ["Plan & agree scope", "Reconnaissance", "Scanning", "Exploitation", "Reporting"],
        explain: "Permission and scope always come first; the fix-it report comes last.",
      },
      {
        q: "What turns hacking into a legal penetration test?",
        options: ["Written permission with an agreed scope", "Using expensive tools", "Doing it at night", "Telling a friend first"],
        answer: 0,
        explain: "Authorisation and scope are what separate a pen test from a crime.",
      },
      {
        q: "What's the key idea of the Cyber Kill Chain for defenders?",
        options: ["Break any link and the attack fails", "Attacks are unstoppable", "Only the last step matters", "Chains make good passwords"],
        answer: 0,
        explain: "Defenders try to stop attacks as early in the chain as possible.",
      },
    ],
  },
  {
    id: "a3",
    title: "Recon & Scanning",
    topic: "Ports, services and vulnerabilities",
    kind: "lesson",
    xp: 40,
    cards: [
      {
        emoji: "🔭",
        heading: "Passive vs active recon",
        body: "**Passive recon** gathers public info without touching the target (OSINT, DNS records). **Active recon** interacts with it, like **scanning** for open ports. Active scans need **permission**.",
      },
      {
        emoji: "📡",
        heading: "Port scanning",
        body: "A port scanner like **nmap** knocks on each \"door\" (port) and reports which are **open** and what **service** answers. Every open door is something to secure or close.",
        visual: {
          kind: "terminal",
          title: "Scanning your own lab VM",
          lines: [
            "$ nmap 192.168.56.10",
            "PORT    STATE  SERVICE",
            "22/tcp  open   ssh",
            "80/tcp  open   http",
            "3306/tcp open  mysql",
            "# Should the database really be reachable from outside?",
          ],
        },
      },
      {
        emoji: "🏷️",
        heading: "Versions reveal weaknesses",
        body: "Scanners often learn **software versions**. Old versions may have **known vulnerabilities**, each tracked with a **CVE** number, like CVE-2021-44228 (Log4Shell).",
      },
      {
        emoji: "🌡️",
        heading: "How bad is it? CVSS",
        body: "**CVSS** scores vulnerabilities from **0 to 10**. Critical (9–10) means patch **now**. Defenders scan their own networks regularly so they find holes **first**.",
        visual: {
          kind: "meter",
          title: "CVSS severity",
          rows: [
            { label: "Critical", value: 100, note: "9.0–10.0" },
            { label: "High", value: 80, note: "7.0–8.9" },
            { label: "Medium", value: 55, note: "4.0–6.9" },
            { label: "Low", value: 25, note: "0.1–3.9" },
          ],
        },
        deeper:
          "CISA's Known Exploited Vulnerabilities (KEV) catalog lists CVEs attackers are actually using, which is often a better patching priority than score alone. Vulnerability scanners (like OpenVAS or Nessus) check for thousands of known issues; pen testers then verify which ones are truly exploitable.",
      },
    ],
    quiz: [
      {
        q: "Which is passive reconnaissance?",
        options: ["Reading public DNS records and websites", "Port-scanning the target", "Trying passwords on the login page", "Sending exploit code"],
        answer: 0,
        explain: "Passive recon never touches the target directly.",
      },
      {
        q: "A scan of your lab shows the database port 3306 open to everyone. What should a defender do?",
        options: ["Close it or restrict it to only the servers that need it", "Nothing, open is good", "Open more ports", "Rename the database"],
        answer: 0,
        explain: "Reduce the attack surface: only expose what's necessary.",
      },
      {
        type: "match",
        q: "Match the term to its meaning.",
        pairs: [
          { left: "CVE", right: "ID number for a known vulnerability" },
          { left: "CVSS", right: "Severity score from 0 to 10" },
          { left: "Open port", right: "A service accepting connections" },
        ],
        explain: "CVE says which hole; CVSS says how bad.",
      },
    ],
  },
  {
    id: "ar",
    title: "Recharge Station",
    topic: "Hacker Arena review",
    kind: "review",
    xp: 40,
    cards: [
      {
        emoji: "🔋",
        heading: "Arena recharge",
        body: "Real pros revise constantly. Let's lock in the commands and the playbook.",
      },
      {
        emoji: "⌨️",
        heading: "Key fact: commands",
        body: "**ls, cd, cat, pwd, whoami, sudo.** Permissions: **r**ead **w**rite e**x**ecute for owner / group / others.",
      },
      {
        emoji: "📝",
        heading: "Key fact: permission",
        body: "**Scope and written permission first.** Recon → scan → exploit → **report**.",
      },
    ],
    quiz: [
      {
        type: "input",
        q: "Which command prints the contents of a file called flag.txt? (type the whole command)",
        accept: ["cat flag.txt", "catflagtxt"],
        placeholder: "e.g. ls missions",
        hint: "It's a three-letter command, then the file name.",
        explain: "cat flag.txt prints the file. (\"cat\" is short for concatenate.)",
      },
    ],
  },
  {
    id: "a4",
    title: "Password Cracking Lab",
    topic: "How hashes are cracked and how to stop it",
    kind: "lesson",
    xp: 45,
    cards: [
      {
        emoji: "🧪",
        heading: "Cracking = guessing fast",
        body: "Remember: sites store password **hashes**. When a database leaks, attackers **guess** passwords, hash each guess, and look for **matching** fingerprints, often billions of guesses per second.",
      },
      {
        emoji: "📚",
        heading: "Three cracking methods",
        body: "**Dictionary attack**: try lists of common and leaked passwords. **Brute force**: try every combination. **Rainbow tables**: look up precomputed hashes.",
        visual: {
          kind: "grid",
          items: [
            { icon: "📚", label: "Dictionary", desc: "Leaked & common passwords" },
            { icon: "🔨", label: "Brute force", desc: "Every combination" },
            { icon: "🌈", label: "Rainbow tables", desc: "Precomputed hash lookups" },
          ],
        },
      },
      {
        emoji: "📏",
        heading: "Why length wins",
        body: "Each extra character **multiplies** the guesses. A random 8-character password can fall in hours; a 4-random-word passphrase can take **centuries**. Dictionary lists also catch \"P@ssw0rd\" style tricks instantly.",
        visual: {
          kind: "meter",
          title: "Rough time to crack a stolen fast hash",
          rows: [
            { label: "summer2026", value: 3, note: "Instant (in leak lists)" },
            { label: "P@ssw0rd!", value: 6, note: "Instant (predictable)" },
            { label: "k9#Tq2!v (8 random)", value: 35, note: "Hours to days" },
            { label: "cactus-laser-bubble-sock", value: 100, note: "Centuries+" },
          ],
        },
      },
      {
        emoji: "🧂",
        heading: "The defender's side",
        body: "**Salts** kill rainbow tables. **Slow hashes** (bcrypt, Argon2) make each guess expensive. **Long unique passphrases**, **password managers**, **MFA** and **passkeys** make cracked passwords useless.",
        deeper:
          "NIST SP 800-63B-4 (2025) requires services to check new passwords against breached and common lists, allow long passphrases (at least 64 characters), drop forced complexity rules and periodic changes, and store passwords with salted, slow, memory-hard hashing. Tools like hashcat and John the Ripper are used by defenders to audit their own password policies, with permission. (Times above are rough illustrations.)",
      },
    ],
    quiz: [
      {
        q: "Why is \"P@ssw0rd!\" cracked almost instantly?",
        options: [
          "Swapping letters for symbols is a pattern cracking tools try first",
          "It's too long",
          "Symbols aren't allowed",
          "It's actually very strong",
        ],
        answer: 0,
        explain: "Cracking tools know common substitutions. Predictable tricks don't add much strength.",
      },
      {
        type: "match",
        q: "Match the defense to the attack it beats.",
        pairs: [
          { left: "Unique salt per password", right: "Rainbow tables" },
          { left: "Slow hash like Argon2", right: "Billions of guesses per second" },
          { left: "Breached-password blocklist", right: "Dictionary attacks" },
          { left: "MFA or passkeys", right: "A cracked password being used" },
        ],
        explain: "Layered defenses make cracking slow, and make cracked passwords worthless.",
      },
      {
        q: "Which is the strongest choice?",
        options: ["A long passphrase of random words, stored in a password manager", "Your pet's name + 2026", "An 8-character password you reuse everywhere", "Password1!"],
        answer: 0,
        explain: "Length plus uniqueness beats clever-looking short passwords.",
      },
    ],
  },
  {
    id: "a5",
    title: "Digital Forensics",
    topic: "Evidence, metadata and file signatures",
    kind: "lesson",
    xp: 45,
    cards: [
      {
        emoji: "🔬",
        heading: "Cyber detectives",
        body: "**Digital forensics** investigates what happened on a device: who did what, when, and how. Evidence must be handled carefully so it holds up later.",
      },
      {
        emoji: "🧾",
        heading: "Chain of custody",
        body: "Investigators make an exact **copy** (an \"image\") and work on that, never the original. They record a **hash** of it, and log everyone who handles it: the **chain of custody**.",
      },
      {
        emoji: "🏷️",
        heading: "Metadata and file signatures",
        body: "Files carry **metadata**: created times, authors, camera model, even GPS. And every file type starts with a **magic number** signature, so renaming **cat.png** to **cat.txt** doesn't fool a forensics tool.",
        visual: {
          kind: "grid",
          items: [
            { icon: "🖼️", label: "PNG", desc: "starts 89 50 4E 47" },
            { icon: "📷", label: "JPEG", desc: "starts FF D8 FF" },
            { icon: "📄", label: "PDF", desc: "starts %PDF" },
            { icon: "🗜️", label: "ZIP", desc: "starts PK" },
          ],
        },
      },
      {
        emoji: "⏱️",
        heading: "Building a timeline",
        body: "Logs, file times and browser history are lined up into a **timeline**. Clues can hide too: **steganography** hides data **inside** images or audio.",
        deeper:
          "Order of volatility: collect the most fragile evidence first (memory, running processes, network connections), then disks, then backups. Tools like Autopsy, Volatility and exiftool are common. In CTF forensics challenges, the first moves are usually: check the file type, read the metadata, and look for strings or hidden data.",
      },
    ],
    quiz: [
      {
        q: "Why do investigators work on a copy instead of the original drive?",
        options: [
          "So the original evidence isn't changed",
          "Copies are faster to delete",
          "Originals are illegal to look at",
          "It's just tradition",
        ],
        answer: 0,
        explain: "Changing the original could ruin the evidence. A matching hash proves the copy is exact.",
      },
      {
        q: "A file is named homework.txt but starts with the bytes 89 50 4E 47. What is it really?",
        options: ["A PNG image", "A text file", "A PDF", "A ZIP file"],
        answer: 0,
        explain: "File signatures (magic numbers) reveal the real type, whatever the name says.",
      },
      {
        q: "What is steganography?",
        options: ["Hiding data inside other files like images", "A type of dinosaur", "Encrypting with a password", "Deleting logs"],
        answer: 0,
        explain: "Stego hides the very existence of a message, often inside pictures or audio.",
      },
    ],
  },
  {
    id: "a6",
    title: "Capture the Flag",
    topic: "CTF skills and legal practice",
    kind: "lesson",
    xp: 45,
    cards: [
      {
        emoji: "🚩",
        heading: "What's a CTF?",
        body: "**Capture the Flag** competitions are legal hacking puzzles. You solve challenges to find hidden **flags** like **picoCTF{...}** and earn points. Perfect practice!",
      },
      {
        emoji: "🗂️",
        heading: "The categories",
        body: "Most CTFs mix these categories. **General skills** and **crypto** are great places to start.",
        visual: {
          kind: "grid",
          items: [
            { icon: "🧰", label: "General skills", desc: "Linux, encoding, tools" },
            { icon: "🔐", label: "Cryptography", desc: "Ciphers, hashes, keys" },
            { icon: "🌐", label: "Web", desc: "Injection, cookies, access" },
            { icon: "🔬", label: "Forensics", desc: "Files, logs, hidden data" },
            { icon: "🔄", label: "Reverse engineering", desc: "Figure out how programs work" },
            { icon: "💥", label: "Binary exploitation", desc: "Memory bugs (advanced)" },
          ],
        },
      },
      {
        emoji: "🧠",
        heading: "Solver habits",
        body: "Read the challenge **twice**. Look for clues in the **title**. Ask: is it **encoded** (Base64, hex)? **Encrypted** (Caesar)? What **file type** is it? Take notes, and look up what you don't know.",
      },
      {
        emoji: "🏟️",
        heading: "Where to play legally",
        body: "Try **picoCTF** (made for students by Carnegie Mellon), **TryHackMe**, **Hack The Box**, **OverTheWire**, and **CyberStart**. Teams, clubs and camps like **GenCyber** make it even more fun.",
        deeper:
          "Many cyber careers started in CTFs. Writing up how you solved each challenge (a \"write-up\") builds your skills and a portfolio. Only ever attack the challenge servers you're given: the scope rules apply in CTFs too.",
      },
    ],
    quiz: [
      {
        type: "input",
        q: "CTF warm-up! This is Base64. Decode it: Q1RG (Hint: it's a three-letter word you've seen a lot here.)",
        accept: ["ctf"],
        placeholder: "Type the decoded text",
        hint: "It's what this lesson is all about.",
        explain: "Q1RG is Base64 for CTF. Spotting encodings is a classic first step!",
      },
      {
        type: "match",
        q: "Match the challenge to its CTF category.",
        pairs: [
          { left: "Decode a Caesar cipher", right: "Cryptography" },
          { left: "Find GPS data hidden in a photo", right: "Forensics" },
          { left: "Change a cookie to become admin", right: "Web" },
          { left: "Figure out what a program does", right: "Reverse engineering" },
        ],
        explain: "Knowing the category tells you which tools to grab.",
      },
      {
        q: "During a CTF, you notice the scoreboard website itself has a bug. What should you do?",
        options: ["Report it to the organisers instead of exploiting it", "Use it to win", "Tell other teams", "Crash the server"],
        answer: 0,
        explain: "Scope rules still apply. Attacking the infrastructure is off-limits and usually gets you disqualified.",
      },
    ],
  },
  {
    id: "ab",
    title: "Boss: The Final Flag",
    topic: "Hacker Arena review",
    kind: "boss",
    xp: 120,
    cards: [
      {
        emoji: "🏁",
        heading: "The Final Flag awaits!",
        body: "Welcome to the Arena championship. You have **written permission** to test this lab. Use your terminal, recon and forensics skills to capture the **final flag**!",
      },
    ],
    quiz: [
      {
        q: "Before testing a client's network, what MUST you have?",
        options: ["Written permission and an agreed scope", "The fastest laptop", "A cool hacker name", "Nothing, just start"],
        answer: 0,
        explain: "No permission, no test. Always.",
      },
      {
        type: "order",
        q: "Your lab mission. Put the steps in order.",
        steps: ["Confirm scope and rules", "Passive recon", "Scan for open ports", "Test the weak service", "Write the report with fixes"],
        explain: "Scope, recon, scan, exploit, report. The professional playbook.",
      },
      {
        q: "You find a leaked hash list from the lab. The hashes have no salt and use a fast hash. What do you tell the client?",
        options: [
          "Use unique salts and a slow hash like Argon2, and enforce long passphrases with MFA",
          "Everything is fine",
          "Switch to Base64",
          "Make passwords shorter",
        ],
        answer: 0,
        explain: "Salts + slow hashing + long passphrases + MFA is the full fix.",
      },
      {
        type: "input",
        q: "Final flag! The lab's secret file says: IODJ (Caesar shift 3, move each letter back).",
        visual: { kind: "cipher", shift: 3 },
        accept: ["flag"],
        placeholder: "Type the decoded word",
        hint: "I → F, O → L…",
        explain: "I→F, O→L, D→A, J→G: FLAG! You captured it. 🏁",
      },
    ],
  },
];
