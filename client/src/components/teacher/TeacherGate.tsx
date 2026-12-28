/**
 * The 5-digit PIN in front of the teacher portal.
 *  - No PIN on this device: create one (type it twice, accept the privacy policy).
 *  - A 5-digit teacher PIN: enter it.
 *  - Any other grown-up PIN (a parent's, or an older 4-digit teacher PIN): enter that
 *    first, then choose a 5-digit one, so nobody can get around the PIN that's there.
 */
import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { ChunkyButton } from "@/components/cyber/UI";
import { DetectiveHero } from "@/components/cyber/SignInRive";
import { useGame } from "@/contexts/GameContext";
import { TEACHER_PIN_LENGTH, isEasyPin } from "@/lib/classroom";
import { pinWaitSeconds } from "@/lib/storage";
import { PinBoxes } from "./PinBoxes";
import { INPUT, LinkButton } from "./bits";

export function TeacherGate() {
  const [, navigate] = useLocation();
  const { family, parentUnlocked } = useGame();
  const hasPin = !!family?.pinHash;
  const isTeacherPin = family?.role === "teacher" && family.pinLength === TEACHER_PIN_LENGTH;
  const entering = hasPin && (isTeacherPin || !parentUnlocked);

  return (
    <div className="min-h-[100dvh] w-full bg-[#f4fafb] flex flex-col animate-in fade-in duration-300 motion-reduce:animate-none">
      <header className="w-full max-w-5xl mx-auto px-5 md:px-8 pt-6">
        <button
          type="button"
          onClick={() => navigate("/login")}
          aria-label="Back"
          className="w-10 h-10 -ml-2 rounded-full grid place-items-center text-[#5b6b85] hover:text-[#15294d] hover:bg-[#e3ecef] transition-colors"
        >
          <ArrowLeft size={26} strokeWidth={2.75} />
        </button>
      </header>
      <main className="flex-1 w-full max-w-md mx-auto px-5 pb-10 flex flex-col items-center sm:justify-center">
        <DetectiveHero className="w-[130px] aspect-square shrink-0" />
        {entering ? <EnterPin isTeacherPin={isTeacherPin} /> : <CreatePin replacing={hasPin} />}
      </main>
    </div>
  );
}

function Heading({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-2 mb-7 text-center">
      <h1 className="font-display font-extrabold text-[1.75rem] leading-tight text-[#15294d]">{title}</h1>
      <p className="mt-1 text-[15px] font-bold text-[#5b6b85] text-balance">{children}</p>
    </div>
  );
}

function EnterPin({ isTeacherPin }: { isTeacherPin: boolean }) {
  const { family, unlockParent, deleteAllData } = useGame();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [wait, setWait] = useState(pinWaitSeconds);
  const [forgot, setForgot] = useState(false);
  const [erase, setErase] = useState("");
  const locked = wait > 0;

  useEffect(() => {
    if (!locked) return;
    const t = setInterval(() => setWait(pinWaitSeconds()), 500);
    return () => clearInterval(t);
  }, [locked]);

  return (
    <>
      <Heading title={isTeacherPin ? "Welcome back, teacher!" : "Teacher portal"}>
        {isTeacherPin
          ? "Enter your PIN to open the teacher portal."
          : "This device already has a grown-up PIN. Enter it first, then choose your 5-digit teacher PIN."}
      </Heading>
      <PinBoxes
        label={isTeacherPin ? "Your 5-digit PIN" : "Current PIN"}
        length={family?.pinLength ?? 4}
        value={pin}
        autoFocus
        disabled={locked}
        error={locked ? `Too many tries. You can try again in ${wait} second${wait === 1 ? "" : "s"}.` : error}
        onChange={(v) => {
          setPin(v);
          setError("");
        }}
        onComplete={async (v) => {
          const r = await unlockParent(v);
          if (r.ok) return; // the portal opens by itself
          setPin("");
          setWait(r.wait);
          setError("That PIN isn't right. Try again.");
        }}
      />
      {!forgot ? (
        <LinkButton className="mt-4" onClick={() => setForgot(true)}>
          Forgot your PIN?
        </LinkButton>
      ) : (
        <div className="card-chunky mt-4 w-full p-5 space-y-3">
          <p className="text-[14px] font-bold text-[#3c4a63]">
            PINs can't be recovered because nothing is stored online. You can erase everything on this device and set up
            again. <strong>Every student and all their progress on this device will be lost.</strong>
            {family?.online && " Your online class stays, and you can open it again with its recovery code."}
          </p>
          <label className="block text-[14px] font-extrabold text-[#15294d]">
            Type ERASE to confirm
            <input value={erase} onChange={(e) => setErase(e.target.value)} className={`${INPUT} mt-1.5`} />
          </label>
          <ChunkyButton color="coral" className="w-full py-3" disabled={erase.trim().toUpperCase() !== "ERASE"} onClick={deleteAllData}>
            Erase everything on this device
          </ChunkyButton>
        </div>
      )}
    </>
  );
}

function CreatePin({ replacing }: { replacing: boolean }) {
  const { family, setupGrownup } = useGame();
  const [first, setFirst] = useState("");
  const [again, setAgain] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const kids = family?.kids.length ?? 0;
  const matches = again.length === TEACHER_PIN_LENGTH && again === first;

  const startOver = (message = "") => {
    setFirst("");
    setAgain("");
    setConfirming(false);
    setError(message);
  };

  return (
    <>
      <Heading title={replacing ? "Choose your teacher PIN" : "Set up your teacher portal"}>
        Your PIN keeps students out of the portal, where you add students, set tasks and see how the class is doing.
      </Heading>
      {!confirming ? (
        <PinBoxes
          key="first"
          label="Create a 5-digit PIN"
          value={first}
          autoFocus
          error={error}
          onChange={(v) => {
            setFirst(v);
            setError("");
          }}
          onComplete={(v) => {
            if (isEasyPin(v)) startOver("That one's easy to guess. Try another.");
            else setConfirming(true);
          }}
        />
      ) : (
        <>
          <PinBoxes
            key="again"
            label="Type it again"
            value={again}
            autoFocus
            onChange={setAgain}
            onComplete={(v) => v !== first && startOver("Those PINs didn't match. Start again.")}
          />
          <LinkButton onClick={() => startOver()}>Choose a different PIN</LinkButton>
          <label className="mt-5 flex items-start gap-3 text-[14px] font-bold text-[#3c4a63]">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 w-5 h-5 accent-[#0e8a98] shrink-0"
            />
            <span>
              I'm a teacher, and I agree to the{" "}
              <Link href="/privacy" className="text-[#0b6f7b] underline">
                privacy policy
              </Link>
              .
            </span>
          </label>
          <ChunkyButton
            color="lime"
            className="mt-5 w-full py-4 text-lg"
            disabled={!matches || !consent}
            onClick={() => setupGrownup(first, "teacher")}
          >
            <ShieldCheck size={20} /> Open my portal
          </ChunkyButton>
        </>
      )}
      {kids > 0 && (
        <p className="mt-5 text-center text-[13px] font-bold text-[#5b6b85]">
          The {kids === 1 ? "agent" : `${kids} agents`} already on this device will join your class. You can rename or
          remove them there.
        </p>
      )}
    </>
  );
}
