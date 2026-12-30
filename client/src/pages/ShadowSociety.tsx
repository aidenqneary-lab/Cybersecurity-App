/** The Shadow Shield Society (V.I.P only), for the player who is signed in. */
import { useLocation } from "wouter";
import { toast } from "sonner";
import { AppLayout } from "@/components/cyber/AppLayout";
import { ShadowSocietyView } from "@/components/society/ShadowSocietyView";
import { usePlayer } from "@/contexts/GameContext";
import { MESSAGE_KEYS } from "@/lib/shadowSociety";

export default function ShadowSociety() {
  const [, navigate] = useLocation();
  const { progress, vip, today, name, characterImg, joinShadow, openShadowGift, crackMessage, wearBanner } = usePlayer();
  return (
    <AppLayout bg="#060b1c">
      <ShadowSocietyView
        progress={progress}
        vip={vip}
        today={today}
        name={name}
        avatar={characterImg}
        onBack={() => navigate("/societies")}
        onJoin={joinShadow}
        onOpen={(perk) => {
          const r = openShadowGift(perk.id);
          // The banner has a moment of its own.
          if (!r.ok) toast.error("No room yet, Agent!", { description: r.reason });
          else if (perk.gift) toast.success(`You got: ${perk.title}!`, { description: perk.text });
          return r.ok;
        }}
        onCrack={(dial) => {
          const ok = crackMessage(dial);
          if (ok) toast.success(`+${MESSAGE_KEYS} Cyber Keys`, { description: "Nice code breaking, Agent." });
          return ok;
        }}
        onWear={wearBanner}
      />
    </AppLayout>
  );
}
