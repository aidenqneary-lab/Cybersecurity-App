/**
 * Login — three modes:
 *  - Not recognised (no family on this device, or one set up before Google
 *    sign-in): the onboarding flow in SignInFlow (who's it for, Google
 *    sign-in, then FirstTimeSetup below to make the first agent).
 *  - /login with a family: "Who's training?" profile picker, plus "New agent".
 *  - /grownups: PIN gate in front of the parent dashboard, or PIN setup if no
 *    grown-up has set one yet. Teachers have their own page, /teacher.
 */
import { useState } from "react";
import { Link, Redirect, useLocation, useRoute } from "wouter";
import { ASSETS, CHARACTERS } from "@/lib/gameData";
import { levelFromXp } from "@/lib/gameData";
import { PhoneShell, ChunkyButton, PinField } from "@/components/cyber/UI";
import { KidSetup } from "@/components/cyber/KidSetup";
import { useGame } from "@/contexts/GameContext";
import { byName } from "@/lib/classroom";
import { ChevronLeft, GraduationCap, Lock, Plus, ShieldCheck } from "lucide-react";
import type { GoogleAccount } from "@/lib/storage";
import { BUILD_LABEL } from "@/lib/version";
import { SignInFlow, type SetupPath } from "@/components/cyber/SignInFlow";

type SetupStep = "pin" | "kid";

