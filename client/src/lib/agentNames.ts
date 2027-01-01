/**
 * Agent names, like SwiftFalcon42. On its own so the server can use it too: a player can only
 * be found under a name made from these words (server/players.ts).
 */
const ADJECTIVES = [
  "Swift", "Brave", "Clever", "Mighty", "Sneaky", "Turbo", "Cosmic", "Pixel",
  "Laser", "Shadow", "Thunder", "Silver", "Rocket", "Frosty", "Zippy", "Lucky",
];
const ANIMALS = [
  "Falcon", "Otter", "Panda", "Tiger", "Fox", "Owl", "Dolphin", "Lynx",
  "Badger", "Koala", "Gecko", "Hawk", "Wolf", "Moose", "Raven", "Turtle",
];

/** Agent names are generated, never typed, so kids can't put real names on leaderboards. */
export function generateUsername(rand: () => number = Math.random) {
  const pick = <T,>(list: T[]) => list[Math.floor(rand() * list.length)];
  return `${pick(ADJECTIVES)}${pick(ANIMALS)}${10 + Math.floor(rand() * 90)}`;
}

const AGENT_NAME = new RegExp(`^(${ADJECTIVES.join("|")})(${ANIMALS.join("|")})[1-9]\\d$`);
export const isAgentName = (name: string) => AGENT_NAME.test(name);
