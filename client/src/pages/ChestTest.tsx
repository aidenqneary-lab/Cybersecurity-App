/**
 * A test page for the treasure chests, at /#/chests. Play any colour and prize, see
 * the path row in every state, and try other chances and amounts.
 *
 * It uses a made-up player, so nothing here reaches anyone's progress. The numbers are
 * remembered on this device only; players get whatever CHEST_SETTINGS says.
 */
import { useState } from "react";
import { Copy, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { ChestCard } from "@/components/chests/ChestRow";
import { ChestScene } from "@/components/chests/ChestScene";
import { AppLayout } from "@/components/cyber/AppLayout";
import { ChunkyButton } from "@/components/cyber/UI";
import {
  CHEST_SETTINGS,
  rollChest,
  rollReward,
  type ChestReward,
  type ChestSettings,
  type ChestTier,
  type OpenedChest,
} from "@/lib/chests";
import { CHARACTERS, RARITY } from "@/lib/gameData";
import { newProgress } from "@/lib/gameRules";
import { cn } from "@/lib/utils";

const DAY = "2026-01-01";
const SAVED_KEY = "cybershield:chest-test";
const TIERS: ChestTier[] = ["common", "rare", "legendary"];
const COLOUR: Record<ChestTier, string> = { common: "Blue", rare: "Orange", legendary: "Red" };
const PRIZES: Record<ChestTier, [ChestReward["kind"], string][]> = {
  common: [
    ["keys", "Keys"],
    ["boost", "XP booster"],
  ],
  rare: [
    ["keys", "Keys"],
    ["hero", "Agent"],
  ],
  legendary: [
    ["hero", "Agent"],
    ["keys", "Keys"],
  ],
};

const newPlayer = newProgress("bolt", DAY);
/** Owns every agent, which is the only time a red chest holds keys. */
const fullPlayer = { ...newPlayer, ownedCharacters: CHARACTERS.map((c) => c.id) };

const copyOf = (s: ChestSettings): ChestSettings => JSON.parse(JSON.stringify(s));

function loadSettings(): ChestSettings {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVED_KEY) ?? "null");
    if (saved?.odds && saved.keys) return { ...copyOf(CHEST_SETTINGS), ...saved };
  } catch {
    // Not readable: start again from the real numbers.
  }
  return copyOf(CHEST_SETTINGS);
}

