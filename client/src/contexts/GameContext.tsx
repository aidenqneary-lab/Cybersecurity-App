import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { BADGES, CHARACTERS, COLLECTIBLES, FEATURED_POOL, LEAGUES, isStarter, levelFromXp, type Lesson, type World } from "@/lib/gameData";
import * as rules from "@/lib/gameRules";
import * as chests from "@/lib/chests";
import { accessFor, classFor, forgetStudent, newClassroom, openTasks, recordTaskRun, type Classroom, type ModuleModes } from "@/lib/classroom";
import { api } from "@/lib/online";
import { awardLeagueBanner, buyBanner as payForBanner, wearBanner as putOnBanner } from "@/lib/banners";
import * as rank from "@/lib/rankSociety";
import * as shadow from "@/lib/shadowSociety";
import * as society from "@/lib/streakSociety";
import { applyPractice, type PracticeOutcome } from "@/lib/smartPractice";
import { VIP_HERO, VIP_XP, isVip, setMember, withVip, type VipPlan } from "@/lib/vip";
import { closeQuietly, useFriends, type FriendActions } from "./useFriends";
import { useOnlineClass, type OnlineActions } from "./useOnlineClass";
import type { AnswerResult, FeedbackRating, KidProgress, LessonOutcome, SkipOutcome } from "@/lib/gameRules";
import {
  clearAllData,
  hashPin,
  loadActiveKidId,
  loadFamily,
  newId,
  newSalt,
  notePinGuess,
  pinWaitSeconds,
  saveActiveKidId,
  saveFamily,
  type Family,
  type GoogleAccount,
  type GrownupRole,
  type KidProfile,
} from "@/lib/storage";

interface GameState {
  family: Family | null;
  kid: KidProfile | null;
  parentUnlocked: boolean;
  today: string;

  // accounts
  /** First launch. `pin` is null when a kid starts on their own. Returns the new kid's id. */
  createFamily: (pin: string | null, firstKid: { username: string; starter: string }, role?: GrownupRole) => Promise<string>;
  /** Add a grown-up PIN (and privacy consent) to a family that started without one, or a new class. */
  setupGrownup: (pin: string, role: GrownupRole) => Promise<void>;
  addKid: (username: string, starter: string) => string;
  /** Remember which Google account this device's family belongs to. */
  linkGoogle: (account: GoogleAccount) => void;
  /** Add several agents at once (e.g. a class sharing one device). */
  addKids: (count: number) => void;
  /** Add a student for each name a teacher typed. */
  addStudents: (names: string[]) => void;
  /** Change a student's name and/or their own module rules. */
  updateStudent: (id: string, change: { displayName?: string; modules?: ModuleModes }) => void;
  /** Change the class: its name, tasks or module rules. */
  updateClassroom: (change: (c: Classroom) => Classroom) => void;
  removeKid: (id: string) => void;
  resetKid: (id: string) => void;
  selectKid: (id: string) => void;
  signOutKid: () => void;
  /** `wait` = seconds before another guess is allowed. */
  unlockParent: (pin: string) => Promise<{ ok: boolean; wait: number }>;
  lockParent: () => void;
  changePin: (pin: string) => Promise<void>;
  deleteAllData: () => void;
  /** Start, change or stop the V.I.P plan. Until payments exist, only the dev switch starts one. */
  setVip: (vip: VipPlan | undefined) => void;

  /** Class codes: the teacher's online class, or the class a student joined. */
  online: OnlineActions;
  /** Friends: switching it on and off for an agent on this device. */
  friends: FriendActions;

