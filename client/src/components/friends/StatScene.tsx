/**
 * The moving backgrounds behind a profile's statistics. Each one is its own small scene, drawn
 * with CSS (index.css, "Profiles") that only moves and fades. They hold still for anyone who has
 * asked their device for less motion.
 */
import type { CSSProperties } from "react";
import type { League } from "@/lib/gameData";

export type SceneKind = "streak" | "league" | "xp" | "top3";

/** The stars, as [left %, top %, size]. Kept off the middle of the words. */
const STARS = [[6, 74, 7], [22, 10, 6], [48, 84, 6], [62, 14, 9], [76, 56, 7], [88, 24, 12], [93, 78, 8], [38, 6, 5]];
/** Where confetti falls, in %. Down the sides, so it never blurs the white words. */
const CONFETTI = [2, 92, 7, 86, 97, 12, 89, 4, 95, 84];
const MEDAL_COLOURS = ["#ffd23f", "#dfe8f2", "#e9975f"];

export function StatScene({ kind, league }: { kind: SceneKind; league?: League }) {
  const style = league && ({ "--league": league.color, "--league-glow": league.glow } as CSSProperties);
  return (
    <span aria-hidden className={`stat-scene scene-${kind}`} style={style}>
      {kind === "streak" && (
        <>
          <span className="scene-fire" />
          <span className="scene-bands" />
          {Array.from({ length: 9 }, (_, i) => (
            <span
              key={i}
              className="scene-spark"
              style={{ left: `${(i * 23 + 8) % 97}%`, width: 3 + (i % 3), height: 3 + (i % 3), "--drift": `${((i * 17) % 25) - 12}px`, animationDelay: `${-i * 0.71}s`, animationDuration: `${2.6 + (i % 4) * 0.5}s` } as CSSProperties}
            />
          ))}
        </>
      )}
      {kind === "league" && (
        <>
          <span className="scene-pool" />
          <span className="scene-pool" />
          <span className="scene-bands" style={{ animationDelay: "-2.5s" }} />
        </>
      )}
      {kind === "xp" && (
        <>
          {STARS.map(([x, y, size], i) => (
            <span key={i} className="scene-star" style={{ left: `${x}%`, top: `${y}%`, width: size, height: size, animationDelay: `${-i * 0.9}s` }} />
          ))}
          <span className="scene-comet" />
        </>
      )}
      {kind === "top3" && (
        <>
          <span className="scene-rays" />
          {CONFETTI.map((x, i) => (
            <span
              key={i}
              className="scene-confetti"
              style={{ left: `${x}%`, width: 5, height: i % 2 ? 5 : 8, background: MEDAL_COLOURS[i % 3], "--drift": `${((i * 5) % 11) - 5}px`, animationDelay: `${-i * 0.83}s`, animationDuration: `${3.8 + (i % 4) * 0.6}s` } as CSSProperties}
            />
          ))}
        </>
      )}
    </span>
  );
}
