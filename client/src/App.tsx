import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { GameProvider } from "./contexts/GameContext";

import Loading from "./pages/Loading";
import Login from "./pages/Login";
import Home from "./pages/Home";
import Learn from "./pages/Learn";
import Lesson from "./pages/Lesson";
import Quiz from "./pages/Quiz";
import Missions from "./pages/Missions";
import Badges from "./pages/Badges";
import Profile from "./pages/Profile";
import Leaderboard from "./pages/Leaderboard";
import Parent from "./pages/Parent";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Loading} />
      <Route path="/login" component={Login} />
      <Route path="/home" component={Home} />
      <Route path="/learn" component={Learn} />
      <Route path="/learn/:worldId" component={Learn} />
      <Route path="/lesson/:worldId/:lessonId" component={Lesson} />
      <Route path="/quiz/:worldId/:lessonId" component={Quiz} />
      <Route path="/missions" component={Missions} />
      <Route path="/badges" component={Badges} />
      <Route path="/profile" component={Profile} />
      <Route path="/leaderboard" component={Leaderboard} />
      <Route path="/parent" component={Parent} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <GameProvider>
            <Toaster />
            <Router />
          </GameProvider>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
