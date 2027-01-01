/**
 * A test page for passing other players in the Shield Leagues, at /#/leagues: play any climb. It
 * uses a made-up player, so nothing here reaches anyone's progress.
 */
import { useMemo, useState } from "react";
import { AppLayout } from "@/components/cyber/AppLayout";
import { LeagueBackground } from "@/components/cyber/LeagueBackground";
import { LeagueBoard, LeagueNews, type ClimbNews } from "@/components/cyber/LeagueBoard";
import { LeagueClimb } from "@/components/cyber/LeagueClimb";
import { BANNERS } from "@/lib/banners";
import { CHARACTERS, LEAGUES } from "@/lib/gameData";
import { buildLeagueBoard, dateKey, weekKey } from "@/lib/gameRules";

const LEAGUE = LEAGUES[1];
const CLIMBS = [[5, 3], [3, 2], [2, 1], [4, 1], [8, 7], [7, 5], [15, 12], [18, 3], [18, 1], [6, 6]];

/** A board with the player on rank `to`, and the XP they had on rank `from`. */
function climbBoard(from: number, to: number, bannerId: string) {
  const at = (xp: number) =>
    buildLeagueBoard({
      leagueIndex: 1,
      weekKey: weekKey(dateKey()),
      fraction: 0.6,
      me: { name: "SwiftFalcon42", avatar: CHARACTERS[0].img, xp, banner: BANNERS.find((b) => b.id === bannerId) },
    });
  const rankOf = (xp: number) => at(xp).find((e) => e.isMe)!.rank;
  const xpFor = (rank: number) => {
    let xp = 0;
    while (rankOf(xp) > rank) xp++;
    return xp;
  };
  return { players: at(xpFor(to)), seenXp: xpFor(from) };
}

export default function LeagueTest() {
  const [climb, setClimb] = useState([5, 3]);
  const [bannerId, setBannerId] = useState("");
  const [run, setRun] = useState(0);
  const [afterLesson, setAfterLesson] = useState(false);
  const [news, setNews] = useState<ClimbNews | null>(null);
  const { players, seenXp } = useMemo(() => climbBoard(climb[0], climb[1], bannerId), [climb, bannerId]);
  const again = () => {
    setNews(null);
    setRun((n) => n + 1);
  };
  if (afterLesson) return <LeagueClimb league={LEAGUE} players={players} seenXp={seenXp} onDone={() => setAfterLesson(false)} />;
  return (
    <AppLayout bg={LEAGUE.bgFrom} noTabs>
      <LeagueBackground league={LEAGUE} />
      <LeagueNews news={news} logo={LEAGUE.logo} onDone={() => setNews(null)} />
      <div className="relative px-3 pb-5 pt-6">
        <h1 className="px-2 font-display text-2xl font-extrabold text-white">League test page</h1>
        <p className="mt-1 px-2 text-[15px] font-bold text-white/85">Pick where the climb starts and ends. It doesn't change anyone's progress.</p>
        <div className="mt-3 grid grid-cols-5 gap-2">
          {CLIMBS.map(([from, to]) => (
            <button
              key={`${from}-${to}`}
              className="min-h-12 rounded-xl bg-white text-[16px] font-extrabold text-[#15294d]"
              onClick={() => {
                setClimb([from, to]);
                again();
              }}
            >
              {from === to ? "None" : `${from} → ${to}`}
            </button>
          ))}
        </div>
        <label className="mt-3 flex items-center gap-2 px-2 text-[15px] font-extrabold text-white">
          Banner
          <select
            className="min-h-11 flex-1 rounded-xl bg-white px-3 text-[#15294d]"
            value={bannerId}
            onChange={(e) => {
              setBannerId(e.target.value);
              again();
            }}
          >
            <option value="">None</option>
            {BANNERS.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
        <button className="mt-3 min-h-12 w-full rounded-xl bg-[#ffc93c] text-[16px] font-extrabold text-[#15294d]" onClick={() => setAfterLesson(true)}>
          Play {climb[0]} → {climb[1]} as it looks after a lesson
        </button>
        <div className="mt-4 rounded-3xl bg-[#f4fafb] px-3 pb-5 pt-3">
          <LeagueBoard key={run} players={players} leagueName={LEAGUE.name} seenXp={seenXp} onNews={setNews} />
        </div>
      </div>
    </AppLayout>
  );
}