function Choice<T extends string>({ label, value, options, onPick }: { label: string; value: T; options: [T, string][]; onPick: (v: T) => void }) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-1.5 text-[14px] font-extrabold text-[#15294d]">{label}</p>
      <div className="flex gap-1.5">
        {options.map(([id, name]) => (
          <button
            key={id}
            aria-pressed={value === id}
            onClick={() => onPick(id)}
            className={cn(
              "min-h-11 flex-1 rounded-xl border-2 px-1.5 text-[14px] font-extrabold",
              value === id ? "border-[#17b8c9] bg-[#e9f9fb] text-[#0e6b78]" : "border-[#dce7ea] bg-white text-[#5b6b85]",
            )}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}

function NumberBox({ label, value, max = 100, onChange }: { label: string; value: number; max?: number; onChange: (n: number) => void }) {
  return (
    <input
      type="number"
      inputMode="numeric"
      aria-label={label}
      min={0}
      max={max}
      value={value}
      onFocus={(e) => e.target.select()}
      onChange={(e) => onChange(Math.min(max, Math.max(0, Math.round(Number(e.target.value) || 0))))}
      className="h-11 w-[4.6rem] rounded-xl border-2 border-[#dce7ea] bg-white text-center text-[16px] font-extrabold tabular-nums text-[#15294d] outline-none focus:border-[#17b8c9]"
    />
  );
}

/** What 1,000 chests give, in plain words. */
function simulate(settings: ChestSettings) {
  const count = { common: 0, rare: 0, legendary: 0, boost: 0, hero: 0 };
  let keys = 0;
  for (let i = 0; i < 1000; i++) {
    const { tier, reward } = rollChest(newPlayer, Math.random, settings);
    count[tier]++;
    if (reward.kind === "keys") keys += reward.keys;
    else count[reward.kind]++;
  }
  return { ...count, keys: Math.round(keys / 1000) };
}

const card = "rounded-3xl border-2 border-[#dce7ea] bg-white p-4";

export default function ChestTest() {
  const [settings, setSettings] = useState(loadSettings);
  const [colour, setColour] = useState<ChestTier | "random">("random");
  const [prize, setPrize] = useState<ChestReward["kind"]>("keys");
  const [agent, setAgent] = useState("any");
  const [last, setLast] = useState<OpenedChest>({ tier: "common", reward: { kind: "boost" }, openedOn: DAY });
  const [playing, setPlaying] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof simulate> | null>(null);

  const change = (edit: (s: ChestSettings) => void) => {
    const next = copyOf(settings);
    edit(next);
    setSettings(next);
    setResult(null);
    localStorage.setItem(SAVED_KEY, JSON.stringify(next));
  };

  const agents = CHARACTERS.filter(
    (c) =>
      !c.kit &&
      !c.limited &&
      (colour === "rare" ? ["rare", "epic"] : colour === "legendary" ? ["legendary", "mythical", "angelic"] : []).includes(c.rarity),
  );

  const roll = (): OpenedChest => {
    if (colour === "random") return { ...rollChest(newPlayer, Math.random, settings), openedOn: DAY };
    if (prize === "hero" && agent !== "any") return { tier: colour, reward: { kind: "hero", heroId: agent }, openedOn: DAY };
    // Always the chosen prize, whatever its chance is set to.
    const always = { ...settings, booster: prize === "boost" ? 100 : 0, rareAgent: prize === "hero" ? 100 : 0 };
    const player = colour === "legendary" && prize === "keys" ? fullPlayer : newPlayer;
    return { tier: colour, reward: rollReward(player, colour, Math.random, always), openedOn: DAY };
  };

  const total = TIERS.reduce((sum, t) => sum + settings.odds[t], 0);
  const changed = JSON.stringify(settings) !== JSON.stringify(CHEST_SETTINGS);
  const keysWrong = TIERS.some((t) => settings.keys[t][0] > settings.keys[t][1]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`Chest settings: ${JSON.stringify(settings)}`);
      toast.success("Copied. Paste it to Claude to make it real.");
    } catch {
      toast.error("Couldn't copy on this device.");
    }
  };

  return (
    <AppLayout noTabs bg="#eef6f8">
      <div className="space-y-5 px-5 pb-10 pt-6">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#15294d]">Chest test page</h1>
          <p className="mt-0.5 text-[14px] font-bold text-[#5b6b85]">Open as many as you like. Nothing here is saved to a player.</p>
        </div>

        <section className={cn(card, "space-y-4")}>
          <Choice
            label="Colour"
            value={colour}
            options={[["random", "Random"], ...TIERS.map((t): [ChestTier, string] => [t, COLOUR[t]])]}
            onPick={(c) => {
              setColour(c);
              setAgent("any");
              if (c !== "random") setPrize(PRIZES[c][0][0]);
            }}
          />
          {colour !== "random" && <Choice label="Prize" value={prize} options={PRIZES[colour]} onPick={setPrize} />}
          {colour !== "random" && prize === "hero" && (
            <label className="block text-[14px] font-extrabold text-[#15294d]">
              Agent
              <select
                value={agent}
                onChange={(e) => setAgent(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border-2 border-[#dce7ea] bg-white px-3 text-[16px] font-bold outline-none focus:border-[#17b8c9]"
              >
                <option value="any">Any</option>
                {agents.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({RARITY[c.rarity].label})
                  </option>
                ))}
              </select>
            </label>
          )}
          <ChunkyButton color="sun" className="w-full" onClick={() => setPlaying(true)}>
            Open a chest
          </ChunkyButton>
        </section>

        <section>
          <h2 className="mb-2 font-display text-lg font-extrabold text-[#15294d]">On the path</h2>
          <div className="space-y-2 rounded-3xl border-2 border-[#dce7ea] bg-white p-3">
            <ChestCard state="locked" done={2} onOpen={() => {}} />
            <ChestCard state="ready" done={4} onOpen={() => setPlaying(true)} />
            <ChestCard state="opened" opened={last} done={4} onOpen={() => {}} />
          </div>
        </section>

        <section className={cn(card, "space-y-4")}>
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#15294d]">Try other numbers</h2>
            <p className="text-[13px] font-bold leading-snug text-[#5b6b85]">
              These change this page only. Copy them and send them to Claude to change the real chests.
            </p>
          </div>

          <table className="w-full text-[14px] font-extrabold text-[#15294d]">
            <thead>
              <tr className="text-left text-[13px] text-[#5b6b85]">
                <th className="pb-1">Chest</th>
                <th className="pb-1">Chance %</th>
                <th className="pb-1">Keys, from and to</th>
              </tr>
            </thead>
            <tbody>
              {TIERS.map((t) => (
                <tr key={t}>
                  <td className="py-1">{COLOUR[t]}</td>
                  <td className="py-1">
                    <NumberBox label={`${COLOUR[t]} chance`} value={settings.odds[t]} onChange={(n) => change((s) => void (s.odds[t] = n))} />
                  </td>
                  <td className="py-1">
                    <span className="flex gap-1.5">
                      <NumberBox label={`${COLOUR[t]} fewest keys`} max={999} value={settings.keys[t][0]} onChange={(n) => change((s) => void (s.keys[t][0] = n))} />
                      <NumberBox label={`${COLOUR[t]} most keys`} max={999} value={settings.keys[t][1]} onChange={(n) => change((s) => void (s.keys[t][1] = n))} />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="space-y-2 text-[14px] font-extrabold text-[#15294d]">
            <div className="flex items-center justify-between gap-3">
              Blue holds a booster, not keys (%)
              <NumberBox label="Booster chance" value={settings.booster} onChange={(n) => change((s) => void (s.booster = n))} />
            </div>
            <div className="flex items-center justify-between gap-3">
              Orange holds an agent, not keys (%)
              <NumberBox label="Agent chance" value={settings.rareAgent} onChange={(n) => change((s) => void (s.rareAgent = n))} />
            </div>
          </div>
          {total !== 100 && (
            <p role="alert" className="text-[14px] font-extrabold text-[#b3261e]">
              The three chances add up to {total}. Make them add up to 100.
            </p>
          )}
          {keysWrong && (
            <p role="alert" className="text-[14px] font-extrabold text-[#b3261e]">
              The first keys number has to be the smaller one.
            </p>
          )}

          <ChunkyButton color="teal" className="w-full" disabled={total === 0} onClick={() => setResult(simulate(settings))}>
            Open 1,000 at once
          </ChunkyButton>
          {result && (
            <p aria-live="polite" className="rounded-2xl bg-[#f4fafb] p-3 text-[14px] font-bold leading-relaxed text-[#15294d]">
              {result.common} blue, {result.rare} orange, {result.legendary} red. That's {result.boost} boosters, {result.hero} agents and about{" "}
              {result.keys} keys a chest.
            </p>
          )}
          <div className="flex gap-2">
            <ChunkyButton color="white" className="flex flex-1 items-center justify-center gap-2 text-[15px]" disabled={!changed} onClick={() => change((s) => Object.assign(s, copyOf(CHEST_SETTINGS)))}>
              <RotateCcw size={16} strokeWidth={3} /> Reset
            </ChunkyButton>
            <ChunkyButton color="lime" className="flex flex-1 items-center justify-center gap-2 text-[15px]" disabled={total !== 100 || keysWrong} onClick={copy}>
              <Copy size={16} strokeWidth={3} /> Copy
            </ChunkyButton>
          </div>
        </section>
      </div>

      {playing && (
        <ChestScene
          test
          openChest={() => {
            const opened = roll();
            setLast(opened);
            return opened;
          }}
          startBoost={() => {}}
          onClose={() => setPlaying(false)}
        />
      )}
    </AppLayout>
  );
}
