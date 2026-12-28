/** Class name, PIN and deleting everything. */
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";
import { ChunkyButton } from "@/components/cyber/UI";
import { useGame } from "@/contexts/GameContext";
import { MAX_NAME_LENGTH, TEACHER_PIN_LENGTH, classroomOf, cleanName, isEasyPin } from "@/lib/classroom";
import { ClassWhere, OnlineSettings } from "./ClassCode";
import { Card, INPUT, PageHead } from "./bits";

export function Settings() {
  const [, navigate] = useLocation();
  const { family, updateClassroom, changePin, deleteAllData, online } = useGame();
  const [name, setName] = useState(classroomOf(family).name);
  const [pin, setPin] = useState("");
  const [again, setAgain] = useState("");
  const [erase, setErase] = useState("");
  const easy = pin.length === TEACHER_PIN_LENGTH && isEasyPin(pin);
  const digits = (v: string) => v.replace(/\D/g, "").slice(0, TEACHER_PIN_LENGTH);
  const label = "block text-[14px] font-extrabold text-[#15294d]";

  return (
    <>
      <PageHead title="Settings" />
      <Card title="Class name" className="max-w-2xl">
        <form
          className="flex gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const clean = cleanName(name);
            updateClassroom((c) => ({ ...c, name: clean }));
            setName(clean);
            toast.success("Class name saved.");
          }}
        >
          <input aria-label="Class name" maxLength={MAX_NAME_LENGTH} value={name} onChange={(e) => setName(e.target.value)} className={INPUT} />
          <ChunkyButton type="submit" color="lime" className="py-2.5" disabled={!cleanName(name)}>Save</ChunkyButton>
        </form>
      </Card>

      <Card title="Change PIN" className="max-w-2xl">
        <form
          className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
          onSubmit={async (e) => {
            e.preventDefault();
            await changePin(pin);
            setPin("");
            setAgain("");
            toast.success("PIN changed.");
          }}
        >
          <label className={label}>
            New 5-digit PIN
            <input type="password" inputMode="numeric" autoComplete="off" value={pin} onChange={(e) => setPin(digits(e.target.value))} className={`${INPUT} mt-1.5 tracking-[0.4em]`} />
          </label>
          <label className={label}>
            Type it again
            <input type="password" inputMode="numeric" autoComplete="off" value={again} onChange={(e) => setAgain(digits(e.target.value))} className={`${INPUT} mt-1.5 tracking-[0.4em]`} />
          </label>
          <ChunkyButton type="submit" color="lime" className="py-2.5" disabled={pin.length !== TEACHER_PIN_LENGTH || easy || pin !== again}>Save</ChunkyButton>
        </form>
        {easy && <p className="mt-2 text-[13px] font-bold text-[#a3141d]">That one's easy to guess. Try another.</p>}
        {again.length === TEACHER_PIN_LENGTH && pin !== again && <p className="mt-2 text-[13px] font-bold text-[#a3141d]">Those PINs don't match.</p>}
      </Card>

      <Card title="Where your class is saved" className="max-w-2xl">
        <p className="text-[15px] font-semibold leading-relaxed text-[#3c4a63]">
          <ClassWhere /> Download the gradebook from{" "}
          <Link href="/teacher/reports" className="font-extrabold text-[#0b6f7b] underline">Reports</Link> to keep a copy of the results.{" "}
          <Link href="/privacy" className="font-extrabold text-[#0b6f7b] underline">Privacy policy</Link>
        </p>
      </Card>

      <OnlineSettings />

      <Card title="Delete everything" className="max-w-2xl">
        <p className="mb-3 text-[14px] font-bold text-[#3c4a63]">
          Erases the class, every student, all progress and your PIN from this device{family?.online && ", and the online class"}. This can't be undone.
        </p>
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await online.stopOnline();
            } catch (err) {
              // Keep everything, or the online copy could never be deleted.
              toast.error("Nothing was deleted.", { description: err instanceof Error ? err.message : undefined });
              return;
            }
            deleteAllData();
            navigate("/login");
          }}
        >
          <label className={`${label} flex-1 min-w-48`}>
            Type ERASE to confirm
            <input value={erase} onChange={(e) => setErase(e.target.value)} className={`${INPUT} mt-1.5`} />
          </label>
          <ChunkyButton
            type="submit"
            className="py-2.5"
            style={{ "--btn": "#c5362d", "--btn-d": "#94231c" } as React.CSSProperties}
            disabled={erase.trim().toUpperCase() !== "ERASE"}
          >
            Delete everything
          </ChunkyButton>
        </form>
      </Card>
    </>
  );
}
