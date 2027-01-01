# CyberShield Academy

A React + TypeScript cybersecurity learning app for children aged 7–13. It includes lessons, quizzes, sorting activities, a passphrase builder, boss battles, a review mode, missions, an animated hero shop, parent and teacher dashboards, and ten weekly Shield Leagues.

**Content status:** all 12 worlds (91 lessons, from Rookie at age 7 to Master for teens and adults) have research-based lessons, a Recharge Station and a boss; anyone can test out to jump ahead. See [docs/curriculum.md](docs/curriculum.md). To run a test session, see [docs/TESTING.md](docs/TESTING.md).

## How it works

- **Accounts.** On first launch, someone can start for personal use, or a teacher can choose **Teacher**, create a 5-digit PIN and set up a class. Parents can add a 4-digit PIN later from "Parents & teachers". Outside a class, anyone can add a "New agent" from the profile picker; on a class's shared device, only the teacher adds students. Agent names are generated (e.g. `SwiftFalcon42`) so kids never type real names; names typed by a teacher show only in the portal and on the profile picker.
- **Saved on the device.** Progress is stored in the browser's local storage through [`client/src/lib/storage.ts`](client/src/lib/storage.ts). Nothing is sent to a server unless a class uses a class code or Friends is turned on, and there are no analytics or outside font requests.
- **Class codes.** A teacher can get a class code so students join from their own devices (**Student** on the first screen). Tasks and module rules go to the student, and results come back to the teacher portal, through a small API in [`server/classes.ts`](server/classes.ts). It runs on Cloudflare, and also inside `pnpm dev`, `pnpm preview` and `pnpm start`. Student names never leave the teacher's device. Setup steps and what is stored: [docs/ONLINE.md](docs/ONLINE.md). A plain static host can still serve the app, without class codes.
- **Friends and profiles.** Other → **Friends** ([`Friends.tsx`](client/src/pages/Friends.tsx)) searches for agents by name and lists who an agent follows and who follows them. Two agents who follow each other are friends. There are no messages. A profile (`/#/agent/SwiftFalcon42`, [`PlayerProfile.tsx`](client/src/components/friends/PlayerProfile.tsx)) shows the streak, top 3 league finishes, badges, module progress and which locked pages are open. What a profile may say is set in [`playerCard.ts`](client/src/lib/playerCard.ts), and the server side is [`server/players.ts`](server/players.ts).
  - **Students only follow classmates.** Nobody outside the class can find or follow them, and they can't follow anyone outside it. Joining a class deletes the agent's Friends account. For students with a class code, the server checks that both are in the class and let in ([`server/classmates.ts`](server/classmates.ts)). On a teacher's shared device, follows are saved on the device. Someone who picks **Skip** on the first screen isn't a student.
  - **Off until a grown-up agrees** (except for classmates), with the grown-up PIN if there is one, or else a tick box.
  - Tapping anyone in the leagues opens their profile. Practice bots have made-up ones ([`botCard.ts`](client/src/lib/botCard.ts)), marked as bots and with no follow button.
  - The player's own Profile page uses the same layout. The league tile moves in the league's colours. The others earn an animated background: gold for Streak Society members, a starry sky from 5,000 XP, and rays with confetti from 10 top 3 finishes (`specialStats` in `playerCard.ts`).
  - Top 3 finishes are counted when a week ends, so weeks from before this was added aren't included.
