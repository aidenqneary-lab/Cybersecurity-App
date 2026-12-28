# Early testing guide: Test build 0.1 (Level 1)

The goal of this first round is to learn whether kids aged 7–13 **understand** the Tech Town lessons, **enjoy** them, and **remember** the main ideas a few days later. Only Level 1 has real content; Spy Agency HQ and Cyber Core are still placeholders.

## 1. Before you test

- **Get permission.** Every tester under 18 needs a parent or guardian's OK, and every tester can stop at any time. If you test at school, follow the school's rules.
- **Never collect real names.** Each tester uses a generated agent name such as "SwiftFalcon42". Keep any list matching agent names to real people on paper, and destroy it after the test.
- **Pick your setup:**
  - *Shared device (club laptop or class iPad):* on first launch tap **Teacher**, create a 5-digit PIN, and add one student per tester under **Students**. Type a code such as "Tester 1", not a real name.
  - *Each tester on their own device:* as the teacher, tap **Get a class code** under **Students**. Testers tap **Student**, type the code and tell you their agent name; let each one in under a code such as "Tester 1". Results arrive in your teacher portal.

## 2. Running the test build

Progress is saved in each device's browser. The commands below also run the class server that class codes need, saving to `.data` on the Mac.

**Over Wi-Fi from a Mac (for a club session):**

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm preview
```

The terminal prints a "Network" address such as `http://192.168.1.20:4173`. Testers on the same Wi-Fi open that address. Some school networks block this; if so, use a phone hotspot.

**Online:** `pnpm build` creates `dist/public`, a plain static website. It runs on any static host with no extra setup, because the app uses `#/` links, but without class codes. For class codes, follow [ONLINE.md](ONLINE.md).

## 3. Session plan (about 25 minutes per tester)

1. **Warm-up (2 min).** "We're testing a game, not you. There are no wrong answers about the game."
2. **Before quiz (3 min).** Ask out loud and write down the answers:
   - "What kind of information should you keep private online?"
   - "What makes a password strong?"
   - "What would you do if someone in a game asked where you live?"
3. **Play (15 min).** The tester plays Tech Town lessons 1 to 5 (or as far as they get). Watch, don't help unless they're stuck for more than a minute. Note:
   - Where they hesitate or tap the wrong thing
   - Any words they don't understand or skip
   - Whether they read the cards or tap Next straight away
   - Their reactions to the sort activity, the Passphrase Lab and the boss battle
4. **After (5 min).** Ask the same three questions again, then:
   - "What was your favorite part? What was boring or confusing?"
   - "Would you play the next level? Why or why not?"
5. **Follow-up (3–7 days later).** Ask the same three questions once more to check what they remember.

## 4. Collecting results

- **Teacher setup:** **Teacher portal → PIN → Reports → Download gradebook**. The file has one row per student, with their overall results and their score on each task. It includes the names you typed, so use codes, not real names. The **Reports** page also lists the questions missed most.
- **Family setup:** **Parents & teachers → PIN → Overview → Download test data (CSV)**. The file has one row per agent, per lesson tried, and per question answered. It contains no real names or contact details.

Rename the file with the session date and device, and add it to the team's shared folder with your notes.

The **Trickiest Questions** card on the parent dashboard shows which questions most testers got wrong. Questions below 60% right are flagged: look at those first.

## 5. What "good" looks like for Level 1

| Measure | Target |
|---|---|
| Testers who finish lesson 1 without adult help | 80%+ |
| Average share of answers right in Tech Town | 70%+ |
| Lessons rated "Confusing" | Under 20% of ratings |
| After-play answers that name 3+ private details or "random words" passphrases | Most testers |
| Follow-up answers still correct a few days later | Most testers |

## 6. Known limits of this build

- Lessons are text-only, so very young or early readers may need an adult to read along.
- Leaderboards use practice bots, plus agents on the same device.
- Without a class code, data stays on each device. To combine results, export a CSV from every device.
- The privacy policy is a draft and must be reviewed before any public launch.
