/**
 * Parent Dashboard (behind the grown-up PIN).
 * Real progress for each agent profile on this device, conversation starters,
 * profile management, and privacy controls. Paid plans are only ever shown here.
 */
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";
import { PhoneShell, ChunkyButton, PinField } from "@/components/cyber/UI";
import { KidSetup } from "@/components/cyber/KidSetup";
import { ClassOverview } from "@/components/cyber/ClassOverview";
import { useGame } from "@/contexts/GameContext";
import { ASSETS, CHARACTERS, WORLDS, levelFromXp } from "@/lib/gameData";
import {
  displayStreak,
  isPassed,
  isWorldUnlocked,
  weakAreas,
  weekKey,
  weekMinutes,
  weeklyXp,
} from "@/lib/gameRules";
import type { KidProfile } from "@/lib/storage";
import {
  BookOpen,
  LayoutGrid,
  CheckCircle2,
  Circle,
  Clock,
  Crown,
  Flame,
  Lock,
  MessageCircle,
  Plus,
  Shield,
  Target,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

const TOTAL_LESSONS = WORLDS.reduce((n, w) => n + w.lessons.length, 0);

const CONVERSATION_STARTERS: Record<string, string> = {
  "tech-town": "What info should stay private online? What makes a strong passphrase?",
  "spy-hq": "How can you tell when a message or link might be a trick?",
  "cyber-core": "What would you do if a pop-up or download seemed strange?",
};

function fmtMinutes(min: number) {
  if (min < 60) return `${min}m`;
  return `${Math.floor(min / 60)}h ${min % 60}m`;
}

export default function Parent() {
  const [, navigate] = useLocation();
  const { family, today, lockParent, addKid } = useGame();
  const kids = family?.kids ?? [];
  const isTeacher = family?.role === "teacher";
  // "overview" = everyone at a glance; otherwise an agent's id. Teachers and
  // families with several agents start on the overview.
  const [view, setView] = useState<string>(() =>
    isTeacher || kids.length !== 1 ? "overview" : kids[0].id,
  );
  const [adding, setAdding] = useState(false);
  const kid = kids.find((k) => k.id === view);
  const showOverview = !adding && (view === "overview" || !kid);

  return (
    <PhoneShell>
      <div className="absolute inset-0 bg-[#f4fafb]" />
      <div className="relative h-full overflow-y-auto app-scroll pb-8">
        {/* header */}
        <div className="bg-[#15294d] text-white px-5 pt-5 pb-6 rounded-b-3xl">
          <div className="flex items-center justify-between gap-3">
            <h1 className="font-display font-extrabold text-xl">{isTeacher ? "Teacher" : "Parent"} Dashboard</h1>
            <button
              onClick={() => {
                lockParent();
                navigate("/login");
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-[13px] font-extrabold"
            >
              <Lock size={14} /> Lock
            </button>
          </div>
          <div className="mt-4 flex gap-2 overflow-x-auto app-scroll pb-1">
            <button
              onClick={() => {
                setView("overview");
                setAdding(false);
              }}
              className={cn(
                "shrink-0 flex items-center gap-1.5 rounded-2xl px-3 py-1.5 border-2 text-[14px] font-extrabold",
                showOverview ? "bg-white text-[#15294d] border-white" : "bg-white/10 border-white/20 text-white",
              )}
            >
              <LayoutGrid size={16} /> {isTeacher ? "Class" : "Overview"}
            </button>
            {kids.map((k) => {
              const hero = CHARACTERS.find((c) => c.id === k.progress.selectedCharacter) ?? CHARACTERS[0];
              const active = !adding && k.id === view;
              return (
                <button
                  key={k.id}
                  onClick={() => {
                    setView(k.id);
                    setAdding(false);
                  }}
                  className={cn(
                    "shrink-0 flex items-center gap-2 rounded-2xl pl-1.5 pr-3 py-1.5 border-2 text-[14px] font-extrabold",
                    active ? "bg-white text-[#15294d] border-white" : "bg-white/10 border-white/20 text-white",
                  )}
                >
                  <img src={hero.img} alt="" className="w-8 h-8 object-contain" />
                  {k.username}
                </button>
              );
            })}
            <button
              onClick={() => setAdding(true)}
              className={cn(
                "shrink-0 flex items-center gap-1.5 rounded-2xl px-3 py-1.5 border-2 border-dashed text-[14px] font-extrabold",
                adding ? "bg-white text-[#15294d] border-white" : "border-white/40 text-white",
              )}
            >
              <Plus size={16} /> Add agent
            </button>
          </div>
        </div>

        <div className="px-5 mt-4 space-y-4">
          {adding ? (
            <div>
              <h2 className="font-display font-extrabold text-lg text-[#15294d] mb-2">Add an agent profile</h2>
              <KidSetup
                cta="Add agent"
                taken={kids.map((k) => k.username)}
                onDone={(username, starter) => {
                  addKid(username, starter);
                  setAdding(false);
                  toast.success(`${username} is ready to train!`);
                }}
              />
            </div>
          ) : showOverview ? (
            <ClassOverview onOpenAgent={setView} />
          ) : kid ? (
            <KidReport kid={kid} today={today} />
          ) : null}

          <FamilySettings />

          <ChunkyButton color="teal" className="w-full py-3.5" onClick={() => navigate("/login")}>
            Back to App
          </ChunkyButton>
        </div>
      </div>
    </PhoneShell>
  );
}

function KidReport({ kid, today }: { kid: KidProfile; today: string }) {
  const { resetKid, removeKid } = useGame();
  const p = kid.progress;
  const days = weekMinutes(p, today);
  const maxM = Math.max(10, ...days.map((d) => d.minutes));
  const weekTotal = days.reduce((n, d) => n + d.minutes, 0);
  const passed = Object.values(p.lessons).filter((l) => l.passed).length;
  const weak = weakAreas(p).slice(0, 4);
  const unlockedWorlds = WORLDS.filter((w) => isWorldUnlocked(w, p));

  return (
    <>
      <div className="flex items-center gap-3">
        <img src={ASSETS.mascotWave} alt="" className="w-14 h-14" />
        <div>
          <p className="text-[14px] font-bold text-[#5b6b85]">Progress for</p>
          <p className="font-display font-extrabold text-lg text-[#15294d] leading-tight">
            {kid.username} · Level {levelFromXp(p.xp).level}
          </p>
        </div>
      </div>

      {/* summary cards */}
      <div className="grid grid-cols-2 gap-2">
        {[
          { icon: <Clock className="text-[#17b8c9]" size={18} />, v: fmtMinutes(weekTotal), l: "Learning this week" },
          { icon: <TrendingUp className="text-[#76a716]" size={18} />, v: weeklyXp(p, weekKey(today)), l: "XP this week" },
          { icon: <BookOpen className="text-[#6a3ad6]" size={18} />, v: `${passed}/${TOTAL_LESSONS}`, l: "Lessons passed" },
          { icon: <Flame className="text-[#ff7a59]" size={18} />, v: displayStreak(p.streak, today), l: "Day streak" },
        ].map((s) => (
          <div key={s.l} className="card-chunky py-3 px-3 flex items-center gap-2">
            {s.icon}
            <div>
              <p className="font-display font-extrabold text-[#15294d] leading-none text-lg">{s.v}</p>
              <p className="text-[12px] font-bold text-[#5b6b85]">{s.l}</p>
            </div>
          </div>
        ))}
      </div>

      {/* weekly activity */}
      <div className="card-chunky p-4">
        <h2 className="font-display font-extrabold text-[#15294d] flex items-center gap-2">
          <Clock size={18} className="text-[#17b8c9]" /> This Week
        </h2>
        <p className="text-[13px] font-bold text-[#5b6b85]">Minutes spent in lessons and reviews each day</p>
        <div className="mt-4 flex items-end justify-between gap-2" role="img" aria-label={`Minutes per day: ${days.map((d) => `${d.label} ${d.minutes}`).join(", ")}`}>
          {days.map((d) => (
            <div key={d.day} className="flex-1 flex flex-col items-center gap-1">
              <span className="text-[11px] font-extrabold text-[#5b6b85]">{d.minutes || ""}</span>
              <div className="flex items-end justify-center w-full" style={{ height: 96 }}>
                <div
                  className={cn("w-6 rounded-t-lg", d.minutes ? "bg-gradient-to-t from-[#0e8a98] to-[#17b8c9]" : "bg-[#e4eef0]")}
                  style={{ height: Math.max(6, (d.minutes / maxM) * 96) }}
                />
              </div>
              <span className={cn("text-[12px] font-extrabold", d.day === today ? "text-[#15294d]" : "text-[#5b6b85]")}>
                {d.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* lessons */}
      <div className="card-chunky p-4">
        <h2 className="font-display font-extrabold text-[#15294d] flex items-center gap-2">
          <BookOpen size={18} className="text-[#76a716]" /> Lessons
        </h2>
        <div className="mt-2 space-y-3">
          {WORLDS.map((w) => (
            <div key={w.id}>
              <p className="text-[13px] font-extrabold uppercase tracking-wider text-[#5b6b85]">
                {w.icon} {w.name} {!isWorldUnlocked(w, p) && "· locked"}
              </p>
              <div className="mt-1 space-y-1">
                {w.lessons.map((l) => {
                  const rec = p.lessons[l.id];
                  const done = isPassed(p, l.id);
                  const tried = !!rec && !done;
                  return (
                    <div key={l.id} className="flex items-center gap-2 text-[14px]">
                      {done ? (
                        <CheckCircle2 size={18} className="text-[#76a716] shrink-0" fill="#eefbe0" />
                      ) : tried ? (
                        <XCircle size={18} className="text-[#ff7a59] shrink-0" />
                      ) : (
                        <Circle size={18} className="text-[#cfd9e3] shrink-0" />
                      )}
                      <span className={cn("font-bold flex-1", done || tried ? "text-[#15294d]" : "text-[#7c8aa0]")}>
                        {l.title}
                      </span>
                      {rec && (
                        <span className="text-[12px] font-extrabold text-[#5b6b85]">
                          {done ? `Best ${rec.bestCorrect}/${rec.total}` : `${rec.attempts} tr${rec.attempts === 1 ? "y" : "ies"}`}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* weak areas */}
      <div className="card-chunky p-4">
        <h2 className="font-display font-extrabold text-[#15294d] flex items-center gap-2">
          <Target size={18} className="text-[#ff7a59]" /> Needs Practice
        </h2>
        {weak.length ? (
          <ul className="mt-2 space-y-2">
            {weak.map((w) => (
              <li key={w.lesson.id} className="text-[14px] font-bold text-[#3c4a63]">
                <span className="text-[#15294d] font-extrabold">{w.lesson.title}</span> ({w.world.name})
                {w.openQuestions > 0
                  ? ` · ${w.openQuestions} question${w.openQuestions === 1 ? "" : "s"} to review`
                  : " · not passed yet"}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-[14px] font-bold text-[#5b6b85]">Nothing yet. Missed questions will show up here.</p>
        )}
      </div>

      {/* conversation starters */}
      <div className="card-chunky p-4">
        <h2 className="font-display font-extrabold text-[#15294d] flex items-center gap-2">
          <MessageCircle size={18} className="text-[#17b8c9]" /> Talk About It
        </h2>
        <p className="text-[13px] font-bold text-[#5b6b85]">A quick chat helps lessons stick. Try asking:</p>
        <ul className="mt-2 space-y-2">
          {unlockedWorlds.map((w) => (
            <li key={w.id} className="rounded-xl bg-[#eaf7f9] px-3 py-2 text-[14px] font-bold text-[#0e5d68]">
              {w.icon} "{CONVERSATION_STARTERS[w.id]}"
            </li>
          ))}
        </ul>
      </div>

      {/* profile actions */}
      <div className="grid grid-cols-2 gap-2">
        <ChunkyButton
          color="white"
          className="py-3 text-sm"
          onClick={() => {
            if (window.confirm(`Reset all of ${kid.username}'s progress? This can't be undone.`)) {
              resetKid(kid.id);
              toast(`${kid.username}'s progress was reset.`);
            }
          }}
        >
          Reset progress
        </ChunkyButton>
        <ChunkyButton
          color="white"
          className="py-3 text-sm"
          style={{ color: "#d23a3f" }}
          onClick={() => {
            if (window.confirm(`Remove ${kid.username} and all their progress? This can't be undone.`)) {
              removeKid(kid.id);
              toast(`${kid.username} was removed.`);
            }
          }}
        >
          Remove profile
        </ChunkyButton>
      </div>
    </>
  );
}

function FamilySettings() {
  const [, navigate] = useLocation();
  const { family, changePin, deleteAllData } = useGame();
  const [pin, setPin] = useState("");
  const [pin2, setPin2] = useState("");
  const [erase, setErase] = useState("");

  return (
    <>
      {/* Agent Plus: parents only, nothing to buy yet */}
      {family?.role !== "teacher" && (
      <div className="rounded-3xl p-5 relative overflow-hidden" style={{ background: "linear-gradient(135deg,#6a3ad6,#4521a6)" }}>
        <span className="inline-flex items-center gap-1.5 text-[12px] font-extrabold uppercase tracking-wider text-[#ffd86b]">
          <Crown size={13} className="fill-[#ffd86b] text-[#ffd86b]" /> Agent Plus · Coming soon
        </span>
        <p className="font-display font-extrabold text-white text-lg mt-1 leading-tight">
          Extra worlds, detailed reports and family leagues
        </p>
        <p className="text-[13px] font-bold text-white/80 mt-1">
          Paid plans will only ever be offered here, to grown-ups. Kids never see purchase buttons.
        </p>
      </div>
      )}

      <div className="card-chunky p-4 space-y-3">
        <h2 className="font-display font-extrabold text-[#15294d] flex items-center gap-2">
          <Shield size={18} className="text-[#15294d]" /> Privacy & Security
        </h2>
        <p className="text-[14px] font-bold text-[#3c4a63]">
          All progress is saved on this device only. Nothing is sent to a server, and there are no ads or tracking.{" "}
          <Link href="/privacy" className="text-[#0e8a98] underline">Read the privacy policy</Link>.
        </p>

        <div className="pt-2 border-t-2 border-[#eef3f5] space-y-2">
          <p className="text-[14px] font-extrabold text-[#15294d]">Change PIN</p>
          <div className="grid grid-cols-2 gap-2">
            <PinField label="New PIN" value={pin} onChange={setPin} />
            <PinField label="Again" value={pin2} onChange={setPin2} />
          </div>
          <ChunkyButton
            color="teal"
            className="w-full py-2.5 text-sm"
            disabled={pin.length !== 4 || pin !== pin2}
            onClick={async () => {
              await changePin(pin);
              setPin("");
              setPin2("");
              toast.success("PIN updated.");
            }}
          >
            Save new PIN
          </ChunkyButton>
        </div>

        <div className="pt-2 border-t-2 border-[#eef3f5] space-y-2">
          <p className="text-[14px] font-extrabold text-[#d23a3f]">Delete all data</p>
          <p className="text-[13px] font-bold text-[#5b6b85]">
            Erases every profile and all progress from this device. Type ERASE to confirm.
          </p>
          <input
            value={erase}
            onChange={(e) => setErase(e.target.value)}
            aria-label="Type ERASE to confirm"
            className="w-full rounded-xl border-2 border-[#dce7ea] bg-[#f4fafb] px-4 py-2.5 font-bold text-[#15294d] outline-none focus:border-[#ff5a5f]"
          />
          <ChunkyButton
            color="coral"
            className="w-full py-2.5 text-sm"
            disabled={erase.trim().toUpperCase() !== "ERASE"}
            onClick={() => {
              deleteAllData();
              navigate("/login");
            }}
          >
            Delete everything
          </ChunkyButton>
        </div>
      </div>
    </>
  );
}
