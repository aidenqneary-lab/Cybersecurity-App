/**
 * World 7: Cipher Citadel ("Codes & cryptography"). Specialist, ages 10+.
 *
 * Goals: plaintext, ciphertext and keys through the Caesar cipher; why small key
 * spaces fall to brute force and substitution falls to frequency analysis; bits,
 * binary and the difference between encoding and encryption; hashes as one-way
 * fingerprints and how sites store passwords (salting); symmetric vs public-key
 * cryptography and digital signatures; passkeys and end-to-end encryption.
 *
 * Sources: Crash Course Computer Science #33 "Cryptography"; NSA/NSF GenCyber camp
 * cryptography activities; Code.org "Encryption & Public Keys" videos; picoCTF
 * cryptography and general-skills categories (Caesar, Base64, hex); FIDO Alliance
 * on passkeys (keys bound to the site, private key never leaves the device);
 * Trail of Bits, "The cryptography behind passkeys" (2025).
 */
import type { Lesson } from "./types";

export const CIPHER_CITADEL_LESSONS: Lesson[] = [
  {
    id: "x1",
    title: "Secret Codes",
    topic: "The Caesar cipher",
    kind: "lesson",
    xp: 25,
    cards: [
      {
        emoji: "📜",
        heading: "2,000 years of secrets",
        body: "**Cryptography** is the art of hiding messages. Julius Caesar shifted each letter of his notes **3 places** down the alphabet so enemies couldn't read them.",
      },
      {
        emoji: "🔤",
        heading: "Three magic words",
        body: "The normal message is **plaintext**. The scrambled version is **ciphertext**. The secret rule that scrambles and unscrambles it is the **key**.",
        visual: {
          kind: "flow",
          steps: [
            { icon: "📝", label: "Plaintext: HELLO" },
            { icon: "🔑", label: "Key: shift 3" },
            { icon: "🔒", label: "Ciphertext: KHOOR" },
          ],
        },
      },
      {
        emoji: "➡️",
        heading: "How the shift works",
        body: "With a shift of 3, **A → D**, **B → E**, **C → F**... and at the end it wraps around: **X → A**, **Y → B**, **Z → C**.",
        visual: { kind: "cipher", shift: 3, caption: "Top row: plaintext. Bottom row: ciphertext." },
      },
      {
        emoji: "🎡",
        heading: "Spin the cipher wheel",
        body: "Turn the wheel to find the shift that turns the secret message back into English!",
        activity: "caesar",
      },
    ],
    quiz: [
      {
        type: "input",
        q: "Decode this with a shift of 3 (move each letter 3 back): VSB",
        visual: { kind: "cipher", shift: 3 },
        accept: ["spy"],
        placeholder: "Type the word",
        hint: "Find each letter on the bottom row, then read the letter above it.",
        explain: "V → S, S → P, B → Y. The answer is SPY!",
      },
      {
        type: "match",
        q: "Match the word to its meaning.",
        pairs: [
          { left: "Plaintext", right: "The readable message" },
          { left: "Ciphertext", right: "The scrambled message" },
          { left: "Key", right: "The secret rule to lock and unlock it" },
        ],
        explain: "Plaintext + key → ciphertext. Ciphertext + key → plaintext.",
      },
      {
        q: "With a shift of 3, what does Y become?",
        options: ["B", "Z", "A", "C"],
        answer: 0,
        explain: "Y → Z → A → B. The alphabet wraps around!",
      },
    ],
  },
  {
    id: "x2",
    title: "Code Cracking",
    topic: "Brute force and frequency analysis",
    kind: "lesson",
    xp: 25,
    cards: [
      {
        emoji: "🔨",
        heading: "Brute force",
        body: "The Caesar cipher only has **25 possible shifts**. A code-breaker can simply **try them all**. Trying every key is called a **brute-force attack**.",
      },
      {
        emoji: "🔀",
        heading: "Mix up the alphabet",
        body: "A **substitution cipher** swaps each letter for **any** other letter. There are more possible keys than grains of sand on Earth! So it's unbreakable... right?",
      },
      {
        emoji: "📊",
        heading: "Frequency analysis",
        body: "Nope! In English, **E** is the most common letter, then T, A and O. If **X** appears most in the ciphertext, X probably means **E**. Letter patterns give the secret away.",
        visual: {
          kind: "meter",
          title: "How often letters appear in English",
          rows: [
            { label: "E", value: 100, note: "≈12.7%" },
            { label: "T", value: 72, note: "≈9.1%" },
            { label: "A", value: 64, note: "≈8.2%" },
            { label: "O", value: 59, note: "≈7.5%" },
            { label: "Z", value: 1, note: "≈0.07%" },
          ],
        },
      },
      {
        emoji: "🏆",
        heading: "Modern locks",
        body: "Today's ciphers (like **AES**) scramble data so thoroughly that patterns vanish, and keys are so long that trying them all would take **billions of years**.",
        deeper:
          "Frequency analysis was described by the Arab scholar Al-Kindi in the 800s. In World War II, Alan Turing and the team at Bletchley Park broke the German Enigma machine, partly by exploiting predictable words in messages. A 128-bit AES key has about 3.4 × 10^38 possibilities. Modern crypto is broken through bugs, stolen keys and tricked humans, not by trying every key.",
      },
    ],
    quiz: [
      {
        q: "How many useful keys does a Caesar cipher have?",
        options: ["25", "3", "1 million", "Infinite"],
        answer: 0,
        explain: "There are only 25 shifts (26 would land back on the start), so brute force is easy.",
      },
      {
        q: "In a long secret message, the letter Q appears more than any other. What might Q stand for?",
        options: ["E", "Z", "Q", "X"],
        answer: 0,
        explain: "E is the most common English letter, so the most common ciphertext letter is a good guess for E.",
      },
      {
        type: "input",
        q: "Crack it! This was shifted by 3. Decode: FRGH",
        visual: { kind: "cipher", shift: 3 },
        accept: ["code"],
        placeholder: "Type the word",
        hint: "F is on the bottom row under C.",
        explain: "F → C, R → O, G → D, H → E. CODE!",
      },
    ],
  },
  {
    id: "x3",
    title: "Binary & Encoding",
    topic: "Bits, binary and Base64",
    kind: "lesson",
    xp: 25,
    cards: [
      {
        emoji: "💡",
        heading: "Computers speak in bits",
        body: "Deep down, computers only understand **on** and **off**, written **1** and **0**. Each one is a **bit**. Eight bits make a **byte**.",
      },
      {
        emoji: "🔢",
        heading: "Counting in binary",
        body: "Each bit is worth double the one to its right: **1, 2, 4, 8, 16, 32, 64, 128**. Add up the 1s! **0101** = 4 + 1 = **5**.",
        activity: "binary",
      },
      {
        emoji: "🔠",
        heading: "Letters are numbers too",
        body: "Computers store letters as numbers. In **ASCII**, **A = 65** = 01000001. Emoji and other languages use a bigger system called **Unicode**.",
      },
      {
        emoji: "🎭",
        heading: "Encoding ≠ encryption",
        body: "**Encoding** (like **Base64**) changes how data looks so it can travel, but **anyone** can reverse it, no key needed. **Encryption** needs a **secret key**. Never \"hide\" passwords with encoding!",
        visual: {
          kind: "compare",
          left: { title: "Encoding (Base64)", tone: "bad", items: ["SPY → U1BZ", "No key needed", "Anyone can decode"] },
          right: { title: "Encryption (AES)", tone: "good", items: ["SPY → 8f3a…c1", "Needs a secret key", "Only key-holders read it"] },
        },
        deeper:
          "Hexadecimal (base 16, digits 0–9 and A–F) is a compact way to write bytes: 255 = FF. In CTF competitions, spotting that something is Base64 (letters, digits, + and /, often ending in =) or hex is a classic first step.",
      },
    ],
    quiz: [
      {
        q: "What is 0110 in binary as a normal number?",
        options: ["6", "110", "4", "3"],
        answer: 0,
        explain: "The 1s sit in the 4 and 2 places: 4 + 2 = 6.",
      },
      {
        type: "input",
        q: "What number is 1101 in binary?",
        accept: ["13", "thirteen"],
        placeholder: "Type a number",
        hint: "Place values from the right: 1, 2, 4, 8.",
        explain: "8 + 4 + 0 + 1 = 13.",
      },
      {
        q: "A website \"hides\" passwords using Base64. Is that safe?",
        options: [
          "No. Base64 is encoding, and anyone can reverse it",
          "Yes, Base64 is unbreakable",
          "Yes, if the password is long",
          "Only on weekdays",
        ],
        answer: 0,
        explain: "Encoding has no key. It's a disguise, not a lock.",
      },
    ],
  },
  {
    id: "xr",
    title: "Recharge Station",
    topic: "Cipher Citadel review",
    kind: "review",
    xp: 25,
    cards: [
      {
        emoji: "🔋",
        heading: "Citadel recharge",
        body: "Decode your own memory! Quick recall now saves you on the boss later.",
      },
      {
        emoji: "🔑",
        heading: "Key fact: the parts",
        body: "**Plaintext + key → ciphertext.** Small key spaces fall to **brute force**; patterns fall to **frequency analysis**.",
      },
      {
        emoji: "🎭",
        heading: "Key fact: encoding",
        body: "**Encoding** (Base64, binary) needs **no key**. **Encryption** needs a **secret key**.",
      },
    ],
    quiz: [
      {
        type: "input",
        q: "Shift 1 this time (move each letter 1 back): LFZ",
        accept: ["key"],
        placeholder: "Type the word",
        hint: "L is right after K.",
        explain: "L → K, F → E, Z → Y. KEY!",
      },
    ],
  },
  {
    id: "x4",
    title: "Hash Magic",
    topic: "Hashes and password storage",
    kind: "lesson",
    xp: 30,
    cards: [
      {
        emoji: "🫆",
        heading: "A data fingerprint",
        body: "A **hash function** turns any data into a short, fixed-size **fingerprint**. The same input always gives the **same** hash, but even a tiny change gives a **totally different** one.",
        visual: {
          kind: "terminal",
          title: "SHA-256 hashes",
          lines: ["$ hash \"hello\"", "2cf24dba5fb0a30e26e83b2ac5b9e29e…", "$ hash \"Hello\"", "185f8db32271fe25f561a6fc938b2e26…", "# One capital letter, a completely different fingerprint!"],
        },
      },
      {
        emoji: "↩️",
        heading: "One-way only",
        body: "You can't turn a hash **back** into the original, just like you can't rebuild a person from a fingerprint. That makes hashes **one-way**.",
      },
      {
        emoji: "🗄️",
        heading: "How sites store passwords",
        body: "Good websites don't save your password. They save its **hash**. When you log in, they hash what you type and **compare fingerprints**. If hackers steal the database, they get hashes, not passwords.",
        visual: {
          kind: "flow",
          steps: [
            { icon: "⌨️", label: "You type password" },
            { icon: "🫆", label: "Site hashes it" },
            { icon: "🟰", label: "Compares to stored hash" },
            { icon: "✅", label: "Match → logged in" },
          ],
        },
      },
      {
        emoji: "🧂",
        heading: "A pinch of salt",
        body: "Hackers precompute hashes of common passwords. So sites add a random **salt** to each password before hashing. Now two people with the same password get **different hashes**.",
        deeper:
          "Password hashing should be deliberately slow (bcrypt, scrypt, Argon2) so each guess costs attackers time. Fast hashes like SHA-256 are great for checking files haven't changed (integrity), for example to verify a download. Stolen unsalted hashes can be looked up in \"rainbow tables\". You'll crack some (legally!) in the Hacker Arena.",
      },
    ],
    quiz: [
      {
        q: "What happens if you change one letter of the input to a hash function?",
        options: ["The hash changes completely", "Only one letter of the hash changes", "Nothing changes", "The hash gets longer"],
        answer: 0,
        explain: "Tiny change in, totally different fingerprint out. That's what makes hashes useful.",
      },
      {
        q: "Why do good websites store password hashes instead of passwords?",
        options: [
          "If the database is stolen, attackers don't get the real passwords",
          "Hashes take up more space",
          "So they can email you your password",
          "Because hashes are prettier",
        ],
        answer: 0,
        explain: "Sites only need to compare fingerprints, never to know your actual password.",
      },
      {
        q: "A website emails you your actual password when you click \"forgot password\". What does that tell you?",
        options: [
          "It stores passwords in a readable way, which is a bad security sign",
          "It has excellent security",
          "It uses salted hashes",
          "Nothing at all",
        ],
        answer: 0,
        explain: "If they can send it back, they didn't hash it. Good sites send a reset link instead.",
      },
    ],
  },
  {
    id: "x5",
    title: "Public Key Padlocks",
    topic: "Symmetric and public-key cryptography",
    kind: "lesson",
    xp: 30,
    cards: [
      {
        emoji: "🔑",
        heading: "The key-sharing problem",
        body: "With a Caesar cipher, both people need the **same secret key** (that's **symmetric** encryption). But how do you share the key with someone far away without Eve **overhearing** it?",
      },
      {
        emoji: "🔓",
        heading: "The padlock trick",
        body: "Bob mails Alice an **open padlock** but keeps the **only key**. Alice locks her message in a box with Bob's padlock. Now **only Bob** can open it, even if Eve grabs the box!",
        visual: {
          kind: "flow",
          steps: [
            { icon: "🔓", label: "Bob sends open padlock (public key)" },
            { icon: "📦", label: "Alice locks the box" },
            { icon: "🔒", label: "Eve can't open it" },
            { icon: "🗝️", label: "Bob unlocks (private key)" },
          ],
        },
      },
      {
        emoji: "🧮",
        heading: "Public key + private key",
        body: "In **public-key** (asymmetric) crypto, everyone gets your **public key** (the open padlock). Only you keep the **private key**. Math makes it practically impossible to work out the private key from the public one.",
      },
      {
        emoji: "✍️",
        heading: "Digital signatures",
        body: "It works backwards too: you can **sign** something with your private key, and anyone can check the signature with your public key. That proves **who** sent it and that it **wasn't changed**.",
        deeper:
          "HTTPS combines both: public-key crypto (like elliptic-curve Diffie–Hellman) to agree on a shared secret safely, then fast symmetric crypto (like AES) for the data. Signatures protect software updates, certificates and passkeys. RSA, published in 1977, was the first widely used public-key system.",
      },
    ],
    quiz: [
      {
        q: "In public-key crypto, which key do you keep secret?",
        options: ["The private key", "The public key", "Both", "Neither"],
        answer: 0,
        explain: "Share the public key (open padlock) with everyone; keep the private key to yourself.",
      },
      {
        type: "order",
        q: "Alice wants to send Bob a secret. Put the padlock trick in order.",
        steps: ["Bob shares his open padlock (public key)", "Alice locks her message with it", "The locked box travels across the internet", "Bob opens it with his private key"],
        explain: "Eve can see the padlock and the box, but without Bob's private key she's stuck.",
      },
      {
        q: "What does a digital signature prove?",
        options: ["Who sent it, and that it wasn't changed", "That the message is funny", "That the message is encrypted", "That the sender is online right now"],
        answer: 0,
        explain: "Signatures prove origin and integrity. Encryption is a separate job.",
      },
    ],
  },
  {
    id: "x6",
    title: "Passkeys & End-to-End",
    topic: "Passkeys and end-to-end encryption",
    kind: "lesson",
    xp: 30,
    cards: [
      {
        emoji: "🗝️",
        heading: "Passkeys: no password needed",
        body: "A **passkey** is a login built on **public-key crypto**. Your device makes a key pair for each site. The site stores the **public** key; the **private** key never leaves your device. You unlock it with your face, fingerprint or PIN.",
      },
      {
        emoji: "🎣",
        heading: "Why phishers hate passkeys",
        body: "A passkey is **tied to the real website's address**. On a lookalike site like **g4me.com**, your passkey simply **won't work**, so there's nothing to steal. And there's no password to leak.",
        visual: {
          kind: "compare",
          left: { title: "Password", tone: "bad", items: ["Can be guessed", "Can be phished", "Leaks in breaches"] },
          right: { title: "Passkey", tone: "good", items: ["Nothing to guess", "Won't work on fake sites", "Site only has a public key"] },
        },
      },
      {
        emoji: "💬",
        heading: "End-to-end encryption",
        body: "With **end-to-end encryption (E2EE)**, messages are locked on **your** device and only unlocked on your **friend's**. Even the app company in the middle **can't read** them.",
        visual: {
          kind: "flow",
          steps: [
            { icon: "📱", label: "Your phone locks it" },
            { icon: "☁️", label: "Server sees gibberish" },
            { icon: "📱", label: "Friend's phone unlocks it" },
          ],
        },
      },
      {
        emoji: "⚖️",
        heading: "Encryption protects everyone",
        body: "Encryption keeps **banking, health records, chats and passwords** safe. But remember: once a message **arrives**, the person can still screenshot it. Encryption protects the trip, not what people do after.",
        deeper:
          "Passkeys follow the FIDO2/WebAuthn standards. Synced passkeys are backed up through your password manager or device account, so losing one phone doesn't lock you out. Security agencies call passkeys and hardware security keys \"phishing-resistant MFA\", the strongest common kind of login.",
      },
    ],
    quiz: [
      {
        q: "Why can't a phishing site steal your passkey?",
        options: [
          "Passkeys only work on the real site they were made for",
          "Passkeys are written in invisible ink",
          "Phishing sites are always offline",
          "Passkeys change every second",
        ],
        answer: 0,
        explain: "Passkeys are bound to the real site's address, so a lookalike gets nothing.",
      },
      {
        q: "With end-to-end encryption, who can read your messages?",
        options: ["Only you and the person you're messaging", "The app company", "Anyone on the same Wi-Fi", "Every server on the way"],
        answer: 0,
        explain: "Messages are only unlocked on the two ends.",
      },
      {
        type: "sort",
        q: "Password or passkey?",
        bins: ["Password", "Passkey"],
        neutral: true,
        items: [
          { text: "Can be typed into a fake website", bin: 0, why: "That's how phishing steals passwords." },
          { text: "Unlocked with your fingerprint or face", bin: 1, why: "Your device unlocks the private key." },
          { text: "The site only stores a public key", bin: 1, why: "A stolen public key can't log in." },
          { text: "Can be guessed or reused", bin: 0, why: "Passkeys can't be guessed or reused." },
        ],
        explain: "Passkeys fix the biggest password problems: guessing, reuse and phishing.",
      },
    ],
  },
  {
    id: "xb",
    title: "Boss: Count Cryptic",
    topic: "Cipher Citadel review",
    kind: "boss",
    xp: 80,
    cards: [
      {
        emoji: "🧛",
        heading: "Count Cryptic guards the gate",
        body: "The Count has locked the Citadel with codes, hashes and keys. Crack his puzzles, and prove you know which locks are **strong** and which are just **disguises**!",
      },
    ],
    quiz: [
      {
        type: "input",
        q: "Count Cryptic's riddle (shift 3, move each letter back): YLFWRUB",
        visual: { kind: "cipher", shift: 3 },
        accept: ["victory"],
        placeholder: "Type the word",
        hint: "Y → V. Keep going!",
        explain: "Y→V, L→I, F→C, W→T, R→O, U→R, B→Y. VICTORY!",
      },
      {
        q: "The Count stores passwords as Base64. You decode one in seconds. What's his mistake?",
        options: [
          "Base64 is encoding with no key, not encryption or hashing",
          "He used too many letters",
          "He should have used binary instead",
          "There's no mistake",
        ],
        answer: 0,
        explain: "Passwords should be salted and hashed with a slow hash, never just encoded.",
      },
      {
        type: "match",
        q: "Match each tool to its job.",
        pairs: [
          { left: "Hash", right: "One-way fingerprint" },
          { left: "Salt", right: "Random extra added before hashing" },
          { left: "Public key", right: "Open padlock anyone can use" },
          { left: "Private key", right: "Secret key only the owner keeps" },
        ],
        explain: "These four ideas power logins, HTTPS and passkeys.",
      },
      {
        q: "Which login is hardest for the Count to phish?",
        options: ["A passkey", "A short password", "A password plus a texted code he tricks you into reading out", "Your pet's name"],
        answer: 0,
        explain: "Passkeys are tied to the real site, so fake sites get nothing.",
      },
    ],
  },
];
