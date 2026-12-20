/**
 * World 2: Spy Agency HQ ("Spot the tricks"). Rookie, ages 7+.
 *
 * Goals: recognise phishing and the red flags it uses (urgency, prizes, requests for
 * logins, odd senders); know game-currency and "free stuff" scams; read a web address
 * to find the real site; handle scary pop-ups; and check a message through another
 * channel. Sources: Be Internet Awesome "Don't Fall for Fake", NCSC CyberSprinters
 * ("what to do if you receive suspicious messages"), CISA Secure Our World
 * ("recognize and report phishing"), FTC QR-code warnings, ESET's Robux-scam guide.
 */
import type { Lesson } from "./types";

export const SPY_HQ_LESSONS: Lesson[] = [
  {
    id: "s1",
    title: "Spot the Phish",
    topic: "Phishing",
    kind: "lesson",
    xp: 15,
    cards: [
      {
        emoji: "🎣",
        heading: "What is phishing?",
        body: "**Phishing** (said \"fishing\") is when a trickster sends a fake message to **hook** you. The bait might be a prize, a scary warning, or a message that looks like it's from a friend.",
      },
      {
        emoji: "🪝",
        heading: "What they want",
        body: "Phishers want you to **click a link**, **type your password**, **share private info**, or **download a file**. That's how they steal accounts and sneak in bad software.",
      },
      {
        emoji: "🚩",
        heading: "Red flag spotter",
        body: "Watch for: **rush!** (\"in 10 minutes!\"), **prizes** you never entered for, requests for your **password**, a **strange sender**, and odd spelling.",
        visual: {
          kind: "email",
          from: "Game Support",
          address: "support@gamez-prizes.co",
          subject: "URGENT!! Your acount will be DELETED",
          body: "We detected a problem. **Log in within 10 minutes** or lose all your skins forever!",
          button: "Log in now",
        },
      },
      {
        emoji: "🛡️",
        heading: "Your agent move",
        body: "**Don't click, don't reply.** Show a trusted grown-up. If it might be real, open the app or website **yourself**, the normal way, and check there.",
        deeper:
          "Real companies don't need your password in an email or chat. Most apps and email services have a \"Report phishing\" or \"Report spam\" button. Reporting helps protect other people too.",
      },
    ],
    quiz: [
      {
        q: "What is phishing?",
        options: [
          "A fake message that tries to trick you into clicking or sharing info",
          "A fishing game on a tablet",
          "When your internet is slow",
          "A kind of computer update",
        ],
        answer: 0,
        explain: "Phishing uses bait, like prizes or scary warnings, to hook your clicks, passwords and private info.",
      },
      {
        type: "spot",
        q: "Tap every red flag in this email.",
        frame: { style: "email", from: "Game Support <support@gamez-prizes.co>", subject: "Your account" },
        parts: [
          { text: "Hi player! " },
          { text: "Your account will be DELETED in 10 minutes! ", flag: "Rushing you is a classic trick." },
          { text: "To keep it, " },
          { text: "reply with your username and password.", flag: "Real companies never ask for your password." },
          { text: " Thanks for playing. " },
          { text: "From: gamez-prizes.co", flag: "That's not the real game company's address." },
        ],
        explain: "Rushing, asking for your password, and an odd sender are three big red flags.",
      },
      {
        q: "You get a message that might be phishing. What's the best move?",
        options: [
          "Don't click. Show a grown-up, and check the real app yourself",
          "Click the link to see if it's real",
          "Reply and ask if they're a scammer",
          "Forward it to all your friends",
        ],
        answer: 0,
        explain: "Never use the message's own link to check it. Go to the real app or site the normal way, with a grown-up.",
      },
    ],
  },
  {
    id: "s2",
    title: "Too Good to Be True",
    topic: "Game and prize scams",
    kind: "lesson",
    xp: 15,
    cards: [
      {
        emoji: "🎁",
        heading: "The free stuff trap",
        body: "\"**FREE coins! FREE skins! You WON!**\" If it sounds too good to be true, it **almost always is**. Tricksters use prizes as bait.",
      },
      {
        emoji: "🪙",
        heading: "No such thing as a coin generator",
        body: "Sites that promise free game money (\"generators\") are **fakes**. Game currency only comes from the **official game or store**. Those sites want your login, or they hide nasty software.",
      },
      {
        emoji: "🤝",
        heading: "Trading tricks",
        body: "In trading games, scammers say \"**you go first**\", swap items at the last second, or offer to \"**hold**\" your items. Use the game's **official trade window** only, and never trade outside the game.",
      },
      {
        emoji: "🕹️",
        heading: "Cheats and mods",
        body: "Downloads that promise **cheats, hacks or free mods** often carry **malware**: bad software that can steal accounts. Ask a grown-up before downloading anything.",
        deeper:
          "Popular scams copy real brands, show fake comments saying \"it worked!\", and make you do \"human verification\" surveys. The surveys earn the scammer money and collect your info. Nothing is ever delivered.",
      },
    ],
    quiz: [
      {
        q: "A website says it can generate 50,000 free game coins. You just need to log in. What's true?",
        options: [
          "It's a scam. Coins only come from the official game",
          "It's real if the website looks colourful",
          "It's fine if lots of comments say it worked",
          "It's safe if you use a friend's account instead",
        ],
        answer: 0,
        explain: "There's no secret coin generator. Those sites steal logins, and fake comments are part of the trick.",
      },
      {
        type: "sort",
        q: "Scam or safe?",
        bins: ["Probably safe", "Scam alert!"],
        items: [
          { text: "Buying coins in the official game store with a grown-up", bin: 0, why: "The official store is the real way." },
          { text: "\"Type your password to claim your prize!\"", bin: 1, why: "Prizes never need your password." },
          { text: "\"Trade me your rare pet first, I'll send mine after\"", bin: 1, why: "\"You go first\" is a classic trade scam." },
          { text: "A free cheat download from a video comment", bin: 1, why: "Free cheats often hide malware." },
          { text: "Trading in the game's official trade window", bin: 0, why: "The game checks both sides of the trade." },
        ],
        explain: "Official stores and trade windows are safe. Prizes, generators and outside trades are traps.",
      },
      {
        q: "Which phrase is the biggest warning sign?",
        options: ["\"You WON! Claim in 5 minutes!\"", "\"Thanks for playing!\"", "\"Game update available\" in the app store", "\"Level complete\""],
        answer: 0,
        explain: "A prize you didn't enter for plus a countdown is a double red flag.",
      },
    ],
  },
  {
    id: "s3",
    title: "Link Detective",
    topic: "Reading web addresses",
    kind: "lesson",
    xp: 20,
    cards: [
      {
        emoji: "🔗",
        heading: "Every link has an address",
        body: "A link takes you to a **web address** (a URL). Tricksters make addresses that **look** real but aren't. Good agents read the address before trusting a page.",
      },
      {
        emoji: "🔎",
        heading: "Find the real name",
        body: "Look at the part right **before** the first single slash **/**. The last two chunks there, like **game.com**, tell you who really owns the site.",
        visual: {
          kind: "url",
          parts: [
            { text: "https://", label: "secure connection", tone: "info" },
            { text: "login.", label: "extra part", tone: "info" },
            { text: "game.com", label: "real owner", tone: "good" },
            { text: "/rewards", label: "page", tone: "info" },
          ],
          caption: "This one really belongs to game.com",
        },
      },
      {
        emoji: "🎭",
        heading: "Lookalike tricks",
        body: "Watch for **swapped letters** (g4me.com), **extra words** (game-rewards.com) and **real names at the start** (game.com.prizes.net). In that last one, the real owner is **prizes.net**!",
        visual: {
          kind: "url",
          parts: [
            { text: "https://", tone: "info" },
            { text: "game.com.", label: "a disguise", tone: "bad" },
            { text: "prizes.net", label: "real owner", tone: "bad" },
            { text: "/login", tone: "info" },
          ],
          caption: "Sneaky! This page belongs to prizes.net",
        },
      },
      {
        emoji: "🔐",
        heading: "The padlock isn't a seal of approval",
        body: "A **padlock** 🔒 means the connection is **private**, not that the site is **honest**. Scam sites can have padlocks too. And **QR codes** are links in disguise, so check where they go!",
        deeper:
          "On a computer, hover over a link to see where it really goes. On a phone, press and hold. Shortened links (like bit.ly/...) hide the address, so treat them with extra care. Scammers also stick fake QR codes on posters, parking meters and parcels.",
      },
    ],
    quiz: [
      {
        q: "Who really owns this address? https://games.com.free-skins.net/login",
        options: ["free-skins.net", "games.com", "login", "https"],
        answer: 0,
        explain: "The real owner is the last two chunks before the first single slash: free-skins.net. \"games.com\" at the start is a disguise.",
      },
      {
        type: "sort",
        q: "Real game site, or lookalike?",
        bins: ["Real (game.com)", "Lookalike"],
        items: [
          { text: "https://game.com/shop", bin: 0, why: "The owner is game.com." },
          { text: "https://help.game.com/faq", bin: 0, why: "help. is just a part of game.com." },
          { text: "https://g4me.com/login", bin: 1, why: "A 4 replaced the a." },
          { text: "https://game.com.rewards.io", bin: 1, why: "The real owner is rewards.io." },
          { text: "https://game-free-gems.com", bin: 1, why: "An extra word makes a different site." },
        ],
        explain: "Read the part just before the first single slash. The ending chunks name the real owner.",
      },
      {
        q: "A site shows a padlock 🔒. What does that tell you?",
        options: [
          "The connection is private, but the site could still be a scam",
          "The site is 100% safe and honest",
          "The site is run by the police",
          "You can type your password anywhere on it",
        ],
        answer: 0,
        explain: "The padlock only means nobody can easily snoop on the connection. It doesn't prove who runs the site.",
      },
    ],
  },
  {
    id: "sr",
    title: "Recharge Station",
    topic: "Spy HQ review",
    kind: "review",
    xp: 20,
    cards: [
      {
        emoji: "🔋",
        heading: "Recharge, Agent!",
        body: "Let's pull those spy skills out of your memory. Pulling facts back out is what makes them **stick**.",
      },
      {
        emoji: "🚩",
        heading: "Key fact: red flags",
        body: "**Rushing**, **prizes**, requests for **passwords**, **strange senders** and **bad spelling**.",
      },
      {
        emoji: "🔎",
        heading: "Key fact: real owner",
        body: "Read the bit just before the **first single slash**. **game.com.prizes.net** belongs to **prizes.net**.",
      },
    ],
    quiz: [
      {
        q: "A message says: \"You won free gems! Log in at gems-for-you.net\". How many red flags can you spot?",
        options: [
          "Two: a prize you didn't enter for, and a strange site asking for your login",
          "None, it sounds great",
          "One: the word \"gems\"",
          "It depends on the colour of the button",
        ],
        answer: 0,
        explain: "A surprise prize plus a login request on a site that isn't the real game: classic phishing.",
      },
    ],
  },
  {
    id: "s4",
    title: "Pop-Up Panic",
    topic: "Scareware and fake buttons",
    kind: "lesson",
    xp: 20,
    cards: [
      {
        emoji: "😱",
        heading: "Scary pop-ups",
        body: "Some pop-ups scream \"**VIRUS DETECTED!**\" with flashing colours and alarm sounds. They want you to **panic** and click. Real security warnings don't act like that.",
        visual: {
          kind: "popup",
          title: "⚠️ WARNING! 5 VIRUSES FOUND!",
          text: "Your device will be DAMAGED. Call 1-800-FIX-NOW or click to clean now!",
          buttons: ["CLEAN NOW", "Call support"],
        },
      },
      {
        emoji: "☎️",
        heading: "Never call the number",
        body: "Pop-ups with a **phone number** are \"tech support\" scams. The person on the phone will try to get **money** or **control of your device**. Don't call. Tell a grown-up.",
      },
      {
        emoji: "⬇️",
        heading: "Fake download buttons",
        body: "Download sites often show big **fake \"Download\" buttons** that are really **ads**. The wrong one can install junk. Get apps and games from **official stores** only.",
      },
      {
        emoji: "❌",
        heading: "Your escape plan",
        body: "Don't click **anything inside** the pop-up, not even \"X\" or \"Cancel\", which can be fake too. **Close the tab or app**, and tell a grown-up.",
        deeper:
          "On a computer, closing the whole browser (or using the Task Manager / Force Quit) gets rid of pop-ups that \"won't let you leave\". Real antivirus alerts come from the security app you installed, not from a website.",
      },
    ],
    quiz: [
      {
        q: "A web page flashes: \"VIRUS FOUND! Call this number now!\" What should you do?",
        options: [
          "Close the tab or app and tell a grown-up",
          "Call the number quickly",
          "Click CLEAN NOW",
          "Click the X inside the pop-up",
        ],
        answer: 0,
        explain: "Don't click anything inside it. Close the whole tab or app, then tell a grown-up.",
      },
      {
        q: "Why do scary pop-ups use flashing colours, alarms and countdowns?",
        options: ["To make you panic so you don't stop and think", "Because real virus scanners look like that", "To make the page load faster", "Because the law requires it"],
        answer: 0,
        explain: "Panic stops people thinking. When something rushes and scares you, that's the moment to slow down.",
      },
      {
        q: "Where is the safest place to download a new game?",
        options: ["The official app store, with a grown-up's OK", "The biggest Download button on any site", "A link in a video comment", "A pop-up that says \"free game\""],
        answer: 0,
        explain: "Official stores check apps. Random download buttons are often ads or traps.",
      },
    ],
  },
  {
    id: "s6",
    title: "Check the Messenger",
    topic: "Texts, calls and hacked friends",
    kind: "lesson",
    xp: 20,
    cards: [
      {
        emoji: "📱",
        heading: "Phishing by text",
        body: "Tricks come by **text** too (called **smishing**): \"Your parcel is stuck, pay $1 here\", \"Your account is locked\". Same red flags, smaller screen!",
        visual: {
          kind: "sms",
          from: "+1 (555) 019-2834",
          text: "PostDelivery: your parcel is on hold. Pay $1.99 fee: http://post-deliveryy.help/pay",
        },
      },
      {
        emoji: "🙊",
        heading: "When a friend acts weird",
        body: "Sometimes a **friend's account gets hacked**, and the hacker messages everyone: \"lol is this you in this video?\" or \"can you send me a code?\" It looks like your friend, but it isn't.",
        chat: { from: "BestBuddy_Max", text: "omg is this u in this vid?? 😂 bit.ly/x7Qz" },
      },
      {
        emoji: "🔄",
        heading: "Check another way",
        body: "If a message seems strange, **check another way**: ask your friend in person, or have a grown-up call them on a number you already know. Never use the contact info in the strange message.",
      },
      {
        emoji: "🔢",
        heading: "Codes are secret too",
        body: "Never share a **login code** sent to you, even with someone who says they're from the game or your friend. Those codes are like a **spare key** to your account.",
        deeper:
          "A common trick: \"I accidentally sent my code to your number, can you send it back?\" The code is really for *your* account, and sending it lets them take it over.",
      },
    ],
    quiz: [
      {
        q: "Your friend's account sends: \"can u send me the 6-digit code u just got? its for a prize\". What's going on?",
        options: [
          "Their account is probably hacked. Don't send the code, and tell your friend another way",
          "Your friend needs help, so send it",
          "Send half the code to be safe",
          "Ask them to send their code first",
        ],
        answer: 0,
        explain: "Codes sent to you are keys to YOUR account. A friend asking for one is a sign their account was hacked.",
      },
      {
        type: "spot",
        q: "Tap the red flags in this text.",
        frame: { style: "sms", from: "+1 (555) 019-2834" },
        parts: [
          { text: "PostDelivery: " },
          { text: "your parcel is on hold. ", flag: "Did you even order a parcel? Surprise problems are bait." },
          { text: "Pay a small fee " },
          { text: "today only ", flag: "Rushing you." },
          { text: "at " },
          { text: "post-deliveryy.help/pay", flag: "A strange, misspelled address." },
        ],
        explain: "A surprise problem, a rush, and a weird address. Real delivery companies don't ask you to pay through random links.",
      },
      {
        q: "What's the best way to check if a strange message from a friend is real?",
        options: ["Ask them another way, like in person or by a known phone number", "Reply to the same message and ask", "Click the link to find out", "Post about it publicly"],
        answer: 0,
        explain: "If the account is hacked, the hacker answers replies. Checking another way reaches the real person.",
      },
    ],
  },
  {
    id: "s5",
    title: "Boss: The Phantom Phisher",
    topic: "Spy HQ review",
    kind: "boss",
    xp: 50,
    cards: [
      {
        emoji: "👻",
        heading: "The Phantom Phisher has struck!",
        body: "HQ's inboxes are flooded with fake messages. The **Phantom Phisher** is hiding in them. Spot every trick to send the Phantom packing!",
      },
    ],
    quiz: [
      {
        type: "spot",
        q: "This email landed in HQ's inbox. Tap every red flag!",
        frame: { style: "email", from: "Agent Rewards <rewards@spyhq-bonus.win>", subject: "🎉 Congratulations Agent!!" },
        parts: [
          { text: "Congratulations! " },
          { text: "You have been selected for a FREE tablet! ", flag: "A prize you never entered for." },
          { text: "To claim it, " },
          { text: "enter your home address and password ", flag: "Prizes never need passwords or your address." },
          { text: "at the link below " },
          { text: "before midnight tonight.", flag: "A deadline to rush you." },
          { text: " Have a nice day." },
        ],
        explain: "Surprise prize, private info request, and a countdown: the Phantom's favourite combo.",
      },
      {
        q: "Who owns this link? https://spyhq.com.secure-login.ru/agent",
        options: ["secure-login.ru", "spyhq.com", "agent", "https"],
        answer: 0,
        explain: "Look right before the first single slash. The ending chunks, secure-login.ru, are the real owner.",
      },
      {
        q: "You scan a QR code on a poster and it opens a page asking for your game login. What should you do?",
        options: [
          "Close it. Log in only through the real app",
          "Log in, since QR codes are always safe",
          "Scan it again to be sure",
          "Share the QR code with friends",
        ],
        answer: 0,
        explain: "QR codes are just links in disguise. Anyone can print one, so treat them like any other link.",
      },
      {
        type: "order",
        q: "A suspicious message arrives. Put your agent moves in order.",
        steps: ["Pause, don't click or reply", "Show a trusted grown-up", "Check the real app or site yourself", "Report and delete the message"],
        explain: "Stop first, get help, check safely, then report so it can't trick anyone else.",
      },
    ],
  },
];
