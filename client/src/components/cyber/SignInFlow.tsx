/**
 * Onboarding for anyone this device doesn't know yet, under a progress bar
 * (like Duolingo's):
 *  1. "Who's using CyberShield?": Student, Parent, Teacher, or Skip (personal
 *     use). Student joins a class with a code (pages/Join.tsx). Teacher goes to the
 *     teacher portal, behind its own PIN (pages/Teacher.tsx). Parent is coming soon.
 *  2. Sign in: the hero on the left, Google sign-in buttons on the right.
 *  3. Make the first agent (rendered by the Login page).
 * A device that already has progress (set up before Google sign-in) just links
 * the Google account at step 2 and goes back to the profile picker.
 */
import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";
import { ArrowLeft, Backpack, GraduationCap, Sparkles, Users } from "lucide-react";
import { BUILD_LABEL } from "@/lib/version";
import { GOOGLE_SIMULATED, GoogleSignInError, preloadGoogle, signInWithGoogle } from "@/lib/googleAuth";
import type { GoogleAccount } from "@/lib/storage";
import { useGame } from "@/contexts/GameContext";
import { DetectiveHero, RiveButton, SignInHero } from "./SignInRive";

/** Who the app is being set up for. */
export type SetupPath = "personal" | "student" | "parent" | "teacher";
type Step = "who" | "signin" | "setup";
const STEPS: Step[] = ["who", "signin", "setup"];

export function SignInFlow({
  renderSetup,
  onReplayDone,
}: {
  /** The last step: make the first agent, after Google sign-in. */
  renderSetup: (google: GoogleAccount, path: SetupPath) => ReactNode;
  /** Set while the dev server is replaying this flow on a device that may already have progress. */
  onReplayDone?: () => void;
}) {
  const [, navigate] = useLocation();
  const { family, linkGoogle } = useGame();
  const [step, setStep] = useState<Step>("who");
  const [path, setPath] = useState<SetupPath>("personal");
  const [google, setGoogle] = useState<GoogleAccount | null>(null);

  useEffect(() => {
    preloadGoogle().catch(() => {});
  }, []);

  // Move focus to the top of each new step for keyboard and screen-reader users.
  useEffect(() => {
    document.getElementById("onboarding-step")?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [step]);

  const back = () => setStep(STEPS[Math.max(0, STEPS.indexOf(step) - 1)]);
  // A sliver of green from the start, full once the last step is done.
  const progress = (STEPS.indexOf(step) + 1) / (STEPS.length + 1);

  const signedIn = (account: GoogleAccount, intent: "new" | "existing") => {
    if (family && !(onReplayDone && intent === "new")) {
      // Progress already on this device: link the account and carry on.
      if (!onReplayDone || !family.google) linkGoogle(account);
      onReplayDone?.();
      toast.success(`Welcome back, ${account.name}!`);
      return;
    }
    if (intent === "existing") {
      toast(`Signed in as ${account.name}`, {
        description: "Progress is saved on the device you trained on, so let's set up this one.",
      });
    }
    setGoogle(account);
    setStep("setup");
  };

  return (
    // Same colour the loading intro fades to, so it fades straight in.
    <div className="min-h-[100dvh] w-full bg-[#f4fafb] flex flex-col animate-in fade-in duration-500 motion-reduce:animate-none">
      <header className="w-full max-w-5xl mx-auto px-5 md:px-8 pt-6 flex items-center gap-4">
        <button
          type="button"
          onClick={back}
          aria-label="Back"
          className={`w-10 h-10 -ml-2 rounded-full grid place-items-center text-[#8a9bb0] hover:text-[#15294d] hover:bg-[#e3ecef] transition-colors ${
            step === "who" ? "invisible" : ""
          }`}
        >
          <ArrowLeft size={26} strokeWidth={2.75} />
        </button>
        <ProgressBar value={progress} label={`Step ${STEPS.indexOf(step) + 1} of ${STEPS.length}`} />
      </header>

      <main
        id="onboarding-step"
        tabIndex={-1}
        key={step}
        className="flex-1 w-full max-w-5xl mx-auto px-5 md:px-8 py-6 outline-none animate-in fade-in slide-in-from-right-6 duration-300 motion-reduce:animate-none"
      >
        {step === "who" && (
          <WhoStep
            onPick={(p) => {
              if (p === "teacher" || p === "student") {
                navigate(p === "teacher" ? "/teacher" : "/join");
                onReplayDone?.();
                return;
              }
              setPath(p);
              setStep("signin");
            }}
          />
        )}
        {step === "signin" && <SignInStep onSignedIn={signedIn} />}
        {step === "setup" && google && (
          <div className="max-w-md mx-auto">
            <h1 className="font-display font-extrabold text-[1.75rem] leading-tight text-[#15294d] text-center">
              Make your agent
            </h1>
            <p className="mt-1 mb-5 text-center text-[13px] font-bold text-[#5b6b85]">
              Signed in as {google.email || google.name} ·{" "}
              <button onClick={() => setStep("signin")} className="text-[#0e8a98] underline">
                Not you?
              </button>
            </p>
            {renderSetup(google, path)}
          </div>
        )}
      </main>

      <footer className="pb-4 text-center text-[12px] font-bold text-[#5b6b85]">
        {BUILD_LABEL}
        {onReplayDone && family && (
          <>
            {" · "}
            <button type="button" onClick={onReplayDone} className="text-[#0e8a98] underline">
              Dev: skip to app
            </button>
          </>
        )}
      </footer>
    </div>
  );
}

/** Duolingo-style chunky progress bar that slides to its new value. */
function ProgressBar({ value, label }: { value: number; label: string }) {
  const pct = Math.round(value * 100);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className="relative flex-1 h-4 rounded-full bg-[#e1eaee] overflow-hidden"
    >
      <div
        className="relative h-full rounded-full bg-[#9bd42b] transition-[width] duration-700 ease-[cubic-bezier(.34,1.4,.64,1)] motion-reduce:transition-none"
        style={{ width: `${pct}%` }}
      >
        {/* The lighter stripe along the top, like a shine. Positioned absolutely: a top
            margin here would collapse through the fill and push it down out of the track. */}
        <div className="absolute left-2.5 right-2.5 top-[3px] h-[4px] rounded-full bg-white/35" />
      </div>
    </div>
  );
}

