import { useLocation } from "wouter";
import { PhoneShell, ChunkyButton } from "@/components/cyber/UI";
import { useGame } from "@/contexts/GameContext";
import { ASSETS, WORLDS } from "@/lib/gameData";
import { ChevronLeft, Clock, TrendingUp, ShieldCheck, BookOpen, CheckCircle2 } from "lucide-react";

const WEEK = [
  { d: "M", m: 12 },
  { d: "T", m: 18 },
  { d: "W", m: 9 },
  { d: "T", m: 22 },
  { d: "F", m: 15 },
  { d: "S", m: 28 },
  { d: "S", m: 6 },
];

const TOPICS = [
  { name: "Strong Passwords", done: true },
  { name: "Personal Information", done: true },
  { name: "Phishing Scams", done: false },
  { name: "Online Strangers", done: false },
  { name: "Malware Basics", done: false },
];

export default function Parent() {
  const [, navigate] = useLocation();
  const { name, accountType } = useGame();
  const maxM = Math.max(...WEEK.map((w) => w.m));

  return (
    <PhoneShell>
      <div className="absolute inset-0 bg-[#f4fafb]" />
      <div className="relative h-full overflow-y-auto app-scroll pb-8">
        {/* header */}
        <div className="bg-[#15294d] text-white px-5 pt-5 pb-6 rounded-b-3xl">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(accountType === "parent" ? "/login" : "/profile")} aria-label="Back">
              <ChevronLeft size={26} />
            </button>
            <h1 className="font-display font-extrabold text-xl">Parent Dashboard</h1>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <img src={ASSETS.mascotWave} alt="" className="w-14 h-14" />
            <div>
              <p className="text-sm font-bold text-white/70">Tracking progress for</p>
              <p className="font-display font-extrabold text-lg">{accountType === "parent" ? "Your child" : name}</p>
            </div>
          </div>
        </div>

        <div className="px-5 -mt-3 space-y-4">
          {/* summary cards */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { icon: <Clock className="text-[#17b8c9]" size={18} />, v: "1h 50m", l: "This week" },
              { icon: <TrendingUp className="text-[#9bd42b]" size={18} />, v: "240", l: "XP earned" },
              { icon: <ShieldCheck className="text-[#ff7a59]" size={18} />, v: "2/3", l: "Worlds" },
            ].map((s, i) => (
              <div key={i} className="card-chunky py-3 flex flex-col items-center">
                {s.icon}
                <p className="font-display font-extrabold text-[#15294d] mt-1 leading-none">{s.v}</p>
                <p className="text-[10px] font-bold text-[#5b6b85]">{s.l}</p>
              </div>
            ))}
          </div>

          {/* weekly activity */}
          <div className="card-chunky p-4">
            <h2 className="font-display font-extrabold text-[#15294d] flex items-center gap-2">
              <Clock size={18} className="text-[#17b8c9]" /> Weekly Activity
            </h2>
            <p className="text-[11px] font-bold text-[#5b6b85]">Minutes spent learning per day</p>
            <div className="mt-4 flex items-end justify-between gap-2">
              {WEEK.map((w, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div
                    className="flex items-end justify-center w-full"
                    style={{ height: 110 }}
                  >
                    <div
                      className="w-6 rounded-t-lg bg-gradient-to-t from-[#0e8a98] to-[#17b8c9] transition-all duration-500"
                      style={{ height: Math.max(8, (w.m / maxM) * 110) }}
                    />
                  </div>
                  <span className="text-[10px] font-extrabold text-[#5b6b85]">{w.d}</span>
                </div>
              ))}
            </div>
          </div>

          {/* topics covered */}
          <div className="card-chunky p-4">
            <h2 className="font-display font-extrabold text-[#15294d] flex items-center gap-2">
              <BookOpen size={18} className="text-[#9bd42b]" /> Topics Covered
            </h2>
            <div className="mt-3 space-y-2">
              {TOPICS.map((t) => (
                <div key={t.name} className="flex items-center gap-2">
                  <CheckCircle2
                    size={18}
                    className={t.done ? "text-[#9bd42b]" : "text-[#cfd9e3]"}
                    fill={t.done ? "#eefbe0" : "none"}
                  />
                  <span className={t.done ? "font-bold text-[#15294d]" : "font-bold text-[#9aa9bd]"}>
                    {t.name}
                  </span>
                  {!t.done && <span className="ml-auto text-[10px] font-extrabold text-[#9aa9bd]">Upcoming</span>}
                </div>
              ))}
            </div>
          </div>

          {/* note */}
          <div className="rounded-2xl bg-[#eaf7f9] border-2 border-[#cdeef2] p-4">
            <p className="text-[12px] font-bold text-[#0e8a98] leading-relaxed">
              <strong>Note:</strong> This dashboard shows placeholder analytics for the prototype.
              Real progress, screen-time limits, and reports can be wired in later.
            </p>
          </div>

          <ChunkyButton color="teal" className="w-full py-3.5" onClick={() => navigate("/home")}>
            Back to App
          </ChunkyButton>
        </div>
      </div>
    </PhoneShell>
  );
}
