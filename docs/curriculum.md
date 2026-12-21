# CyberShield Academy curriculum

This document records the research behind the curriculum and how it is organized: **12 worlds, 91 lessons, 313 teaching cards (78 with a picture or diagram) and 260 questions** in six formats. It runs from "what is private information?" for 7-year-olds up to OWASP Top 10, threat modeling, forensics, capture-the-flag and post-quantum crypto for teens and adults.

Content lives in [`client/src/lib/content/`](../client/src/lib/content/), one file per world. [`worlds.ts`](../client/src/lib/content/worlds.ts) puts them in order.

## How it is organized

### Worlds that get harder

Worlds unlock in order: beat a world's boss to open the next one. Each world has a difficulty band and a suggested starting age. Ages are a guide, not a gate; adults can start anywhere by testing out.

| World | Level | Ages | Lessons (Recharge in italics, boss in bold) |
|---|---|---|---|
| 🏙️ Tech Town | Rookie | 7+ | Private Info Patrol · Share or Keep? · Footprint Tracks · *Recharge* · Password Power · Passphrase Lab · **Boss: The Vault Lock** |
| 🕵️ Spy Agency HQ | Rookie | 7+ | Spot the Phish · Too Good to Be True · Link Detective · *Recharge* · Pop-Up Panic · Check the Messenger · **Boss: The Phantom Phisher** |
| ⚓ Friendship Harbor | Rookie | 7+ | Who's Really There? · Block, Report, Tell · Cyberbullying Busters · *Recharge* · The Kind Agent Code · Tricky Situations · **Boss: The Troll Storm** |
| 🔧 Gadget Garage | Agent | 8+ | Update Power-Up · Meet the Malware Monsters · App Store Smarts · *Recharge* · Lock It Down · Backup Bunker · **Boss: The Bug Brigade** |
| 🪞 Mirror Maze | Agent | 9+ | Fact or Fake? · Lateral Reading Like a Pro · Deepfakes & Voice Clones · *Recharge* · Chatting with AI · Algorithms & Bubbles · **Boss: The Shapeshifter** |
| 🌐 Network City | Specialist | 10+ | Internet 101 · Addresses & DNS · HTTPS & the Padlock · *Recharge* · Wi-Fi Wisdom · Cookies & Trackers · Ports & Firewalls · **Boss: The Eavesdropper** |
| 🏰 Cipher Citadel | Specialist | 10+ | Secret Codes · Code Cracking · Binary & Encoding · *Recharge* · Hash Magic · Public Key Padlocks · Passkeys & End-to-End · **Boss: Count Cryptic** |
| 🎪 Trickster's Carnival | Expert | 11+ | Mind Tricks · Phishing: Pro Level · Calls, Texts & Fake Helpers · *Recharge* · Real-World Hacks · Account Takeover Tricks · OSINT · **Boss: The Ringmaster** |
| 💾 Cyber Core | Expert | 12+ | The CIA Triad · Who Gets the Keys? · Defense in Depth · *Recharge* · Watchtower: Logs & the SOC · Incident Response · Risk & Threat Modeling · **Boss: System Breach** |
| 🧱 Code Fortress | Expert | 13+ | How Websites Work · Injection Attacks · Cross-Site Scripting · *Recharge* · Broken Access Control · Secure Coding Habits · Bug Bounties & Hacker Ethics · **Boss: Injecto's Fortress** |
| 🚩 Hacker Arena | Master | 13+ | The Command Line · The Pen Test Playbook · Recon & Scanning · *Recharge* · Password Cracking Lab · Digital Forensics · Capture the Flag · **Boss: The Final Flag** |
| 🚀 Future Frontier | Master | 13+ | AI Under Attack · AI: Weapon & Shield · Cloud Security · *Recharge* · Internet of Things · Quantum & Future Crypto · Your Cyber Career · **Boss: The Grand Finale** |

