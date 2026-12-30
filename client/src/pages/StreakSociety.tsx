/** The Streak Society, for the player who is signed in. */
import { useLocation } from "wouter";
import { toast } from "sonner";
import { AppLayout } from "@/components/cyber/AppLayout";
import { StreakSocietyView } from "@/components/society/StreakSocietyView";
import { usePlayer } from "@/contexts/GameContext";
import { CAMPFIRE_KEYS } from "@/lib/streakSociety";

export default function StreakSociety() {
  const [, navigate] = useLocation();
  const { progress, today, name, characterImg, vip, joinSociety, openGift, warmUp, wearBanner } = usePlayer();
  return (
    <AppLayout bg="#fff6ec">
      <StreakSocietyView
        progress={progress}
        today={today}
        name={name}
        avatar={characterImg}
        vip={vip}
        onBack={() => navigate("/societies")}
        onJoin={joinSociety}
        onGift={(perk) => {
          const r = openGift(perk.id);
          if (r.ok) toast.success(`You got: ${perk.title}!`, { description: perk.text });
          else toast.error("No room yet, Agent!", { description: r.reason });
        }}
        onWarmUp={() => {
          if (warmUp()) toast.success(`+${CAMPFIRE_KEYS} Cyber Keys`, { description: "Keep your streak going to keep the fire burning." });
        }}
        onWear={wearBanner}
      />
    </AppLayout>
  );
}
