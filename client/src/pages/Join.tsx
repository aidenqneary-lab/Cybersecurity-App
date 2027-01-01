/**
 * A student joins a class from their own device (/join, or /join/CODE from a link):
 * type the class code, pick an agent, then tell the teacher that agent name so
 * they can let them in. Kids never type a name.
 */
import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { ChevronLeft, GraduationCap, Play } from "lucide-react";
import { KidSetup } from "@/components/cyber/KidSetup";
import { ChunkyButton, PhoneShell } from "@/components/cyber/UI";
import { useGame } from "@/contexts/GameContext";
import { ASSETS, CHARACTERS } from "@/lib/gameData";
import { CODE_LENGTH, OnlineError, api, cleanCode, showCode } from "@/lib/online";
import type { KidProfile } from "@/lib/storage";

const errorText = (e: unknown) => (e instanceof OnlineError ? e.message : "Something went wrong. Please try again.");

export default function Join({ code: linked }: { code?: string }) {
  const [, navigate] = useLocation();
  const { family } = useGame();
  const [found, setFound] = useState<{ code: string; name: string } | null>(null);
  const [joinedId, setJoinedId] = useState<string | null>(null);
  const joined = family?.kids.find((k) => k.id === joinedId);

  return (
    <PhoneShell>
      <div className="absolute inset-0 bg-[#f4fafb]" />
      <div className="relative h-full overflow-y-auto app-scroll px-6 pt-6 pb-8 flex flex-col">
        {!joined && (
          <button
            onClick={() => (found ? setFound(null) : navigate("/login"))}
            className="self-start inline-flex items-center gap-1 text-[15px] font-extrabold text-[#15294d]"
          >
            <ChevronLeft size={20} /> Back
          </button>
        )}
        {family?.role === "teacher" ? (
          <Note title="This device runs a class">
            To join a class with a code, use the student's own device. Students of this class can pick their name on the first screen.
          </Note>
        ) : joined ? (
          <Joined kid={joined} />
        ) : found ? (
          <PickAgent code={found.code} className={found.name} onJoined={setJoinedId} />
        ) : (
          <EnterCode linked={linked} onFound={setFound} />
        )}
      </div>
    </PhoneShell>
  );
}

function Note({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="my-auto text-center">
      <img src={ASSETS.mascotThink} alt="" className="mx-auto w-28 h-28 object-contain" />
      <h1 className="mt-3 font-display font-extrabold text-2xl text-[#15294d]">{title}</h1>
      <p className="mt-2 text-[15px] font-bold text-[#5b6b85]">{children}</p>
    </div>
  );
}

