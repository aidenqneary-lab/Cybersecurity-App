/** Follow, follow back or unfollow a player. Two players who follow each other are friends. */
import { useState } from "react";
import { toast } from "sonner";
import { Check, UserPlus, Users } from "lucide-react";
import { ChunkyButton } from "@/components/cyber/UI";
import { useSocial } from "@/contexts/useSocial";
import type { SeenPlayer } from "@/lib/playerCard";

export function FollowButton({ player, onChange, className }: { player: SeenPlayer; onChange: (p: SeenPlayer) => void; className?: string }) {
  const social = useSocial();
  const [busy, setBusy] = useState(false);
  const { agent, following, followsMe } = player;

  const toggle = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const next = await social.follow(agent, !following);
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