export default function Login({
  onReplayDone,
}: {
  /** Set while the dev server is replaying onboarding (see App.tsx); called when it's finished or skipped. */
  onReplayDone?: () => void;
}) {
  const [isGrownups] = useRoute("/grownups");
  const { family } = useGame();

  const isClass = family?.role === "teacher";
  if (isClass && isGrownups && !onReplayDone) return <Redirect to="/teacher" />;

  // Not recognised: the onboarding flow (who's it for, Google sign-in, first agent).
  // The grown-up PIN gate stays reachable on devices set up before Google sign-in.
  if (onReplayDone || !family || (!isGrownups && !isClass && !family.google && !family.kids.some((k) => k.joined))) {
    return (
      <SignInFlow
        onReplayDone={onReplayDone}
        renderSetup={(google, path) => <FirstTimeSetup google={google} path={path} onReplayDone={onReplayDone} />}
      />
    );
  }

  return (
    <PhoneShell>
      {/* Fades in from the colour the loading page ends on. */}
      <div className="absolute inset-0 animate-in fade-in duration-500 motion-reduce:animate-none">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${ASSETS.bgLogin})` }} />
        <div className="absolute inset-0 bg-white/30" />
        <div className="relative h-full flex flex-col px-6 pt-12 pb-8 app-scroll overflow-y-auto">
          <div className="flex flex-col items-center shrink-0">
            <img src={ASSETS.logo} alt="" className="w-16 h-16 animate-float-y" />
            <h1 className="mt-2 font-display font-extrabold text-2xl text-[#15294d]">CyberShield Academy</h1>
          </div>
          {isGrownups ? <GrownupGate /> : <ProfilePicker />}
          <p className="mt-auto pt-6 text-center text-[12px] font-bold text-[#5b6b85]">{BUILD_LABEL}</p>
        </div>
      </div>
    </PhoneShell>
  );
}

/** PIN + confirm + privacy consent, for parents. Teachers set theirs in the teacher portal. */
function GrownupPinForm({
  cta,
  onDone,
}: {
  cta: string;
  onDone: (pin: string) => void;
}) {
  const [pin, setPin] = useState("");
  const [pin2, setPin2] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const next = () => {
    if (pin.length !== 4) return setError("Choose a 4-digit PIN.");
    if (pin !== pin2) return setError("The two PINs don't match.");
    if (!consent) return setError("Please accept the privacy policy to continue.");
    setError("");
    onDone(pin);
  };
  return (
    <div className="space-y-4">
      <div className="card-chunky p-5 space-y-4">
        <div>
          <h2 className="font-display font-extrabold text-xl text-[#15294d]">Parent setup</h2>
          <p className="text-[14px] font-bold text-[#5b6b85]">
            Your PIN unlocks the parent dashboard, where you can see progress and manage agents.
          </p>
        </div>
        <PinField label="Create a PIN" value={pin} onChange={setPin} autoFocus />
        <PinField label="Type it again" value={pin2} onChange={setPin2} />
        <label className="flex items-start gap-3 text-[14px] font-bold text-[#3c4a63]">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-1 w-5 h-5 accent-[#17b8c9] shrink-0"
          />
          <span>
            I'm a parent or guardian, and I agree to the{" "}
            <Link href="/privacy" className="text-[#0e8a98] underline">privacy policy</Link>.
          </span>
        </label>
        {error && <p className="text-[14px] font-extrabold text-[#d23a3f]">{error}</p>}
      </div>
      <ChunkyButton color="lime" className="w-full py-4 text-lg" onClick={next}>
        {cta}
      </ChunkyButton>
    </div>
  );
}

/**
 * Last onboarding step, after Google sign-in. "personal" (Skip) goes straight to making an agent;
 * "parent" sets a PIN first (not offered on the first step yet).
 */
function FirstTimeSetup({
  google,
  path,
  onReplayDone,
}: {
  google: GoogleAccount;
  path: SetupPath;
  onReplayDone?: () => void;
}) {
  const [, navigate] = useLocation();
  const { family, createFamily, addKid, selectKid, linkGoogle } = useGame();
  const [step, setStep] = useState<SetupStep>(path === "personal" ? "kid" : "pin");
  const [pin, setPin] = useState<string | null>(null);

  if (step === "pin") {
    return (
      <div className="space-y-3">
        <GrownupPinForm
          cta="Next: create an agent"
          onDone={(p) => {
            setPin(p);
            setStep("kid");
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {pin && (
        <button onClick={() => setStep("pin")} className="inline-flex items-center gap-1 text-[15px] font-extrabold text-[#15294d]">
          <ChevronLeft size={20} /> Back
        </button>
      )}
      <KidSetup
        taken={family?.kids.map((k) => k.username)}
        onDone={async (username, starter) => {
          // A family already exists only in a dev replay: add to it, never overwrite its progress.
          if (family) selectKid(addKid(username, starter));
          else await createFamily(pin, { username, starter });
          if (!family?.google) linkGoogle(google);
          navigate("/home");
          onReplayDone?.();
        }}
      />
    </div>
  );
}

function ProfilePicker() {
  const [, navigate] = useLocation();
  const { family, selectKid, addKid } = useGame();
  const isClass = family?.role === "teacher";
  // Students who joined with a class code play on their own devices.
  const kids = isClass ? family.kids.filter((k) => !k.remote).sort(byName) : (family?.kids ?? []);
  const [creating, setCreating] = useState(false);

  if (creating) {
    return (
      <div className="mt-6 space-y-3">
        <button onClick={() => setCreating(false)} className="inline-flex items-center gap-1 text-[15px] font-extrabold text-[#15294d]">
          <ChevronLeft size={20} /> Back
        </button>
        <KidSetup
          taken={kids.map((k) => k.username)}
          onDone={(username, starter) => {
            selectKid(addKid(username, starter));
            navigate("/home");
          }}
        />
      </div>
    );
  }

  return (
    <div className="mt-8 space-y-4">
      <h2 className="font-display font-extrabold text-xl text-[#15294d] text-center">Who's training today?</h2>
      <div className="grid grid-cols-2 gap-3">
          {kids.map((k) => {
            const hero = CHARACTERS.find((c) => c.id === k.progress.selectedCharacter) ?? CHARACTERS[0];
            return (
              <button
                key={k.id}
                onClick={() => {
                  selectKid(k.id);
                  navigate("/home");
                }}
                className="card-chunky p-3 flex flex-col items-center text-center active:translate-y-[2px] transition-transform"
              >
                <div className="w-20 h-20 rounded-2xl bg-[#eaf7f9] grid place-items-center">
                  <img src={hero.img} alt="" className="w-16 h-16 object-contain" />
                </div>
                <span className="mt-2 font-display font-extrabold text-[15px] text-[#15294d] leading-tight break-all">
                  {(isClass && k.displayName) || k.username}
                </span>
                {isClass && k.displayName && (
                  <span className="text-[12px] font-bold text-[#0e6b78] break-all">{k.username}</span>
                )}
                <span className="text-[13px] font-bold text-[#5b6b85]">Level {levelFromXp(k.progress.xp).level}</span>
              </button>
            );
          })}
          {/* In a class, only the teacher adds students. */}
          {!isClass && <button
            onClick={() => setCreating(true)}
            className="rounded-[1.25rem] border-2 border-dashed border-[#9fb3c2] bg-white/70 p-3 flex flex-col items-center justify-center text-center min-h-[150px] active:translate-y-[2px] transition-transform"
          >
            <span className="w-14 h-14 rounded-2xl bg-[#eaf7f9] text-[#0e8a98] grid place-items-center">
              <Plus size={28} strokeWidth={3} />
            </span>
            <span className="mt-2 font-display font-extrabold text-[15px] text-[#15294d]">New agent</span>
            <span className="text-[13px] font-bold text-[#5b6b85]">Start fresh</span>
          </button>}
      </div>
      {isClass && !kids.length && (
        <p className="card-chunky p-4 text-center text-[14px] font-bold text-[#3c4a63]">
          {family.kids.length
            ? "Everyone in this class plays on their own device."
            : "No students yet. Teachers: open the portal to add your class."}
        </p>
      )}
      {!isClass && (
        <ChunkyButton color="white" className="w-full py-3.5" onClick={() => navigate("/join")}>
          <GraduationCap size={18} /> Join a class
        </ChunkyButton>
      )}
      <ChunkyButton color="navy" className="w-full py-3.5" onClick={() => navigate(isClass ? "/teacher" : "/grownups")}>
        <Lock size={18} /> {isClass ? "Teacher portal" : "Parents & teachers"}
      </ChunkyButton>
    </div>
  );
}

function GrownupGate() {
  const [, navigate] = useLocation();
  const { family, unlockParent, deleteAllData, setupGrownup } = useGame();
  if (!family?.pinHash) {
    return (
      <div className="mt-6 space-y-3">
        <button onClick={() => navigate("/login")} className="inline-flex items-center gap-1 text-[15px] font-extrabold text-[#15294d]">
          <ChevronLeft size={20} /> Back
        </button>
        <p className="text-[14px] font-bold text-[#3c4a63] card-chunky p-4">
          No grown-up has set up access yet. Parents: create a PIN to see progress and manage agents.
        </p>
        <ChunkyButton color="white" className="w-full py-3" onClick={() => navigate("/teacher")}>
          <GraduationCap size={18} /> I'm a teacher
        </ChunkyButton>
        <GrownupPinForm
          cta="Open dashboard"
          onDone={async (pin) => {
            await setupGrownup(pin, "parent");
            navigate("/parent");
          }}
        />
      </div>
    );
  }
  return <GrownupPinEntry unlockParent={unlockParent} deleteAllData={deleteAllData} />;
}

function GrownupPinEntry({
  unlockParent,
  deleteAllData,
}: {
  unlockParent: (pin: string) => Promise<{ ok: boolean; wait: number }>;
  deleteAllData: () => void;
}) {
  const [, navigate] = useLocation();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [forgot, setForgot] = useState(false);
  const [confirmText, setConfirmText] = useState("");

  const submit = async () => {
    const { ok, wait } = await unlockParent(pin);
    if (ok) navigate("/parent");
    else {
      setError(wait ? `Too many tries. Wait ${wait} seconds, then try again.` : "That PIN isn't right.");
      setPin("");
    }
  };

  return (
    <div className="mt-6 space-y-4">
      <button onClick={() => navigate("/login")} className="inline-flex items-center gap-1 text-[15px] font-extrabold text-[#15294d]">
        <ChevronLeft size={20} /> Back
      </button>
      <div className="card-chunky p-5 space-y-4">
        <div>
          <h2 className="font-display font-extrabold text-xl text-[#15294d]">Parents only</h2>
          <p className="text-[14px] font-bold text-[#5b6b85]">Enter your PIN to open the parent dashboard.</p>
        </div>
        <PinField label="PIN" value={pin} onChange={setPin} autoFocus />
        {error && <p className="text-[14px] font-extrabold text-[#d23a3f]">{error}</p>}
        <ChunkyButton color="teal" className="w-full py-3.5" disabled={pin.length !== 4} onClick={submit}>
          <ShieldCheck size={18} /> Open dashboard
        </ChunkyButton>
      </div>

      {!forgot ? (
        <button onClick={() => setForgot(true)} className="w-full text-center text-[14px] font-bold text-[#5b6b85] underline">
          Forgot your PIN?
        </button>
      ) : (
        <div className="card-chunky p-5 space-y-3">
          <p className="text-[14px] font-bold text-[#3c4a63]">
            PINs can't be recovered because nothing is stored online. You can erase everything on this
            device and set up again. <strong>All progress will be lost.</strong>
          </p>
          <label className="block text-[13px] font-extrabold uppercase tracking-wider text-[#5b6b85]">
            Type ERASE to confirm
            <input
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              className="mt-1.5 w-full rounded-xl border-2 border-[#dce7ea] bg-[#f4fafb] px-4 py-3 font-bold text-[#15294d] outline-none focus:border-[#ff5a5f]"
            />
          </label>
          <ChunkyButton
            color="coral"
            className="w-full py-3"
            disabled={confirmText.trim().toUpperCase() !== "ERASE"}
            onClick={() => {
              deleteAllData();
              navigate("/login");
            }}
          >
            Erase everything on this device
          </ChunkyButton>
        </div>
      )}
    </div>
  );
}
