# CyberShield Academy curriculum

This document records the research behind the curriculum and the design of Level 1 (Tech Town). Spy Agency HQ and Cyber Core still have placeholder lessons.

## What the established curricula teach first

Three widely used programs for this age group agree closely on where to start:

| Program | Audience | Strands relevant to Level 1 |
|---|---|---|
| Google **Be Internet Awesome** (built with iKeepSafe; game: Interland) | Elementary and middle school | *Share with Care* (when not to share, keeping it private, who is this person?) and *Secure Your Secrets* (strong passwords) are two of five pillars. The others are *Don't Fall for Fake*, *It's Cool to Be Kind* and *When in Doubt, Talk It Out*. |
| **Common Sense Education** digital citizenship | Grades K–12 (lessons such as *Password Power-Up*, grade 3) | Privacy & Security unit: strong passwords protect private information; private vs. personal information; digital footprints. |
| UK **Education for a Connected World** (UKCIS, 2020) | Bands 4–7, 7–11, 11–14, 14–18 | *Privacy and security* strand for ages 7–11: protecting personal information, strong passwords, privacy settings. ProjectEVOLVE's 2024 report found children's knowledge is weakest in exactly this strand. |

Childnet's SMART rules, used widely in UK primary schools, add the habit that runs through all of them: **tell a trusted adult** if something online worries you, and you won't be in trouble for telling.

**Decision:** Level 1 covers private information, safe sharing (including photos), and passwords, with "pause, think, tell a trusted grown-up" repeated in every lesson. Phishing and fake content come next in Spy Agency HQ; malware and social engineering come later in Cyber Core.

## Password advice: what's current

- **NIST SP 800-63B-4** (final, July 2025): passwords used on their own must be **at least 15 characters**; services shall not impose composition rules (forced symbols or capitals) or force periodic changes, and should block common or leaked passwords.
- **UK NCSC "three random words"**: random words are long, memorable and easy to type, while complexity rules push people toward predictable patterns. The NCSC notes that password managers are stronger still.
- **CISA Secure Our World**: long (16+), random and unique passwords, with a password manager doing the work.

**Decision:** teach kids to build **passphrases from three or four random words** (15+ letters), never to reuse them, to share them only with a parent or guardian, and that a grown-up can help with a password manager and two-step login. We do **not** teach "add a symbol and a number" rules, which current guidance has dropped.

## What kids actually run into

Children 7–13 meet online risks mostly through games and chat. "Free game currency" offers that ask for a login are among the most common scams aimed at them: fake generator sites, lookalike login pages, and in-game "verify your account" boxes. Platforms such as Roblox state there is no legitimate way to get free currency from generators. Level 1 includes a "free coins" boss question, so kids practise spotting this before Spy HQ covers phishing in depth.

## How to present it to children 7–13

| Principle | Evidence | How the app applies it |
|---|---|---|
| Active, engaged, meaningful, social | Hirsh-Pasek et al. (2015), *Putting Education in "Educational" Apps*: "minds-on" activity, no distracting extras, links to the child's own life, and talking with others | Sorting activities and the passphrase builder need thinking, not just tapping. Scenarios use real game-chat situations. Parents and teachers get conversation starters. |
| Short chunks, learner-paced | Mayer's segmenting principle (reported d ≈ 0.70) | 3–5 cards per lesson, one idea per card, kid taps Next. |
| Conversational voice | Mayer's personalization principle (d ≈ 0.79) | Cards speak to "you, Agent" in short sentences. |
| Signal the key idea | Mayer's signaling principle | Key words are **highlighted** on every card. |
| Practice testing with explained feedback | Retrieval practice beats re-reading, but only with feedback; elaborated feedback works best. Spacing helps retention. | Every answer explains *why*. Missed questions go to Review. Boss battles mix in questions from earlier lessons. |
| No scare tactics | Fear-based safety messages have shown little effect and can stop children from seeking help | Calm tone throughout. "You will never be in trouble for asking." Wrong answers get a kind explanation, not a penalty. |
| Kids read at a lower level and tire quickly | Nielsen Norman Group research with children | Short sentences, 15–16px text, big tap targets, about 3 minutes per lesson. |
| Games help, but long-term effects are under-studied | 2025 systematic review of cybersecurity games for children; UNSW primary-school study | Short-term gains are well supported, so the testing plan checks whether kids still remember a few days later. |

