import { type ReactNode, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

/* ===== Phone-shaped app shell, centered on desktop ===== */
export function PhoneShell({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className="min-h-screen w-full bg-[radial-gradient(circle_at_30%_10%,#dff6f9,#eef3f5_60%)] flex items-center justify-center sm:p-4">
      <div
        className={cn(
          "relative w-full sm:max-w-[460px] h-[100dvh] sm:h-[860px] sm:max-h-[92vh] bg-background overflow-hidden sm:rounded-[2.2rem] sm:border-[6px] sm:border-[#15294d] sm:shadow-[0_30px_80px_-20px_rgba(21,41,77,0.5)]",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}

/* ===== Chunky 3D pressable button ===== */
type BtnColor = "lime" | "teal" | "coral" | "navy" | "sun" | "white";
const BTN: Record<BtnColor, { bg: string; d: string; fg?: string }> = {
  lime: { bg: "var(--color-lime)", d: "var(--color-lime-dark)", fg: "#15294d" },
  teal: { bg: "var(--color-teal)", d: "var(--color-teal-dark)" },
  coral: { bg: "var(--color-coral)", d: "var(--color-coral-dark)" },
  navy: { bg: "var(--color-navy)", d: "#0a1730" },
  sun: { bg: "var(--color-sun)", d: "var(--color-sun-dark)", fg: "#15294d" },
  white: { bg: "#ffffff", d: "#dce7ea", fg: "#15294d" },
};

export function ChunkyButton({
  children,
  color = "teal",
  className,
  style,
  ...props
}: {
  color?: BtnColor;
  className?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const c = BTN[color];
  return (
    <button
      className={cn("btn-chunky px-5 py-3.5 text-base", className)}
      style={
        {
          "--btn": c.bg,
          "--btn-d": c.d,
          color: c.fg ?? "#fff",
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      {children}
    </button>
  );
}

/* ===== Stat pill (XP, streak, gems, hearts) ===== */
export function StatPill({
  icon,
  value,
  color = "#15294d",
  className,
}: {
  icon: ReactNode;
  value: ReactNode;
  color?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 font-extrabold text-sm border-2 border-[#dce7ea] shadow-[0_2px_0_#dce7ea]",
        className,
      )}
      style={{ color }}
    >
      <span className="text-base leading-none">{icon}</span>
      {value}
    </div>
  );
}

/* ===== Confetti burst (brand pixel squares) ===== */
export function Confetti() {
  const colors = ["#9bd42b", "#17b8c9", "#ffc93c", "#ff7a59", "#5fd6e3"];
  const bits = Array.from({ length: 28 });
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-40">
      {bits.map((_, i) => {
        const left = Math.random() * 100;
        const delay = Math.random() * 0.3;
        const dur = 1 + Math.random() * 0.8;
        const size = 6 + Math.random() * 8;
        const color = colors[i % colors.length];
        return (
          <span
            key={i}
            style={{
              position: "absolute",
              top: "-20px",
              left: `${left}%`,
              width: size,
              height: size,
              background: color,
              borderRadius: 2,
              animation: `confetti-fall ${dur}s var(--ease-out) ${delay}s forwards`,
            }}
          />
        );
      })}
    </div>
  );
}

/* ===== Mascot speech bubble ===== */
export function MascotBubble({
  src,
  text,
  size = 84,
  hideImage = false,
  hideBubble = false,
}: {
  src: string;
  text: ReactNode;
  size?: number;
  /** Hide the mascot agent image (keep just the speech bubble) for a specific page. */
  hideImage?: boolean;
  /** Hide the speech bubble text for a specific page. */
  hideBubble?: boolean;
}) {
  return (
    <div className="flex items-end gap-2">
      {!hideImage && (
        <img
          src={src}
          alt="Bolt the mascot"
          width={size}
          height={size}
          className="shrink-0 drop-shadow-[0_6px_8px_rgba(21,41,77,0.18)] animate-float-y"
          style={{ width: size, height: size }}
        />
      )}
      {!hideBubble && (
        <div className="relative card-chunky px-4 py-3 text-sm font-bold text-[#15294d] mb-3">
          <span
            className="absolute -left-2 bottom-3 w-4 h-4 bg-white border-l-2 border-b-2 border-[#dce7ea] rotate-45"
            aria-hidden
          />
          {text}
        </div>
      )}
    </div>
  );
}

/* ===== Section heading ===== */
export function SectionTitle({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <h2
      className={cn(
        "font-display font-extrabold text-[#15294d] text-lg flex items-center gap-2",
        className,
      )}
    >
      {children}
    </h2>
  );
}
