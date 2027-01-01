/**
 * Saved data for CyberShield Academy.
 *
 * Everything is stored on this device (localStorage). Only classes with a class code
 * also send some of it to a server: see online.ts for what, and when.
 */
import type { Classroom, ModuleModes } from "./classroom";
import type { KidProgress } from "./gameRules";
import type { JoinedClass, OnlineClass } from "./online";
import type { VipPlan } from "./vip";

export interface KidProfile {
  id: string;
  username: string; // generated agent name, never a real name
  /** The name a teacher typed for this student. Shown in the teacher portal and the profile picker only. */
  displayName?: string;
  /** This student's own module rules, on top of the class's (teacher portal). */
  modules?: ModuleModes;
  /** On a teacher's device: this student plays on their own device. Their id on the class server. */
  remote?: string;
  /** On a student's own device: the class they joined with a class code. */
  joined?: JoinedClass;
  /** Set while Friends is on (useFriends.ts): the secret key to this player's account on the server. */
  account?: { token: string };
  /** On a teacher's device: ids of the classmates this student follows. */
  following?: string[];
  createdAt: string;
  progress: KidProgress;
}

export interface Family {
  version: 1;
  // Grown-up access is optional: kids can start on their own, and a grown-up can
  // add a PIN later. All three are null until then.
  pinHash: string | null;
  pinSalt: string | null;
  /** Teachers use 5 digits, parents 4. Missing on PINs set before the teacher portal (4). */
  pinLength?: number;
  consentAt: string | null; // when the grown-up accepted the privacy policy
  /** Who set up grown-up access: parents get the dashboard, teachers the teacher portal. */
  role?: GrownupRole | null;
  /** The Google account that signed in on this device. Missing on families set up before Google sign-in. */
  google?: GoogleAccount | null;
  kids: KidProfile[];
  /** The V.I.P subscription, if there is one, and who has it. */
  vip?: VipPlan;
  /** Tasks and module rules, when a teacher runs this device. */
  classroom?: Classroom;
  /** Set once the teacher has a class code. */
  online?: OnlineClass;
}

/** Who signed in with Google. Kept on this device only; no Google tokens are stored. */
export interface GoogleAccount {
  sub: string; // Google's stable account id
  email: string;
  name: string;
}

export type GrownupRole = "parent" | "teacher";

const FAMILY_KEY = "cybershield:family:v1";
const ACTIVE_KID_KEY = "cybershield:active-kid";
const PIN_TRIES_KEY = "cybershield:pin-tries";

function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function loadFamily(): Family | null {
  const raw = read(FAMILY_KEY);
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as Family;
    return data?.version === 1 && Array.isArray(data.kids) ? data : null;
  } catch {
    return null;
  }
}

export function saveFamily(family: Family) {
  return write(FAMILY_KEY, JSON.stringify(family));
}

export const loadActiveKidId = () => read(ACTIVE_KID_KEY);
export const saveActiveKidId = (id: string | null) => write(ACTIVE_KID_KEY, id);

export function clearAllData() {
  write(FAMILY_KEY, null);
  write(ACTIVE_KID_KEY, null);
  write(PIN_TRIES_KEY, null);
}

/* ----- wrong PIN guesses: after a few, guessing has to wait ----- */

const FREE_TRIES = 5;

function loadPinTries(): { fails: number; until: number } {
  try {
    const t = JSON.parse(read(PIN_TRIES_KEY) ?? "");
    return { fails: Number(t.fails) || 0, until: Number(t.until) || 0 };
  } catch {
    return { fails: 0, until: 0 };
  }
}

/** Seconds until another PIN guess is allowed. */
export function pinWaitSeconds(now = Date.now()) {
  return Math.max(0, Math.ceil((loadPinTries().until - now) / 1000));
}

/** 30 seconds after the 5th wrong guess in a row, doubling up to 15 minutes. */
export function notePinGuess(ok: boolean, now = Date.now()) {
  if (ok) return write(PIN_TRIES_KEY, null);
  const fails = loadPinTries().fails + 1;
  const wait = fails < FREE_TRIES ? 0 : Math.min(900, 30 * 2 ** (fails - FREE_TRIES));
  return write(PIN_TRIES_KEY, JSON.stringify({ fails, until: now + wait * 1000 }));
}

const toHex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");

export function newId() {
  return toHex(crypto.getRandomValues(new Uint8Array(12)));
}

export function newSalt() {
  return toHex(crypto.getRandomValues(new Uint8Array(16)));
}

/** The grown-up PIN is a parental gate, so only a salted hash is kept. */
export async function hashPin(pin: string, salt: string, like?: string) {
  const text = `${salt}:${pin}`;
  // crypto.subtle only exists on https/localhost; fall back to FNV-1a when testing over a LAN IP.
  // `like` is a stored hash: checking a PIN uses whichever method created it.
  if (like ? like.startsWith("fnv:") : !crypto.subtle) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    return `fnv:${(h >>> 0).toString(16)}`;
  }
  return toHex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))));
}
