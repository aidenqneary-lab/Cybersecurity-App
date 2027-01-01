/**
 * Privacy policy, written for parents and teachers. It describes how the app works today.
 * It must be reviewed by a lawyer before real students join classes online with a class code.
 */
import { useLocation } from "wouter";
import { PhoneShell } from "@/components/cyber/UI";
import { ChevronLeft } from "lucide-react";

const SECTIONS: { heading: string; body: string[] }[] = [
  {
    heading: "The short version",
    body: [
      "CyberShield Academy keeps your progress on your device. If you join a class with a class code, your teacher also gets your agent name and results through our class server, but never your real name. If a grown-up turns on Friends, other players can see an agent's profile, but never a real name. For personal use, a grown-up signs in with Google so the app knows whose device it is. We don't sell or share any personal information, and there are no ads, analytics or tracking.",
    ],
  },
  {
    heading: "What is stored, and where",
    body: [
      "To save progress, the app stores the following in your browser's local storage on this device: each agent's generated name (like \"SwiftFalcon42\"), chosen hero, lesson scores, XP, rewards, V.I.P plan, and the dates and minutes of practice.",
      "If a teacher runs a class here, it also stores the student names the teacher types, the tasks they set and how each student did on them. Teachers can use first names, initials or nicknames.",
      "If a grown-up sets up access, it also stores a scrambled (hashed) copy of their PIN and the date they accepted this policy. The PIN itself is never stored.",
      "When you sign in with Google, the app also stores the Google account's name, email address and account ID on this device, so it can recognise you next time. It does not keep the Google sign-in token.",
      "This information stays on your device unless a parent or teacher downloads a report, you use a class code, or Friends is turned on (see below).",
    ],
  },
  {
    heading: "Classes with a class code",
    body: [
      "A teacher can put their class online to get a class code. Our class server then stores: the class name, the tasks and their notes, which modules are open, and for each student who joins, their agent name, chosen hero, profile (see below), the classmates they follow, lessons, scores, answers right and wrong, badges, streak, and the dates and minutes of practice.",
      "It does not store student names, email addresses or locations. Names a teacher types stay on the teacher's device. Someone who uses a class code shares only their agent name until the teacher lets them in.",
      "Only the teacher of a class can see its students' answers, scores and practice times. Students the teacher has let in can find each other by agent name, follow each other and see a profile: hero, title, banner, level and XP, league and top 3 finishes, streak, badges, how many lessons are done in each module, and which pages are unlocked, including V.I.P ones. Nobody outside the class can see these profiles, and students can't send messages.",
      "The information is kept while the class is in use. It is deleted when the teacher removes the student or takes the class offline, or when the student leaves the class. Classes nobody has opened for a year are also deleted.",
      "The class server runs on Cloudflare, which processes the information for us and handles technical details such as internet addresses to deliver and protect the service.",
      "Teachers and schools must have the permission their school or local law requires before students join with a code.",
    ],
  },
  {
    heading: "Friends",
    body: [
      "Friends is off until a parent or guardian turns it on for an agent. It lets other players who use Friends search for that agent, see their profile and follow them.",
      "Our server then stores, and those players can see: the agent name, chosen hero, title, banner, level and XP, league and top 3 finishes, current and best streak and the day the streak runs out, badges, how many lessons are done in each module, and which pages are unlocked, including V.I.P ones. It also stores who follows whom. Only you can see your list of who you follow and who follows you.",
      "There are no messages, comments or photos, so players can't write to each other. Agent names are made by the app, so nobody can be found by their real name.",
      "Students in a class only find and follow their own classmates, as described above. Nobody outside the class can find or follow them. Joining a class turns Friends off and deletes that agent's Friends information.",
      "Turning Friends off deletes all of it from our server at once. So does removing the agent, as long as the device is online. Anything nobody has used for a year is also deleted.",
    ],
  },
  {
    heading: "What we never ask for",
    body: [
      "The app never asks kids for a name, email, address, school, phone number or photo. The only thing they can type on the Friends page is an agent name to search for. Agent names are generated so real names don't end up on leaderboards, on profiles or on our server. Student names typed by a teacher appear only in the teacher portal and on the screen where students pick who they are.",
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
      "A student can leave a class at any time from their Profile.",
      "Teachers don't need to sign in: a 5-digit PIN protects the teacher portal. A teacher can rename, reset or remove any student, or delete the whole class, at any time.",
      "A grown-up should do the Google sign-in for a child. A grown-up can add a PIN at any time from the \"Parents & teachers\" button to see progress.",
      "From the parent dashboard you can reset or remove any agent profile, or delete all data on this device. Clearing your browser's site data also removes everything.",
    ],
  },
  {
    heading: "Changes",
    body: [
      "Before we collect anything more than this, we'll update this policy first and ask a parent or guardian for permission before collecting any information from children, as required by children's privacy laws such as COPPA.",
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
            Draft: this describes the app as it works today. Have it reviewed by a lawyer before real students join
            classes online.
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