  // gameplay for the active kid
  /** `won` decides boss battles; other lessons use the pass mark. */
  finishLesson: (lesson: Lesson, answers: AnswerResult[], seconds: number, won?: boolean) => LessonOutcome;
  finishReview: (answers: AnswerResult[], seconds: number) => { xp: number; fixed: number; boosted: boolean };
  finishPractice: (answers: AnswerResult[], seconds: number) => PracticeOutcome;
  finishSkip: (world: World, answers: AnswerResult[], total: number, seconds: number) => SkipOutcome;
  claimMission: (id: string) => boolean;
  /** Opens a chest and saves its reward straight away. Null if it isn't ready. */
  openChest: (id: string) => chests.OpenedChest | null;
  /** Drink a saved XP booster. */
  startBoost: () => void;
  rateLesson: (lessonId: string, rating: FeedbackRating) => void;
  unlockCharacter: (id: string) => { ok: boolean; reason?: string };
  selectCharacter: (id: string) => void;
  buyFreeze: () => { ok: boolean; reason?: string };
  /** The Streak Society (streakSociety.ts): walk in, open a gift, and collect the campfire's keys. */
  joinSociety: () => void;
  openGift: (perkId: string) => { ok: boolean; reason?: string };
  warmUp: () => boolean;
  /** The Shadow Shield Society (shadowSociety.ts): scan the V.I.P pass, open a gift, and try a dial setting on the secret message. */
  joinShadow: () => void;
  openShadowGift: (perkId: string) => { ok: boolean; reason?: string };
  crackMessage: (dial: number) => boolean;
  /** The High Rankers Society (rankSociety.ts): ride up, open a gift, collect the weekly climb (returns the keys) and pick a title. */
  joinRankers: () => void;
  openRankGift: (perkId: string) => { ok: boolean; reason?: string };
  claimClimb: () => number;
  pickTitle: (title: string | null) => void;
  /** Show a banner in the leagues, or none. */
  wearBanner: (id: string | null) => void;
  /** Swap keys for a banner from the shop, and put it on. */
  buyBanner: (id: string) => { ok: boolean; reason?: string };
  /** The player has seen today's streak screen. */
  seeStreak: () => void;
  /** The player has seen the league with this much XP this week. */
  seeLeague: (xp: number) => void;
  featuredId: string;
  rotateFeatured: () => void;
}

const GameContext = createContext<GameState | null>(null);

function announce(newBadges: string[], collectible?: string) {
  if (collectible) {
    const c = COLLECTIBLES.find((x) => x.id === collectible);
    if (c) toast.success(`New collectible: ${c.name}!`, { description: "See it in your Collection." });
  }
  for (const id of newBadges) {
    const b = BADGES.find((x) => x.id === id);
    if (b) toast.success(`Badge earned: ${b.name} ${b.icon}`, { description: b.desc });
  }
}

/** Take a student off the class server without waiting: their profile here is being deleted. */
const leaveQuietly = (token: string) => void api("DELETE", "me", { as: token, keepalive: true }).catch(() => {});