- **Parent dashboard** (`/parent`). A family overview (Level 1 progress grid, trickiest questions, CSV export of test data) and a detailed report for each agent.
- **Teacher portal** (`/teacher`). Teachers add and name students, set lessons as tasks (for the class or chosen students, with a due date and note), read or play any lesson first without saving anything, and choose which modules the class or one student can open. Reports cover each student, each task and the whole class, with a gradebook CSV. The rules are in [`client/src/lib/classroom.ts`](client/src/lib/classroom.ts), and the pages in [`client/src/components/teacher`](client/src/components/teacher). A task always opens for the students who have it, even in a closed module.
- **The PIN is a lock for a shared device, not real security.** It keeps students out of the grown-up pages: five wrong tries start a wait, and the portal locks after 10 idle minutes. The data itself sits unencrypted in the browser, and a forgotten PIN can only be cleared by erasing the device's data.
- **Game rules in one place.** Rewards, pass marks, streaks and freezes, badges, missions, world unlocks and league promotion live in [`client/src/lib/gameRules.ts`](client/src/lib/gameRules.ts) as pure functions, covered by `gameRules.test.ts`.
- **Leagues.** Each week, the top 5 move up a league and the bottom 5 move down. The other players are clearly labelled practice bots plus any other profiles on the same device. Finishing a week 1st in the Ultimate League wins the Ultimate Banner, which is kept for good. That usually takes about 700 XP in the week.
- **Medals and passing players.** The top three places show a gold, silver or bronze medal. When a player has earned enough XP to pass someone, their row climbs past everyone they beat, then lands with a glow in its medal's colour ([`LeagueBoard.tsx`](client/src/components/cyber/LeagueBoard.tsx), [`leagueClimb.ts`](client/src/lib/leagueClimb.ts)). It plays on its own screen after the results of a lesson, boss or test-out ([`LeagueClimb.tsx`](client/src/components/cyber/LeagueClimb.tsx)), or else the next time they open the leagues. Each climb plays once. Open `/#/leagues` to play any climb. Nothing there is saved to a player, and no page links to it.

### The hero shop

`/shop` has five sections: Heroes (Shop, My Heroes, Kits and Limiteds), Freezes, Subscriptions, Banners and Keys. Banners shows the banners from [`client/src/lib/banners.ts`](client/src/lib/banners.ts). The Binary Banner costs 500 keys. The others are earned: one by winning the Ultimate League, the rest in the societies. Heroes live in `CHARACTERS` in [`client/src/lib/gameData.ts`](client/src/lib/gameData.ts).

