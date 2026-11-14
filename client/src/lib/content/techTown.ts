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
import type { Lesson } from "../gameData";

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
    cards: [],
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
