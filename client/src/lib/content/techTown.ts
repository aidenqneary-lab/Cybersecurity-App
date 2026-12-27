/**
 * Level 1: Tech Town ("Agent Basics").
 *
 * Learning goals, matched to the "share with care" and "secure your secrets"
 * strands that Be Internet Awesome, Common Sense Education and the UK's Education
 * for a Connected World (ages 7–11) all start with:
 *   1. Tell private information apart from things that are fine to share.
 *   2. Pause, think, and tell a trusted grown-up when someone asks for private info.
 *   3. Ask before sharing photos, including photos of other people.
 *   4. Make long passphrases from random words (NCSC "three random words"; NIST SP
 *      800-63B-4 asks for 15+ characters), keep them secret, and use a different
 *      one for each account.
 *   5. Know that two-step login is an extra lock, and that "free stuff" offers that
 *      ask for passwords are tricks.
 *
 * Writing rules: short sentences, talk to the reader as "you", one idea per card,
 * concrete examples, key words in **bold**, every answer explains *why*, and no
 * scare tactics. See docs/curriculum.md for the research behind these choices.
 */
import type { Lesson } from "./types";

export const TECH_TOWN_LESSONS: Lesson[] = [
  {
    id: "t1",
    title: "Private Info Patrol",
    topic: "Private information",
    kind: "lesson",
    xp: 15,
    cards: [
      {
        emoji: "🕵️",
        heading: "Welcome to Tech Town, Agent!",
        body: "Every agent has secrets to protect. Online, your secrets are your **private information**: facts that could help a stranger find you or pretend to be you.",
      },
      {
        emoji: "🔒",
        heading: "Keep these private",
        body: "Your **full name**, **home address**, **school**, **phone number**, **birthday** and **passwords** stay secret online. Photos can give them away too, like a street sign or a school logo!",
        visual: {
          kind: "compare",
          left: { title: "Keep private", tone: "bad", items: ["Full name", "Home address", "School", "Phone number", "Birthday", "Passwords"] },
          right: { title: "OK to share", tone: "good", items: ["Favorite color", "A game you love", "Your agent name", "Your art"] },
        },
      },
      {
        emoji: "😄",
        heading: "These are OK to share",
        body: "Your **favorite color**, a **game you love**, or your **agent name** are fine to share. They're fun, and they don't tell anyone who you are or where you are.",
      },
      {
        emoji: "🛑",
        heading: "Pause, think, tell",
        body: "If a website, game or person asks for private info, **pause**. **Think**: do I really know who's asking? Then **tell** a trusted grown-up. You will never be in trouble for asking!",
      },
    ],
    quiz: [
      {
        q: "A game asks: \"What school do you go to?\" What should you do?",
        options: [
          "Skip it and ask a grown-up",
          "Type your school's name",
          "Type your friend's school instead",
          "Type your home address",
        ],
        answer: 0,
        explain: "Your school tells strangers where you are every day. Skip the question and check with a grown-up.",
      },
      {
        q: "Which one is OK to share in a game chat?",
        options: ["Your favorite animal", "Your home address", "Your phone number", "Your password"],
        answer: 0,
        explain: "Favorite things don't help anyone find you. Addresses, phone numbers and passwords stay secret.",
      },
      {
        q: "Someone you met in a game sends this message. What's the best move?",
        chat: { from: "CoolGamer", text: "hey! im 10 too 😀 whats ur real name and where do u live?" },
        options: [
          "Don't answer, and tell a trusted grown-up",
          "Tell them, because they're your age",
          "Share your name but not where you live",
          "Ask for their address first",
        ],
        answer: 0,
        explain: "You can't see who's really typing, and anyone can say they're 10. Keep your info private and tell a grown-up you trust.",
      },
    ],
  },
  {
    id: "t2",
    title: "Share or Keep?",
    topic: "Safe sharing",
    kind: "quiz",
    xp: 20,
    cards: [],
    quiz: [
      {
        type: "sort",
        q: "Sort it! Is each one OK to share online, or should you keep it private?",
        bins: ["OK to share", "Keep private"],
        items: [
          { text: "Your favorite food", bin: 0, why: "Favorite things are safe to share." },
          { text: "Your home address", bin: 1, why: "Your address shows where you live." },
          { text: "Your agent name", bin: 0, why: "A made-up name keeps your real name safe." },
          { text: "Your phone number", bin: 1, why: "Strangers could use it to contact you." },
          { text: "Your password", bin: 1, why: "Passwords are only for you and your grown-up." },
          { text: "A drawing of a dragon", bin: 0, why: "Your art doesn't give away private info." },
        ],
        explain: "Share fun things. Keep anything that shows who you are or where you are private.",
      },
      {
        type: "sort",
        q: "Photo check! Which photos are OK to post, and which need a grown-up's OK first?",
        bins: ["OK to post", "Ask a grown-up first"],
        items: [
          { text: "A sunset over the park", bin: 0, why: "Nothing private in it." },
          { text: "You in front of your school sign", bin: 1, why: "It shows where you are every day." },
          { text: "A drawing you made", bin: 0, why: "Your art is great to share." },
          { text: "You on your front steps with your house number showing", bin: 1, why: "The house number can show where you live." },
          { text: "Your team jersey with your full name on it", bin: 1, why: "It shows your full name." },
        ],
        explain: "Before you post a photo, check the background for names, signs and numbers.",
      },
      {
        q: "Your friend wants to post a group photo with you in it. What should they do first?",
        options: [
          "Ask everyone in the photo if it's OK",
          "Post it fast before anyone notices",
          "Add everyone's full names to it",
          "Only ask the person who looks the best",
        ],
        answer: 0,
        explain: "Good agents ask before sharing photos of other people. Their picture is their private info too!",
      },
    ],
  },
  {
    id: "t6",
    title: "Footprint Tracks",
    topic: "Digital footprint",
    kind: "lesson",
    xp: 15,
    cards: [
      {
        emoji: "👣",
        heading: "You leave tracks online",
        body: "Every post, comment, like and photo leaves a **digital footprint**: a trail that shows where you've been online. Lots of it is saved for a very long time.",
      },
      {
        emoji: "📸",
        heading: "Screenshots are forever",
        body: "Even if you **delete** something, someone may already have a **screenshot** or a copy. Disappearing messages can be saved too. Once it's out, you can't fully take it back.",
      },
      {
        emoji: "🪧",
        heading: "The billboard test",
        body: "Before you post, ask: **Would I be OK if this was on a giant billboard** for my family, teachers and future friends to see? If not, don't post it.",
        visual: {
          kind: "post",
          author: "you_the_agent",
          text: "Just built the BEST sandcastle at the beach!! 🏰",
          image: "🏖️",
          stats: "❤️ 12   💬 3",
        },
      },
      {
        emoji: "🌟",
        heading: "Make good tracks",
        body: "Your footprint can be **awesome**: art you're proud of, kind comments, cool projects. Share things that show the best version of you, and keep private info out of it.",
        deeper:
          "Colleges, clubs and employers sometimes search people's names online. Apps also collect data you don't see, like your location, what you tap and how long you watch. Checking privacy settings with a grown-up shrinks that hidden part of your footprint too.",
      },
    ],
    quiz: [
      {
        q: "You delete a silly post after 5 minutes. Is it gone forever?",
        options: [
          "Not for sure: someone could have screenshotted or saved it",
          "Yes, deleting erases it from everywhere",
          "Yes, if fewer than 10 people saw it",
          "Only if you also restart your device",
        ],
        answer: 0,
        explain: "Copies and screenshots can live on. That's why we think before we post, not after.",
      },
      {
        q: "Which post passes the billboard test?",
        options: [
          "A photo of a drawing you made",
          "A mean joke about a classmate",
          "Your report card with your full name",
          "A photo of your house with the number showing",
        ],
        answer: 0,
        explain: "Your art is safe and shows the best of you. Mean jokes hurt people, and the others give away private info.",
      },
      {
        type: "sort",
        q: "Good tracks or bad tracks?",
        bins: ["Good tracks", "Bad tracks"],
        items: [
          { text: "A kind comment on a friend's video", bin: 0, why: "Kindness makes a great footprint." },
          { text: "A video of your science project", bin: 0, why: "Something you're proud of, with no private info." },
          { text: "Sharing a photo of a friend without asking", bin: 1, why: "Always ask before posting someone else." },
          { text: "Posting where you are right now", bin: 1, why: "Your live location is private info." },
        ],
        explain: "Share things that are kind and safe, and leave out private info and other people's photos.",
      },
    ],
  },
  {
    id: "tr",
    title: "Recharge Station",
    topic: "Tech Town review",
    kind: "review",
    xp: 20,
    cards: [
      {
        emoji: "🔋",
        heading: "Time to recharge!",
        body: "Agents remember more when they **practise remembering**. Flip through these key facts, then answer questions from your earlier missions.",
      },
      {
        emoji: "🔒",
        heading: "Key fact: private info",
        body: "**Full name, address, school, phone, birthday, passwords** stay private. Favorite things and your agent name are OK.",
      },
      {
        emoji: "🛑",
        heading: "Key fact: pause, think, tell",
        body: "If anyone asks for private info, **pause**, **think** about who's asking, and **tell** a trusted grown-up.",
      },
      {
        emoji: "👣",
        heading: "Key fact: footprints",
        body: "Posts can last **forever**. Use the **billboard test** and ask before sharing photos of other people.",
      },
    ],
    quiz: [
      {
        q: "Quick! What are the three steps when someone asks for private info?",
        options: ["Pause, think, tell", "Reply, share, forget", "Click, scroll, post", "Hide, delete, ignore"],
        answer: 0,
        explain: "Pause, think, tell. It works for strangers, games, websites and pop-ups.",
      },
    ],
  },
  {
    id: "t3",
    title: "Password Power",
    topic: "Strong passwords",
    kind: "lesson",
    xp: 15,
    cards: [
      {
        emoji: "🔑",
        heading: "Your secret key",
        body: "A **password** is the key to your account. Anyone with your key can get in, play as you, or use up your stuff.",
      },
      {
        emoji: "📏",
        heading: "Long beats tricky",
        body: "The best passwords are **long**. Stick three or four **random words** together, like the words in **TacoRocketPuddleZebra**. It's hard to guess but easy to remember. (Make your own, don't copy this one!)",
      },
      {
        emoji: "🙅",
        heading: "Easy to guess is easy to crack",
        body: "Skip your **name**, **birthday**, **pet's name**, or **123456**. People can guess those, and computers can try millions of guesses super fast.",
        visual: {
          kind: "meter",
          title: "How long a computer needs to guess it",
          rows: [
            { label: "123456", value: 2, note: "Instantly" },
            { label: "Max2016", value: 8, note: "Seconds" },
            { label: "TacoRocket", value: 45, note: "Years" },
            { label: "TacoRocketPuddleZebra", value: 100, note: "Way longer than forever" },
          ],
        },
        deeper:
          "Attackers don't guess one by one by hand. Software tries lists of leaked passwords and every common pattern, billions of guesses a second on stolen password files. Each extra random word multiplies the work, which is why length beats swapping an 'a' for an '@'. (Times are rough examples.)",
      },
      {
        emoji: "🤫",
        heading: "Keep it secret",
        body: "Only share your passwords with your **parent or guardian**. Not friends, not even best friends! Never type one into a site that promises free stuff.",
      },
      {
        emoji: "🗝️",
        heading: "One key per door",
        body: "Use a **different password** for each account. If one gets out, your other accounts stay safe. A grown-up can help you keep them in a **password manager**.",
      },
    ],
    quiz: [
      {
        q: "Which password is the strongest?",
        options: ["PurpleTigerEatsTacos", "Sam2016", "password", "123456"],
        answer: 0,
        explain: "Four random words make a long password that's hard to guess. Names, years and common words are easy to guess.",
      },
      {
        q: "Your best friend asks for your game password so they can level you up. What do you say?",
        options: [
          "\"No thanks, my password is just for me and my grown-up.\"",
          "\"Sure, you're my best friend!\"",
          "\"OK, but promise not to tell anyone.\"",
          "\"I'll send it, but with one letter changed.\"",
        ],
        answer: 0,
        explain: "Even good friends can make mistakes. Passwords are only shared with a parent or guardian.",
      },
      {
        q: "Why should every account have a different password?",
        options: [
          "If one gets out, the others stay safe",
          "So you can forget them all",
          "Because games run out of passwords",
          "It makes your device faster",
        ],
        answer: 0,
        explain: "One key per door! If someone finds one key, they still can't open your other doors.",
      },
    ],
  },
  {
    id: "t4",
    title: "Passphrase Lab",
    topic: "Passphrases and two-step login",
    kind: "lesson",
    xp: 15,
    cards: [
      {
        emoji: "🧪",
        heading: "Welcome to the lab",
        body: "Let's build a **practice passphrase**! Pick words that don't go together. The weirder, the better.",
      },
      {
        emoji: "🔤",
        heading: "Build it",
        body: "Tap four words to build your practice passphrase. Aim for **15 or more letters**.",
        activity: "passphrase",
      },
      {
        emoji: "📲",
        heading: "Extra lock: two-step login",
        body: "Some accounts can ask for a **second step**, like a code sent to a grown-up's phone. Even if someone learns the password, they still can't get in. Ask a grown-up to turn it on.",
        visual: {
          kind: "flow",
          steps: [
            { icon: "🔑", label: "Password" },
            { icon: "📲", label: "Code or tap" },
            { icon: "✅", label: "You're in!" },
          ],
          caption: "Two locks on one door",
        },
      },
    ],
    quiz: [
      {
        q: "Which is the best passphrase recipe?",
        options: [
          "Three or four random words stuck together",
          "Your name plus your birthday",
          "Your pet's name with a 1 at the end",
          "One word typed twice",
        ],
        answer: 0,
        explain: "Random words make passphrases long and hard to guess. Names and birthdays are easy to guess.",
      },
      {
        q: "Which passphrase is the hardest to guess?",
        options: ["CactusLaserBubbleSock", "ILoveMyDogMax", "LiamSmith123", "SoccerSoccer"],
        answer: 0,
        explain: "Random words win! A pet's name, your own name or a favorite sport are things people could guess.",
      },
      {
        q: "What does two-step login do?",
        options: [
          "Adds a second check, so a password alone isn't enough",
          "Makes you type your password twice",
          "Shares your password with friends",
          "Turns your password off",
        ],
        answer: 0,
        explain: "The second step is an extra lock. Someone would need your password *and* the code.",
      },
    ],
  },
  {
    id: "t5",
    title: "Boss: The Vault Lock",
    topic: "Tech Town review",
    kind: "boss",
    xp: 40,
    cards: [
      {
        emoji: "🦹",
        heading: "Snoop the Data Gobbler is here!",
        body: "Snoop wants to gobble up Tech Town's secrets: names, addresses and passwords. Use everything you've learned to keep the **vault locked**. Beat Snoop before your shields run out!",
      },
    ],
    // Boss battles use these questions plus a mix from earlier Tech Town lessons.
    quiz: [
      {
        q: "This pops up while you're playing. What should you do?",
        chat: { from: "FreeCoins_Official", text: "🎁 FREE 10,000 coins for your game! Just log in here with your username and password!" },
        options: [
          "Close it and tell a grown-up",
          "Log in fast before it's gone",
          "Send only your password",
          "Share the link so friends get coins too",
        ],
        answer: 0,
        explain: "\"Free\" prizes that ask for your password are tricks to steal accounts. Only log in on the real app, and tell a grown-up.",
      },
      {
        type: "sort",
        q: "Vault check! Lock it up, or OK to share?",
        bins: ["OK to share", "Lock it up"],
        items: [
          { text: "Your password", bin: 1, why: "Only for you and your grown-up." },
          { text: "Your school's name", bin: 1, why: "It shows where you are every day." },
          { text: "Your agent name", bin: 0, why: "It keeps your real name private." },
          { text: "Your favorite game", bin: 0, why: "Fun facts are safe." },
          { text: "Your birthday", bin: 1, why: "It can help someone pretend to be you." },
        ],
        explain: "Lock up anything that shows who you are, where you are, or opens your accounts.",
      },
      {
        q: "Someone online asks you to keep your chats a secret from your parents. What should you do?",
        options: [
          "Stop chatting and tell a trusted grown-up",
          "Keep the secret so they stay your friend",
          "Delete the chats so nobody sees them",
          "Only tell another kid",
        ],
        answer: 0,
        explain: "Safe people don't ask kids to keep secrets from their grown-ups. Telling is always the right move, and you won't be in trouble.",
      },
    ],
  },
];

/** Word tiles for the Passphrase Lab activity: random, everyday, easy to spell. */
export const PASSPHRASE_WORDS = [
  "Taco", "Rocket", "Puddle", "Zebra", "Cactus", "Laser", "Bubble", "Sock",
  "Pickle", "Comet", "Waffle", "Hippo", "Banjo", "Igloo", "Noodle", "Tornado",
  "Muffin", "Robot", "Jelly", "Volcano", "Pepper", "Kazoo", "Marble", "Walrus",
];
