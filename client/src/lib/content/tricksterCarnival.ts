/**
 * World 8: Trickster's Carnival ("Inside the hacker's playbook"). Expert, ages 11+.
 *
 * Goals: the persuasion levers social engineers pull; advanced phishing (spear
 * phishing, whaling, business email compromise, reply-to tricks, attachments);
 * vishing, smishing, pretexting and fake help desks; physical tricks (tailgating,
 * shoulder surfing, USB baiting, QR stickers); account-takeover methods (credential
 * stuffing, MFA fatigue, SIM swapping, code theft) and their defenses; and OSINT:
 * what attackers can learn from public info and how to shrink it.
 *
 * Sources: Cialdini's principles as applied to phishing (Akbar 2014; Butavicius et
 * al. 2015; Microsoft Security blog 2020); CISA fact sheets on phishing-resistant MFA
 * and number matching (2022); CompTIA Security+ SY0-701 Domain 2 (threats, social
 * engineering); NOVA Cybersecurity Lab social-engineering challenge; FBI IC3 on BEC.
 */
import type { Lesson } from "./types";

export const TRICKSTER_CARNIVAL_LESSONS: Lesson[] = [
  {
    id: "k1",
    title: "Mind Tricks",
    topic: "Persuasion levers",
    kind: "lesson",
    xp: 30,
    cards: [
      {
        emoji: "🎪",
        heading: "Hacking humans",
        body: "**Social engineering** means tricking **people** instead of breaking computers. It's often easier to fool a person into opening the door than to pick the lock.",
      },
      {
        emoji: "🎛️",
        heading: "The trickster's levers",
        body: "Social engineers pull on normal human feelings. Learn the levers and you'll feel them being pulled.",
        visual: {
          kind: "grid",
          items: [
            { icon: "👮", label: "Authority", desc: "\"I'm the principal / your boss / the police\"" },
            { icon: "⏰", label: "Urgency", desc: "\"Do it NOW or else\"" },
            { icon: "💎", label: "Scarcity", desc: "\"Only 3 left!\"" },
            { icon: "👥", label: "Social proof", desc: "\"Everyone else already did it\"" },
            { icon: "🤗", label: "Liking", desc: "Being super friendly first" },
            { icon: "🎁", label: "Reciprocity", desc: "\"I helped you, now help me\"" },
          ],
        },
      },
      {
        emoji: "😨",
        heading: "Fear and curiosity",
        body: "Two more favourites: **fear** (\"your account was hacked!\") and **curiosity** (\"see who viewed your profile\"). Strong emotions switch off careful thinking.",
      },
      {
        emoji: "🧠",
        heading: "The counter-move",
        body: "When you feel **rushed, scared, flattered or excited** by a request, that's the signal to **slow down** and **verify** through a channel you already trust.",
        deeper:
          "Robert Cialdini described six principles of persuasion in 1984 (later adding unity). Studies of real phishing emails find authority, scarcity and liking among the most common. Experiments show authority cues work especially well when combined with social proof.",
      },
    ],
    quiz: [
      {
        type: "match",
        q: "Match the line to the lever it pulls.",
        pairs: [
          { left: "\"This is IT. Reset your password now.\"", right: "Authority" },
          { left: "\"Offer ends in 5 minutes!\"", right: "Urgency" },
          { left: "\"Your whole team already signed up.\"", right: "Social proof" },
          { left: "\"I covered for you last week…\"", right: "Reciprocity" },
        ],
        explain: "Naming the lever takes away its power.",
      },
      {
        q: "What is social engineering?",
        options: ["Tricking people into giving access or info", "Building social media apps", "Engineering better Wi-Fi", "Making friends online"],
        answer: 0,
        explain: "It targets human trust instead of technical weaknesses.",
      },
      {
        q: "A message makes you feel panicked and rushed. What's the best response?",
        options: ["Slow down and verify through a trusted channel", "Act fast before it's too late", "Forward it to friends to ask", "Reply asking if it's real"],
        answer: 0,
        explain: "Urgency is a lever. Verifying separately breaks the spell.",
      },
    ],
  },
  {
    id: "k2",
    title: "Phishing: Pro Level",
    topic: "Spear phishing and business email compromise",
    kind: "lesson",
    xp: 30,
    cards: [
      {
        emoji: "🎯",
        heading: "Spear phishing",
        body: "Normal phishing casts a wide net. **Spear phishing** targets **one person**, using details like their name, school, team or boss to look believable. **Whaling** targets big bosses.",
      },
      {
        emoji: "💼",
        heading: "Business email compromise",
        body: "In **BEC**, attackers pose as a boss or supplier: \"Pay this invoice today, new bank details attached.\" It causes **billions** in losses every year, more than ransomware.",
        visual: {
          kind: "email",
          from: "Dana Ortiz (CEO)",
          address: "dana.ortiz@acme-corp.co",
          subject: "Quick favour — confidential",
          body: "Are you at your desk? I need you to buy **6 gift cards** for a client today. Keep this between us, I'm in meetings. Send me the codes.",
        },
      },
      {
        emoji: "↪️",
        heading: "Look closer",
        body: "Check the **real address**, not just the display name. Watch for a **Reply-To** that's different from the sender, look-alike domains (**acme-corp.co** vs **acme.com**), and odd payment methods like **gift cards**.",
      },
      {
        emoji: "📎",
        heading: "Dangerous attachments",
        body: "Unexpected **invoices**, **\"shared documents\"**, zipped files and documents that ask you to \"**Enable content**\" or \"enable macros\" are classic malware delivery.",
        deeper:
          "Email headers can show where a message really came from. SPF, DKIM and DMARC are technical checks that help receiving servers spot forged senders. Organisations defend with call-back verification for any payment change, two-person approval, and training that rewards reporting.",
      },
    ],
    quiz: [
      {
        type: "spot",
        q: "Tap every red flag in this \"boss\" email.",
        frame: { style: "email", from: "Dana Ortiz (CEO) <dana.ortiz@acme-corp.co>", subject: "Quick favour" },
        parts: [
          { text: "Hi, are you at your desk? " },
          { text: "I need 6 gift cards bought today. ", flag: "Gift cards are a favourite untraceable payment." },
          { text: "It's for a client. " },
          { text: "Keep this between us, ", flag: "Secrecy stops you checking with anyone." },
          { text: "I'm stuck in meetings so " },
          { text: "don't call, just email me the codes.", flag: "Blocking a phone check is suspicious." },
          { text: " (sent from acme-corp.co)", flag: "The company's real domain is acme.com." },
        ],
        explain: "Authority, secrecy, urgency, a look-alike domain and gift cards. Call the real boss on a known number.",
      },
      {
        q: "What makes spear phishing different from regular phishing?",
        options: ["It's tailored to a specific person using their details", "It only uses text messages", "It's always about fish", "It can't include links"],
        answer: 0,
        explain: "Personal details make it more convincing, which is why oversharing online helps attackers.",
      },
      {
        q: "A supplier emails: \"Our bank details changed, please pay to this new account.\" What's the right check?",
        options: [
          "Call the supplier on a number you already had and confirm",
          "Reply to the email to confirm",
          "Call the number in the email signature",
          "Pay half to test it",
        ],
        answer: 0,
        explain: "If the email is fake, its reply address and phone number are fake too. Use a known channel.",
      },
    ],
  },
  {
    id: "k3",
    title: "Calls, Texts & Fake Helpers",
    topic: "Vishing, smishing and pretexting",
    kind: "lesson",
    xp: 30,
    cards: [
      {
        emoji: "📞",
        heading: "Vishing and smishing",
        body: "**Vishing** is voice phishing (phone calls). **Smishing** is SMS phishing (texts). Caller ID can be **spoofed** to show any name or number, even your bank's.",
      },
      {
        emoji: "🎬",
        heading: "Pretexting",
        body: "A **pretext** is a made-up story: \"Hi, I'm from IT, we're fixing your account, I just need you to read me the code we sent.\" The story gives them a reason to ask.",
        chat: { from: "IT Help Desk", text: "Hi! We're upgrading your account security. You'll get a code by text, just read it back to me to confirm." },
      },
      {
        emoji: "🔄",
        heading: "Hang up and call back",
        body: "The golden rule: **hang up**, then call the organisation using a number from **their official website** or the back of your card. Real staff will understand.",
      },
      {
        emoji: "🛑",
        heading: "Things real helpers never ask",
        body: "Real support never asks for your **password**, your **login codes**, to **install remote-control software** for them, or for payment in **gift cards or crypto**.",
        deeper:
          "\"Callback phishing\" sends a fake invoice or subscription email with a phone number. When you call to cancel, the scammer talks you into installing remote-access tools. AI voice cloning now lets attackers sound like a specific manager or relative, so verification habits matter more than recognising voices.",
      },
    ],
    quiz: [
      {
        q: "Your phone shows a call from \"Your Bank\". The caller asks you to confirm your login code. What's true?",
        options: [
          "Caller ID can be faked. Hang up and call the bank's official number",
          "It's definitely the bank, the screen says so",
          "Read the code, banks need it",
          "Give half the code",
        ],
        answer: 0,
        explain: "Spoofed caller ID is common. Your bank will never ask for login codes.",
      },
      {
        type: "sort",
        q: "Would a real helper ask for this?",
        bins: ["Normal request", "Scam sign"],
        items: [
          { text: "\"Can you tell me the code we just texted you?\"", bin: 1, why: "Codes are for you only." },
          { text: "\"Please restart your computer and try again\"", bin: 0, why: "A normal troubleshooting step." },
          { text: "\"Install this app so I can control your screen\"", bin: 1, why: "Remote-control requests are a classic scam." },
          { text: "\"Pay the fee with gift cards\"", bin: 1, why: "No real company takes gift-card payments for fees." },
          { text: "\"Check the official app for a message from us\"", bin: 0, why: "Pointing you to the official app is fine." },
        ],
        explain: "Codes, remote control and gift cards are scam signs. Restarting and using official apps is normal.",
      },
      {
        q: "What is pretexting?",
        options: ["Using a made-up story to get someone to share info", "Texting before an exam", "Sending a pre-written text", "Previewing a text message"],
        answer: 0,
        explain: "The pretext is the cover story that makes the request sound reasonable.",
      },
    ],
  },
  {
    id: "kr",
    title: "Recharge Station",
    topic: "Trickster's Carnival review",
    kind: "review",
    xp: 30,
    cards: [
      {
        emoji: "🔋",
        heading: "Carnival recharge",
        body: "The tricksters are counting on you to forget. Prove them wrong!",
      },
      {
        emoji: "🎛️",
        heading: "Key fact: levers",
        body: "**Authority, urgency, scarcity, social proof, liking, reciprocity**, plus **fear** and **curiosity**.",
      },
      {
        emoji: "🔄",
        heading: "Key fact: verify",
        body: "**Hang up and call back** on a known number. Check the **real email address** and **reply-to**.",
      },
    ],
    quiz: [
      {
        type: "match",
        q: "Match the attack to its channel.",
        pairs: [
          { left: "Vishing", right: "Phone call" },
          { left: "Smishing", right: "Text message" },
          { left: "Spear phishing", right: "Personalised email" },
          { left: "BEC", right: "Fake boss or supplier email" },
        ],
        explain: "Same trick, different delivery.",
      },
    ],
  },
  {
    id: "k4",
    title: "Real-World Hacks",
    topic: "Physical social engineering",
    kind: "lesson",
    xp: 30,
    cards: [
      {
        emoji: "🚪",
        heading: "Tailgating",
        body: "**Tailgating** (or piggybacking) is following someone through a locked door. Holding the door is polite, but in secure buildings everyone should **badge in** themselves.",
      },
      {
        emoji: "👀",
        heading: "Shoulder surfing",
        body: "**Shoulder surfing** is peeking at someone's screen or keypad to steal a PIN or password. Shield your screen in public, and use a **privacy screen** if you work in crowds.",
      },
      {
        emoji: "💾",
        heading: "Baiting",
        body: "**Baiting** leaves tempting bait, like a USB stick labelled \"**Salaries 2026**\" in a parking lot. Plug it in and it can install malware. **Never plug in unknown USBs**; hand them to IT.",
        visual: {
          kind: "grid",
          items: [
            { icon: "🚪", label: "Tailgating", desc: "Sneaking in behind you" },
            { icon: "👀", label: "Shoulder surfing", desc: "Watching you type" },
            { icon: "💾", label: "Baiting", desc: "Infected USB \"gifts\"" },
            { icon: "🗑️", label: "Dumpster diving", desc: "Searching thrown-out papers" },
            { icon: "🦺", label: "Impersonation", desc: "Fake uniform, fake badge" },
            { icon: "🔳", label: "QR stickers", desc: "Fake codes over real ones" },
          ],
        },
      },
      {
        emoji: "🦺",
        heading: "Hi-vis isn't ID",
        body: "A **uniform**, **clipboard** or **confident walk** isn't proof. Attackers dress as delivery drivers or repair techs. Ask for ID and check with reception.",
        deeper:
          "Penetration testers are sometimes hired to test physical security, with written permission. Defenses include badge-only entry, visitor logs, clean-desk policies, shredding documents, and a culture where challenging a stranger politely is normal and rewarded.",
      },
    ],
    quiz: [
      {
        q: "You find a USB stick labelled \"Exam Answers\" in the school hallway. What should you do?",
        options: ["Hand it to a teacher or IT without plugging it in", "Plug it in to see what's on it", "Plug it into a friend's laptop instead", "Keep it for later"],
        answer: 0,
        explain: "That's baiting. Unknown USBs can carry malware that runs when plugged in.",
      },
      {
        type: "match",
        q: "Match each trick to its name.",
        pairs: [
          { left: "Following you through a secure door", right: "Tailgating" },
          { left: "Watching you type your PIN", right: "Shoulder surfing" },
          { left: "Leaving an infected USB to be found", right: "Baiting" },
          { left: "Searching thrown-away papers", right: "Dumpster diving" },
        ],
        explain: "Physical tricks are social engineering too.",
      },
      {
        q: "Someone in a delivery vest asks you to let them into a staff-only area. What's best?",
        options: ["Politely send them to reception to be checked", "Let them in, the vest proves it", "Give them your badge", "Ignore it and walk away"],
        answer: 0,
        explain: "Clothing isn't ID. Reception can verify who they are.",
      },
    ],
  },
  {
    id: "k5",
    title: "Account Takeover Tricks",
    topic: "Credential stuffing, MFA fatigue and SIM swaps",
    kind: "lesson",
    xp: 35,
    cards: [
      {
        emoji: "🧺",
        heading: "Credential stuffing",
        body: "When a site is breached, attackers try those **leaked email + password** pairs on **other sites**. If you reused your password, they're in. That's why **one password per account** matters!",
        visual: {
          kind: "flow",
          steps: [
            { icon: "💥", label: "Site A breached" },
            { icon: "📋", label: "Passwords leaked" },
            { icon: "🤖", label: "Bots try them everywhere" },
            { icon: "🔓", label: "Reused password = break-in" },
          ],
        },
      },
      {
        emoji: "🔔",
        heading: "MFA fatigue",
        body: "Some logins send an \"**Approve sign-in?**\" push. Attackers with your password spam pushes at 2 a.m. hoping you tap **Approve** to make it stop. **Never approve a login you didn't start**, and change your password.",
      },
      {
        emoji: "📶",
        heading: "SIM swapping",
        body: "In a **SIM swap**, attackers trick a phone company into moving **your number** to their SIM. Then they get your **texted codes**. A carrier **PIN/port lock** and app-based codes help.",
      },
      {
        emoji: "🏅",
        heading: "The strongest locks",
        body: "Ranked from strong to weak: **passkeys or security keys** (phishing-resistant), then **authenticator app** codes with **number matching**, then **SMS codes**, then a password alone.",
        visual: {
          kind: "meter",
          title: "How hard to take over",
          rows: [
            { label: "Passkey / security key", value: 100, note: "Phishing-resistant" },
            { label: "Authenticator app + number match", value: 75, note: "Strong" },
            { label: "SMS code", value: 50, note: "Better than nothing" },
            { label: "Password only", value: 15, note: "Weakest" },
          ],
        },
        deeper:
          "CISA urges phishing-resistant MFA (FIDO2/WebAuthn or PKI smart cards) and, where push MFA is used, number matching: the user must type a number shown on the login screen, which defeats blind push-spam. Attackers also steal session cookies with malware (\"infostealers\") to skip MFA entirely, so device hygiene still matters.",
      },
    ],
    quiz: [
      {
        q: "You get 15 \"Approve sign-in?\" notifications at night that you didn't request. What should you do?",
        options: [
          "Deny them, change your password, and tell an adult or IT",
          "Approve one so they stop",
          "Turn your phone off and forget it",
          "Approve them all",
        ],
        answer: 0,
        explain: "Someone has your password and is trying MFA fatigue. Deny, and change that password.",
      },
      {
        q: "Why is reusing passwords dangerous?",
        options: [
          "A leak from one site lets attackers into your other accounts",
          "Sites run out of passwords",
          "It makes your keyboard wear out",
          "It isn't dangerous",
        ],
        answer: 0,
        explain: "Credential stuffing bots try leaked pairs on hundreds of sites in minutes.",
      },
      {
        type: "order",
        q: "Rank these logins from strongest to weakest.",
        steps: ["Passkey", "Authenticator app with number matching", "SMS code", "Password only"],
        explain: "Phishing-resistant methods sit at the top; a password alone is the weakest.",
      },
    ],
  },
  {
    id: "k6",
    title: "OSINT: What Can Strangers Find?",
    topic: "Open-source intelligence",
    kind: "lesson",
    xp: 35,
    cards: [
      {
        emoji: "🔭",
        heading: "What is OSINT?",
        body: "**OSINT** (open-source intelligence) is info gathered from **public** places: social posts, photos, school websites, sports results, online maps. Attackers use it to plan spear phishing.",
      },
      {
        emoji: "🧩",
        heading: "Puzzle pieces add up",
        body: "One post shows your **dog's name**. Another shows your **school jersey**. Another wishes you **happy birthday**. Together they answer security questions and build a convincing story.",
        visual: {
          kind: "flow",
          steps: [
            { icon: "🐶", label: "\"Happy birthday Biscuit!\"" },
            { icon: "🏫", label: "Team photo with school logo" },
            { icon: "🎂", label: "\"Sweet 13 today!\"" },
            { icon: "🎯", label: "Attacker's profile of you" },
          ],
        },
      },
      {
        emoji: "📸",
        heading: "Photos leak more",
        body: "Photos can contain hidden **location data** (EXIF/GPS), plus clues in reflections, windows, street signs and badges. Many apps strip location, but not all do.",
      },
      {
        emoji: "🧹",
        heading: "Shrink your footprint",
        body: "Make accounts **private**, review old posts, turn off **photo location**, use **fake answers** to security questions (stored in a password manager), and search your own name to see what's out there.",
        deeper:
          "OSINT is also a legitimate skill: journalists, investigators and defenders use it (for example to find leaked company data or verify war footage). The ethics line is purpose and permission: researching yourself or an authorised target is fine; stalking or doxxing people is harmful and often illegal.",
      },
    ],
    quiz: [
      {
        q: "A security question asks \"What was your first pet's name?\" and you've posted about Biscuit many times. What's the best fix?",
        options: [
          "Use a random fake answer and store it in a password manager",
          "Answer \"Biscuit\"",
          "Answer \"biscuit123\"",
          "Skip MFA instead",
        ],
        answer: 0,
        explain: "If the real answer is public, it's not a secret. A random answer can't be researched.",
      },
      {
        type: "sort",
        q: "Gives attackers OSINT, or keeps it safe?",
        bins: ["Keeps it safe", "Gives attackers clues"],
        items: [
          { text: "Private account, only friends you know", bin: 0, why: "Limits who can see." },
          { text: "Photo of your new house key", bin: 1, why: "Keys can be copied from photos!" },
          { text: "Posting your full birthday publicly", bin: 1, why: "Birthdays help with identity theft." },
          { text: "Turning off location on your camera", bin: 0, why: "Stops GPS hiding in photos." },
          { text: "Boarding pass photo before a trip", bin: 1, why: "Barcodes hold booking details." },
        ],
        explain: "Small details add up. Share less, and lock down what you do share.",
      },
      {
        q: "What does OSINT stand for?",
        options: ["Open-source intelligence", "Online secret internet", "Only safe internet", "Operating system interface"],
        answer: 0,
        explain: "Intelligence gathered from public, open sources.",
      },
    ],
  },
  {
    id: "kb",
    title: "Boss: The Ringmaster",
    topic: "Trickster's Carnival review",
    kind: "boss",
    xp: 90,
    cards: [
      {
        emoji: "🎩",
        heading: "The Ringmaster takes the stage!",
        body: "He has a trick for every person in the crowd: a fake call, a fake boss, a USB \"gift\" and a flood of login prompts. Name every trick and **verify everything**!",
      },
    ],
    quiz: [
      {
        type: "spot",
        q: "A text arrives. Tap every red flag.",
        frame: { style: "sms", from: "SecureBank Alerts" },
        parts: [
          { text: "SecureBank: " },
          { text: "Unusual login detected! ", flag: "Fear lever." },
          { text: "If this wasn't you, " },
          { text: "call our fraud team immediately ", flag: "Urgency lever." },
          { text: "at " },
          { text: "1-888-555-0199", flag: "Use the number on your card or official site, not one in a text." },
          { text: ". " },
          { text: "Have your login code ready.", flag: "Real banks never ask for codes." },
        ],
        explain: "Fear, urgency, a number you can't verify and a code request. Call the bank using the number on your card.",
      },
      {
        q: "An attacker knows your password. Which login method stops them best?",
        options: ["A passkey or security key", "A security question about your pet", "An SMS code", "A longer username"],
        answer: 0,
        explain: "Phishing-resistant MFA is the strongest common defense.",
      },
      {
        q: "A caller says they're from IT and need you to install a screen-sharing app \"to fix a virus\". What's this?",
        options: ["Pretexting to get remote access. Hang up and report it", "Normal IT support", "A software update", "A firewall check"],
        answer: 0,
        explain: "Unrequested remote-access requests are a classic trick. Verify through the official help desk.",
      },
      {
        type: "match",
        q: "Final round! Match the trick to the defense.",
        pairs: [
          { left: "Credential stuffing", right: "A unique password per account" },
          { left: "MFA fatigue", right: "Never approve a login you didn't start" },
          { left: "Business email compromise", right: "Call back on a known number" },
          { left: "Baiting", right: "Never plug in unknown USBs" },
        ],
        explain: "Every trick has a counter. You've learned them all!",
      },
    ],
  },
];
