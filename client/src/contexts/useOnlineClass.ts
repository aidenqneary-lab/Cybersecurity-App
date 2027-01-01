/**
 * Keeps an online class in step (rules in lib/online.ts):
 *  - Teacher's portal open: sends changes, then fetches who is waiting and new results.
 *  - A student who joined a class: sends results after each change, and fetches tasks.
 * If the internet drops, play carries on and the next check catches up.
 */
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { toast } from "sonner";
import { dateKey } from "@/lib/gameRules";
import {
  OnlineError, admit, adoptDoc, api, applyStudentState, classDoc, goOffline, mergeClass, snapshotOf,
  type ClassState, type OnlineClass, type StudentState,
} from "@/lib/online";
import { classroomOf, newClassroom } from "@/lib/classroom";
import { cardOf } from "@/lib/playerCard";
import type { Family, KidProfile } from "@/lib/storage";
import { isVip } from "@/lib/vip";

const TEACHER_EVERY = 10_000;
const WAITING_EVERY = 5_000;
const STUDENT_EVERY = 30_000;

/** Runs one job at a time; asking again while it runs makes it run once more after. */
export function useSerial(job: () => Promise<void>) {
  const latest = useRef(job);
  latest.current = job;
  const running = useRef<Promise<void> | null>(null);
  const again = useRef(false);
  return useCallback((): Promise<void> => {
    if (running.current) {
      again.current = true;
      return running.current;
    }
    running.current = (async () => {
      do {
        again.current = false;
        await latest.current();
      } while (again.current);
    })().finally(() => (running.current = null));
    return running.current;
  }, []);
}

/** Calls `fn` every `ms` while the page is on screen, and whenever it comes back. */
export function useEvery(ms: number | null, fn: () => void) {
  useEffect(() => {
    if (ms === null) return;
    const go = () => {
      if (document.visibilityState === "visible") fn();
    };
    const t = setInterval(go, ms);
    window.addEventListener("online", go);
    document.addEventListener("visibilitychange", go);
    return () => {
      clearInterval(t);
      window.removeEventListener("online", go);
      document.removeEventListener("visibilitychange", go);
    };
  }, [ms, fn]);
}

