/**
 * Login — three modes:
 *  - First visit: choose "I'm a kid" (create an agent and start right away) or
 *    "I'm a grown-up" (set a PIN + accept the privacy policy, then create an agent).
 *  - /login with a family: "Who's training?" profile picker, plus "New agent".
 *  - /grownups: PIN gate in front of the parent dashboard, or PIN setup if no
 *    grown-up has set one yet.
 */
import { useState } from "react";
import { Link, useLocation, useRoute } from "wouter";
import { ASSETS, CHARACTERS } from "@/lib/gameData";
import { levelFromXp } from "@/lib/gameData";
import { PhoneShell, ChunkyButton, PinField } from "@/components/cyber/UI";
import { KidSetup } from "@/components/cyber/KidSetup";
import { useGame } from "@/contexts/GameContext";
import { ChevronLeft, GraduationCap, Lock, Minus, Plus, ShieldCheck, UserRound, Users } from "lucide-react";
import type { GrownupRole } from "@/lib/storage";
import { BUILD_LABEL } from "@/lib/version";

type SetupStep = "welcome" | "pin" | "kid" | "class";

export default function Login() {
  const [isGrownups] = useRoute("/grownups");
  const { family } = useGame();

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
          {!family ? <FirstTimeSetup /> : isGrownups ? <GrownupGate /> : <ProfilePicker />}
          <p className="mt-auto pt-6 text-center text-[12px] font-bold text-[#5b6b85]">{BUILD_LABEL}</p>
        </div>
      </div>
    </PhoneShell>
  );
}