function EnterCode({ linked, onFound }: { linked?: string; onFound: (c: { code: string; name: string }) => void }) {
  const [code, setCode] = useState(() => cleanCode(linked ?? "").slice(0, CODE_LENGTH));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const look = async (value: string) => {
    if (busy || value.length !== CODE_LENGTH) return;
    setBusy(true);
    setError("");
    try {
      const { name } = await api<{ name: string }>("GET", `join/${value}`);
      onFound({ code: value, name });
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  };
  // A link already has the code in it.
  useEffect(() => {
    if (linked) look(code);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <form
      className="my-auto"
      onSubmit={(e) => {
        e.preventDefault();
        look(code);
      }}
    >
      <img src={ASSETS.mascotCheer} alt="" className="mx-auto w-28 h-28 object-contain" />
      <h1 className="mt-3 text-center font-display font-extrabold text-[1.75rem] leading-tight text-[#15294d]">Join your class</h1>
      <label htmlFor="class-code" className="mt-1 block text-center text-[15px] font-bold text-[#5b6b85]">
        Type the class code your teacher gave you.
      </label>
      <input
        id="class-code"
        autoFocus={!linked}
        value={code.length > 3 ? showCode(code) : code}
        onChange={(e) => {
          setCode(cleanCode(e.target.value).slice(0, CODE_LENGTH));
          setError("");
        }}
        autoCapitalize="characters"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        placeholder="ABC-234"
        aria-invalid={!!error}
        aria-describedby="class-code-error"
        className="mt-5 w-full rounded-2xl border-2 border-[#dce7ea] bg-white px-4 py-4 text-center font-display font-extrabold text-[2rem] tracking-[0.15em] text-[#15294d] placeholder:text-[#c4d1d8] shadow-[0_4px_0_#dce7ea] outline-none focus:border-[#17b8c9]"
      />
      <p id="class-code-error" role="alert" className="mt-3 min-h-5 text-center text-[14px] font-extrabold text-[#b3261e]">
        {error}
      </p>
      <ChunkyButton type="submit" color="lime" className="mt-3 w-full py-4 text-lg" disabled={busy || code.length !== CODE_LENGTH}>
        {busy ? "Looking…" : "Next"}
      </ChunkyButton>
    </form>
  );
}

function PickAgent({ code, className, onJoined }: { code: string; className: string; onJoined: (id: string) => void }) {
  const { family, createFamily, addKid, selectKid, online } = useGame();
  const agents = family?.kids ?? [];
  const [fresh, setFresh] = useState(!agents.length);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const join = async (id: string) => {
    setBusy(true);
    setError("");
    try {
      await online.joinClass(id, code);
      selectKid(id);
      onJoined(id);
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
      setFresh(false); // the new agent is now on the list, ready to try again
    }
  };

  return (
    <div className="mt-4 space-y-4">
      <div className="text-center">
        <p className="inline-flex items-center gap-1.5 rounded-full bg-[#efe6ff] px-3 py-1 text-[13px] font-extrabold text-[#5227b8]">
          <GraduationCap size={16} /> {className}
        </p>
        <h1 className="mt-2 font-display font-extrabold text-[1.6rem] leading-tight text-[#15294d]">
          {fresh ? "Make your agent" : "Which agent is joining?"}
        </h1>
        <p className="text-[14px] font-bold text-[#5b6b85]">
          Your teacher will see your agent name, the lessons you do and your scores.{" "}
          <Link href="/privacy" className="text-[#0b6f7b] underline">Privacy policy</Link>
        </p>
      </div>
      {error && <p role="alert" className="text-center text-[14px] font-extrabold text-[#b3261e]">{error}</p>}
      {fresh ? (
        <fieldset disabled={busy}>
          <KidSetup
            cta={busy ? "Joining…" : "Join class"}
            taken={agents.map((k) => k.username)}
            onDone={async (username, starter) => {
              join(family ? addKid(username, starter) : await createFamily(null, { username, starter }));
            }}
          />
        </fieldset>
      ) : (
        <div className="space-y-3">
          {agents.map((k) => (
            <button
              key={k.id}
              disabled={busy || !!k.joined}
              onClick={() => join(k.id)}
              className="card-chunky w-full p-3 flex items-center gap-3 text-left disabled:opacity-60"
            >
              <img src={(CHARACTERS.find((c) => c.id === k.progress.selectedCharacter) ?? CHARACTERS[0]).img} alt="" className="w-12 h-12 object-contain" />
              <span className="min-w-0">
                <span className="block font-display font-extrabold text-[16px] text-[#15294d]">{k.username}</span>
                {k.joined ? (
                  <span className="block text-[13px] font-bold text-[#5b6b85]">Already in {k.joined.classroom.name}</span>
                ) : (
                  k.account && <span className="block text-[13px] font-bold text-[#5b6b85]">Joining a class turns off Friends for this agent.</span>
                )}
              </span>
            </button>
          ))}
          <ChunkyButton color="white" className="w-full py-3" disabled={busy} onClick={() => setFresh(true)}>
            Make a new agent
          </ChunkyButton>
        </div>
      )}
    </div>
  );
}

function Joined({ kid }: { kid: KidProfile }) {
  const [, navigate] = useLocation();
  const { approved, classroom } = kid.joined ?? {};
  return (
    <div className="my-auto text-center">
      <img src={ASSETS.mascotCheer} alt="" className="mx-auto w-32 h-32 object-contain" />
      <h1 className="mt-3 font-display font-extrabold text-[1.75rem] leading-tight text-[#15294d]">
        {approved ? `You're in ${classroom?.name}!` : "Tell your teacher your agent name"}
      </h1>
      <p className="mt-5 rounded-2xl border-2 border-[#d8ccf5] bg-white px-4 py-4 font-display font-extrabold text-[1.6rem] text-[#5227b8] shadow-[0_4px_0_#d8ccf5] break-words">
        {kid.username}
      </p>
      <p className="mt-5 text-[15px] font-bold text-[#5b6b85]" aria-live="polite">
        {approved ? "Your teacher let you in. Any tasks they set are on your Home page." : "They need it to let you in. You can start playing while you wait."}
      </p>
      <ChunkyButton color="lime" className="mt-6 w-full py-4 text-lg" onClick={() => navigate("/home")}>
        <Play size={18} className="fill-current" /> Start training
      </ChunkyButton>
    </div>
  );
}