The arc follows the order the curricula below agree on: **protect yourself** (worlds 1–3: privacy, scams, people), **protect your stuff** (4–5: devices, truth and AI), **how it works** (6–7: networks, cryptography), **how attackers think** (8: social engineering), and **how defenders and builders work** (9–12: security principles, secure code, ethical hacking, emerging tech and careers). Each world re-uses ideas from earlier ones; for example, phishing comes back in the Carnival with Cialdini's persuasion levers, and passwords come back in Cipher Citadel as hashing and passkeys.

### Lesson formats

- **Teaching cards.** 3–6 short cards, one idea each, with highlighted key words. Cards can carry a picture of the thing being taught: a fake email, a text, a social post, a web address bar, a browser window, a pop-up, a step-by-step flow, a side-by-side comparison, a terminal, a code snippet, a cipher strip, a strength meter, a grid or a layered "defense in depth" stack.
- **"Go deeper" panels.** Optional extra paragraphs on many cards, aimed at older learners and adults (for example the NIST 800-63B rules behind the passphrase advice, or why parameterized queries stop SQL injection). Younger kids can skip them without missing anything that is tested.
- **Hands-on activities.** A passphrase builder (Tech Town), a Caesar cipher wheel that kids turn to crack a secret word (Cipher Citadel) and a binary flipper that turns bits on and off to make target numbers.
- **Six question types**, so practice is not just multiple choice:

| Type | What the learner does | Count |
|---|---|---|
| Choice | Pick the best answer to a scenario | 182 |
| Sort | Put each item in one of two bins (safe / risky, private / OK to share) | 26 |
| Match | Pair terms with meanings (malware types, OWASP risks, log lines) | 24 |
| Order | Put steps in the right order (incident response, pen-test phases) | 12 |
| Spot | Tap the red flags inside a realistic email, text or post | 8 |
| Input | Type an answer: decode a cipher, convert binary, enter a command | 8 |

Every answer, right or wrong, shows a short explanation of *why*.

### Making it stick

| Mechanic | What it does | Why |
|---|---|---|
| Lesson quiz | 3+ questions right after the cards; pass mark is two-thirds | Immediate retrieval practice with feedback |
| **Recharge Station** (one per world, after lesson 3) | A short refresher card set, then 6 questions mixed from every earlier lesson in the world | Spaced retrieval in the middle of a world, before new material piles up |
| **Boss battle** (last in every world) | 8 questions: the boss's own challenges, a mix from the whole world, and 2 from earlier worlds (4 in the Grand Finale) | Cumulative check that the world was retained, plus interleaving with old worlds |
| Review | Every missed question is saved and comes back until it is answered right | Corrects mistakes rather than letting them fade |
| **Test out / Jump here** | 10 questions from the chosen world plus 2 from earlier ones, with 3 shields; lose all 3 and the test ends. Passing marks every lesson up to that world's boss as done | Lets confident learners and adults skip what they already know, like Duolingo's jump-ahead, while still proving it |

Badges reward finishing each world's boss, testing out once ("Fast Tracker") and passing three Recharge Stations ("Recharged"). Parents see a "Talk About It" question for each world the child has opened.

## Research

### What the established curricula teach first

Three widely used programs for this age group agree closely on where to start:

| Program | Audience | Strands relevant to Level 1 |
|---|---|---|
| Google **Be Internet Awesome** (built with iKeepSafe; game: Interland) | Elementary and middle school | *Share with Care* (when not to share, keeping it private, who is this person?) and *Secure Your Secrets* (strong passwords) are two of five pillars. The others are *Don't Fall for Fake*, *It's Cool to Be Kind* and *When in Doubt, Talk It Out*. |
| **Common Sense Education** digital citizenship | Grades K–12 (lessons such as *Password Power-Up*, grade 3) | Privacy & Security unit: strong passwords protect private information; private vs. personal information; digital footprints. |
| UK **Education for a Connected World** (UKCIS, 2020) | Bands 4–7, 7–11, 11–14, 14–18 | *Privacy and security* strand for ages 7–11: protecting personal information, strong passwords, privacy settings. ProjectEVOLVE's 2024 report found children's knowledge is weakest in exactly this strand. |

Childnet's SMART rules, used widely in UK primary schools, add the habit that runs through all of them: **tell a trusted adult** if something online worries you, and you won't be in trouble for telling.

