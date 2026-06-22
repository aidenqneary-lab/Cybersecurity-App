import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { levelFromXp, CHARACTERS, BADGES } from "@/lib/gameData";

export type AccountType = "kid" | "parent";

interface GameState {
  name: string;
  accountType: AccountType;
  loggedIn: boolean;
  xp: number;
  gems: number;
  streak: number;
  hearts: number;
  completed: string[]; // lesson ids
  badgeCount: number;
  selectedCharacter: string;
  ownedCharacters: string[];
  characterImg: string; // resolved avatar image for the selected character
  selectCharacter: (id: string) => void;
  unlockCharacter: (id: string) => { ok: boolean; reason?: string };
  login: (name: string, type: AccountType) => void;
  logout: () => void;
  completeLesson: (id: string, xp: number) => void;
  addXp: (n: number) => void;
  level: number;
  levelInto: number;
  levelNeed: number;
}

const GameContext = createContext<GameState | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [name, setName] = useState("Agent");
  const [accountType, setAccountType] = useState<AccountType>("kid");
  const [loggedIn, setLoggedIn] = useState(false);
  const [xp, setXp] = useState(240);
  const [gems, setGems] = useState(35);
  const [streak] = useState(3);
  const [hearts] = useState(5);
  const [completed, setCompleted] = useState<string[]>(["t1", "t2"]);
  const [selectedCharacter, setSelectedCharacter] = useState("bolt");
  const [ownedCharacters, setOwnedCharacters] = useState<string[]>(
    CHARACTERS.filter((c) => c.owned).map((c) => c.id),
  );

  // Badges currency = number of earned badges (placeholder count).
  const badgeCount = BADGES.filter((b) => b.earned).length;

  const selectCharacter = useCallback(
    (id: string) => {
      setOwnedCharacters((owned) => {
        if (owned.includes(id)) setSelectedCharacter(id);
        return owned;
      });
    },
    [],
  );

  const unlockCharacter = useCallback(
    (id: string): { ok: boolean; reason?: string } => {
      const char = CHARACTERS.find((c) => c.id === id);
      if (!char) return { ok: false, reason: "Not found" };
      if (ownedCharacters.includes(id)) {
        setSelectedCharacter(id);
        return { ok: true };
      }
      if (char.currency === "keys") {
        if (gems < char.cost)
          return { ok: false, reason: `You need ${char.cost - gems} more Cyber Keys!` };
        setGems((g) => g - char.cost);
      } else {
        if (badgeCount < char.cost)
          return { ok: false, reason: `You need ${char.cost - badgeCount} more Badges!` };
        // Badges are not spent (they represent achievement tier), just required.
      }
      setOwnedCharacters((o) => [...o, id]);
      setSelectedCharacter(id);
      return { ok: true };
    },
    [ownedCharacters, gems, badgeCount],
  );

  const characterImg =
    CHARACTERS.find((c) => c.id === selectedCharacter)?.img ?? CHARACTERS[0].img;

  const login = useCallback((n: string, t: AccountType) => {
    setName(n.trim() || (t === "parent" ? "Parent" : "Agent"));
    setAccountType(t);
    setLoggedIn(true);
  }, []);

  const logout = useCallback(() => {
    setLoggedIn(false);
  }, []);

  const addXp = useCallback((n: number) => setXp((x) => x + n), []);

  const completeLesson = useCallback((id: string, lessonXp: number) => {
    setCompleted((c) => (c.includes(id) ? c : [...c, id]));
    setXp((x) => x + lessonXp);
    setGems((g) => g + 5);
  }, []);

  const { level, into, need } = levelFromXp(xp);

  return (
    <GameContext.Provider
      value={{
        name,
        accountType,
        loggedIn,
        xp,
        gems,
        streak,
        hearts,
        completed,
        badgeCount,
        selectedCharacter,
        ownedCharacters,
        characterImg,
        selectCharacter,
        unlockCharacter,
        login,
        logout,
        completeLesson,
        addXp,
        level,
        levelInto: into,
        levelNeed: need,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used within GameProvider");
  return ctx;
}