- **Add a hero:** add an entry with a rarity and an `unlock`, which can mix Cyber Keys, a level, badges, a best streak and collectibles. No `unlock` means it's a free starter. Keys are spent; everything else only has to be reached.
- **Kits:** `KITS` in the same file are teams of three Exclusive heroes sold together for $4.99. A hero with `kit: "<id>"` belongs to that kit and isn't sold on its own. Each kit has its own scene in `shop.riv`. Like the key packs, **they can't be bought yet**.
- **Limited heroes:** a hero with `limited: { from, until }` is only in the Limiteds tab, with a live countdown, and only between those two moments (the player's local time). Players keep it for good. Without an `unlock` it is free to pick up. Limited heroes never come from chests. They have their own green stage (`StageLimited`) and a shiny green status badge (`RarityBadge` in `HeroCard.tsx`, `.limited-badge` in `index.css`).
- **Key packs:** `KEY_PACKS` in the same file. **Nothing can be bought yet:** there is no checkout, the amounts and prices are placeholders, and tapping a pack only says so. Real sales need a payment provider and a check that a grown-up agrees.
- **Animations:** the shop front, stages, chests and key packs are Rive artboards in `assets/animations/shop.riv`, listed at the top of [`client/src/components/shop/ShopArt.tsx`](client/src/components/shop/ShopArt.tsx).

### V.I.P

V.I.P is a subscription: **Just me** is $5 a month for one agent, and **Family** is $10 a month for you and up to 5 others. The prices, places, bonus and rules live in [`client/src/lib/vip.ts`](client/src/lib/vip.ts), covered by `vip.test.ts`. The sales page is Shop → Subscriptions ([`client/src/components/shop/Vip.tsx`](client/src/components/shop/Vip.tsx)).

- **It can't be bought yet.** There is no checkout. Under `pnpm dev` only, a switch at the bottom of Shop → Subscriptions turns a plan on for testing. The plan is saved on the family in local storage, so it isn't proof that anyone paid. Real sales need a payment provider, a grown-up's approval and a server that checks who has paid.
- **Family places** are agents on the same device, and a grown-up changes them in the Parent Dashboard. Sharing with other devices needs online accounts.
- **Ace the V.I.P:** a hero only V.I.P agents can use. The player goes back to Bolt when V.I.P ends.
- **XP boost:** +2 XP for every right answer in lessons, boss battles, Review and Smart Practice. XP boosters don't double it, and test-outs don't give it.
- **Smart Practice** (`/practice`): 10 questions picked for the player: up to 4 they missed, 4 from their weakest topics and 2 to keep old topics fresh. Missed ones come back once at the end. The first practice of the day gives +20 XP. The picking rules are in [`client/src/lib/smartPractice.ts`](client/src/lib/smartPractice.ts).
- **V.I.P Stats Review** (`/stats`): a score that moves during each quiz, plus today, trends over 7, 30 or 90 days, topics and trickiest questions, from [`client/src/lib/liveStats.ts`](client/src/lib/liveStats.ts).
- **Shadow Shield Society** (`/societies/shadow`): a members-only vault. See [Societies](#societies).
- **No ads:** nobody sees ads today, V.I.P or not.

### Day streak

Playing every day grows a streak. A day counts once the player passes a lesson, wins a boss battle, passes a test-out, fixes a Review question or gets a Smart Practice question right. `updateStreak` and `finishRun` in [`gameRules.ts`](client/src/lib/gameRules.ts) change it, and [`client/src/lib/dayStreak.ts`](client/src/lib/dayStreak.ts) works out what the screens show, covered by `dayStreak.test.ts`.

- **Streak screen:** shows once a day, when the player leaves the results of the first thing they pass (`StreakMoment.tsx`). The flame catches fire, the number goes up and today gets its tick.
- **Streak heroes:** Kindle the Flamecape joins at 100 days and Phoenix the Everflame at 365. They have the `streak` rarity, so they are never sold, featured or found in chests. They join by themselves and stay when the streak ends. The days are `unlock.streak` in `CHARACTERS`.
- **Freezes:** 200 Cyber Keys each (`FREEZE_COST`) in the shop's Freezes section, and a player can hold two. One works by itself on a missed day: Home and My streak show the flame in ice until the next pass, and that day keeps a snowflake. `freezeStatus` tells the ones at work from the ones still ready. A freeze can't bring back a streak that has already ended.
- **Breaking the ice:** the first pass after a frozen day opens on the frozen flame. A tap cracks it, fire bursts out, and the week shows the day the freeze saved.
- **Day 100 and 365:** the days count up in a night sky, then explode into the hero's screen. Day 365 opens fire wings too.
- **My streak** (`/streak`): the flame (grey until something is passed that day), the last 7 days, freezes and both heroes. Open it from Home, Profile or the Other list.
- **Test page:** open `/#/streaks` to play the screen for any day, such as 100, 365 or the day after a freeze, or to walk into the Streak Society on any of 8 days. Nothing there is saved to a player, and no page links to it.
- **Animations:** `assets/animations/daystreak.riv`, listed at the top of [`client/src/components/streak/StreakArt.tsx`](client/src/components/streak/StreakArt.tsx).

### The Other list

The Other tab has no page. It opens a list of every page without a tab of its own ([`OtherMenu.tsx`](client/src/components/cyber/OtherMenu.tsx)): Societies, Missions, My Streak, Shield Leagues, Friends, V.I.P Stats Review, Smart Practice and, once a question has been missed, Review. To add a page, add a row to `useOtherRows`. A red number shows how many rewards wait there.

### Societies

`/societies` lists three clubs.

**Streak Society** (`/societies/streak`). The rules and numbers are in [`client/src/lib/streakSociety.ts`](client/src/lib/streakSociety.ts), covered by `streakSociety.test.ts`.

- **Getting in:** the doors open at a 10-day streak, with a flame on the arch for each day. Members stay in, and keep what they earned, when a streak ends.
- **Path:** Ember Banner (10 days), a free streak freeze (25), the Ring of Fire around the hero (50), 2 XP boosters (75), Kindle (100), 300 keys (150), 400 keys and 2 XP boosters (200), Inferno Banner (275) and Phoenix (365). Change it in `PERKS`. Gifts wait until they are opened.
- **Campfire:** 5 keys a day, after playing, while the current streak is 10 days or more.
- **Banners:** shown behind the player's row in the Shield Leagues ([`LeagueRow.tsx`](client/src/components/cyber/LeagueRow.tsx)). Players change them in the society or in Shop → Banners.

**Shadow Shield Society** (`/societies/shadow`). V.I.P agents only. The rules and numbers are in [`client/src/lib/shadowSociety.ts`](client/src/lib/shadowSociety.ts), covered by `shadowSociety.test.ts`.

- **Getting in:** the player scans their V.I.P pass, the vault opens, and they get a member card with a codename made up by the app. When V.I.P ends the vault closes and the banner and ring go away. All of it is back if V.I.P is.
- **Path:** perks come from finished worlds: 2 XP boosters (1 world), 150 keys (2), the Shadow Ring around the hero (3), the Shadow Banner (5), a freeze and 200 keys (7), 3 XP boosters and 300 keys (9), a gold card and 1,000 keys (12). Change it in `SHADOW_PERKS`. Worlds skipped with a test-out only count once their lessons are played (`finishedWorlds` in `gameRules.ts`).
- **Shadow Banner:** needs 5 worlds, then waits in the vault to be unveiled.
- **Secret message:** a new one every day, hidden with a Caesar cipher. Turning the dial to the right place gives 10 keys and a safety tip. The messages are in [`client/src/lib/secretMessages.ts`](client/src/lib/secretMessages.ts).
- **Test page:** open `/#/shadow` to see the vault with or without V.I.P, or as a member with any of 8 numbers of worlds. Nothing there is saved to a player, and no page links to it.

**High Rankers Society** (`/societies/rank`). Level 50 and up. The rules and numbers are in [`client/src/lib/rankSociety.ts`](client/src/lib/rankSociety.ts), covered by `rankSociety.test.ts`.

- **Getting in:** at level 50 a lift opens and takes the player up a tower where every level is a floor. They get the Skyline Banner on the way in. Levels never go down, so members stay members.
- **Path:** 200 keys (level 55), the Neon Ring around the hero (60), a title for their profile (65), 3 XP boosters (70), a freeze and 300 keys (80), 750 keys and 3 XP boosters (90) and Zenith the Top Agent (100). Change it in `RANK_PERKS`.
- **Zenith:** only needs level 100, so players who never joined can unlock Zenith in the shop too.
- **Titles:** picked from `TITLES`, never typed, so nothing unsafe can end up on a profile.
- **Weekly climb:** 50, 100 and 200 XP in a week give 10, 20 and 40 keys. It starts again on Monday.
- **How long it takes:** a level is 100 XP. Every lesson passed once gets a player to about level 33, so 50 and 100 also take replays, reviews and missions.
- **Test page:** open `/#/rank` to see the tower on any of 12 levels. Nothing there is saved to a player, and no page links to it.

A player with rings from more than one society gets the one that matches their banner ([`heroRing.ts`](client/src/lib/heroRing.ts)).

### Treasure chests and XP boosters

A chest waits on the Learn page after every 4th lesson of a world (19 in all). It opens once those 4 lessons are passed; lessons skipped with a test-out have to be practised first. The rules and every number live in [`client/src/lib/chests.ts`](client/src/lib/chests.ts), covered by `chests.test.ts`.

- **Colours:** every chest looks blue until it's tapped. 75 in 100 stay blue (common), 20 turn orange (rare) and 5 turn red (legendary), set in `CHEST_SETTINGS`.
- **Rewards:** a common chest holds 20 to 40 Cyber Keys or an XP booster. A rare one holds 60 to 100 keys or a Rare or Epic agent. A legendary one always holds a Legendary, Mythical or Angelic agent, or 250 to 300 keys if the player has them all. Kit, limited, streak and V.I.P heroes never come from chests.
- **Saved on the first tap**, so closing a chest early loses nothing.
- **XP booster:** doubles XP (not keys) from lessons and Review for 15 minutes of real time. It can be saved for later. Two in a row add up to 30 minutes.
- **Test page:** open `/#/chests` to play any chest and prize, see the row in every state, and try other chances and amounts. Nothing there is saved to a player, and no page links to it. Changes only reach players once they are copied into `CHEST_SETTINGS`.
- **Chests are only earned.** They can't be bought, with keys or money.
- **Animations:** `assets/animations/chests.riv`, listed at the top of [`client/src/components/chests/ChestArt.tsx`](client/src/components/chests/ChestArt.tsx).

## Run locally

Use Node.js 22.13+ and pnpm 10. Install dependencies with `pnpm install --frozen-lockfile`, then run `pnpm dev`. The terminal prints the local URL. Run `pnpm check` for TypeScript validation, `pnpm test` for the tests, and `pnpm build` for a production build; `pnpm preview` serves that build for inspection.

## Artwork is included in this repository

The actual PNG and WebP binaries are tracked under [`assets/images`](assets/images), not merely linked to a Manus computer. The export contains **80 images**: **44 hero artworks**, **10 league emblems**, **7 banner images**, **3 leaderboard medals**, and **16 supporting UI images**, including mascots, backgrounds, the logo, collectibles, the XP booster, and badge icons. The hero collection includes the 43 selectable characters plus the existing, currently unused Inferno artwork.

[`assets/manifest.json`](assets/manifest.json) maps every image to its code key, local path, original source, byte size, and SHA-256 checksum. Selectable heroes also have character IDs, display names, and rarities. Most images preserve the original file bytes. The exceptions are the heroes added for the shop (Trek, Trace, Combo, Vector, Halo, the six kit heroes, the three limited heroes, Ace, the two streak heroes and Zenith), whose backgrounds were cut out here, and Blaze, Starlight and Sage, whose cutouts were cleaned up.

The app doesn't ship these full-size originals (about 70 MB). `pnpm images` ([`scripts/optimize-images.mjs`](scripts/optimize-images.mjs)) generates small WebP copies in `assets/web` (about 1 MB in total), and [`client/src/lib/imageAssets.ts`](client/src/lib/imageAssets.ts) points at those. Re-run `pnpm images` after adding or changing artwork. The UI no longer needs Manus storage credentials or the old storage proxy to load its artwork.

### For Claude or another coding assistant

Pull the latest `main` branch before working. Read `assets/manifest.json` and `assets/README.md`, then open or copy the **binary files** in `assets/images/heroes`; do not try to fetch the manifest's old `/manus-storage/` paths. Use the local mappings in `client/src/lib/imageAssets.ts` when changing the app.

A GitHub connector that supports only text may not display image content. In that case, clone the authorized repository using the assistant's coding environment, or download the artwork archive supplied alongside this export and attach the images to a vision-capable conversation. Repository files still require access to this private repository.

## Verify the artwork

Run `pnpm verify-assets` from the repository root. It checks that every manifest entry exists, is a real PNG/WebP image, and matches its recorded size and SHA-256 digest.

Keep new source artwork at repo-root `assets/images`, run `pnpm images`, add its mapping to `imageAssets.ts`, and update the manifest. Do not commit secrets, `.env` files, dependency folders, or production build output. Exporting artwork does not establish a new license or change rights in the original images.
