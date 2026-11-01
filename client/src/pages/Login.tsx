/**
 * Login — three modes:
 *  - First visit: a grown-up sets a PIN and accepts the privacy policy, then creates
 *    the first agent profile (parent-first accounts).
 *  - /login with a family: "Who's training?" profile picker.
 *  - /grownups: PIN gate in front of the parent dashboard.
 */
import { useState } from "react";
import { Link, useLocation, useRoute } from "wouter";
import { ASSETS, CHARACTERS } from "@/lib/gameData";
import { levelFromXp } from "@/lib/gameData";
import { PhoneShell, ChunkyButton, PinField } from "@/components/cyber/UI";
import { KidSetup } from "@/components/cyber/KidSetup";
import { useGame } from "@/contexts/GameContext";
import { ChevronLeft, Lock, ShieldCheck, Users } from "lucide-react";

type SetupStep = "welcome" | "pin" | "kid";

export default function Login() {
  const [isGrownups] = useRoute("/grownups");
  const { family } = useGame();

  return (
    <PhoneShell>
      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${ASSETS.bgLogin})` }} />
      <div className="absolute inset-0 bg-white/30" />
      <div className="relative h-full flex flex-col px-6 pt-12 pb-8 app-scroll overflow-y-auto">
        <div className="flex flex-col items-center shrink-0">
          <img src={ASSETS.logo} alt="" className="w-16 h-16 animate-float-y" />
          <h1 className="mt-2 font-display font-extrabold text-2xl text-[#15294d]">CyberShield Academy</h1>
        </div>
        {!family ? <FirstTimeSetup /> : isGrownups ? <GrownupGate /> : <ProfilePicker />}
      </div>
    </PhoneShell>
  );
}

function FirstTimeSetup() {
  const [, navigate] = useLocation();
  const { createFamily } = useGame();
  const [step, setStep] = useState<SetupStep>("welcome");
  const [pin, setPin] = useState("");
  const [pin2, setPin2] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");

  if (step === "welcome") {
    return (
      <div className="mt-8 space-y-4">
        <div className="card-chunky p-5 text-center">
          <img src={ASSETS.mascotWave} alt="" className="w-24 h-24 mx-auto" />
          <h2 className="font-display font-extrabold text-xl text-[#15294d] mt-1">Welcome, future agent!</h2>
          <p className="mt-1 text-[15px] font-bold text-[#5b6b85]">
            Ask a grown-up to help you set things up. It only takes a minute.
          </p>
        </div>
        <ChunkyButton color="lime" className="w-full py-4 text-lg" onClick={() => setStep("pin")}>
          <Users size={20} /> I'm a grown-up
        </ChunkyButton>
      </div>
    );
  }

  if (step === "pin") {
    const next = () => {
      if (pin.length !== 4) return setError("Choose a 4-digit PIN.");
      if (pin !== pin2) return setError("The two PINs don't match.");
      if (!consent) return setError("Please accept the privacy policy to continue.");
      setError("");
      setStep("kid");
    };
    return (
      <div className="mt-6 space-y-4">
        <div className="card-chunky p-5 space-y-4">
          <div>
            <h2 className="font-display font-extrabold text-xl text-[#15294d]">Grown-up setup</h2>
            <p className="text-[14px] font-bold text-[#5b6b85]">
              Your PIN unlocks the parent dashboard, where you can see progress and manage profiles.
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
              I'm this child's parent or guardian, and I agree to the{" "}
              <Link href="/privacy" className="text-[#0e8a98] underline">privacy policy</Link>.
            </span>
          </label>
          {error && <p className="text-[14px] font-extrabold text-[#d23a3f]">{error}</p>}
        </div>
        <ChunkyButton color="lime" className="w-full py-4 text-lg" onClick={next}>
          Next: create an agent
        </ChunkyButton>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <KidSetup
        onDone={async (username, starter) => {
          await createFamily(pin, { username, starter });
          navigate("/home");
        }}
      />
    </div>
  );
}

function ProfilePicker() {
  const [, navigate] = useLocation();
  const { family, selectKid } = useGame();
  const kids = family?.kids ?? [];

  return (
    <div className="mt-8 space-y-4">
      <h2 className="font-display font-extrabold text-xl text-[#15294d] text-center">Who's training today?</h2>
      {kids.length === 0 ? (
        <div className="card-chunky p-5 text-center text-[15px] font-bold text-[#5b6b85]">
          No agents yet. Ask a grown-up to add one from the parent dashboard.
        </div>
      ) : (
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
        </div>
      )}
      <ChunkyButton color="navy" className="w-full py-3.5" onClick={() => navigate("/grownups")}>
        <Lock size={18} /> Grown-ups
      </ChunkyButton>
    </div>
  );
}

function GrownupGate() {
  const [, navigate] = useLocation();
  const { unlockParent, deleteAllData } = useGame();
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
          <h2 className="font-display font-extrabold text-xl text-[#15294d]">Grown-ups only</h2>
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
