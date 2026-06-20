import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { levelFromXp } from "@/lib/gameData";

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
