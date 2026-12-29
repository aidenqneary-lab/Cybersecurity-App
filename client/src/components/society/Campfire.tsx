/** The society's campfire: burning, or cold while the streak is under 10 days. */
import { cn } from "@/lib/utils";

export function Campfire({ lit, className }: { lit: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 200 170" role="img" aria-label={lit ? "A burning campfire" : "A cold campfire"} className={cn("campfire overflow-visible", className)}>
      <ellipse cx="100" cy="150" rx="92" ry="17" fill="#1d0a10" opacity=".55" />
      {lit ? (
        <>
          <g className="torch">
            <path d="M100 140C62 140 46 114 52 86C57 62 80 54 80 12C104 26 114 50 116 66C124 60 126 50 126 40C146 58 154 82 150 102C145 126 130 140 100 140Z" fill="#f2430f" />
          </g>
          <g className="torch" style={{ animationDelay: "-.5s", animationDuration: "1.1s" }}>
            <path d="M100 140C74 140 64 120 68 100C72 84 88 78 92 50C110 62 116 78 116 90C121 87 123 81 123 75C134 88 138 100 135 113C131 130 120 140 100 140Z" fill="#ff9416" />
          </g>
          <g className="torch" style={{ animationDelay: "-.2s", animationDuration: ".85s" }}>
            <path d="M101 140C86 140 80 129 83 117C86 107 97 102 101 86C112 94 122 106 119 120C117 132 111 140 101 140Z" fill="#ffe66b" />
          </g>
        </>
      ) : (
        <g fill="none" stroke="#b9a5a5" strokeWidth="6" strokeLinecap="round" opacity=".7">
          <path className="smoke" d="M92 104C82 90 104 80 94 64C88 54 96 46 98 40" />
          <path className="smoke" style={{ animationDelay: "-1.6s" }} d="M116 108C110 98 124 90 117 78" />
        </g>
      )}
      <g strokeLinecap="round" strokeWidth="19">
        <path d="M46 150L146 124" stroke="#6b3418" />
        <path d="M154 150L54 124" stroke="#8a4722" />
      </g>
      <g fill="#dfae7a" stroke="#6b3418" strokeWidth="3">
        <circle cx="46" cy="150" r="9" />
        <circle cx="154" cy="150" r="9" />
      </g>
      {[[22, 154], [74, 161], [126, 161], [178, 154]].map(([x, y]) => (
        <ellipse key={x} cx={x} cy={y} rx="16" ry="10" fill="#6f5a63" stroke="#43323b" strokeWidth="3" />
      ))}
    </svg>
  );
}
