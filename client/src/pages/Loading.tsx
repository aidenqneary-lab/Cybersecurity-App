import { useLocation } from "wouter";
import { PhoneShell } from "@/components/cyber/UI";
import { HeroIntro } from "@/components/cyber/HeroIntro";

/** The intro ends on this colour, and the login page fades in from it. */
const PAGE_COLOR = "#f4fafb";

export default function Loading() {
  const [, navigate] = useLocation();

  return (
    <PhoneShell>
      {/* Deep blue behind the canvas, so nothing flashes white before the scene draws. */}
      <div className="absolute inset-0 bg-[#022a67]" />
      <h1 className="sr-only">CyberShield Academy</h1>
      <HeroIntro pageColor={PAGE_COLOR} onDone={() => navigate("/login")} />
    </PhoneShell>
  );
}
