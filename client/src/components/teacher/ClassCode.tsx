/** The class code: get one, share it, and let in students who used it. */
import { useState } from "react";
import { toast } from "sonner";
import { Check, Copy, KeyRound, Link2, Maximize2, RefreshCw, X } from "lucide-react";
import { ChunkyButton } from "@/components/cyber/UI";
import { useGame } from "@/contexts/GameContext";
import { MAX_NAME_LENGTH } from "@/lib/classroom";
import { KEY_LENGTH, OnlineError, cleanCode, joinLink, showCode } from "@/lib/online";
import { Card, ConfirmButton, INPUT, LinkButton, Modal } from "./bits";

const say = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong. Please try again.");

async function copy(text: string, what: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(`${what} copied.`);
  } catch {
    // Browsers only allow copying on secure pages.
    toast(`Copy this ${what.toLowerCase()}:`, { description: text, duration: 15_000 });
  }
}

export function ClassCode() {
  const { family } = useGame();
  return family?.online ? <Live /> : <GetCode />;
}

function GetCode() {
  const { online } = useGame();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [invite, setInvite] = useState<string | null>(null);
  const [recover, setRecover] = useState<string | null>(null);

  const run = async (job: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await job();
    } catch (e) {
      if (e instanceof OnlineError && e.code === "invite" && invite === null) setInvite("");
      else setError(say(e));
      setBusy(false);
    }
  };

  return (
    <Card title="Class code" sub="Students type it on their own devices to join your class.">
      <p className="text-[14px] font-bold text-[#3c4a63]">
        Getting a code puts your class online: its name, your tasks, and each student's agent name and results. The student
        names you type stay on this device.
      </p>
      {recover === null ? (
        <form
          className="mt-4 flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            run(() => online.startOnline(invite?.trim()));
          }}
        >
          {invite !== null && (
            <label className="text-[14px] font-extrabold text-[#15294d]">
              Teacher invite code
              <input autoFocus value={invite} onChange={(e) => setInvite(e.target.value)} className={`${INPUT} mt-1.5`} />
            </label>
          )}
          <ChunkyButton type="submit" color="lime" className="py-3" disabled={busy || invite?.trim() === ""}>
            <KeyRound size={18} /> {busy ? "Getting your code…" : "Get a class code"}
          </ChunkyButton>
          <LinkButton className="py-3" onClick={() => setRecover("")}>I have a recovery code</LinkButton>
        </form>
      ) : (
        <form
          className="mt-4 flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            run(() => online.openOnline(cleanCode(recover)));
          }}
        >
          <label className="flex-1 min-w-56 text-[14px] font-extrabold text-[#15294d]">
            Recovery code from your other device
            <input autoFocus value={recover} onChange={(e) => setRecover(e.target.value)} autoComplete="off" spellCheck={false} className={`${INPUT} mt-1.5`} />
          </label>
          <ChunkyButton type="submit" color="lime" className="py-2.5" disabled={busy || cleanCode(recover).length !== KEY_LENGTH}>
            {busy ? "Opening…" : "Open my class"}
          </ChunkyButton>
          <LinkButton className="py-3" onClick={() => setRecover(null)}>Cancel</LinkButton>
        </form>
      )}
      {error && <p role="alert" className="mt-3 text-[14px] font-extrabold text-[#a3141d]">{error}</p>}
    </Card>
  );
}

function Live() {
  const { family, online } = useGame();
  const o = family!.online!;
  const [big, setBig] = useState(false);
  const change = (c: { newCode?: true; open?: boolean }, done: string) =>
    online.changeCode(c).then(() => toast.success(done), (e) => toast.error(say(e)));

  return (
    <Card title="Class code" sub="On their own device, students choose Student and type this code.">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <p className={`rounded-2xl bg-[#efe6ff] px-6 py-3 font-display font-extrabold text-[2.25rem] leading-tight tracking-[0.1em] text-[#5227b8] ${o.open ? "" : "line-through opacity-50"}`}>
          {showCode(o.code)}
        </p>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <LinkButton onClick={() => copy(showCode(o.code), "Code")}><Copy size={16} /> Copy code</LinkButton>
          <LinkButton onClick={() => copy(joinLink(o.code), "Link")}><Link2 size={16} /> Copy join link</LinkButton>
          <LinkButton onClick={() => setBig(true)}><Maximize2 size={16} /> Show it big</LinkButton>
          <LinkButton onClick={() => change({ newCode: true }, "New code ready. The old one no longer works.")}><RefreshCw size={16} /> New code</LinkButton>
        </div>
      </div>
      <label className="mt-4 flex items-center gap-3 cursor-pointer text-[14px] font-extrabold text-[#15294d]">
        <input
          type="checkbox"
          checked={o.open}
          onChange={(e) => change({ open: e.target.checked }, e.target.checked ? "Students can join." : "Nobody new can join.")}
          className="w-5 h-5 accent-[#0e8a98] shrink-0"
        />
        Let new students join with this code
      </label>
      {/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && (
        <p className="mt-3 text-[13px] font-bold text-[#5b6b85]">
          This is a test copy running on your computer. For other devices on the same Wi-Fi, open the "Network" address your
          terminal printed instead of localhost.
        </p>
      )}
      {online.syncError && (
        <p role="status" className="mt-3 flex flex-wrap items-center gap-x-3 text-[14px] font-bold text-[#8a4b00]">
          {online.syncError} <LinkButton onClick={() => online.syncNow()}>Try now</LinkButton>
        </p>
      )}

      {o.waiting.length > 0 && (
        <div className="mt-5 border-t-2 border-[#eef3f5] pt-4">
          <h3 className="font-display font-extrabold text-[16px] text-[#15294d]">Waiting to join ({o.waiting.length})</h3>
          <p className="text-[13px] font-bold text-[#5b6b85]">
            Ask who has each agent name, then type that student's name. If you've already added them to the list, use the same name.
          </p>
          <ul className="mt-2 divide-y-2 divide-[#eef3f5]">
            {o.waiting.map((w) => <Waiting key={w.id} {...w} />)}
          </ul>
        </div>
      )}

      <Modal open={big} onClose={() => setBig(false)} title="Join our class" sub="Choose Student, then type this code.">
        <p className="py-6 text-center font-display font-extrabold text-[clamp(3rem,16vw,5.5rem)] leading-none tracking-[0.06em] text-[#5227b8]">{showCode(o.code)}</p>
        <p className="text-center text-[15px] font-bold text-[#3c4a63] break-all">{location.host}</p>
      </Modal>
    </Card>
  );
}

