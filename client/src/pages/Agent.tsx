/**
 * Someone's profile, at /agent/SwiftFalcon42. Agents on this device (family, or classmates on a
 * teacher's device) are shown from here; anyone else comes from wherever this player can look
 * (useSocial.ts).
 */
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Link, Redirect, useLocation, useParams } from "wouter";
import { ChevronLeft } from "lucide-react";
import { AppLayout } from "@/components/cyber/AppLayout";
import { ChunkyButton } from "@/components/cyber/UI";
import { FollowButton } from "@/components/friends/FollowButton";
import { PlayerProfile } from "@/components/friends/PlayerProfile";
import { usePlayer } from "@/contexts/GameContext";
import { useSocial } from "@/contexts/useSocial";
import { cardOf, isStudent, type SeenPlayer } from "@/lib/playerCard";
import { isVip } from "@/lib/vip";

export default function Agent() {
  const { name = "" } = useParams<{ name: string }>();
  const { kid } = usePlayer();
  if (name === kid.username) return <Redirect to="/profile" replace />;
  return <AgentPage key={name} name={name} />;
}

function AgentPage({ name }: { name: string }) {
  const [, navigate] = useLocation();
  const { kid, family, today } = usePlayer();
  const local = family?.kids.find((k) => k.username === name);
  const student = isStudent(family, kid);
  const social = useSocial();
  const canLook = social.kind !== "off" && social.kind !== "waiting";
  const [player, setPlayer] = useState<SeenPlayer | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!canLook) return;
    setError("");
    try {
      setPlayer(await social.look(name));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    }
  }, [social, canLook, name]);
  useEffect(() => void load(), [load]);

  const card = local ? cardOf(local.progress, isVip(family, local.id), today) : player?.card;
  const back = (
    <button
      onClick={() => (window.history.length > 1 ? window.history.back() : navigate("/friends"))}
      aria-label="Back"
      className="absolute left-4 top-4 grid size-11 place-items-center rounded-full bg-white text-[#15294d] shadow"
    >
      <ChevronLeft size={26} strokeWidth={3} />
    </button>
  );

  if (!card)
    return (
      <AppLayout>
        {back}
        <div className="px-6 pt-28 text-center">
          <h1 className="break-words font-display text-2xl font-extrabold text-[#15294d]">{name}</h1>
          {social.kind === "waiting" ? (
            <Note>You can see your classmates once your teacher lets you in.</Note>
          ) : !canLook ? (
            <>
              <Note>Turn on Friends to see other agents' profiles.</Note>
              <ChunkyButton color="teal" className="mt-4 px-6 py-3" onClick={() => navigate("/friends")}>Go to Friends</ChunkyButton>
            </>
          ) : error ? (
            <>
              <Note>{error}</Note>
              <ChunkyButton color="white" className="mt-4 px-6 py-3" onClick={load}>Try again</ChunkyButton>
            </>
          ) : (
            <Note>Loading…</Note>
          )}
        </div>
      </AppLayout>
    );

  const action = player ? (
    <FollowButton player={player} onChange={setPlayer} className="px-7 py-3" />
  ) : social.kind === "waiting" ? (
    <Note>You can follow classmates once your teacher lets you in.</Note>
  ) : student ? (
    error && <Note>{local?.remote ? `${name} plays on their own device, so you can't follow them from this one.` : "You can only follow agents in your class."}</Note>
  ) : local && isStudent(family, local) ? (
    <Note>{name} is a student, so only classmates can follow them.</Note>
  ) : !canLook ? (
    <Note><Link href="/friends" className="text-[#0b6f7b] underline">Turn on Friends</Link> to follow other agents.</Note>
  ) : local && !local.account ? (
    <Note>{name} hasn't turned on Friends yet.</Note>
  ) : (
    error && <Note>{error}</Note>
  );
  return (
    <AppLayout>
      <PlayerProfile agent={name} card={card} today={today} top={back} action={action} />
    </AppLayout>
  );
}

const Note = ({ children }: { children: ReactNode }) => <p className="text-balance text-[14px] font-bold text-[#5b6b85]">{children}</p>;