/** PIN + confirm + privacy consent. Used at first launch and when adding grown-up access later. */
function GrownupPinForm({
  cta,
  onDone,
  role: fixedRole,
}: {
  cta: string;
  onDone: (pin: string, role: GrownupRole) => void;
  /** Leave out to let the grown-up choose parent or teacher. */
  role?: GrownupRole;
}) {
  const [role, setRole] = useState<GrownupRole>(fixedRole ?? "parent");
  const [pin, setPin] = useState("");
  const [pin2, setPin2] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const next = () => {
    if (pin.length !== 4) return setError("Choose a 4-digit PIN.");
    if (pin !== pin2) return setError("The two PINs don't match.");
    if (!consent) return setError("Please accept the privacy policy to continue.");
    setError("");
    onDone(pin, role);
  };
  return (
    <div className="space-y-4">
      <div className="card-chunky p-5 space-y-4">
        <div>
          <h2 className="font-display font-extrabold text-xl text-[#15294d]">
            {role === "teacher" ? "Teacher setup" : "Grown-up setup"}
          </h2>
          <p className="text-[14px] font-bold text-[#5b6b85]">
            Your PIN unlocks the {role === "teacher" ? "teacher" : "parent"} dashboard, where you can see progress and
            manage agents.
          </p>
        </div>
        {!fixedRole && (
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="I'm a">
            {(["parent", "teacher"] as const).map((r) => (
              <button
                key={r}
                role="radio"
                aria-checked={role === r}
                onClick={() => setRole(r)}
                className={`rounded-xl border-2 py-2.5 text-[14px] font-extrabold ${
                  role === r ? "border-[#17b8c9] bg-[#eaf7f9] text-[#0e6b78]" : "border-[#dce7ea] bg-white text-[#5b6b85]"
                }`}
              >
                {r === "parent" ? "I'm a parent" : "I'm a teacher"}
              </button>
            ))}
          </div>
        )}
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
            I'm a parent, guardian or teacher, and I agree to the{" "}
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

function FirstTimeSetup() {
  const [, navigate] = useLocation();
  const { createFamily, setupGrownup, addKids } = useGame();
  const [step, setStep] = useState<SetupStep>("welcome");
  const [pin, setPin] = useState<string | null>(null);
  const [role, setRole] = useState<GrownupRole>("parent");

  if (step === "welcome") {
    return (
      <div className="mt-8 space-y-4">
        <div className="card-chunky p-5 text-center">
          <img src={ASSETS.mascotWave} alt="" className="w-24 h-24 mx-auto" />
          <h2 className="font-display font-extrabold text-xl text-[#15294d] mt-1">Welcome, future agent!</h2>
          <p className="mt-1 text-[15px] font-bold text-[#5b6b85]">Who's getting started?</p>
        </div>
        <button
          onClick={() => {
            setPin(null);
            setStep("kid");
          }}
          className="w-full card-chunky p-4 flex items-center gap-3 text-left ring-4 ring-[#9bd42b] border-[#9bd42b] active:translate-y-[2px] transition-transform"
        >
          <span className="w-12 h-12 rounded-2xl grid place-items-center bg-[#eaf7f9] text-[#17b8c9] shrink-0">
            <UserRound size={26} />
          </span>
          <span>
            <span className="block font-display font-extrabold text-lg text-[#15294d] leading-tight">I'm a kid</span>
            <span className="block text-[14px] font-bold text-[#5b6b85]">Make my agent and start training now</span>
          </span>
        </button>
        <button
          onClick={() => {
            setRole("parent");
            setStep("pin");
          }}
          className="w-full card-chunky p-4 flex items-center gap-3 text-left active:translate-y-[2px] transition-transform"
        >
          <span className="w-12 h-12 rounded-2xl grid place-items-center bg-[#fff1ec] text-[#ff7a59] shrink-0">
            <Users size={26} />
          </span>
          <span>
            <span className="block font-display font-extrabold text-lg text-[#15294d] leading-tight">I'm a parent</span>
            <span className="block text-[14px] font-bold text-[#5b6b85]">Set up a PIN to follow my child's progress</span>
          </span>
        </button>
        <button
          onClick={() => {
            setRole("teacher");
            setStep("pin");
          }}
          className="w-full card-chunky p-4 flex items-center gap-3 text-left active:translate-y-[2px] transition-transform"
        >
          <span className="w-12 h-12 rounded-2xl grid place-items-center bg-[#efe6ff] text-[#6a3ad6] shrink-0">
            <GraduationCap size={26} />
          </span>
          <span>
            <span className="block font-display font-extrabold text-lg text-[#15294d] leading-tight">I'm a teacher</span>
            <span className="block text-[14px] font-bold text-[#5b6b85]">Set up agents for my class and track them</span>
          </span>
        </button>
        <p className="text-center text-[13px] font-bold text-[#5b6b85]">
          Starting on your own? A grown-up can add a PIN any time from "Parents & teachers".
        </p>
      </div>
    );
  }

  if (step === "pin") {
    return (
      <div className="mt-6 space-y-3">
        <button onClick={() => setStep("welcome")} className="inline-flex items-center gap-1 text-[15px] font-extrabold text-[#15294d]">
          <ChevronLeft size={20} /> Back
        </button>
        <GrownupPinForm
          role={role}
          cta={role === "teacher" ? "Next: add your class" : "Next: create an agent"}
          onDone={(p) => {
            setPin(p);
            setStep(role === "teacher" ? "class" : "kid");
          }}
        />
      </div>
    );
  }

  if (step === "class") {
    return (
      <div className="mt-6 space-y-3">
        <button onClick={() => setStep("pin")} className="inline-flex items-center gap-1 text-[15px] font-extrabold text-[#15294d]">
          <ChevronLeft size={20} /> Back
        </button>
        <ClassSetup
          onDone={async (count) => {
            await setupGrownup(pin!, "teacher");
            addKids(count);
            navigate("/parent");
          }}
        />
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-3">
      <button onClick={() => setStep(pin ? "pin" : "welcome")} className="inline-flex items-center gap-1 text-[15px] font-extrabold text-[#15294d]">
        <ChevronLeft size={20} /> Back
      </button>
      <KidSetup
        onDone={async (username, starter) => {
          await createFamily(pin, { username, starter }, role);
          navigate("/home");
        }}
      />
    </div>
  );
}

/** Teachers pick how many students will share this device; each gets a generated agent. */
function ClassSetup({ onDone }: { onDone: (count: number) => void }) {
  const [count, setCount] = useState(10);
  const clamp = (n: number) => Math.max(1, Math.min(40, n));
  return (
    <div className="space-y-4">
      <div className="card-chunky p-5 space-y-3">
        <h2 className="font-display font-extrabold text-xl text-[#15294d]">Add your class</h2>
        <p className="text-[14px] font-bold text-[#5b6b85]">
          How many students will use this device? Each gets an agent with a generated name, like "SwiftFalcon42". Write
          each student's agent name down so they can find it. You can add more later.
        </p>
        <div className="flex items-center justify-center gap-4 py-2">
          <button
            onClick={() => setCount((c) => clamp(c - 1))}
            aria-label="Fewer students"
            className="w-12 h-12 rounded-full bg-[#eef3f5] text-[#15294d] grid place-items-center"
          >
            <Minus size={22} />
          </button>
          <span className="font-display font-extrabold text-4xl text-[#15294d] w-16 text-center" aria-live="polite">
            {count}
          </span>
          <button
            onClick={() => setCount((c) => clamp(c + 1))}
            aria-label="More students"
            className="w-12 h-12 rounded-full bg-[#eef3f5] text-[#15294d] grid place-items-center"
          >
            <Plus size={22} />
          </button>
        </div>
      </div>
      <ChunkyButton color="lime" className="w-full py-4 text-lg" onClick={() => onDone(count)}>
        <GraduationCap size={20} /> Create {count} agent{count === 1 ? "" : "s"}
      </ChunkyButton>
    </div>
  );
}

function ProfilePicker() {
  const [, navigate] = useLocation();
  const { family, selectKid, addKid } = useGame();
  const kids = family?.kids ?? [];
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
                  {k.username}
                </span>
                <span className="text-[13px] font-bold text-[#5b6b85]">Level {levelFromXp(k.progress.xp).level}</span>
              </button>
            );
          })}
          <button
            onClick={() => setCreating(true)}
            className="rounded-[1.25rem] border-2 border-dashed border-[#9fb3c2] bg-white/70 p-3 flex flex-col items-center justify-center text-center min-h-[150px] active:translate-y-[2px] transition-transform"
          >
            <span className="w-14 h-14 rounded-2xl bg-[#eaf7f9] text-[#0e8a98] grid place-items-center">
              <Plus size={28} strokeWidth={3} />
            </span>
            <span className="mt-2 font-display font-extrabold text-[15px] text-[#15294d]">New agent</span>
            <span className="text-[13px] font-bold text-[#5b6b85]">Start fresh</span>
          </button>
      </div>
      <ChunkyButton color="navy" className="w-full py-3.5" onClick={() => navigate("/grownups")}>
        <Lock size={18} /> Parents & teachers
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
          No grown-up has set up access yet. Grown-ups: create a PIN to see progress and manage agents.
        </p>
        <GrownupPinForm
          cta="Open dashboard"
          onDone={async (pin, role) => {
            await setupGrownup(pin, role);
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
  unlockParent: (pin: string) => Promise<boolean>;
  deleteAllData: () => void;
}) {
  const [, navigate] = useLocation();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [forgot, setForgot] = useState(false);
  const [confirmText, setConfirmText] = useState("");

  const submit = async () => {
    if (await unlockParent(pin)) navigate("/parent");
    else {
      setError("That PIN isn't right.");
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
          <h2 className="font-display font-extrabold text-xl text-[#15294d]">Parents & teachers only</h2>
          <p className="text-[14px] font-bold text-[#5b6b85]">Enter your PIN to open the parent or teacher dashboard.</p>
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