export function useOnlineClass({
  family,
  familyRef,
  commit,
  kidId,
  teacherOpen,
}: {
  family: Family | null;
  familyRef: RefObject<Family | null>;
  commit: (next: Family | null) => void;
  kidId: string | null;
  /** The teacher portal is unlocked. */
  teacherOpen: boolean;
}) {
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncedAt, setSyncedAt] = useState<number | null>(null);
  const since = useRef({ id: "", at: 0 });

  const patchOnline = useCallback(
    (change: Partial<OnlineClass>) => {
      const fam = familyRef.current;
      if (fam?.online) commit({ ...fam, online: { ...fam.online, ...change } });
    },
    [commit, familyRef],
  );

  /* ----- teacher ----- */

  const syncTeacher = useSerial(async () => {
    const start = familyRef.current?.online;
    if (!start) return;
    const as = start.key;
    // The class can be switched off, or swapped, while waiting for an answer.
    const live = () => (familyRef.current?.online?.id === start.id ? familyRef.current : null);
    try {
      for (;;) {
        const op = live()?.online?.queue[0];
        if (!op) break;
        const { id, action } = op;
        await (action === "remove"
          ? api("DELETE", `class/students/${id}`, { as })
          : api("POST", `class/students/${id}`, { as, body: { action } })
        ).catch((e) => {
          if (!(e instanceof OnlineError && e.code === "gone")) throw e; // they left in the meantime
        });
        const fam = live();
        if (!fam) return;
        patchOnline({ queue: fam.online!.queue.filter((q) => q !== op) });
      }

      if (since.current.id !== start.id) since.current = { id: start.id, at: 0 };
      const state = await api<ClassState>("GET", `class?rev=${live()?.online?.rev}&since=${since.current.at}`, { as });
      let fam = live();
      if (!fam) return;
      let next = mergeClass(fam, state, dateKey());
      if (state.rev !== next.online!.rev) {
        // Changed on another of the teacher's devices: that version wins.
        next = adoptDoc(next, state.doc);
        next = { ...next, online: { ...next.online!, rev: state.rev, sent: JSON.stringify(classDoc(next)) } };
      }
      if (JSON.stringify(next) !== JSON.stringify(fam)) commit(next);
      // A small overlap, so nothing saved at the same moment is missed.
      since.current.at = state.now - 10_000;

      const doc = classDoc(next);
      const text = JSON.stringify(doc);
      if (text !== next.online!.sent) {
        const { rev } = await api<{ rev: number }>("PUT", "class", { as, body: { rev: next.online!.rev, doc } });
        fam = live();
        if (fam) patchOnline({ rev, sent: text });
      }
      setSyncError(null);
      setSyncedAt(Date.now());
    } catch (e) {
      if (!live()) return;
      if (e instanceof OnlineError && e.code === "signed-out") {
        commit(goOffline(familyRef.current!));
        toast("Your class is no longer online.", { description: "Students and results so far are still here.", duration: 10_000 });
        return;
      }
      if (!(e instanceof OnlineError)) console.error(e);
      // "changed" = another device got in first; the next check picks that up.
      setSyncError(e instanceof OnlineError && e.code === "changed" ? null : e instanceof Error ? e.message : "Couldn't update the class.");
    }
  });

  const online = family?.online;
  const teaching = teacherOpen && !!online;
  useEvery(teaching ? TEACHER_EVERY : null, syncTeacher);
  useEffect(() => {
    if (teaching) syncTeacher();
  }, [teaching, online?.id, syncTeacher]);
  // Send changes soon after they're made.
  useEffect(() => {
    if (!teaching || !family?.online) return;
    if (!family.online.queue.length && JSON.stringify(classDoc(family)) === family.online.sent) return;
    const t = setTimeout(syncTeacher, 500);
    return () => clearTimeout(t);
  }, [teaching, family, syncTeacher]);

  /** Put the class online and get its class code. */
  const startOnline = useCallback(
    async (invite?: string) => {
      const made = await api<{ id: string; code: string; key: string }>("POST", "classes", {
        body: { name: classroomOf(familyRef.current).name, ...(invite && { invite }) },
      });
      const fam = familyRef.current;
      if (fam) commit({ ...fam, online: { ...made, open: true, rev: 0, sent: "", waiting: [], queue: [] } });
    },
    [commit, familyRef],
  );

  /** Open a class made on another device. */
  const openOnline = useCallback(
    async (key: string) => {
      const state = await api<ClassState>("GET", "class", { as: key });
      const fam = familyRef.current;
      if (!fam) return;
      let next: Family = { ...fam, online: { id: state.id, code: state.code, key, open: state.open, rev: state.rev, sent: "", waiting: [], queue: [] } };
      next = adoptDoc(mergeClass(next, state, dateKey()), state.doc);
      // Merge again: results belong to tasks that only arrived with the class itself.
      next = mergeClass(next, state, dateKey());
      commit(next);
    },
    [commit, familyRef],
  );

  const changeCode = useCallback(
    async (change: { newCode?: true; open?: boolean }) => {
      const key = familyRef.current?.online?.key;
      if (key) patchOnline(await api<{ code: string; open: boolean }>("PUT", "class", { as: key, body: change }));
    },
    [familyRef, patchOnline],
  );

  /** Delete the class from the server. Everything so far stays on this device. */
  const stopOnline = useCallback(async () => {
    const key = familyRef.current?.online?.key;
    if (!key) return;
    await api("DELETE", "class", { as: key }).catch((e) => {
      if (!(e instanceof OnlineError && e.code === "signed-out")) throw e; // already gone
    });
    const fam = familyRef.current;
    if (fam) commit(goOffline(fam));
  }, [commit, familyRef]);

  /** Let a waiting student in. Returns why not, if it didn't work. */
  const letIn = useCallback(
    (id: string, name: string) => {
      const fam = familyRef.current;
      if (!fam) return null;
      const r = admit(fam, id, name, dateKey());
      if ("error" in r) return r.error;
      commit(r);
      return null;
    },
    [commit, familyRef],
  );

  const queueStudent = useCallback(
    (id: string, action: "reset" | "remove") => {
      const o = familyRef.current?.online;
      if (!o) return;
      const queue = [...(action === "remove" ? o.queue.filter((q) => q.id !== id) : o.queue), { id, action }];
      patchOnline({ queue, waiting: o.waiting.filter((w) => w.id !== id) });
    },
    [familyRef, patchOnline],
  );

  /* ----- student ----- */

  const kid = family?.kids.find((k) => k.id === kidId);
  const joined = kid?.joined;
  const lastSent = useRef("");

  const syncStudent = useSerial(async () => {
    const now = familyRef.current?.kids.find((k) => k.id === kidId);
    const j = now?.joined;
    if (!now || !j) return;
    const snapshot = j.approved ? snapshotOf(now) : undefined;
    // What classmates see.
    const card = snapshot && cardOf(now.progress, isVip(familyRef.current, now.id), dateKey());
    const text = snapshot ? `${j.id}:${j.epoch}:${JSON.stringify([snapshot, card])}` : "";
    const patchKid = (fn: (k: KidProfile) => KidProfile) => {
      const fam = familyRef.current;
      const before = fam?.kids.find((k) => k.id === now.id);
      if (!fam || before?.joined?.id !== j.id) return;
      const after = fn(before);
      if (after !== before) commit({ ...fam, kids: fam.kids.map((k) => (k === before ? after : k)) });
    };
    try {
      const body = text !== lastSent.current && snapshot ? { epoch: j.epoch, snapshot, card } : {};
      const state = await api<StudentState>("PUT", "me", { as: j.token, body });
      if (state.approved && state.epoch === j.epoch) lastSent.current = text;
      patchKid((k) => applyStudentState(k, state, dateKey()));
      if (state.approved && !j.approved) toast.success(`You're in ${state.name}! 🎉`, { description: "Your teacher's tasks show up on Home." });
      if (state.epoch !== j.epoch) toast("Your teacher started you off fresh.");
    } catch (e) {
      if (e instanceof OnlineError && e.code === "signed-out") {
        patchKid((k) => ({ ...k, joined: undefined }));
        toast(`You're no longer in ${j.classroom.name}.`, { description: "You still have everything you've earned.", duration: 10_000 });
      }
      // Anything else: try again at the next check.
    }
  });

  useEvery(joined ? (joined.approved ? STUDENT_EVERY : WAITING_EVERY) : null, syncStudent);
  useEffect(() => {
    if (!joined) return;
    const t = setTimeout(syncStudent, 300);
    return () => clearTimeout(t);
  }, [joined?.id, joined?.approved, joined?.epoch, kid?.progress, joined?.classroom, syncStudent]);

  /** Ask to join a class, as an agent already on this device. */
  const joinClass = useCallback(
    async (id: string, code: string) => {
      const agent = familyRef.current?.kids.find((k) => k.id === id)?.username;
      const { className, ...me } = await api<{ id: string; token: string; className: string }>("POST", "join", { body: { code, agent } });
      const fam = familyRef.current;
      if (!fam) return;
      const joinedClass = { ...me, approved: false, epoch: 0, classroom: { ...newClassroom(), name: className } };
      commit({ ...fam, kids: fam.kids.map((k) => (k.id === id ? { ...k, joined: joinedClass } : k)) });
    },
    [commit, familyRef],
  );

  /** Leave a class. The student's results are deleted from the server. */
  const leaveClass = useCallback(
    async (id: string) => {
      const token = familyRef.current?.kids.find((k) => k.id === id)?.joined?.token;
      if (!token) return;
      await api("DELETE", "me", { as: token }).catch((e) => {
        if (!(e instanceof OnlineError && e.code === "signed-out")) throw e; // already out
      });
      const fam = familyRef.current;
      if (fam) commit({ ...fam, kids: fam.kids.map((k) => (k.id === id ? { ...k, joined: undefined } : k)) });
    },
    [commit, familyRef],
  );

  return {
    syncError, syncedAt, syncNow: syncTeacher, startOnline, openOnline, changeCode, stopOnline, letIn, queueStudent, joinClass, leaveClass,
  };
}

export type OnlineActions = Omit<ReturnType<typeof useOnlineClass>, "queueStudent"> & {
  /** Turn away someone waiting to join. */
  turnAway: (id: string) => void;
};