## Level 1: Tech Town ("Guard your secrets and share with care")

| # | Lesson | Format | Learning goal |
|---|---|---|---|
| 1 | Private Info Patrol | 4 cards + 3 questions (one stranger-chat scenario) | Tell private info (full name, address, school, phone, birthday, passwords) from fine-to-share info; pause, think, tell. |
| 2 | Share or Keep? | 2 sorting activities + 1 question | Sort info and photos (school signs, house numbers, names on jerseys); ask before posting photos of other people. |
| 3 | Password Power | 5 cards + 3 questions | Long beats tricky; avoid guessable info; share only with a parent or guardian; one password per account; password managers exist. |
| 4 | Passphrase Lab | Passphrase builder + 3 cards + 3 questions | Build a 15+ letter passphrase from random words; understand two-step login. |
| 5 | Boss: The Vault Lock | 3 new challenges + 3 review questions | "Free coins" login trick; a "keep it secret from your parents" chat; a vault sorting check. |

The content lives in [`client/src/lib/content/techTown.ts`](../client/src/lib/content/techTown.ts).

## Sources

- Google, *Be Internet Awesome*: [educators page](https://beinternetawesome.withgoogle.com/en_ca/educators), [Share with Care curriculum (PDF)](https://storage.googleapis.com/gweb-interland.appspot.com/en-us/hub/pdfs/2021/BIA_Curriculum_Smart_ShareWithCare_June-2021.pdf), [Parent Zone FAQ](https://www.parentzone.org.uk/beinternetlegends/faqs)
- Common Sense Education, [Password Power-Up](https://www.commonsense.org/education/digital-citizenship/lesson/password-power-up)
- UKCIS, [Education for a Connected World (2020)](https://assets.publishing.service.gov.uk/media/5efa05b4e90e075c5492d58c/UKCIS_Education_for_a_Connected_World_.pdf); SWGfL, [ProjectEVOLVE report 2024](https://swgfl.org.uk/assets/documents/projectevolve-report-2024.pdf)
- Childnet, [SMART rules](https://www.childnet.com/wp-content/uploads/2020/07/SMART-Z-Cards.pdf)
- NIST, [SP 800-63B-4: authenticators](https://pages.nist.gov/800-63-4/sp800-63b/authenticators)
- NCSC, [The logic behind three random words](https://ncsc.gov.uk/blog-post/the-logic-behind-three-random-words)
- CISA, [Use strong passwords](https://www.cisa.gov/secure-our-world/use-strong-passwords)
- ESET WeLiveSecurity, [Looking for free Robux? Here's what's real and what's a scam](https://www.welivesecurity.com/en/kids-online/looking-for-free-robux-heres-whats-real-whats-scam/)
- Hirsh-Pasek et al. (2015), [Putting Education in "Educational" Apps](https://www.psychologicalscience.org/publications/educational-apps.html)
- Mayer, [Multimedia Principles (2020)](https://ugc.futurelearn.com/uploads/files/7d/d6/7dd6188d-c343-4311-b064-ac98d2c95abc/Multimedia_Principles._R._E._Mayer__2020.pdf)
- [Spacing and retrieval practice guide](https://www.edresearch.edu.au/guides-resources/practice-guides/spacing-and-retrieval-practice-guide-full-publication) (AERO); [Testing and spacing](https://my.chartered.college/research-hub/testing-and-spacing-effective-learning-strategies-for-the-classroom/) (Chartered College of Teaching)
- University of Surrey, [A legacy of fear-based messaging](https://blogs.surrey.ac.uk/sociology/?p=802)
- Nielsen Norman Group, [Usability testing with minors](https://www.nngroup.com/articles/usability-testing-minors/)
- [Cyber Security Educational Games for Children: A Systematic Literature Review](https://arxiv.org/pdf/2508.17414) (2025); UNSW, [Play and Protect](https://unsworks.unsw.edu.au/handle/1959.4/104210); ACM, [Cybersecurity, privacy and digital literacy game for tweens](https://dl.acm.org/doi/10.1145/3469821)
