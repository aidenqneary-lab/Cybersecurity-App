# Putting class codes and Friends online

Class codes let students join a teacher's class from their own devices. Friends lets everyone else find and follow each other. Both need a small server and database, which run on Cloudflare together with the app. The free plan is enough to start: no card is needed.

**Before real students use it,** have the [privacy policy](../client/src/pages/Privacy.tsx) reviewed by a lawyer or the school, and get the permission your school needs for children under 13 (in the US, see COPPA). Until then, test with made-up students.

## Try it first, without an account

`pnpm dev` and `pnpm preview` include the class server, saving to `.data/classes.sqlite` on your computer. Open the "Network" address the terminal prints (such as `http://192.168.1.20:3000`) on any device on the same Wi-Fi. To start over, stop the server and delete the `.data` folder.

## Set it up on Cloudflare (once, about 10 minutes)

1. Create a free account at [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up).
2. In the project folder, sign in. A browser window opens for you to approve:

   ```bash
   npx wrangler login
   ```

3. Create the database:

   ```bash
   npx wrangler d1 create cybershield-classes
   ```

   Copy the `database_id` it prints into [`wrangler.jsonc`](../wrangler.jsonc), replacing the zeros. The id isn't secret, so it can be committed.
4. Create its tables:

   ```bash
   npx wrangler d1 migrations apply cybershield-classes --remote
   ```

5. Publish the app:

   ```bash
   pnpm run deploy
   ```

   It prints the address of the site, such as `https://cybershield-academy.your-name.workers.dev`.
6. Recommended: only let teachers you know put a class online. Choose an invite code when this asks, and give it to them:

   ```bash
   npx wrangler secret put TEACHER_INVITE
   ```

Run `pnpm run deploy` again after any change to the app. Teachers and students don't need Google sign-in; "Skip" (personal use) does, and needs `VITE_GOOGLE_CLIENT_ID` set when building (see `client/src/lib/googleAuth.ts`).

## How it works

- A teacher taps **Get a class code** on the Students page. Students choose **Student** on the first screen, type the code and get an agent name. They tell the teacher that name, and the teacher types who it is and lets them in.
- **A code alone isn't enough to get in.** Until the teacher lets someone in, they see only the class name, and none of their results are kept.
- **Student names never leave the teacher's device.** The server holds the class name, tasks (with their notes), module rules, agent names, and each student's lessons, scores and practice times. Teachers shouldn't put names in the class name or task notes.
- **Students see classmates' profiles** (streak, XP, league, badges and modules done, but not answers or scores) and can follow them, once the teacher has let them in. A class made before this was added shows each student after they next open the app.
- **Recovery code** (Settings): opens the class on another device. Anyone who has it controls the class.
- Results are worked out on the student's device, so a determined student could fake one. That's fine for practice, but not for formal grades.
- Classes nobody has opened for a year are deleted the next time any class is created. Taking a class offline deletes it from the server at once.

## Friends

- An agent gets an account when a grown-up turns Friends on. The server holds the agent name, what the profile shows, and who follows whom. Turning it off deletes all of that.
- **Students are kept out by the app.** It doesn't offer Friends to anyone in a class (they follow classmates instead), and deletes the account of an agent who joins one. The server can't tell by itself who is a student.
- Names must be made from the app's own word lists ([`agentNames.ts`](../client/src/lib/agentNames.ts)), so a changed copy of the app can't put a real name there. There are about 23,000 possible names, and each can be used once, so add words before there are thousands of players.
- Profiles are worked out on the player's device, so a determined player could fake their own numbers.
- The tick box doesn't prove that a grown-up agreed. Ask the lawyer reviewing the privacy policy what proof of permission you need before children use Friends.
- After updating a site that is already online, run step 4 again to add the new tables.

The server is [`server/classes.ts`](../server/classes.ts) and [`server/players.ts`](../server/players.ts) (tests beside them), the database tables are in [`server/migrations`](../server/migrations), and the app's side is [`client/src/lib/online.ts`](../client/src/lib/online.ts).
