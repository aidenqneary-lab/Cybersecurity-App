/**
 * The Shadow Shield Society's secret message: a new one every day, hidden with a Caesar
 * cipher (every letter moved the same number of places along the alphabet). Members turn a
 * dial until it reads as real words. Each message is a safety tip worth remembering.
 */
import { daysBetween, seededRandom } from "./gameRules";

/** Capital letters and spaces only. No word over 9 letters, so it fits a small phone. */
const MESSAGES: { text: string; tip: string }[] = [
  { text: "LOCK YOUR SCREEN", tip: "Lock it every time you walk away, even for a minute." },
  { text: "THINK BEFORE YOU CLICK", tip: "Two seconds of checking beats two weeks of fixing." },
  { text: "LONG PASSWORDS WIN", tip: "Four random words are harder to guess than one tricky one." },
  { text: "NEVER SHARE A CODE", tip: "Real companies don't ask for the code they just sent you." },
  { text: "UPDATE IT TODAY", tip: "Updates close the holes that attackers already know about." },
  { text: "CHECK THE SENDER", tip: "A name is easy to fake. Look at the full address." },
  { text: "BACK UP YOUR FILES", tip: "Keep a second copy somewhere else, just in case." },
  { text: "ASK A GROWN UP", tip: "If something online feels wrong, telling someone is the smart move." },
  { text: "FREE GEMS ARE BAIT", tip: "If a prize asks for your password, it's a trap." },
  { text: "TWO LOCKS BEAT ONE", tip: "A password and a code together keep most attackers out." },
  { text: "KEEP SECRETS SECRET", tip: "Your address, school and phone number stay offline." },
  { text: "TRUST BUT VERIFY", tip: "Got a strange message from a friend? Ask them in person." },
  { text: "SLOW DOWN AND LOOK", tip: "Scammers rush you, so you don't have time to think." },
  { text: "ONE KEY PER DOOR", tip: "Use a different password for every account." },
  { text: "HIDE YOUR LOCATION", tip: "Turn it off for apps that don't need it." },
  { text: "BE KIND ONLINE", tip: "There's a real person behind every screen name." },
  { text: "LOG OUT AT SCHOOL", tip: "Shared computers remember you unless you log out." },
  { text: "READ THE WHOLE LINK", tip: "The real owner is the part just before the first single slash." },
  { text: "SAVE PROOF THEN TELL", tip: "Save the proof of a mean message, then show someone you trust." },
  { text: "STRANGERS STAY STRANGERS", tip: "Playing a game together doesn't mean you know them." },
];

const START = "2026-01-01";

const turn = (text: string, by: number) => text.replace(/[A-Z]/g, (c) => String.fromCharCode(65 + ((((c.charCodeAt(0) - 65 + by) % 26) + 26) % 26)));

/** Today's message. `shift` is the dial setting that cracks it, from 3 to 23. */
export function secretMessage(today: string) {
  const day = daysBetween(START, today);
  const { text, tip } = MESSAGES[((day % MESSAGES.length) + MESSAGES.length) % MESSAGES.length];
  const shift = 3 + Math.floor(seededRandom(Math.abs(day) * 7919 + 17)() * 21);
  return { text, tip, shift, hidden: turn(text, shift) };
}

/** What the hidden text looks like with the dial at `dial`. */
export const readWith = (hidden: string, dial: number) => turn(hidden, -dial);

export const ALL_MESSAGES = MESSAGES.map((m) => m.text);
