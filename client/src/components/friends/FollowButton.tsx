/** Follow, follow back or unfollow a player. Two players who follow each other are friends. */
import { useState } from "react";
import { toast } from "sonner";
import { Check, UserPlus, Users } from "lucide-react";
import { ChunkyButton } from "@/components/cyber/UI";
import { usePlayer } from "@/contexts/GameContext";
import { api } from "@/lib/online";
import { readPlayer, type SeenPlayer } from "@/lib/playerCard";

export function FollowButton({ player, onChange, className }: { player: SeenPlayer; onChange: (p: SeenPlayer) => void; className?: string }) {
  const { kid } = usePlayer();
  const [busy, setBusy] = useState(false);
  const { agent, following, followsMe } = player;

  const toggle = async () => {
    if (busy || !kid.account) return;
    setBusy(true);
    try {
      const next = readPlayer(await api(following ? "DELETE" : "PUT", `players/${encodeURIComponent(agent)}/follow`, { as: kid.account.token }));
      onChange(next);
      if (next.following && next.followsMe) toast.success(`You and ${agent} are friends! 🎉`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "That didn't work. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const label = following ? (followsMe ? "Friends" : "Following") : followsMe ? "Follow back" : "Follow";
  const Icon = following ? (followsMe ? Users : Check) : UserPlus;
  return (
    <ChunkyButton
      color={following ? "white" : "teal"}
      className={className}
      disabled={busy}
      onClick={toggle}
      aria-pressed={following}
      aria-label={following ? `${label} with ${agent}. Tap to unfollow.`.replace("Following with", "Following") : `${label} ${agent}`}
    >
      <Icon size={17} strokeWidth={3} /> {label}
    </ChunkyButton>
  );
}
