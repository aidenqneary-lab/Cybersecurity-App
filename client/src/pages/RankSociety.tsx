/** The High Rankers Society (level 50 and up), for the player who is signed in. */
import { useLocation } from "wouter";
import { toast } from "sonner";
import { AppLayout } from "@/components/cyber/AppLayout";
import { RankSocietyView } from "@/components/society/RankSocietyView";
import { usePlayer } from "@/contexts/GameContext";
import { RANK_HERO } from "@/lib/rankSociety";

export default function RankSociety() {
  const [, navigate] = useLocation();
  const { progress, vip, today, name, characterImg, joinRankers, openRankGift, claimClimb, pickTitle, unlockCharacter, wearBanner } = usePlayer();
  return (
    <AppLayout bg="#001326">
      <RankSocietyView
        progress={progress}
        vip={vip}
        today={today}
        name={name}
        avatar={characterImg}
        onBack={() => navigate("/societies")}
        onJoin={joinRankers}
        onGift={(perk) => {
          const r = openRankGift(perk.id);
          if (r.ok) toast.success(`You got: ${perk.title}!`, { description: perk.text });
          else toast.error("No room yet, Agent!", { description: r.reason });
        }}
        onHero={() => unlockCharacter(RANK_HERO.id).ok}
        onClaim={() => {
          const keys = claimClimb();
          if (keys) toast.success(`+${keys} Cyber Keys`, { description: "Keep climbing, Agent!" });
        }}
        onTitle={pickTitle}
        onWear={wearBanner}
      />
    </AppLayout>
  );
}