**Decision:** Tech Town covers private information, safe sharing (including photos), digital footprints and passwords, with "pause, think, tell a trusted grown-up" repeated in every lesson. Phishing comes next in Spy Agency HQ, then kindness and unwanted contact in Friendship Harbor.

### Password advice: what's current

- **NIST SP 800-63B-4** (final, July 2025): passwords used on their own must be **at least 15 characters**; services shall not impose composition rules (forced symbols or capitals) or force periodic changes, and should block common or leaked passwords.
- **UK NCSC "three random words"**: random words are long, memorable and easy to type, while complexity rules push people toward predictable patterns. The NCSC notes that password managers are stronger still.
- **CISA Secure Our World**: long (16+), random and unique passwords, with a password manager doing the work.

**Decision:** teach kids to build **passphrases from three or four random words** (15+ letters), never to reuse them, to share them only with a parent or guardian, and that a grown-up can help with a password manager and two-step login. We do **not** teach "add a symbol and a number" rules, which current guidance has dropped.

### What kids actually run into

Children 7–13 meet online risks mostly through games and chat. "Free game currency" offers that ask for a login are among the most common scams aimed at them: fake generator sites, lookalike login pages, and in-game "verify your account" boxes. Platforms such as Roblox state there is no legitimate way to get free currency from generators. Level 1 includes a "free coins" boss question, so kids practise spotting this before Spy HQ covers phishing in depth.

### How to present it to children 7–13

| Principle | Evidence | How the app applies it |
|---|---|---|
| Active, engaged, meaningful, social | Hirsh-Pasek et al. (2015), *Putting Education in "Educational" Apps*: "minds-on" activity, no distracting extras, links to the child's own life, and talking with others | Sorting activities and the passphrase builder need thinking, not just tapping. Scenarios use real game-chat situations. Parents and teachers get conversation starters. |
| Short chunks, learner-paced | Mayer's segmenting principle (reported d ≈ 0.70) | 3–5 cards per lesson, one idea per card, kid taps Next. |
| Conversational voice | Mayer's personalization principle (d ≈ 0.79) | Cards speak to "you, Agent" in short sentences. |
| Signal the key idea | Mayer's signaling principle | Key words are **highlighted** on every card. |
| Practice testing with explained feedback | Retrieval practice beats re-reading, but only with feedback; elaborated feedback works best. Spacing helps retention. | Every answer explains *why*. Missed questions go to Review. Boss battles mix in questions from earlier lessons. |
| No scare tactics | Fear-based safety messages have shown little effect and can stop children from seeking help | Calm tone throughout. "You will never be in trouble for asking." Wrong answers get a kind explanation, not a penalty. |
| Kids read at a lower level and tire quickly | Nielsen Norman Group research with children | Short sentences, 15–16px text, big tap targets, about 3 minutes per lesson. |
| Games help, but long-term effects are under-studied | 2025 systematic review of cybersecurity games for children; UNSW primary-school study | Short-term gains are well supported, so the testing plan checks whether kids still remember a few days later. |

### Why the later worlds cover what they do

