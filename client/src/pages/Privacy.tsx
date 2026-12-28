/**
 * Privacy policy, written for parents and teachers. It describes how the app works today
 * (device-only storage). It must be updated, and reviewed by a lawyer, before
 * online accounts or any data collection are added.
 */
import { useLocation } from "wouter";
import { PhoneShell } from "@/components/cyber/UI";
import { ChevronLeft } from "lucide-react";

const SECTIONS: { heading: string; body: string[] }[] = [
  {
    heading: "The short version",
    body: [
      "CyberShield Academy keeps your progress on your device. A grown-up signs in with Google so the app knows whose device it is. We don't sell or share any personal information, and there are no ads, analytics or tracking.",
    ],
  },
  {
    heading: "What is stored, and where",
    body: [
      "To save progress, the app stores the following in your browser's local storage on this device: each agent's generated name (like \"SwiftFalcon42\"), chosen hero, lesson scores, XP, rewards, and the dates and minutes of practice.",
      "If a teacher runs a class here, it also stores the student names the teacher types, the tasks they set and how each student did on them. Teachers can use first names, initials or nicknames.",
      "If a grown-up sets up access, it also stores a scrambled (hashed) copy of their PIN and the date they accepted this policy. The PIN itself is never stored.",
      "When you sign in with Google, the app also stores the Google account's name, email address and account ID on this device, so it can recognise you next time. It does not keep the Google sign-in token.",
      "This information stays on your device unless a parent or teacher downloads a report. We have no servers that receive it, and we can't see it.",
    ],
  },
  {
    heading: "What we never ask for",
    body: [
      "Kids can't type a name, email, address, school, phone number or photo anywhere in the app. Agent names are generated so real names don't end up on leaderboards. Student names typed by a teacher appear only in the teacher portal and on the screen where students pick who they are.",
      "Leaderboards only show practice bots and other agent profiles on the same device.",
    ],
  },
  {
    heading: "Outside services",
    body: [
      "Signing in uses Google. Google shows its own sign-in window and shares the account's name, email address and account ID with the app. Google's privacy policy covers what Google does with your sign-in.",
      "Apart from sign-in, the app's fonts, images and animations are bundled with it, so using it doesn't contact other outside services such as Google Fonts.",
    ],
  },
  {
    heading: "Your choices",
    body: [
      "Teachers don't need to sign in: a 5-digit PIN protects the teacher portal. A teacher can rename, reset or remove any student, or delete the whole class, at any time.",
      "A grown-up should do the Google sign-in for a child. A grown-up can add a PIN at any time from the \"Parents & teachers\" button to see progress.",
      "From the parent dashboard you can reset or remove any agent profile, or delete all data on this device. Clearing your browser's site data also removes everything.",
    ],
  },
  {
    heading: "Changes",
    body: [
      "If we ever add online accounts, we'll update this policy first and ask a parent or guardian for permission before collecting any information from children, as required by children's privacy laws such as COPPA.",
    ],
  },
];

export default function Privacy() {
  const [, navigate] = useLocation();
  return (
    <PhoneShell>
      <div className="absolute inset-0 bg-[#f4fafb]" />
      <div className="relative h-full overflow-y-auto app-scroll pb-10">
        <div className="bg-[#15294d] text-white px-5 pt-5 pb-6 rounded-b-3xl">
          <div className="flex items-center gap-3">
            <button onClick={() => (window.history.length > 1 ? window.history.back() : navigate("/login"))} aria-label="Back">
              <ChevronLeft size={26} />
            </button>
            <h1 className="font-display font-extrabold text-xl">Privacy Policy</h1>
          </div>
          <p className="mt-2 text-[14px] font-bold text-white/75">For parents, guardians and teachers · Last updated December 2026</p>
        </div>
        <div className="px-5 mt-4 space-y-4">
          <div className="rounded-2xl bg-[#fff4d6] border-2 border-[#ffd86b] px-4 py-3 text-[13px] font-bold text-[#7a5300]">
            Draft: this describes the app as it works today. Have it reviewed by a lawyer before launching online
            accounts.
          </div>
          {SECTIONS.map((s) => (
            <section key={s.heading} className="card-chunky p-4">
              <h2 className="font-display font-extrabold text-[#15294d] text-lg">{s.heading}</h2>
              {s.body.map((para, i) => (
                <p key={i} className="mt-2 text-[15px] leading-relaxed font-semibold text-[#3c4a63]">
                  {para}
                </p>
              ))}
            </section>
          ))}
        </div>
      </div>
    </PhoneShell>
  );
}
