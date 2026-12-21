/**
 * Curriculum types: worlds, lessons, teaching cards, visuals and question formats.
 *
 * Content files (one per world) only describe *what* to teach. The screens in
 * components/cyber turn these shapes into cards, pictures and quiz screens, so a
 * new lesson never needs new UI code. See docs/curriculum.md for the research and
 * the writing rules.
 */

export type ThemeKey =
  | "tech"
  | "spy"
  | "harbor"
  | "garage"
  | "mirror"
  | "network"
  | "cipher"
  | "carnival"
  | "cyber"
  | "fortress"
  | "arena"
  | "frontier";

/** How hard a world is. Shown as a chip on the Learn page. */
export type Difficulty = "rookie" | "agent" | "specialist" | "expert" | "master";

/** A short chat message shown as an example, e.g. a message from a stranger. */
export interface ChatExample {
  from: string;
  text: string;
}

export type Tone = "good" | "bad" | "info";

export interface CompareColumn {
  title: string;
  tone: Tone;
  items: string[];
}

/**
 * A picture drawn by the app to show an example: a fake email, a URL taken apart,
 * a flow of steps, a terminal, and so on. Text fields accept **bold** highlights.
 */
export type Visual =
  /** An email in an inbox. */
  | { kind: "email"; from: string; address: string; subject: string; body: string; button?: string }
  /** A text message on a phone. */
  | { kind: "sms"; from: string; text: string }
  /** A social media post. */
  | { kind: "post"; author: string; text: string; image?: string; stats?: string }
  /** A web address split into labelled parts. */
  | { kind: "url"; parts: { text: string; label?: string; tone?: Tone }[]; caption?: string }
  /** A small browser window with an address bar. */
  | { kind: "browser"; url: string; secure: boolean; title: string; body: string; warning?: string }
  /** A pop-up box. */
  | { kind: "popup"; title: string; text: string; buttons: string[] }
  /** Steps joined by arrows. */
  | { kind: "flow"; steps: { icon: string; label: string }[]; caption?: string }
  /** Two columns side by side, e.g. real vs fake. */
  | { kind: "compare"; left: CompareColumn; right: CompareColumn }
  /** A command line. Lines starting with "$ " are typed commands, "# " are comments. */
  | { kind: "terminal"; title?: string; lines: string[] }
  /** Code, with risky lines in red and fixed lines in green (0-based line numbers). */
  | { kind: "code"; title?: string; lines: string[]; bad?: number[]; good?: number[] }
  /** A Caesar-cipher alphabet strip with this shift. */
  | { kind: "cipher"; shift: number; caption?: string }
  /** Horizontal bars, 0–100. */
  | { kind: "meter"; title?: string; rows: { label: string; value: number; note: string }[] }
  /** A grid of tiles. */
  | { kind: "grid"; items: { icon: string; label: string; desc?: string }[] }
  /** Nested rings, outside first, with the thing being protected in the middle. */
  | { kind: "layers"; items: { icon: string; label: string }[]; core: { icon: string; label: string } };

export interface LessonCard {
  heading: string;
  /** Plain text; wrap key words in **double asterisks** to highlight them. */
  body: string;
  emoji: string;
  chat?: ChatExample;
  visual?: Visual;
  /** Optional extra detail for older agents and grown-ups, behind a "Go deeper" button. */
  deeper?: string;
  /** An interactive mini-activity shown on this card. */
  activity?: "passphrase" | "caesar" | "binary";
}

interface QuestionBase {
  q: string;
  /** Shown after answering, right or wrong. Always explain *why*. */
  explain: string;
  chat?: ChatExample;
  visual?: Visual;
}

/** Pick one answer. `answer` is the index of the right option (options are shuffled when shown). */
export interface ChoiceQuestion extends QuestionBase {
  type?: "choice";
  options: string[];
  answer: number;
}

/** Put each item in one of two bins. Correct only if every item is in the right bin. */
export interface SortQuestion extends QuestionBase {
  type: "sort";
  bins: [string, string];
  items: { text: string; bin: 0 | 1; why: string }[];
  /** Neither bin is the "unsafe" one (e.g. Password vs Passkey), so both get neutral colors. */
  neutral?: boolean;
}

/** Tap every red flag in a message. Parts with a `flag` are the red flags; the flag says why. */
export interface SpotQuestion extends QuestionBase {
  type: "spot";
  frame: { style: "email" | "sms" | "chat" | "post" | "url"; from: string; subject?: string };
  parts: { text: string; flag?: string }[];
}

/** Put the steps in the right order. `steps` is listed in the correct order. */
export interface OrderQuestion extends QuestionBase {
  type: "order";
  steps: string[];
}

/** Match each term on the left to its partner on the right. */
export interface MatchQuestion extends QuestionBase {
  type: "match";
  pairs: { left: string; right: string }[];
}

/** Type a short answer (e.g. a decoded word). Case, spaces and punctuation are ignored. */
export interface InputQuestion extends QuestionBase {
  type: "input";
  accept: string[];
  placeholder?: string;
  hint?: string;
}

export type QuizQuestion =
  | ChoiceQuestion
  | SortQuestion
  | SpotQuestion
  | OrderQuestion
  | MatchQuestion
  | InputQuestion;

export interface Lesson {
  id: string;
  title: string;
  topic: string;
  /**
   * lesson: teaching cards, then a quiz.
   * quiz: practice only.
   * review: a "Recharge Station": recap cards, then questions mixed from earlier lessons.
   * boss: the end-of-world battle, mixing new challenges with the whole world (and a
   *       little from earlier worlds).
   */
  kind: "lesson" | "quiz" | "review" | "boss";
  xp: number;
  cards: LessonCard[];
  quiz: QuizQuestion[];
  /** Boss only: how many questions to mix in from earlier worlds (default 2). */
  pastWorldQuestions?: number;
}

export interface World {
  id: string;
  name: string;
  tagline: string;
  theme: ThemeKey;
  icon: string;
  difficulty: Difficulty;
  /** Suggested starting age, e.g. "7+". Anyone can play any world they unlock. */
  ages: string;
  /** One sentence on what this world teaches, shown when it's opened. */
  summary: string;
  /** A question parents and teachers can ask to start a conversation. */
  talkAbout: string;
  /** Boss lesson in an earlier world that must be passed first (none = always open). */
  unlockAfter?: string;
  unlockLabel?: string;
  lessons: Lesson[];
}
