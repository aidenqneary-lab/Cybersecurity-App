/** One player's row in the Shield Leagues: plain, or on the banner they are wearing. */
import { Bot, Home, Star } from "lucide-react";
import { HeroPhoto } from "@/components/society/HeroPhoto";
import type { Banner } from "@/lib/banners";
import type { LeagueRanker } from "@/lib/gameRules";
import { cn } from "@/lib/utils";

/** The four-pointed sparks on the banner art, as [left %, top %]. */
const SPARKS: [number, number][] = [[10, 17], [24, 82], [62, 82], [79, 20]];

export function LeagueRow({ player: e, zone, delay = 0 }: { player: LeagueRanker; zone?: "promote" | "demote"; delay?: number }) {
  const { banner } = e;
  const row = (
    <>
      <span
        className={cn(
          "flex w-7 items-center justify-center font-display text-lg font-extrabold",
          banner ? "banner-rank text-[22px]" : zone === "promote" ? "text-[#2e9e4c]" : zone === "demote" ? "text-[#d2403d]" : "text-[#5b6b85]",
        )}
      >
        {e.rank}
      </span>
      <HeroPhoto src={e.avatar} size={banner ? 40 : 36} edge={e.isMe && !banner ? "#9bd42b" : undefined} ring={e.ring} className={banner && e.ring ? "mx-0.5" : undefined} />
      {/* On a banner, the tag goes under the name, so there is room for both. */}
      <span className={cn("flex min-w-0 flex-1", banner && (e.isMe || e.isFamily) ? "flex-col items-start leading-tight" : "items-center gap-1.5")}>
        <span className={cn("min-w-0 max-w-full truncate font-extrabold", banner ? "banner-name" : "text-[#15294d]")}>{e.name}</span>
        {e.isMe && <span className={cn("shrink-0 text-[12px] font-extrabold", banner ? "banner-you" : "text-[#5f8a14]")}>(You)</span>}
        {e.isBot && (
          <span role="img" aria-label="Practice bot" title="Practice bot" className="inline-grid size-6 shrink-0 place-items-center rounded-full bg-[#eef3f5] text-[#5b6b85]">
            <Bot size={14} />
          </span>
        )}
        {e.isFamily && (
          <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-[#dff6f9] px-1.5 py-0.5 text-[11px] font-extrabold text-[#0e6b78]">
            <Home size={11} /> Family
          </span>
        )}
      </span>
      {banner?.emblem && <img src={banner.emblem} alt="" className="banner-emblem" />}
      <span className={cn("flex items-center gap-1 font-display font-extrabold tabular-nums", banner ? "banner-xp" : "text-[#17b8c9]")}>
        <Star size={14} className="fill-[#ffc93c] text-[#ffc93c]" />
        {e.xp}
      </span>
    </>
  );
  if (banner)
    return (
      <BannerFrame banner={banner} className="animate-row-in" style={{ animationDelay: `${delay}ms` }}>
        {row}
      </BannerFrame>
    );
  return (
    <div
      className={cn("card-chunky relative flex animate-row-in items-center gap-3 overflow-hidden px-3 py-2.5", e.isMe && "border-[#9bd42b] ring-4 ring-[#9bd42b]")}
      style={{ animationDelay: `${delay}ms` }}
    >
      {zone && <span className="absolute bottom-0 left-0 top-0 w-1.5" style={{ background: zone === "promote" ? "#3fbf5f" : "#ef5350" }} />}
      {row}
    </div>
  );
}

/** The banner itself: its art, with a gold edge. Fire banners sway and spark; the Shadow Banner glows. */
export function BannerFrame({ banner, className, style, children }: { banner: Banner; className?: string; style?: React.CSSProperties; children?: React.ReactNode }) {
  return (
    <div className={cn("banner", className)} data-banner={banner.id} data-ink={banner.ink} style={style}>
      <div className="banner-face">
        <span aria-hidden className="banner-art" style={{ backgroundImage: `url(${banner.img})` }} />
        <span aria-hidden className="banner-shine" />
        {banner.society === "streak" &&
          SPARKS.map(([x, y], i) => <span key={i} aria-hidden className="banner-spark" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * -0.7}s` }} />)}
        <div className="relative flex min-h-[3.4rem] items-center gap-2.5 px-2.5 py-1.5">{children}</div>
      </div>
    </div>
  );
}
