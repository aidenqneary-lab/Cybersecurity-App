/**
 * World 5: Mirror Maze ("Real or fake?"). Agent level, ages 9+.
 *
 * Goals: tell misinformation from disinformation and know why fakes spread; check
 * claims with lateral reading (SIFT); spot edited and AI-made images, deepfakes and
 * voice clones, and use a family safe word; use AI chatbots safely (they can be
 * wrong, don't share private info, they aren't people); and understand algorithms,
 * ads, influencers and clickbait.
 *
 * Sources: Be Internet Awesome "Don't Fall for Fake" and its AI Literacy Guide
 * (grades 2–8); Mike Caulfield's SIFT method and Stanford lateral-reading research
 * (Wineburg & McGrew; AFT 2025); FBI and FTC advice on AI voice-clone scams (family
 * secret word); MediaSmarts tip sheet on AI content; Common Sense AI literacy.
 */
import type { Lesson } from "./types";

export const MIRROR_MAZE_LESSONS: Lesson[] = [
  {
    id: "m1",
    title: "Fact or Fake?",
    topic: "Misinformation",
    kind: "lesson",
    xp: 20,
    cards: [
      {
        emoji: "🪞",
        heading: "Welcome to the Mirror Maze",
        body: "Online, not everything is what it looks like. Some posts are **true**, some are **mistakes**, and some are **made up on purpose**. Agents learn to tell the difference.",
      },
      {
        emoji: "📰",
        heading: "Two kinds of wrong",
        body: "**Misinformation** is wrong info shared by mistake. **Disinformation** is wrong info shared **on purpose** to fool people.",
        visual: {
          kind: "compare",
          left: { title: "Misinformation", tone: "info", items: ["Wrong", "Shared by mistake", "\"I thought it was true!\""] },
          right: { title: "Disinformation", tone: "bad", items: ["Wrong", "Shared on purpose", "To fool, scare or sell"] },
        },
      },
      {
        emoji: "💸",
        heading: "Why people make fakes",
        body: "For **clicks** and **money** (ads pay per view), to **sell** things, to make people **angry** or **scared**, or just as a **prank**.",
      },
      {
        emoji: "😡",
        heading: "Feelings are a clue",
        body: "Fakes are built to make you feel **shocked**, **angry** or **excited** so you share fast. When a post gives you a big feeling, that's your cue to **slow down and check**.",
        visual: {
          kind: "post",
          author: "TotallyRealNews247",
          text: "BREAKING!!! Scientists CONFIRM chocolate makes you fly 🚀🍫 SHARE before they DELETE this!!!",
          stats: "🔁 48K shares",
        },
      },
    ],
    quiz: [
      {
        q: "Your aunt shares a wrong fact, but she truly believed it. That's...",
        options: ["Misinformation", "Disinformation", "A deepfake", "Encryption"],
        answer: 0,
        explain: "Wrong info shared by mistake is misinformation. On purpose would be disinformation.",
      },
      {
        type: "spot",
        q: "Tap the clues that this post might be fake.",
        frame: { style: "post", from: "TotallyRealNews247" },
        parts: [
          { text: "BREAKING!!! ", flag: "Shouting and lots of !!! are built to excite you." },
          { text: "Scientists " },
          { text: "CONFIRM chocolate makes you fly ", flag: "An unbelievable claim with no source named." },
          { text: "🚀🍫 " },
          { text: "SHARE before they DELETE this!!!", flag: "Pressure to share fast is a big red flag." },
        ],
        explain: "Shouting, wild claims with no source, and \"share before it's deleted\" are classic fake-news moves.",
      },
      {
        q: "A post makes you super angry. What's the smart move?",
        options: ["Slow down and check it before sharing", "Share it right away so people know", "Comment something angry", "Screenshot and send it to everyone"],
        answer: 0,
        explain: "Big feelings are what fakes are designed for. Pause, then check.",
      },
    ],
  },
  {
    id: "m2",
    title: "Lateral Reading Like a Pro",
    topic: "Checking sources with SIFT",
    kind: "lesson",
    xp: 20,
    cards: [
      {
        emoji: "↔️",
        heading: "Read sideways",
        body: "Pro fact-checkers don't just read the page. They open **new tabs** to see what **other sources** say about it. That's called **lateral reading** (reading sideways).",
      },
      {
        emoji: "🔬",
        heading: "The SIFT method",
        body: "**S**top. **I**nvestigate the source. **F**ind better coverage. **T**race it back to the original.",
        visual: {
          kind: "flow",
          steps: [
            { icon: "✋", label: "Stop" },
            { icon: "🕵️", label: "Investigate source" },
            { icon: "📚", label: "Find better coverage" },
            { icon: "🧵", label: "Trace to original" },
          ],
        },
      },
      {
        emoji: "🏷️",
        heading: "Who's behind it?",
        body: "Search the **website or account name** in a new tab. Is it a known news group, a joke site, a company selling something? Looking \"official\" doesn't mean it's **trustworthy**.",
      },
      {
        emoji: "🧵",
        heading: "Trace it back",
        body: "Quotes and photos get **cropped** and taken out of context. Find where it **first appeared**. If no trusted source is reporting a huge story, be suspicious.",
        deeper:
          "Stanford researchers found that professional fact-checkers beat history professors and top students at judging websites, mostly because they left the page quickly to see what others said about it. A good trick: search the site's name plus \"Wikipedia\" or \"fact check\". A .org address or a nice design proves nothing.",
      },
    ],
    quiz: [
      {
        type: "order",
        q: "Put the SIFT steps in order.",
        steps: ["Stop", "Investigate the source", "Find better coverage", "Trace it to the original"],
        explain: "Stop first, then check who made it, what others say, and where it really came from.",
      },
      {
        q: "What is lateral reading?",
        options: [
          "Leaving the page to see what other sources say about it",
          "Reading every word on the page very slowly",
          "Reading the comments only",
          "Reading the page upside down",
        ],
        answer: 0,
        explain: "Fact-checkers open new tabs to check the source. Staying on the page lets it convince you.",
      },
      {
        q: "A site called \"Official Science Truth Center\" makes a shocking claim. What's your first check?",
        options: [
          "Search who runs the site and what trusted sources say",
          "Trust it, because it says \"official\"",
          "Check if it has nice pictures",
          "Count how many ads it has",
        ],
        answer: 0,
        explain: "Anyone can name a site \"official\". Investigate the source in a new tab.",
      },
    ],
  },
  {
    id: "m3",
    title: "Deepfakes & Voice Clones",
    topic: "Edited media and AI fakes",
    kind: "lesson",
    xp: 25,
    cards: [
      {
        emoji: "🖼️",
        heading: "Pictures can lie",
        body: "Photos can be **edited**, **cropped**, or made from scratch by **AI**. A picture alone doesn't prove something happened.",
      },
      {
        emoji: "🤖",
        heading: "What's a deepfake?",
        body: "A **deepfake** is a fake video, picture or voice made with AI to look like a **real person** saying or doing something they never did.",
      },
      {
        emoji: "🔍",
        heading: "Clues (that are getting harder)",
        body: "Look for **weird hands**, **blurry edges**, **jumbled text**, odd **shadows**, or mouths that don't match words. But AI keeps improving, so **checking the source** matters more than spotting glitches.",
      },
      {
        emoji: "📞",
        heading: "The family safe word",
        body: "Scammers can **clone a voice** from a short clip and call pretending to be family in trouble. Agree on a **secret family safe word** in person. If a caller can't say it, **hang up** and call the person back on their real number.",
        deeper:
          "The FBI and FTC both warn about AI voice-clone scams that fake an emergency (\"I'm in trouble, send money now!\"). The tells are urgency, secrecy and unusual payment methods like gift cards or crypto. Never post your safe word online. Making fake images of real people without their consent can be bullying, and in many places it's illegal.",
      },
    ],
    quiz: [
      {
        q: "What is a deepfake?",
        options: [
          "A fake video, picture or voice made with AI to look like a real person",
          "A very deep swimming pool",
          "A password that's hard to guess",
          "A virus that deletes photos",
        ],
        answer: 0,
        explain: "Deepfakes use AI to make real-looking fakes of real people.",
      },
      {
        q: "Grandma gets a call that sounds exactly like you: \"I'm in trouble, send money, don't tell Mom!\" What should she do?",
        options: [
          "Ask for the family safe word, hang up, and call you back on your real number",
          "Send the money fast",
          "Keep it secret like the caller asked",
          "Give the caller her bank details",
        ],
        answer: 0,
        explain: "Voices can be cloned. A safe word and a call-back on a known number beat the trick.",
      },
      {
        q: "As AI fakes get more realistic, what's the most reliable way to check a shocking video?",
        options: [
          "Check where it came from and whether trusted sources report it",
          "Look only at the hands",
          "Trust it if it's high quality",
          "Trust it if lots of people shared it",
        ],
        answer: 0,
        explain: "Glitch-spotting is getting harder. Checking the source and other coverage still works.",
      },
    ],
  },
  {
    id: "mr",
    title: "Recharge Station",
    topic: "Mirror Maze review",
    kind: "review",
    xp: 20,
    cards: [
      {
        emoji: "🔋",
        heading: "Maze recharge",
        body: "The Maze is full of mirrors. Let's check your memory is still the **real thing**!",
      },
      {
        emoji: "🔬",
        heading: "Key fact: SIFT",
        body: "**Stop, Investigate the source, Find better coverage, Trace to the original.**",
      },
      {
        emoji: "📞",
        heading: "Key fact: safe word",
        body: "Voices and videos can be **faked**. Use a **family safe word** and **call back** on a known number.",
      },
    ],
    quiz: [
      {
        type: "match",
        q: "Match each term to its meaning.",
        pairs: [
          { left: "Misinformation", right: "Wrong info shared by mistake" },
          { left: "Disinformation", right: "Wrong info shared on purpose" },
          { left: "Deepfake", right: "AI-made fake of a real person" },
          { left: "Lateral reading", right: "Checking what other sources say" },
        ],
        explain: "Knowing the names helps you spot the tricks.",
      },
    ],
  },
  {
    id: "m4",
    title: "Chatting with AI",
    topic: "Using AI chatbots safely",
    kind: "lesson",
    xp: 25,
    cards: [
      {
        emoji: "💬",
        heading: "How chatbots work",
        body: "AI chatbots learned from huge amounts of text. They **predict** what words should come next. That makes them great helpers, but they don't truly **know** things like a person does.",
      },
      {
        emoji: "🙃",
        heading: "AI can be confidently wrong",
        body: "Chatbots sometimes **make things up** and sound totally sure (people call this \"**hallucinating**\"). Double-check important facts, especially for homework, health or safety.",
      },
      {
        emoji: "🤐",
        heading: "Don't tell AI your secrets",
        body: "Treat a chatbot like a **public place**. Don't type your **full name, address, school, passwords** or private photos. What you type may be **saved** and used to train it.",
      },
      {
        emoji: "🧸",
        heading: "AI isn't a person",
        body: "Some apps have AI \"friends\" that feel very real. Remember: **it's a program**. If a chatbot says something upsetting or weird, stop and **tell a grown-up**. Use AI to **help you learn**, not to do your work for you.",
        deeper:
          "Chatbots can repeat biases from their training data, and they can be tricked into giving bad advice. Many AI apps have age limits (often 13+) and parental settings. Good habits: ask it to explain its reasoning, check its sources, and never let it make big decisions for you.",
      },
    ],
    quiz: [
      {
        q: "A chatbot tells you a \"fact\" for your homework. What should you do?",
        options: ["Check it with a trusted source", "Copy it, chatbots are never wrong", "Ask the chatbot if it's sure, then trust it", "Make up your own fact"],
        answer: 0,
        explain: "Chatbots can hallucinate. Double-check facts that matter.",
      },
      {
        type: "sort",
        q: "OK to type into a chatbot, or keep private?",
        bins: ["OK", "Keep private"],
        items: [
          { text: "\"Explain how volcanoes work\"", bin: 0, why: "General questions are fine." },
          { text: "Your home address", bin: 1, why: "Private info stays private, even with AI." },
          { text: "Your game password", bin: 1, why: "Never type passwords into a chatbot." },
          { text: "\"Give me ideas for a science fair project\"", bin: 0, why: "Great use of AI as a helper." },
          { text: "A photo of your friend", bin: 1, why: "It's their private info, and they didn't agree." },
        ],
        explain: "Ask AI questions, but keep personal info, passwords and other people's photos out of it.",
      },
      {
        q: "An AI chat \"friend\" says you don't need your parents and should tell it everything. What's true?",
        options: [
          "That's a red flag. It's a program, so stop and tell a grown-up",
          "AI friends always give good advice",
          "You should keep this chat secret",
          "It means the AI really loves you",
        ],
        answer: 0,
        explain: "Anything (or anyone) that tries to pull you away from trusted adults is a red flag.",
      },
    ],
  },
  {
    id: "m5",
    title: "Algorithms & Bubbles",
    topic: "Recommendations, ads and influencers",
    kind: "lesson",
    xp: 25,
    cards: [
      {
        emoji: "⚙️",
        heading: "What's an algorithm?",
        body: "An **algorithm** is a set of rules a computer follows. Apps use them to choose what shows up in your feed, based on what you **watch, like and tap**.",
      },
      {
        emoji: "🫧",
        heading: "The filter bubble",
        body: "If you only see what you already like, you end up in a **bubble**, seeing one side of things. Mix it up: follow different kinds of sources.",
        visual: {
          kind: "flow",
          steps: [
            { icon: "👆", label: "You watch a cat video" },
            { icon: "⚙️", label: "Algorithm notices" },
            { icon: "🐱", label: "More cats!" },
            { icon: "🫧", label: "All cats, all day" },
          ],
          caption: "The loop that builds a bubble",
        },
      },
      {
        emoji: "💰",
        heading: "Ads in disguise",
        body: "Look for **Ad**, **Sponsored** or **#ad**. Influencers often get **paid** or get free stuff to show products. That's not a crime, but it's not a neutral review either.",
      },
      {
        emoji: "🪤",
        heading: "Clickbait & sneaky design",
        body: "**Clickbait** headlines (\"You WON'T believe #7!\") exaggerate to get clicks. Some apps use **dark patterns**, like tiny \"No thanks\" buttons, to nudge you. Notice the nudge!",
        deeper:
          "Recommendation systems are usually tuned to keep you watching, because attention earns ad money. That can push more extreme or emotional content. You can reset or tweak recommendations, mark \"not interested\", and search directly instead of only scrolling.",
      },
    ],
    quiz: [
      {
        q: "Why does your feed keep showing the same kind of videos?",
        options: [
          "An algorithm picks videos based on what you watched and liked",
          "Because there are no other videos",
          "A person picks each video for you",
          "Your device is broken",
        ],
        answer: 0,
        explain: "Algorithms learn from your taps and watching. That's how bubbles form.",
      },
      {
        q: "An influencer raves about new headphones, with #ad in the caption. What does #ad tell you?",
        options: ["They were paid or rewarded to promote it", "It's an official safety warning", "The headphones are free for you", "It's a news story"],
        answer: 0,
        explain: "#ad means sponsored. It might still be good, but the review isn't neutral.",
      },
      {
        type: "sort",
        q: "Clickbait or straight headline?",
        bins: ["Straight headline", "Clickbait"],
        items: [
          { text: "\"Town library opens new kids' section\"", bin: 0, why: "Clear and calm." },
          { text: "\"You'll NEVER guess what happened next 😱\"", bin: 1, why: "Teases instead of telling." },
          { text: "\"Doctors HATE this one weird trick\"", bin: 1, why: "A famous clickbait pattern." },
          { text: "\"Storm expected Tuesday, schools stay open\"", bin: 0, why: "Says what happened." },
        ],
        explain: "Clickbait teases and exaggerates. Good headlines just tell you the news.",
      },
    ],
  },
  {
    id: "mb",
    title: "Boss: The Shapeshifter",
    topic: "Mirror Maze review",
    kind: "boss",
    xp: 60,
    cards: [
      {
        emoji: "🦎",
        heading: "The Shapeshifter is loose!",
        body: "It can look like anyone, sound like anyone, and post anything. Use **SIFT**, your **safe word** and your sharp eyes to see through every disguise!",
      },
    ],
    quiz: [
      {
        q: "A video shows a famous athlete telling fans to send money to a link for a giveaway. What's most likely?",
        options: [
          "A deepfake scam. Check the athlete's official accounts and trusted news",
          "A real giveaway, because it's on video",
          "Real, if the video is HD",
          "Real, if it has lots of likes",
        ],
        answer: 0,
        explain: "Celebrity deepfakes are a common scam. Video isn't proof. Check official sources.",
      },
      {
        type: "spot",
        q: "Tap the warning signs in this \"news\" post.",
        frame: { style: "post", from: "real_truth_daily" },
        parts: [
          { text: "SHOCKING: ", flag: "Emotional shouting to grab you." },
          { text: "school will be cancelled for a whole year, " },
          { text: "say anonymous experts. ", flag: "No named source you can check." },
          { text: "The government is hiding it! " },
          { text: "Share NOW before it's deleted!", flag: "Pressure to share fast." },
        ],
        explain: "Big emotions, no real source, and pressure to share. Investigate before you believe it.",
      },
      {
        q: "A chatbot gives you a source link for a history fact, but the link doesn't exist. What happened?",
        options: ["The AI made up (hallucinated) the source", "The internet deleted it", "The fact must be true anyway", "You need a faster device"],
        answer: 0,
        explain: "Chatbots can invent sources that sound real. Always check.",
      },
      {
        q: "Which is the best everyday habit in the Mirror Maze?",
        options: [
          "Pause when something makes you feel strongly, and check before sharing",
          "Share first, check later",
          "Only trust posts with lots of likes",
          "Never use the internet",
        ],
        answer: 0,
        explain: "Stopping before you share is the first and most powerful step of SIFT.",
      },
    ],
  },
];