function Waiting({ id, agent }: { id: string; agent: string }) {
  const { family, online } = useGame();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  // Names already on the list that nobody has used yet.
  const unused = (family?.kids ?? []).filter((k) => k.displayName && !k.remote && !k.progress.activity.length);
  return (
    <li className="py-3">
      <form
        className="flex flex-wrap items-center gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          const problem = online.letIn(id, name);
          if (problem) setError(problem);
          else toast.success(`${name.trim() || agent} is in your class.`);
        }}
      >
        <span className="w-40 font-extrabold text-[15px] text-[#5227b8] break-all">{agent}</span>
        <input
          aria-label={`Name for ${agent}`}
          placeholder="Student's name"
          maxLength={MAX_NAME_LENGTH}
          list={`names-${id}`}
          autoComplete="off"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError("");
          }}
          className={`${INPUT} flex-1 min-w-40 w-auto`}
        />
        <datalist id={`names-${id}`}>{unused.map((k) => <option key={k.id} value={k.displayName} />)}</datalist>
        <ChunkyButton type="submit" color="lime" className="py-2.5 text-[15px]" disabled={!name.trim()}>
          <Check size={17} /> Let in
        </ChunkyButton>
        <LinkButton danger onClick={() => online.turnAway(id)} aria-label={`Turn away ${agent}`}><X size={16} /> Turn away</LinkButton>
      </form>
      {error && <p role="alert" className="mt-1 text-[13px] font-bold text-[#a3141d]">{error}</p>}
    </li>
  );
}

/** In Settings: the recovery code, and taking the class offline. */
export function OnlineSettings() {
  const { family, online } = useGame();
  const [show, setShow] = useState(false);
  const o = family?.online;
  if (!o) return null;
  return (
    <Card title="Recovery code" className="max-w-2xl">
      <p className="text-[14px] font-bold text-[#3c4a63]">
        Write this down and keep it private. It opens your online class on another device, or on this one if its browser data
        is cleared. Student names aren't online, so you'd type those again; your gradebook download lists who has which agent name.
      </p>
      {show ? (
        <p className="mt-3 rounded-xl bg-[#f4fafb] border-2 border-[#dce7ea] px-4 py-3 font-mono font-bold text-[16px] text-[#15294d] break-all">{o.key.match(/.{1,4}/g)?.join("-")}</p>
      ) : (
        <ChunkyButton color="white" className="mt-3 py-2.5 text-[15px]" onClick={() => setShow(true)}>Show recovery code</ChunkyButton>
      )}
      <div className="mt-4">
        <ConfirmButton
          title="Take this class offline?"
          detail="The class code stops working and everything about this class is deleted from the server. Students and their results so far stay on this device, but nothing new arrives from students' own devices. This can't be undone."
          confirm="Take offline"
          onConfirm={() => online.stopOnline().then(() => toast("Your class is offline."), (e) => toast.error(say(e)))}
        >
          Take this class offline
        </ConfirmButton>
      </div>
    </Card>
  );
}

/** Where the class's data lives, for Settings. */
export function ClassWhere() {
  const { family } = useGame();
  return family?.online ? (
    <>
      Your class is saved in this browser. Because it has a class code, its name, your tasks, and the agent names and results
      of students who joined are also on the class server. Student names you typed are only on this device.
    </>
  ) : (
    <>
      Your class, its tasks and all progress are saved in this browser, on this device only. Students need to play on this
      device for their work to show up here, unless you get a class code. Clearing the browser's data erases everything.
    </>
  );
}
