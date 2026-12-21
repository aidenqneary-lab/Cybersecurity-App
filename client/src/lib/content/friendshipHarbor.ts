/**
 * World 3: Friendship Harbor ("People online"). Rookie, ages 7+.
 *
 * Goals: understand that people online may not be who they say; recognise
 * "tricky people" warning signs (secrets, gifts, moving to private chats, asking for
 * photos, asking to meet); use block, report and tell; respond to cyberbullying as a
 * target and as an upstander; be kind (THINK before you post); and know that if
 * someone threatens to share pictures, it's never the child's fault, they shouldn't
 * pay or send more, and a grown-up can help get it taken down.
 *
 * Sources: Be Internet Awesome "It's Cool to Be Kind" and "When in Doubt, Talk It
 * Out"; Childnet SMART rules; Common Sense "Relationships & Communication" and
 * "Cyberbullying"; Australia's eSafety Commissioner guidance on unwanted contact and
 * sexual extortion (children are not in trouble for reporting); NCMEC Take It Down.
 * The wording stays calm and non-graphic on purpose: fear-based messages stop kids
 * from asking for help.
 */
import type { Lesson } from "./types";

export const FRIENDSHIP_HARBOR_LESSONS: Lesson[] = [
  {
    id: "h1",
    title: "Who's Really There?",
    topic: "People you meet online",
    kind: "lesson",
    xp: 15,
    cards: [
      {
        emoji: "🎭",
        heading: "Behind the screen",
        body: "Online, you can't **see** who is typing. A \"10-year-old who loves horses\" could really be **anyone**. Most people are friendly, but some pretend.",
      },
      {
        emoji: "🧑‍🤝‍🧑",
        heading: "Real friends vs online-only friends",
        body: "**Real-life friends** are people you've met in person, with your grown-up knowing them. **Online-only** friends can be fun to game with, but you only know what they **tell** you.",
        visual: {
          kind: "compare",
          left: { title: "Real-life friend", tone: "good", items: ["You've met them in person", "Your grown-up knows them", "You know who they really are"] },
          right: { title: "Online-only friend", tone: "info", items: ["You've never met", "You only know what they say", "Keep private info private"] },
        },
      },
      {
        emoji: "🚩",
        heading: "Tricky-people warning signs",
        body: "Tell a grown-up if someone online: asks you to **keep secrets**, sends **gifts** or game currency, wants to move to a **private chat**, asks for **photos**, or wants to **meet up**.",
      },
      {
        emoji: "🚫",
        heading: "Never meet alone",
        body: "Never meet someone from online without your **parent or guardian** agreeing and **coming with you**. A real friend will understand.",
        deeper:
          "People who want to harm kids often start by being extra nice: lots of compliments, gifts, \"I understand you better than your parents do\". This is called grooming. The warning sign isn't niceness, it's being asked to keep it secret from the adults who care about you.",
      },
    ],
    quiz: [
      {
        q: "Someone in a game says they're 11 and loves the same team as you. What do you really know about them?",
        options: ["Only what they've told you, which might not be true", "That they're definitely 11", "That they're safe to give your address to", "Everything, because you share a team"],
        answer: 0,
        explain: "Anyone can type anything. Enjoy the game, but keep private info private.",
      },
      {
        type: "sort",
        q: "Fine, or tell a grown-up?",
        bins: ["Fine", "Tell a grown-up"],
        items: [
          { text: "\"gg! nice game\"", bin: 0, why: "A friendly message about the game." },
          { text: "\"Let's chat on a different app where nobody can see\"", bin: 1, why: "Moving to a private place is a warning sign." },
          { text: "\"I'll give you 1,000 coins if you send a selfie\"", bin: 1, why: "Gifts for photos are a big warning sign." },
          { text: "\"Want to join our team for the next round?\"", bin: 0, why: "Normal game talk." },
          { text: "\"Don't tell your parents about me, ok?\"", bin: 1, why: "Safe people don't ask kids for secrets from grown-ups." },
        ],
        explain: "Game talk is fine. Secrets, gifts, photos and private chats mean it's time to tell a grown-up.",
      },
      {
        q: "An online friend you've played with for months asks to meet at the park. What's the safe choice?",
        options: ["Tell your parent or guardian. Only meet if they agree and come too", "Go, since you know them really well", "Go with another kid from school", "Meet them but don't tell anyone"],
        answer: 0,
        explain: "Months of chatting still doesn't prove who someone is. A trusted grown-up must agree and come along.",
      },
    ],
  },
  {
    id: "h2",
    title: "Block, Report, Tell",
    topic: "Safety tools and trusted adults",
    kind: "lesson",
    xp: 15,
    cards: [
      {
        emoji: "🧰",
        heading: "Your safety toolkit",
        body: "Every good game and app has tools: **Mute** stops their messages, **Block** stops them contacting you, and **Report** tells the app's safety team.",
        visual: {
          kind: "grid",
          items: [
            { icon: "🔇", label: "Mute", desc: "Hide their messages" },
            { icon: "⛔", label: "Block", desc: "Stop all contact" },
            { icon: "🚨", label: "Report", desc: "Tell the app's team" },
            { icon: "🗣️", label: "Tell", desc: "Tell a trusted grown-up" },
          ],
        },
      },
      {
        emoji: "📷",
        heading: "Save the proof",
        body: "Before you block, a grown-up can help take a **screenshot** of mean or scary messages. That's **evidence** for reports.",
      },
      {
        emoji: "🫶",
        heading: "Your trusted grown-ups",
        body: "Pick at least **three trusted grown-ups**: maybe a parent, a teacher, a coach or a relative. If one isn't around, try the next. **You will never be in trouble for telling.**",
      },
      {
        emoji: "🙋",
        heading: "It's never too late to tell",
        body: "Even if you already replied, clicked, or shared something, **tell anyway**. Grown-ups can help fix almost anything, and the sooner the better.",
        deeper:
          "Many countries have free, confidential helplines for kids (for example Childline in the UK, Kids Helpline in Australia, and Kids Help Phone in Canada). Grown-ups can also report to the platform and, for serious threats, to police or national services like eSafety or NCMEC.",
      },
    ],
    quiz: [
      {
        q: "What does Block do?",
        options: ["Stops that person contacting you", "Tells the person off", "Deletes the whole game", "Shares their messages publicly"],
        answer: 0,
        explain: "Blocking stops them reaching you. Reporting tells the app's safety team, so do both for serious things.",
      },
      {
        type: "order",
        q: "Someone keeps sending you mean messages. Put the steps in order.",
        steps: ["Don't reply", "Take a screenshot (with a grown-up's help)", "Block and report them", "Tell a trusted grown-up"],
        explain: "Replying can make it worse. Save proof, block and report, and tell someone. (Telling can happen at any step!)",
      },
      {
        q: "You clicked a link a stranger sent and now feel worried. Will you get in trouble for telling a grown-up?",
        options: ["No. Telling is always the right move, and they can help fix it", "Yes, so keep it secret", "Only if you tell straight away", "Yes, so delete everything first"],
        answer: 0,
        explain: "Trusted grown-ups want to help. Telling, even late, is brave and smart.",
      },
    ],
  },
  {
    id: "h3",
    title: "Cyberbullying Busters",
    topic: "Cyberbullying and being an upstander",
    kind: "lesson",
    xp: 20,
    cards: [
      {
        emoji: "💬",
        heading: "What is cyberbullying?",
        body: "**Cyberbullying** is being mean online **on purpose**, often again and again: hurtful messages, leaving someone out of group chats, sharing embarrassing pictures, or spreading rumours.",
      },
      {
        emoji: "💔",
        heading: "It really hurts",
        body: "Online meanness can follow someone **everywhere**, even home. If it's happening to you, it's **not your fault**, and you don't have to handle it alone.",
      },
      {
        emoji: "🦸",
        heading: "Be an upstander",
        body: "A **bystander** watches. An **upstander** helps. You can **message the person privately** to be kind, **don't share** the mean post, **report** it, and **tell a grown-up**.",
        visual: {
          kind: "compare",
          left: { title: "Bystander", tone: "bad", items: ["Watches", "Laughs along", "Shares it on"] },
          right: { title: "Upstander", tone: "good", items: ["Checks on the person", "Refuses to share", "Reports and tells"] },
        },
      },
      {
        emoji: "🧊",
        heading: "Don't fight back online",
        body: "Fighting back usually makes it **bigger**. Stay cool, **don't reply**, save proof, block, report and tell.",
        deeper:
          "Sharing a mean photo or rumour, even just \"forwarding it\", makes you part of the bullying. Many schools have rules for online behaviour, and in serious cases (threats, sharing private images) it can break the law.",
      },
    ],
    quiz: [
      {
        q: "Someone posts an embarrassing photo of your classmate in the group chat. What does an upstander do?",
        options: [
          "Doesn't share it, reports it, checks on the classmate, and tells a grown-up",
          "Adds a funny comment",
          "Forwards it to another chat",
          "Says nothing and leaves",
        ],
        answer: 0,
        explain: "Upstanders stop the spread and help the person who's hurting.",
      },
      {
        type: "sort",
        q: "Kind or unkind?",
        bins: ["Kind", "Unkind"],
        items: [
          { text: "Leaving someone out of the group chat on purpose", bin: 1, why: "Excluding people on purpose is a kind of bullying." },
          { text: "\"Are you OK? That post wasn't cool.\"", bin: 0, why: "Checking in privately is a great upstander move." },
          { text: "Sharing a rumour \"just as a joke\"", bin: 1, why: "Rumours hurt, even as jokes." },
          { text: "Reporting a mean post", bin: 0, why: "Reporting helps stop it." },
        ],
        explain: "Kindness and reporting help. Leaving out, rumours and sharing mean posts hurt.",
      },
      {
        q: "A mean message is sent to you. What's the best first move?",
        options: ["Don't reply; save it, block, and tell a grown-up", "Send something meaner back", "Post about it publicly", "Delete your whole account"],
        answer: 0,
        explain: "Replying feeds the fire. Saving proof and telling gets real help.",
      },
    ],
  },
  {
    id: "hr",
    title: "Recharge Station",
    topic: "Friendship Harbor review",
    kind: "review",
    xp: 20,
    cards: [
      {
        emoji: "🔋",
        heading: "Harbor recharge",
        body: "Quick memory workout! Remembering it later is what turns a lesson into a **superpower**.",
      },
      {
        emoji: "🚩",
        heading: "Key fact: warning signs",
        body: "**Secrets, gifts, private chats, photos, meeting up** → tell a trusted grown-up.",
      },
      {
        emoji: "🧰",
        heading: "Key fact: toolkit",
        body: "**Don't reply. Save proof. Block. Report. Tell.** And be an **upstander**.",
      },
    ],
    quiz: [
      {
        type: "match",
        q: "Match each tool to what it does.",
        pairs: [
          { left: "Mute", right: "Hides their messages" },
          { left: "Block", right: "Stops them contacting you" },
          { left: "Report", right: "Tells the app's safety team" },
          { left: "Tell", right: "Gets help from a trusted grown-up" },
        ],
        explain: "Use them together: block and report the person, and tell a grown-up.",
      },
    ],
  },
  {
    id: "h4",
    title: "The Kind Agent Code",
    topic: "Kindness and healthy habits",
    kind: "lesson",
    xp: 15,
    cards: [
      {
        emoji: "🤔",
        heading: "THINK before you post",
        body: "Is it **T**rue? **H**elpful? **I**nspiring? **N**ecessary? **K**ind? If it isn't, maybe don't post it.",
        visual: {
          kind: "grid",
          items: [
            { icon: "✅", label: "True" },
            { icon: "🤝", label: "Helpful" },
            { icon: "✨", label: "Inspiring" },
            { icon: "❗", label: "Necessary" },
            { icon: "💛", label: "Kind" },
          ],
        },
      },
      {
        emoji: "😐",
        heading: "Tone gets lost",
        body: "Online, people can't hear your **voice** or see your **face**. A joke can sound mean. Add context, and if someone's upset, say **sorry** and clear it up.",
      },
      {
        emoji: "🙋‍♀️",
        heading: "Ask first",
        body: "Ask before you **post photos** of other people, and before you **share** someone's message. Their privacy matters as much as yours.",
      },
      {
        emoji: "⏰",
        heading: "Balance your battery",
        body: "Apps are designed to keep you **scrolling**. Take breaks, keep devices out of the bedroom at **bedtime**, and notice how you feel. If an app makes you feel bad, step away.",
        deeper:
          "Features like endless scroll, autoplay, streaks and red notification dots are designed to grab attention. Turning off non-essential notifications and setting screen-time limits together with a grown-up puts you back in charge.",
      },
    ],
    quiz: [
      {
        q: "What does THINK stand for?",
        options: ["True, Helpful, Inspiring, Necessary, Kind", "Type, Hit, Insert, Next, Keep", "Text, Hide, Ignore, Never, Know", "Tag, Heart, Invite, Notify, Keep"],
        answer: 0,
        explain: "Run your post through THINK before you share it.",
      },
      {
        q: "You made a joke in chat and your friend seems upset. What's the best move?",
        options: ["Say sorry and explain what you meant", "Ignore it, it was just a joke", "Make another joke about them", "Leave the chat forever"],
        answer: 0,
        explain: "Tone gets lost online. A quick, honest sorry fixes most misunderstandings.",
      },
      {
        q: "Which is a healthy tech habit?",
        options: ["Charging your device outside your bedroom at night", "Scrolling until you fall asleep", "Keeping every notification on", "Skipping meals to finish a level"],
        answer: 0,
        explain: "Good sleep makes a sharper agent. Devices out of the bedroom helps a lot.",
      },
    ],
  },
  {
    id: "h5",
    title: "Tricky Situations",
    topic: "Pressure, threats and getting help",
    kind: "lesson",
    xp: 20,
    cards: [
      {
        emoji: "🫸",
        heading: "Pressure is a red flag",
        body: "If someone **pushes** you to do something that feels wrong (\"everyone does it\", \"prove you're my friend\"), you can say **no**. Feeling weird is your inner alarm. Listen to it!",
      },
      {
        emoji: "🖼️",
        heading: "Never send private pictures",
        body: "Never send photos of yourself to someone you met online, and never send **private pictures** to anyone. Once sent, you **can't control** where they go.",
      },
      {
        emoji: "🆘",
        heading: "If someone threatens you",
        body: "Some tricksters say \"**do what I say or I'll share your picture**\". If that happens: it's **NOT your fault**. **Don't pay** and **don't send anything more**. **Stop chatting**, save the messages, and **tell a grown-up right away**.",
      },
      {
        emoji: "🧯",
        heading: "Grown-ups can fix this",
        body: "Trusted grown-ups can report it to the app and to safety teams, and there are services that help get pictures **taken down**. **You won't be in trouble** for asking for help.",
        deeper:
          "This kind of threat is called sextortion, and it's a crime. Criminals rely on panic and shame to keep kids silent. Tools like NCMEC's Take It Down (US) and eSafety (Australia) help remove images, and police take these reports seriously. Paying almost never makes it stop.",
      },
    ],
    quiz: [
      {
        q: "Someone online says \"send me a picture or I'll tell everyone a lie about you.\" What should you do?",
        options: [
          "Stop chatting, keep the messages, and tell a trusted grown-up right away",
          "Send the picture so they stop",
          "Keep it secret and hope it goes away",
          "Argue with them until they give up",
        ],
        answer: 0,
        explain: "Threats are a crime and never your fault. Grown-ups can report it and help stop it.",
      },
      {
        q: "If someone threatens to share a picture of you, whose fault is it?",
        options: ["Never yours. It's the person making the threat", "Yours, for chatting online", "Nobody's", "Your friend's"],
        answer: 0,
        explain: "The person threatening you is doing something wrong. You deserve help, not blame.",
      },
      {
        type: "sort",
        q: "Good idea or bad idea, if someone online is pressuring you?",
        bins: ["Good idea", "Bad idea"],
        items: [
          { text: "Telling a trusted grown-up", bin: 0, why: "Always the right move." },
          { text: "Paying them so they stop", bin: 1, why: "Paying usually leads to more demands." },
          { text: "Saving the messages", bin: 0, why: "Proof helps grown-ups report it." },
          { text: "Sending one more thing to calm them down", bin: 1, why: "Never send more. Stop chatting instead." },
          { text: "Blocking and reporting them", bin: 0, why: "After saving proof, block and report." },
        ],
        explain: "Stop, save, block, report and tell. Never pay or send more.",
      },
    ],
  },
  {
    id: "hb",
    title: "Boss: The Troll Storm",
    topic: "Friendship Harbor review",
    kind: "boss",
    xp: 50,
    cards: [
      {
        emoji: "🌩️",
        heading: "A Troll Storm is rolling in!",
        body: "Trolls are flooding the Harbor with mean messages and tricky requests. Keep everyone safe and be the **upstander** the Harbor needs!",
      },
    ],
    quiz: [
      {
        q: "A player you don't know says: \"You're so mature for your age. Let's keep our chats just between us.\" What's going on?",
        options: [
          "Big warning signs: flattery plus a secret. Stop and tell a grown-up",
          "They're just being nice",
          "It's fine if they're also a kid",
          "Keep chatting but don't send photos",
        ],
        answer: 0,
        explain: "Extra flattery and asking for secrets are classic tricky-people moves.",
      },
      {
        type: "spot",
        q: "Tap the warning signs in this chat message.",
        frame: { style: "chat", from: "StarPlayer_99" },
        parts: [
          { text: "ur really good at this game! " },
          { text: "i can send u 2000 gems ", flag: "Gifts from strangers come with strings attached." },
          { text: "if u " },
          { text: "add me on a different app ", flag: "Moving to a private app is a warning sign." },
          { text: "and " },
          { text: "dont tell ur parents", flag: "Safe people don't ask for secrets from grown-ups." },
          { text: " 😊" },
        ],
        explain: "Gifts, a private app, and a secret. Time to block, report and tell.",
      },
      {
        q: "Your friend is being teased in a group chat. Which move is the most helpful?",
        options: [
          "Message your friend privately, don't join in, and report it",
          "Add a laughing emoji",
          "Leave and pretend you didn't see",
          "Screenshot it and share it with another group",
        ],
        answer: 0,
        explain: "Upstanders support the target and help stop the spread.",
      },
      {
        q: "You shared something you regret and now someone is threatening you. What's the bravest, smartest thing to do?",
        options: ["Tell a trusted grown-up now, even though it feels hard", "Hide it forever", "Do whatever they ask", "Delete your messages so no one knows"],
        answer: 0,
        explain: "It's never too late to tell, and you won't be in trouble. Keeping the messages helps grown-ups act.",
      },
    ],
  },
];