| World | Main frameworks and programs used |
|---|---|
| Spy Agency HQ, Trickster's Carnival | Be Internet Awesome *Don't Fall for Fake*; CISA *Recognize and report phishing*; Cialdini's persuasion levers (authority, urgency, scarcity, liking, reciprocity, social proof) as used in phishing research; FTC guidance on QR code scams |
| Friendship Harbor | Be Internet Awesome *It's Cool to Be Kind*; Common Sense cyberbullying lessons; Australia's eSafety Commissioner advice on unwanted contact and sextortion, taught at an age-appropriate level: "don't send, don't pay, tell a grown-up, it's not your fault" |
| Gadget Garage | CISA *Secure Our World* (update software, turn on MFA, use strong passwords, recognize phishing); NCSC CyberSprinters (device and account security for 7–11s); the 3-2-1 backup rule |
| Mirror Maze | Mike Caulfield's SIFT moves and lateral reading (Stanford Civic Online Reasoning); Be Internet Awesome AI literacy material; FBI advice to agree a family safe word against voice-clone calls; OWASP LLM Top 10 ideas such as prompt injection and over-trusting AI output, simplified |
| Network City | Code.org *How the Internet Works* video series; Crash Course Computer Science (networking and cryptography episodes); TryHackMe *Pre Security* path |
| Cipher Citadel | NOVA Labs *Cybersecurity Lab*; GenCyber First Principles; FIDO Alliance on passkeys; CISA fact sheets on phishing-resistant MFA and number matching |
| Cyber Core | CIA triad and least privilege (CompTIA Security+ SY0-701 domains); NIST Cybersecurity Framework 2.0 (Govern, Identify, Protect, Detect, Respond, Recover); NIST SP 800-61 Rev. 3 incident response (April 2025); STRIDE threat modeling |
| Code Fortress | **OWASP Top 10:2025** (A01 Broken Access Control, A02 Security Misconfiguration, A03 Software Supply Chain Failures, A04 Cryptographic Failures, A05 Injection, through A10 Mishandling of Exceptional Conditions); responsible disclosure and bug bounty norms |
| Hacker Arena | picoCTF categories (general skills, web, crypto, forensics); pen-test phases (scoping and permission, recon, scanning, exploitation, reporting); the legal line that you only hack with written permission |
| Future Frontier | OWASP Top 10 for LLM Applications 2025; the cloud shared-responsibility model; IoT default-password risks; NIST post-quantum standards FIPS 203, 204 and 205 (2024); NICE Workforce Framework job roles |

CYBER.org's K–12 cybersecurity standards (grouped into Computing Systems, Digital Citizenship and Security) were used as a cross-check that each age band gets the right concepts, and the UKCIS framework's age bands set the starting ages.

### Tone across ages

All worlds keep the same voice: short sentences, "you, Agent", a villain per boss, and no scare tactics. Harder worlds add precise vocabulary (with the plain-English meaning next to it) and "Go deeper" panels rather than longer cards, so a 10-year-old can still get through Network City while an adult gets the technical detail. Offensive skills are always framed as **ethical hacking**: permission first, report what you find, never use it on real people or systems you don't own.

## Level 1 detail: Tech Town

The content lives in [`client/src/lib/content/techTown.ts`](../client/src/lib/content/techTown.ts).

| # | Lesson | Format | Learning goal |
|---|---|---|---|
| 1 | Private Info Patrol | 4 cards + 3 questions (one stranger-chat scenario) | Tell private info (full name, address, school, phone, birthday, passwords) from fine-to-share info; pause, think, tell. |
| 2 | Share or Keep? | 2 sorting activities + 1 question | Sort info and photos (school signs, house numbers, names on jerseys); ask before posting photos of other people. |
| 3 | Footprint Tracks | 4 cards + 3 questions | What you post leaves tracks that last; think before you post. |
| R | Recharge Station | Refresher cards + 6 mixed questions | Retrieval of lessons 1–3. |
| 4 | Password Power | 5 cards + 3 questions | Long beats tricky; avoid guessable info; share only with a parent or guardian; one password per account; password managers exist. |
| 5 | Passphrase Lab | Passphrase builder + 3 cards + 3 questions | Build a 15+ letter passphrase from random words; understand two-step login. |
| 6 | Boss: The Vault Lock | Intro card + 8 questions | "Free coins" login trick; a "keep it secret from your parents" chat; a vault sorting check; review from the whole world. |

## Sources

