/** Sparks that drift up from a fire. The same ones every time, so nothing jumps when the page changes. */
export function Embers({ count = 14, className }: { count?: number; className?: string }) {
  return (
    <span aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className ?? ""}`}>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="ember"
          style={
            {
              left: `${(i * 37 + 9) % 100}%`,
              width: 3 + (i % 3) * 1.5,
              height: 3 + (i % 3) * 1.5,
              "--drift": `${((i * 29) % 50) - 25}px`,
              animationDuration: `${3.4 + (i % 5) * 0.7}s`,
              animationDelay: `${-((i * 1.3) % 6)}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </span>
  );
}
