import { useEffect, useState, type ComponentType } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Redirect, Route, Router as WouterRouter, Switch, useLocation } from "wouter";
import { useHashLocation } from "wouter/use-hash-location";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { GameProvider, useGame } from "./contexts/GameContext";

import Loading from "./pages/Loading";
import Login from "./pages/Login";
import Home from "./pages/Home";
import Learn from "./pages/Learn";
import Lesson from "./pages/Lesson";
import Quiz from "./pages/Quiz";
import SkipTest from "./pages/SkipTest";
import Review from "./pages/Review";
import Missions from "./pages/Missions";
import Shop from "./pages/Shop";
import Badges from "./pages/Badges";
import Profile from "./pages/Profile";
import Leaderboard from "./pages/Leaderboard";
import Parent from "./pages/Parent";
import Privacy from "./pages/Privacy";
import Teacher from "./pages/Teacher";
import Join from "./pages/Join";
import Practice from "./pages/Practice";
import Stats from "./pages/Stats";
import Societies from "./pages/Societies";
import ShadowSociety from "./pages/ShadowSociety";
import RankSociety from "./pages/RankSociety";
import StreakSociety from "./pages/StreakSociety";
import Streak from "./pages/Streak";
import Friends from "./pages/Friends";
import Agent from "./pages/Agent";
import Bot from "./pages/Bot";
import ChestTest from "./pages/ChestTest";
import StreakTest from "./pages/StreakTest";
import ShadowTest from "./pages/ShadowTest";
import RankTest from "./pages/RankTest";
import LeagueTest from "./pages/LeagueTest";
import { StreakMoment } from "./components/streak/StreakMoment";

/** Screens that need a kid profile picked; otherwise go to the profile picker. */
function KidRoute({ component: Page }: { component: ComponentType }) {
  const { kid } = useGame();
  return kid ? <Page /> : <Redirect to="/login" />;
}

/** The parent dashboard needs the grown-up PIN each session. */
function ParentRoute({ component: Page }: { component: ComponentType }) {
  const { family, parentUnlocked } = useGame();
  if (!family) return <Redirect to="/login" />;
  if (family.role === "teacher") return <Redirect to="/teacher" />;
  return parentUnlocked ? <Page /> : <Redirect to="/grownups" />;
}

function Router() {
  const [location] = useLocation();
  const { lockParent, kid } = useGame();
  // Leaving the grown-up pages locks them, so a kid can't tap Back into them.
  useEffect(() => {
    if (!/^\/(teacher|parent|privacy)(\/|$)/.test(location)) lockParent();
  }, [location, lockParent]);
  // Local dev server only: every page load starts with onboarding, even when this browser
  // already has progress, so the flow can be checked. Saved progress is kept.
  const [replay, setReplay] = useState<boolean>(import.meta.env.DEV);
  const joining = location === "/join" || location.startsWith("/join/");
  useEffect(() => {
    if (joining) setReplay(false); // a join link goes straight to its class
  }, [joining]);
  if (replay && !joining && !["/", "/privacy", "/chests", "/streaks", "/shadow", "/rank", "/leagues"].includes(location)) {
    return <Login onReplayDone={() => setReplay(false)} />;
  }

  return (
    <>
      <Switch>
        <Route path="/" component={Loading} />
        <Route path="/login">{() => <Login />}</Route>
        <Route path="/grownups">{() => <Login />}</Route>
        <Route path="/privacy" component={Privacy} />
        <Route path="/home">{() => <KidRoute component={Home} />}</Route>
        <Route path="/learn">{() => <KidRoute component={Learn} />}</Route>
        <Route path="/learn/:worldId">{() => <KidRoute component={Learn} />}</Route>
        <Route path="/lesson/:worldId/:lessonId">{() => <KidRoute component={Lesson} />}</Route>
        <Route path="/quiz/:worldId/:lessonId">{() => <KidRoute component={Quiz} />}</Route>
        <Route path="/skip/:worldId">{() => <KidRoute component={SkipTest} />}</Route>
        <Route path="/review">{() => <KidRoute component={Review} />}</Route>
        <Route path="/practice/:topic?">{() => <KidRoute component={Practice} />}</Route>
        <Route path="/streak">{() => <KidRoute component={Streak} />}</Route>
        <Route path="/stats">{() => <KidRoute component={Stats} />}</Route>
        <Route path="/societies">{() => <KidRoute component={Societies} />}</Route>
        <Route path="/societies/streak">{() => <KidRoute component={StreakSociety} />}</Route>
        <Route path="/societies/shadow">{() => <KidRoute component={ShadowSociety} />}</Route>
        <Route path="/societies/rank">{() => <KidRoute component={RankSociety} />}</Route>
        <Route path="/society">{() => <Redirect to="/societies/shadow" />}</Route>
        <Route path="/shop/:tab?">{() => <KidRoute component={Shop} />}</Route>
        {/* Other is a list on the tab bar now. This was its page. */}
        <Route path="/other">{() => <Redirect to="/home" />}</Route>
        <Route path="/missions">{() => <KidRoute component={Missions} />}</Route>
        <Route path="/badges">{() => <KidRoute component={Badges} />}</Route>
        <Route path="/profile">{() => <KidRoute component={Profile} />}</Route>
        <Route path="/leaderboard">{() => <KidRoute component={Leaderboard} />}</Route>
        <Route path="/friends">{() => <KidRoute component={Friends} />}</Route>
        <Route path="/agent/:name">{() => <KidRoute component={Agent} />}</Route>
        <Route path="/bot/:league/:name">{() => <KidRoute component={Bot} />}</Route>
        <Route path="/parent">{() => <ParentRoute component={Parent} />}</Route>
        <Route path="/teacher/*?" component={Teacher} />
        <Route path="/join/:code?">{({ code }) => <Join key={code ?? ""} code={code} />}</Route>
        {/* For trying out the treasure chests. No page links to it, and it saves nothing to a player. */}
        <Route path="/chests" component={ChestTest} />
        {/* The same for the day streak. */}
        <Route path="/streaks" component={StreakTest} />
        {/* And the other two societies. */}
        <Route path="/shadow" component={ShadowTest} />
        <Route path="/rank" component={RankTest} />
        {/* And for passing players in the leagues. */}
        <Route path="/leagues" component={LeagueTest} />
        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
      {kid && <StreakMoment />}
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <GameProvider>
            <Toaster />
            {/* Hash URLs (/#/home) so the app works on any static host, no server rewrites needed. */}
            <WouterRouter hook={useHashLocation}>
              <Router />
            </WouterRouter>
          </GameProvider>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
