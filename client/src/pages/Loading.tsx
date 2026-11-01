import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { ASSETS } from "@/lib/gameData";
import { PhoneShell } from "@/components/cyber/UI";
import { useGame } from "@/contexts/GameContext";

export default function Loading() {
  const [, navigate] = useLocation();
  const [progress, setProgress] = useState(0);
  // Returning agents go straight to Home; everyone else to setup / profile picker.
  const destination = useGame().kid ? "/home" : "/login";

  useEffect(() => {
    const start = Date.now();
    const total = 2600;
    const id = setInterval(() => {
      const p = Math.min(100, ((Date.now() - start) / total) * 100);
      setProgress(p);
      if (p >= 100) {
        clearInterval(id);
        setTimeout(() => navigate(destination), 250);
      }
    }, 30);
    return () => clearInterval(id);
  }, [navigate, destination]);

  return (
    <PhoneShell>
      <div className="absolute inset-0 bg-[linear-gradient(160deg,#15294d_0%,#0e8a98_55%,#17b8c9_100%)]" />
      {/* matrix dots */}
      <div className="absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            "radial-gradient(#9bd42b 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />
      <div className="relative h-full flex flex-col items-center justify-center px-8 text-white">
        {/* logo + wordmark */}
        <div className="flex flex-col items-center animate-pop-in">
          <img
            src={ASSETS.logo}
            alt="CyberShield"
            className="w-24 h-24 drop-shadow-[0_8px_16px_rgba(0,0,0,0.35)] animate-float-y"
          />
          <h1 className="mt-4 font-display font-extrabold text-3xl tracking-tight">
            CyberShield
          </h1>
          <p className="font-display font-bold text-[#9bd42b] tracking-[0.35em] text-xs mt-0.5">
            A C A D E M Y
          </p>
          <p className="mt-3 text-sm font-bold text-white/80 text-center">
            Train to become a cyber defender! 🛡️
          </p>
        </div>

        {/* loading bar with running mascot */}
        <div className="absolute bottom-24 inset-x-10">
          <div className="relative h-4 rounded-full bg-white/20 overflow-visible">
            <div
              className="h-full rounded-full bg-[#9bd42b] transition-[width] duration-75 ease-linear"
              style={{ width: `${progress}%`, boxShadow: "0 0 14px rgba(155,212,43,0.8)" }}
            />
            {/* running mascot sits on top of the bar */}
            <img
              src={ASSETS.mascotCheer}
              alt=""
              className="absolute -top-12 w-14 h-14 animate-mascot-run"
              style={{
                left: `calc(${progress}% - 28px)`,
                transition: "left 75ms linear",
              }}
            />
          </div>
          <p className="text-center mt-4 text-[13px] font-extrabold tracking-widest text-white/80 uppercase">
            Booting secure systems… {Math.round(progress)}%
          </p>
        </div>
      </div>
    </PhoneShell>
  );
}