const WHO: { path: SetupPath; title: string; detail: string; icon: ReactNode; tint: string; ready: boolean }[] = [
  {
    path: "student",
    title: "Student",
    detail: "I have a class code",
    icon: <Backpack size={26} />,
    tint: "bg-[#eaf7f9] text-[#17b8c9]",
    ready: true,
  },
  {
    path: "parent",
    title: "Parent",
    detail: "I'm setting it up for my child",
    icon: <Users size={26} />,
    tint: "bg-[#fff1ec] text-[#ff7a59]",
    ready: false,
  },
  {
    path: "teacher",
    title: "Teacher",
    detail: "I'm setting it up for my class",
    icon: <GraduationCap size={26} />,
    tint: "bg-[#efe6ff] text-[#6a3ad6]",
    ready: true,
  },
  {
    path: "personal",
    title: "Skip",
    detail: "Just me, for personal use",
    icon: <Sparkles size={26} />,
    tint: "bg-[#f0f9de] text-[#5f8f0e]",
    ready: true,
  },
];

function WhoStep({ onPick }: { onPick: (path: SetupPath) => void }) {
  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center gap-3 md:gap-5">
        <DetectiveHero className="w-[120px] md:w-[160px] aspect-square shrink-0" />
        <div className="relative rounded-2xl border-2 border-[#dce7ea] bg-white px-4 py-3 md:px-5 md:py-4 shadow-[0_2px_0_#dce7ea]">
          {/* Speech bubble tail, pointing at the hero. */}
          <span
            aria-hidden
            className="absolute -left-[9px] top-1/2 -translate-y-1/2 w-4 h-4 rotate-45 bg-white border-l-2 border-b-2 border-[#dce7ea]"
          />
          <h1 className="relative font-display font-extrabold text-[1.15rem] md:text-[1.4rem] leading-snug text-[#15294d]">
            Hi, I'm Bolt! Who's using CyberShield?
          </h1>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {WHO.map((o) => (
          <button
            key={o.path}
            type="button"
            onClick={() =>
              o.ready
                ? onPick(o.path)
                : toast(`${o.title} accounts are coming soon`, { description: "Tap Skip to try CyberShield now." })
            }
            className="group w-full rounded-2xl border-2 border-[#dce7ea] bg-white px-4 py-4 flex items-center gap-4 text-left shadow-[0_4px_0_#dce7ea] hover:bg-[#f7fcfd] hover:border-[#c9dde2] active:translate-y-[3px] active:shadow-[0_1px_0_#dce7ea] transition-[transform,box-shadow,background-color] outline-none focus-visible:ring-4 focus-visible:ring-[#17b8c9]/40"
          >
            <span className={`w-12 h-12 rounded-2xl grid place-items-center shrink-0 ${o.tint}`}>{o.icon}</span>
            <span className="flex-1 min-w-0">
              <span className="flex items-center gap-2 font-display font-extrabold text-lg text-[#15294d] leading-tight">
                {o.title}
                {!o.ready && (
                  <span className="rounded-full bg-[#eef3f5] px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-[#8a9bb0]">
                    Soon
                  </span>
                )}
              </span>
              <span className="block text-[14px] font-bold text-[#5b6b85]">{o.detail}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** The hero on the left, Google sign-in buttons (drawn in Rive) on the right. */
function SignInStep({ onSignedIn }: { onSignedIn: (account: GoogleAccount, intent: "new" | "existing") => void }) {
  const [busy, setBusy] = useState(false);

  const signIn = async (intent: "new" | "existing") => {
    if (busy) return;
    setBusy(true);
    try {
      onSignedIn(await signInWithGoogle(), intent);
    } catch (e) {
      if (!(e instanceof GoogleSignInError && e.cancelled)) {
        toast.error(e instanceof Error ? e.message : "Google sign-in didn't work. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="h-full grid items-center gap-6 md:grid-cols-2 md:gap-10">
      <SignInHero className="w-full max-w-[280px] md:max-w-[500px] aspect-square mx-auto" />

      <div className="w-full max-w-[420px] mx-auto md:mx-0 flex flex-col items-center text-center">
        <h1 className="font-display font-extrabold text-[1.75rem] md:text-[2.25rem] leading-tight text-[#15294d]">
          The fun way to become a cyber hero!
        </h1>
        <p className="mt-2 text-[16px] font-bold text-[#5b6b85]">Short missions that teach kids how to stay safe online.</p>

        <div className="mt-8 w-full space-y-4">
          <RiveButton variant="primary" label="Get started" disabled={busy} onClick={() => signIn("new")} />
          <RiveButton
            variant="secondary"
            label="I already have an account"
            disabled={busy}
            onClick={() => signIn("existing")}
          />
        </div>

        <p className="mt-5 text-[13px] font-bold text-[#5b6b85] leading-relaxed">
          Both buttons sign in with Google. Kids: ask a grown-up to sign in for you.
          <br />
          See our <Link href="/privacy" className="text-[#0e8a98] underline">privacy policy</Link>.
        </p>
        {GOOGLE_SIMULATED && (
          <p className="mt-3 rounded-xl bg-[#fff4d6] border-2 border-[#ffd86b] px-3 py-2 text-[12px] font-bold text-[#7a5300]">
            Dev mode: no Google client ID is set, so sign-in is simulated with a test account.
          </p>
        )}
      </div>
    </div>
  );
}