- Google, *Be Internet Awesome*: [educators page](https://beinternetawesome.withgoogle.com/en_ca/educators), [Share with Care curriculum (PDF)](https://storage.googleapis.com/gweb-interland.appspot.com/en-us/hub/pdfs/2021/BIA_Curriculum_Smart_ShareWithCare_June-2021.pdf), [Parent Zone FAQ](https://www.parentzone.org.uk/beinternetlegends/faqs)
- Common Sense Education, [Password Power-Up](https://www.commonsense.org/education/digital-citizenship/lesson/password-power-up)
- UKCIS, [Education for a Connected World (2020)](https://assets.publishing.service.gov.uk/media/5efa05b4e90e075c5492d58c/UKCIS_Education_for_a_Connected_World_.pdf); SWGfL, [ProjectEVOLVE report 2024](https://swgfl.org.uk/assets/documents/projectevolve-report-2024.pdf)
- Childnet, [SMART rules](https://www.childnet.com/wp-content/uploads/2020/07/SMART-Z-Cards.pdf)
- NIST, [SP 800-63B-4: authenticators](https://pages.nist.gov/800-63-4/sp800-63b/authenticators)
- NCSC, [The logic behind three random words](https://ncsc.gov.uk/blog-post/the-logic-behind-three-random-words)
- CISA, [Use strong passwords](https://www.cisa.gov/secure-our-world/use-strong-passwords)
- ESET WeLiveSecurity, [Looking for free Robux? Here's what's real and what's a scam](https://www.welivesecurity.com/en/kids-online/looking-for-free-robux-heres-whats-real-whats-scam/)
- Hirsh-Pasek et al. (2015), [Putting Education in "Educational" Apps](https://www.psychologicalscience.org/publications/educational-apps.html)
- Mayer, [Multimedia Principles (2020)](https://ugc.futurelearn.com/uploads/files/7d/d6/7dd6188d-c343-4311-b064-ac98d2c95abc/Multimedia_Principles._R._E._Mayer__2020.pdf)
- [Spacing and retrieval practice guide](https://www.edresearch.edu.au/guides-resources/practice-guides/spacing-and-retrieval-practice-guide-full-publication) (AERO); [Testing and spacing](https://my.chartered.college/research-hub/testing-and-spacing-effective-learning-strategies-for-the-classroom/) (Chartered College of Teaching)
- University of Surrey, [A legacy of fear-based messaging](https://blogs.surrey.ac.uk/sociology/?p=802)
- Nielsen Norman Group, [Usability testing with minors](https://www.nngroup.com/articles/usability-testing-minors/)
- [Cyber Security Educational Games for Children: A Systematic Literature Review](https://arxiv.org/pdf/2508.17414) (2025); UNSW, [Play and Protect](https://unsworks.unsw.edu.au/handle/1959.4/104210); ACM, [Cybersecurity, privacy and digital literacy game for tweens](https://dl.acm.org/doi/10.1145/3469821)
- CISA, [Secure Our World](https://www.cisa.gov/secureourworld); [Implementing phishing-resistant MFA (fact sheet)](https://www.cisa.gov/sites/default/files/publications/fact-sheet-implementing-phishing-resistant-mfa-508c.pdf)
- NCSC, [CyberSprinters](https://www.ncsc.gov.uk/collection/cybersprinters)
- CYBER.org, [K–12 Cybersecurity Learning Standards](https://cyber.org/standards)
- eSafety Commissioner, [Young people](https://www.esafety.gov.au/young-people)
- FTC, [Scammers hide harmful links in QR codes](https://consumer.ftc.gov/consumer-alerts/2023/12/scammers-hide-harmful-links-qr-codes-steal-your-information)
- Mike Caulfield, [SIFT (the four moves)](https://hapgood.us/2019/06/19/sift-the-four-moves/); [Civic Online Reasoning](https://cor.inquirygroup.org/)
- PBS NOVA Labs, [Cybersecurity Lab](https://www.pbs.org/wgbh/nova/labs/lab/cyber/)
- FIDO Alliance, [Passkeys](https://fidoalliance.org/passkeys/)
- NIST, [Cybersecurity Framework 2.0](https://www.nist.gov/cyberframework); [SP 800-61 Rev. 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final); [Post-quantum cryptography](https://csrc.nist.gov/projects/post-quantum-cryptography)
- OWASP, [Top 10:2025](https://owasp.org/Top10/2025/); [Top 10 for LLM Applications](https://genai.owasp.org/llm-top-10/)
- [picoCTF](https://picoctf.org/); TryHackMe, [Pre Security path](https://tryhackme.com/path/outline/presecurity)
- CompTIA, [Security+ (SY0-701)](https://www.comptia.org/certifications/security)
- Code.org *How the Internet Works* video series; Crash Course Computer Science (episodes on the internet, cybersecurity and cryptography); GenCyber First Principles of Cybersecurity
