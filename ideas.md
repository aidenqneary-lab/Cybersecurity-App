# CyberShield Academy — Design Brief

A fun, Duolingo-style cybersecurity learning app for kids aged 7–13. "It's like Duolingo, but for hackers — only way cooler." Mascot: **Bolt the Shield** (the user's teal shield character).

## Three Stylistic Approaches (considered)

1. **Neon Hacker Arcade** — Dark, glowing, matrix-rain energy like a kid-friendly hacker den. *Probability: 0.04*
2. **Friendly Agent HQ** — Bright, clean Duolingo-feel base UI that swaps "worlds" (themes) per module: tech-startup, spy, cyber. *Probability: 0.07*
3. **Retro Pixel Cyberworld** — 8-bit pixel-art game vibe throughout. *Probability: 0.03*

## CHOSEN APPROACH: Friendly Agent HQ (with theme-swapping worlds)

This best matches the user's brief: Duolingo's friendly/simple/clean base, but each module/world reskins the background and accents into one of three themes (tech-startup modern, secret-agent spy, futuristic cyber-crime). The core UI stays bright, rounded, and welcoming so 7-year-olds aren't intimidated, while older kids get the "cool hacker" excitement through world themes, neon accents, and mission framing.

### Design Movement
Playful flat-design + "chunky game UI" (Duolingo / mobile game lineage): bold rounded cards, thick borders, 3D "pressable" buttons with a bottom shadow lip, big friendly type, generous whitespace, and celebratory micro-animations.

### Core Principles
1. **Chunky & Pressable** — Every interactive element looks like a physical game button: solid color top, darker shade as a 4px bottom "lip", presses down on click (translate-y).
2. **Bright base, themed worlds** — App chrome is light/clean; each world (module) brings its own background art + accent so progressing *feels* like entering a new place.
3. **Encouraging, never punishing** — Wrong answers are gentle: mascot reacts, clear explanation, try-again energy. Always celebrate progress.
4. **Reward everything** — XP, streaks, badges, gems, collectibles surface constantly with confetti/pops.

### Color Philosophy
Built from the mascot. Teal = trust/safety, lime-green = energy/go/correct, navy = depth/focus, coral = streaks/warmth.
- **Teal / Cyan** `#17B8C9` (primary, brand, safety)
- **Lime Green** `#9BD42B` (action, correct, XP) — signature ownable color
- **Deep Navy** `#15294D` (text, outlines, depth)
- **Coral** `#FF7A59` (streaks/fire, energy)
- **Sunny Yellow** `#FFC93C` (gems, highlights, stars)
- **Soft Cloud** `#F4FAFB` (app background)
- World accents: Tech = teal/sky, Spy = navy/cyan glow, Cyber = navy/neon-green.

### Layout Paradigm
Mobile-first phone-shaped app frame centered on desktop (max ~460px) with a soft device shell, so it reads as a real app. Bottom tab bar for primary nav (Home, Learn, Missions, Badges, Profile). Learning Path is a vertical winding "node trail" (Duolingo-style) — NOT a centered grid.

### Signature Elements
1. **Winding node path** with the mascot standing on the current node.
2. **Pressable 3D chunky buttons** with bottom lip + active press.
3. **Floating pixel-square confetti** in brand colors on rewards.

### Interaction Philosophy
Snappy, tactile, joyful. Buttons press in (~140ms ease-out). Reward pops scale from 0.9. Path nodes bounce when reached. Wrong answer = gentle shake + mascot concern + explanation card sliding up.

### Animation
- Loading: mascot runs across the loading bar (CSS keyframe run cycle / bob).
- Entrance: cards stagger in 40ms apart, fade+rise.
- Correct: green flash, confetti pop, mascot cheer.
- Wrong: red flash, soft shake, mascot worried, explanation slides up.
- Streak flame flickers; XP counter ticks up.

### Typography System
- Display/Headings: **Baloo 2** (rounded, friendly, chunky) — game/brand voice.
- Body/UI: **Nunito** (clean, highly readable for kids).
- Numbers/stats can use Baloo 2 for chunky emphasis.

### Brand Essence
CyberShield Academy: the secret-agent training base where kids become cyber heroes. *Playful, brave, smart.*

### Brand Voice
Energetic coach + spy handler. Short, punchy, kid-friendly.
- Headline example: "Suit up, Agent — the internet needs you!"
- CTA example: "Start Mission" / "Crack the Code" (never "Get started today").

### Wordmark & Logo
Shield mark (lime keyhole + pixel squares) + "CyberShield" in Baloo 2 with "ACADEMY" as a small tracked-out kicker. Lime-green dot accent.

### Signature Brand Color
**Lime Green `#9BD42B`** — the unmistakable "go / correct / XP" color, paired with teal.

## Mascot: "Bolt"
Teal shield with magnifying glass. Poses available: wave (hero/greeting), cheer (correct/celebrate), think (quiz/hint), sad (wrong answer, gentle).

## Screens & Navigation Map
- **Loading** → mascot runs over loading bar → auto to Login.
- **Login** (choose: Kid login by name, or Parent login) → Home.
- **Home Dashboard**: greeting, streak, XP, daily mission, continue button, worlds preview. Tabs to everything.
- **Bottom Tabs**: Home · Learn (path) · Missions · Badges · Profile.
- **Learning Path**: winding nodes within a chosen World (Tech / Spy / Cyber). Tap node → Lesson.
- **Lesson Screen**: teaching cards (moderate reading) → "Start Quiz".
- **Quiz Screen**: multiple choice; wrong → explanation; correct → XP; finish → reward screen.
- **Mission Screen**: special challenges / daily.
- **Badge Collection**: badges + achievements + collectibles grids.
- **Profile**: avatar (mascot), level, XP bar, stats, collectibles, link to Leaderboard & Parent Dashboard.
- **Leaderboard**: ranked friendly list.
- **Parent Dashboard**: progress overview, time, topics covered (placeholder analytics).
- **Unlockable Worlds**: shown on Home/Worlds; locked ones show lock + unlock requirement.

All course/lesson text is PLACEHOLDER content (clearly marked) since the user hasn't finalized curriculum.