export function GameProvider({ children }: { children: ReactNode }) {
  const [family, setFamily] = useState<Family | null>(() => loadFamily());
  const [kidId, setKidId] = useState<string | null>(() => loadActiveKidId());
  const [parentUnlocked, setParentUnlocked] = useState(false);
  const [today, setToday] = useState(() => rules.dateKey());

  // A ref mirror lets actions compute results synchronously from the latest data.
  const familyRef = useRef(family);
  familyRef.current = family;

  const commit = useCallback((next: Family | null) => {
    familyRef.current = next;
    setFamily(next);
    if (next) {
      if (!saveFamily(next)) toast.error("Couldn't save progress on this device.");
    } else clearAllData();
  }, []);

  const kid = family?.kids.find((k) => k.id === kidId) ?? null;
  /** Extra XP the active kid gets for each right answer. */
  const hasVip = !!kidId && isVip(family, kidId);
  const perRight = hasVip ? VIP_XP : 0;

  const { queueStudent, ...onlineClass } = useOnlineClass({
    family,
    familyRef,
    commit,
    kidId,
    teacherOpen: parentUnlocked && family?.role === "teacher",
  });
  const online: OnlineActions = { ...onlineClass, turnAway: (id) => queueStudent(id, "remove") };

  const friends = useFriends({ family, familyRef, commit, kidId });

  /** Apply a rules function to the active kid's progress and save it. */
  const updateKid = useCallback(
    <T,>(fn: (p: KidProgress, day: string) => { progress: KidProgress } & T): (T & { progress: KidProgress }) | null => {
      const fam = familyRef.current;
      const current = fam?.kids.find((k) => k.id === kidId);
      if (!fam || !current) return null;
      const day = rules.dateKey();
      const result = fn(current.progress, day);
      if (result.progress !== current.progress) {
        commit({
          ...fam,
          kids: fam.kids.map((k) => (k.id === current.id ? { ...k, progress: result.progress } : k)),
        });
        const news = rank.rankNews(current.progress, result.progress);
        if (news) toast.success(news.title, { description: news.text });
      }
      return result;
    },
    [kidId, commit],
  );

  // Keep "today" fresh if the app stays open past midnight.
  useEffect(() => {
    const t = setInterval(() => setToday(rules.dateKey()), 60_000);
    return () => clearInterval(t);
  }, []);

  // Settle last week's league when a kid opens the app in a new week.
  useEffect(() => {
    // The others on this device are on the same board, so they count when it is settled too.
    const others = (familyRef.current?.kids ?? []).filter((k) => k.id !== kidId).map((k) => k.progress);
    const result = updateKid((p, day) => {
      const settled = rules.settleLeague(p, day, others);
      return settled.won ? { ...settled, ...awardLeagueBanner(settled.progress) } : { ...settled, banner: undefined };
    });
    if (result?.won)
      toast.success("You won the Ultimate League! 🏆", {
        description: result.banner ? `1st place! The ${result.banner.name} is yours, and you're already wearing it.` : "1st place again. Nobody can catch you!",
        duration: 10_000,
      });
    const change = result?.progress.league.lastChange;
    if (result?.changed && change?.weekKey === rules.weekKey(today)) {
      const name = LEAGUES[change.to].name;
      if (change.to > change.from) toast.success(`Promoted to ${name}! 🎉`);
      else toast(`New week, new start in ${name}.`, { description: "Earn XP to climb back up!" });
    }
  }, [kidId, today, updateKid]);

  /* ----- accounts ----- */

  const makeKid = (username: string, starter: string): KidProfile => ({
    id: newId(),
    username,
    createdAt: rules.dateKey(),
    progress: rules.newProgress(starter, rules.dateKey()),
  });

  const selectKid = useCallback((id: string) => {
    setKidId(id);
    saveActiveKidId(id);
    // The device is about to be in a kid's hands.
    setParentUnlocked(false);
  }, []);

  const createFamily = useCallback(
    async (pin: string | null, firstKid: { username: string; starter: string }, role?: GrownupRole) => {
      const k = makeKid(firstKid.username, firstKid.starter);
      const salt = pin ? newSalt() : null;
      commit({
        version: 1,
        pinSalt: salt,
        pinHash: pin && salt ? await hashPin(pin, salt) : null,
        pinLength: pin?.length,
        consentAt: pin ? new Date().toISOString() : null,
        role: pin ? (role ?? "parent") : null,
        kids: [k],
      });
      selectKid(k.id);
      return k.id;
    },
    [commit, selectKid],
  );

  const setupGrownup = useCallback(
    async (pin: string, role: GrownupRole) => {
      const salt = newSalt();
      const access = { pinSalt: salt, pinHash: await hashPin(pin, salt), pinLength: pin.length, consentAt: new Date().toISOString(), role };
      const fam = familyRef.current;
      commit(fam ? { ...fam, ...access } : { version: 1, ...access, kids: [] });
      notePinGuess(true);
      setParentUnlocked(true);
    },
    [commit],
  );

  const linkGoogle = useCallback(
    (account: GoogleAccount) => {
      const fam = familyRef.current;
      if (fam) commit({ ...fam, google: account });
    },
    [commit],
  );

  const addKids = useCallback(
    (count: number) => {
      const fam = familyRef.current;
      if (!fam) return;
      const taken = new Set(fam.kids.map((k) => k.username));
      const fresh: KidProfile[] = [];
      for (let i = 0; i < count; i++) {
        let name = rules.generateUsername();
        while (taken.has(name)) name = rules.generateUsername();
        taken.add(name);
        fresh.push(makeKid(name, "bolt"));
      }
      commit({ ...fam, kids: [...fam.kids, ...fresh] });
    },
    [commit],
  );

  const addStudents = useCallback(
    (names: string[]) => {
      const fam = familyRef.current;
      if (!fam) return;
      const starters = CHARACTERS.filter(isStarter);
      const taken = new Set(fam.kids.map((k) => k.username));
      const fresh = names.map((displayName, i) => {
        let agent = rules.generateUsername();
        while (taken.has(agent)) agent = rules.generateUsername();
        taken.add(agent);
        return { ...makeKid(agent, starters[(fam.kids.length + i) % starters.length].id), displayName };
      });
      commit({ ...fam, kids: [...fam.kids, ...fresh] });
    },
    [commit],
  );

  const updateStudent = useCallback(
    (id: string, change: { displayName?: string; modules?: ModuleModes }) => {
      const fam = familyRef.current;
      if (fam) commit({ ...fam, kids: fam.kids.map((k) => (k.id === id ? { ...k, ...change } : k)) });
    },
    [commit],
  );

  const updateClassroom = useCallback(
    (change: (c: Classroom) => Classroom) => {
      const fam = familyRef.current;
      if (fam) commit({ ...fam, classroom: change(fam.classroom ?? newClassroom()) });
    },
    [commit],
  );

  const addKid = useCallback(
    (username: string, starter: string) => {
      const fam = familyRef.current;
      const k = makeKid(username, starter);
      if (fam) commit({ ...fam, kids: [...fam.kids, k] });
      return k.id;
    },
    [commit],
  );

  const removeKid = useCallback(
    (id: string) => {
      const { remote, joined, account } = familyRef.current?.kids.find((k) => k.id === id) ?? {};
      if (remote) queueStudent(remote, "remove");
      if (joined) leaveQuietly(joined.token);
      if (account) closeQuietly(account.token);
      const fam = familyRef.current;
      if (!fam) return;
      commit({
        ...fam,
        kids: fam.kids.filter((k) => k.id !== id),
        vip: fam.vip && setMember(fam.vip, id, false),
        classroom: fam.classroom && forgetStudent(fam.classroom, id, true),
      });
      if (kidId === id) {
        setKidId(null);
        saveActiveKidId(null);
      }
    },
    [commit, kidId, queueStudent],
  );

  const resetKid = useCallback(
    (id: string) => {
      const remote = familyRef.current?.kids.find((k) => k.id === id)?.remote;
      if (remote) queueStudent(remote, "reset");
      const fam = familyRef.current;
      if (!fam) return;
      commit({
        ...fam,
        classroom: fam.classroom && forgetStudent(fam.classroom, id, false),
        kids: fam.kids.map((k) =>
          k.id === id
            ? {
                ...k,
                progress: rules.newProgress(k.progress.selectedCharacter, rules.dateKey()),
                joined: k.joined && { ...k.joined, classroom: forgetStudent(k.joined.classroom, id, false) },
              }
            : k,
        ),
      });
    },
    [commit, queueStudent],
  );

  const signOutKid = useCallback(() => {
    setKidId(null);
    saveActiveKidId(null);
  }, []);

  const unlockParent = useCallback(async (pin: string) => {
    const fam = familyRef.current;
    if (!fam?.pinHash || !fam.pinSalt) return { ok: false, wait: 0 };
    const wait = pinWaitSeconds();
    if (wait) return { ok: false, wait };
    try {
      const ok = (await hashPin(pin, fam.pinSalt, fam.pinHash)) === fam.pinHash;
      notePinGuess(ok);
      setParentUnlocked(ok);
      return { ok, wait: pinWaitSeconds() };
    } catch {
      return { ok: false, wait: 0 };
    }
  }, []);

  const lockParent = useCallback(() => setParentUnlocked(false), []);

  const changePin = useCallback(
    async (pin: string) => {
      const fam = familyRef.current;
      if (!fam) return;
      const salt = newSalt();
      commit({ ...fam, pinSalt: salt, pinHash: await hashPin(pin, salt), pinLength: pin.length });
    },
    [commit],
  );

  const deleteAllData = useCallback(() => {
    familyRef.current?.kids.forEach((k) => {
      if (k.joined) leaveQuietly(k.joined.token);
      if (k.account) closeQuietly(k.account.token);
    });
    commit(null);
    setKidId(null);
    setParentUnlocked(false);
  }, [commit]);

  const setVip = useCallback(
    (vip: VipPlan | undefined) => {
      const fam = familyRef.current;
      if (fam) commit(withVip(fam, vip));
    },
    [commit],
  );

  /* ----- gameplay ----- */

  const finishLesson = useCallback(
    (lesson: Lesson, answers: AnswerResult[], seconds: number, won?: boolean) => {
      let perk: shadow.ShadowPerk | undefined;
      const r = updateKid((p, day) => {
        const result = rules.applyLessonResult(p, { lesson, answers, seconds, today: day, won, perRight, boosted: chests.boostedRun(p, seconds, Date.now()) });
        perk = shadow.newShadowPerk(p, result.progress, hasVip);
        return result;
      });
      if (!r) throw new Error("No active profile");
      announce(r.outcome.newBadges, r.outcome.collectible);
      if (perk) toast.success(`Shadow Shield Society: ${perk.title}`, { description: perk.gift || perk.bannerId ? "It's waiting for you in the vault." : perk.text });
      // Count it towards any task the teacher set.
      const fam = familyRef.current;
      const player = fam?.kids.find((k) => k.id === kidId);
      const room = player && classFor(fam, player);
      if (fam && player && room) {
        const { correct, total, passed } = r.outcome;
        const run = { lessonId: lesson.id, correct, total, passed, seconds, today: rules.dateKey() };
        const { classroom, finished } = recordTaskRun(room, player.id, run);
        commit(
          fam.role === "teacher"
            ? { ...fam, classroom }
            : { ...fam, kids: fam.kids.map((k) => (k === player && k.joined ? { ...k, joined: { ...k.joined, classroom } } : k)) },
        );
        if (finished) toast.success("Task done! ✅", { description: "Your teacher can see your score." });
      }
      return r.outcome;
    },
    [updateKid, commit, kidId, perRight, hasVip],
  );

  const finishReview = useCallback(
    (answers: AnswerResult[], seconds: number) => {
      const r = updateKid((p, day) => {
        const boosted = chests.boostedRun(p, seconds, Date.now());
        return { ...rules.applyReviewResult(p, { answers, seconds, today: day, boosted, perRight }), boosted };
      });
      if (r) announce(r.newBadges);
      return { xp: r?.xp ?? 0, fixed: r?.fixed ?? 0, boosted: r?.boosted ?? false };
    },
    [updateKid, perRight],
  );

  const finishPractice = useCallback(
    (answers: AnswerResult[], seconds: number) => {
      const r = updateKid((p, day) =>
        applyPractice(p, { answers, seconds, today: day, perRight, boosted: chests.boostedRun(p, seconds, Date.now()) }),
      );
      if (!r) throw new Error("No active profile");
      announce(r.outcome.newBadges);
      return r.outcome;
    },
    [updateKid, perRight],
  );

  const finishSkip = useCallback(
    (world: World, answers: AnswerResult[], total: number, seconds: number) => {
      const r = updateKid((p, day) => rules.applySkipResult(p, { world, answers, total, seconds, today: day }));
      if (!r) throw new Error("No active profile");
      // No pop-ups here: a test-out can earn many at once, and they would cover
      // the buttons on its results page.
      return r.outcome;
    },
    [updateKid],
  );

  const claimMission = useCallback(
    (id: string) => {
      const r = updateKid((p, day) => rules.claimMission(p, id, day));
      if (!r?.ok) return false;
      const parts = [r.xp && `+${r.xp} XP`, r.keys && `+${r.keys} Cyber Keys`].filter(Boolean);
      toast.success("Reward claimed! 🎁", { description: parts.join(" · ") || undefined });
      announce(r.newBadges, r.collectible);
      return true;
    },
    [updateKid],
  );

  const openChest = useCallback(
    (id: string) => {
      const r = updateKid<{ opened?: chests.OpenedChest }>((p, day) => chests.openChest(p, id, day) ?? { progress: p });
      return r?.opened ?? null;
    },
    [updateKid],
  );

  const startBoost = useCallback(() => {
    updateKid((p) => ({ progress: chests.startBoost(p, Date.now()) }));
  }, [updateKid]);

  const rateLesson = useCallback(
    (lessonId: string, rating: FeedbackRating) => {
      updateKid((p, day) => ({ progress: rules.recordFeedback(p, lessonId, rating, day) }));
    },
    [updateKid],
  );

  const unlockCharacter = useCallback(
    (id: string) => {
      const r = updateKid((p) => rules.unlockCharacter(p, id));
      return r ? { ok: r.ok, reason: r.reason } : { ok: false, reason: "No active profile" };
    },
    [updateKid],
  );

  const selectCharacter = useCallback(
    (id: string) => {
      const allowed = (p: KidProgress) => p.ownedCharacters.includes(id) || (id === VIP_HERO.id && perRight > 0);
      updateKid((p) => ({ progress: allowed(p) ? { ...p, selectedCharacter: id } : p }));
    },
    [updateKid, perRight],
  );

  const buyFreeze = useCallback(() => {
    const r = updateKid((p, day) => rules.buyFreeze(p, day));
    return r ? { ok: r.ok, reason: r.reason } : { ok: false, reason: "No active profile" };
  }, [updateKid]);

  const joinSociety = useCallback(() => {
    updateKid((p, day) => ({ progress: society.joinSociety(p, day) }));
  }, [updateKid]);
  const openGift = useCallback((perkId: string) => updateKid((p, day) => society.openGift(p, perkId, day)) ?? { ok: false }, [updateKid]);
  const warmUp = useCallback(() => updateKid((p, day) => society.warmUp(p, day))?.ok ?? false, [updateKid]);
  const wearBanner = useCallback(
    (id: string | null) => {
      updateKid((p) => ({ progress: putOnBanner(p, id, hasVip) }));
    },
    [updateKid, hasVip],
  );
  const joinShadow = useCallback(() => {
    updateKid((p, day) => ({ progress: shadow.joinShadow(p, hasVip, day) }));
  }, [updateKid, hasVip]);
  const openShadowGift = useCallback((perkId: string) => updateKid((p, day) => shadow.openShadowGift(p, hasVip, perkId, day)) ?? { ok: false }, [updateKid, hasVip]);
  const crackMessage = useCallback((dial: number) => updateKid((p, day) => shadow.crackMessage(p, hasVip, dial, day))?.ok ?? false, [updateKid, hasVip]);

  const buyBanner = useCallback((id: string) => updateKid((p) => payForBanner(p, id)) ?? { ok: false }, [updateKid]);
  const joinRankers = useCallback(() => {
    updateKid((p, day) => ({ progress: rank.joinRankers(p, day) }));
  }, [updateKid]);
  const openRankGift = useCallback((perkId: string) => updateKid((p, day) => rank.openRankGift(p, perkId, day)) ?? { ok: false }, [updateKid]);
  const claimClimb = useCallback(() => updateKid((p, day) => rank.claimClimb(p, day))?.keys ?? 0, [updateKid]);
  const pickTitle = useCallback(
    (title: string | null) => {
      updateKid((p) => ({ progress: rank.pickTitle(p, title) }));
    },
    [updateKid],
  );

  const seeStreak = useCallback(() => {
    updateKid((p) => ({ progress: { ...p, streak: { ...p.streak, celebrated: p.streak.lastDate ?? undefined } } }));
  }, [updateKid]);

  const seeLeague = useCallback(
    (xp: number) => {
      updateKid((p) => ({ progress: p.league.seenXp === xp ? p : { ...p, league: { ...p.league, seenXp: xp } } }));
    },
    [updateKid],
  );

  // Featured agent rotates through the premium roster (every few hours, and when
  // the player leaves Home or opens the shop).
  const [featuredIdx, setFeaturedIdx] = useState(
    () => Math.floor(Date.now() / (1000 * 60 * 60 * 3)) % Math.max(FEATURED_POOL.length, 1),
  );
  const featuredId = (FEATURED_POOL[featuredIdx] ?? CHARACTERS[0]).id;
  const rotateFeatured = useCallback(
    () => setFeaturedIdx((i) => (i + 1) % Math.max(FEATURED_POOL.length, 1)),
    [],
  );

  return (
    <GameContext.Provider
      value={{
        family,
        kid,
        parentUnlocked,
        today,
        createFamily,
        setupGrownup,
        addKid,
        addKids,
        addStudents,
        updateStudent,
        updateClassroom,
        linkGoogle,
        removeKid,
        resetKid,
        selectKid,
        signOutKid,
        unlockParent,
        lockParent,
        changePin,
        deleteAllData,
        setVip,
        online,
        friends,
        finishLesson,
        finishReview,
        finishPractice,
        finishSkip,
        claimMission,
        openChest,
        startBoost,
        rateLesson,
        unlockCharacter,
        selectCharacter,
        buyFreeze,
        joinSociety,
        openGift,
        warmUp,
        wearBanner,
        buyBanner,
        joinShadow,
        openShadowGift,
        crackMessage,
        joinRankers,
        openRankGift,
        claimClimb,
        pickTitle,
        seeStreak,
        seeLeague,
        featuredId,
        rotateFeatured,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used within GameProvider");
  return ctx;
}

/** For screens behind <KidRoute>: the active kid's progress plus handy derived values. */
export function usePlayer() {
  const game = useGame();
  const kid = game.kid;
  if (!kid) throw new Error("usePlayer needs an active kid profile");
  const p = kid.progress;
  const room = classFor(game.family, kid);
  const { level, into, need } = levelFromXp(p.xp);
  return {
    ...game,
    kid,
    progress: p,
    /** Which modules and lessons this kid can open (a teacher may limit them). */
    access: accessFor(game.family, kid),
    /** Unfinished tasks from the teacher, soonest due first. */
    tasks: room ? openTasks(room, kid.id, game.today) : [],
    name: kid.username,
    /** This kid has a place on the V.I.P plan. */
    vip: isVip(game.family, kid.id),
    xp: p.xp,
    keys: p.keys,
    badgeCount: p.badges.length,
    streak: rules.displayStreak(p.streak, game.today),
    level,
    levelInto: into,
    levelNeed: need,
    characterImg: (CHARACTERS.find((c) => c.id === p.selectedCharacter) ?? CHARACTERS[0]).img,
  };
}
