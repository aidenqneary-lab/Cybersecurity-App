import { Link, useLocation } from "wouter";
import { Home, LayoutGrid, Map, Award, ShoppingBag, User } from "lucide-react";
import { usePlayer } from "@/contexts/GameContext";
import { MISSIONS, missionStatus } from "@/lib/gameRules";
import { cn } from "@/lib/utils";

/** `also`: pages opened from a tab that keep it lit. */
const TABS = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/learn", label: "Learn", icon: Map },
  { to: "/shop", label: "Shop", icon: ShoppingBag },
  { to: "/badges", label: "Badges", icon: Award },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/other", label: "Other", icon: LayoutGrid, also: ["/missions", "/streak", "/stats", "/society"] },
];

export function TabBar() {
  const [loc] = useLocation();
  const { progress, today } = usePlayer();
  // Missions live under Other, so a reward waiting there puts a dot on the tab.
  const reward = MISSIONS.some((m) => {
    const s = missionStatus(m, progress, today);
    return s.done && !s.claimed;
  });
  return (
    <nav className="absolute bottom-0 inset-x-0 z-30 bg-white border-t-2 border-[#e4eef0] px-1 pt-2 pb-3 grid grid-cols-6">
      {TABS.map((t) => {
        const active = [t.to, ...(t.also ?? [])].some((p) => loc === p || loc.startsWith(`${p}/`));
        const dot = t.to === "/other" && reward;
        const Icon = t.icon;
        return (
          <Link key={t.to} href={t.to} aria-current={active ? "page" : undefined}>
            <div className="flex flex-col items-center gap-0.5 py-1">
              <div
                className={cn(
                  "relative flex items-center justify-center w-11 h-9 rounded-xl transition-all duration-150",
                  active
                    ? "bg-[#e6f8ea] text-[#76a716]"
                    : "text-[#6b7a90]",
                )}
                style={active ? { boxShadow: "0 3px 0 #d5edcf" } : undefined}
              >
                <Icon
                  size={22}
                  strokeWidth={active ? 2.8 : 2.2}
                />
                {dot && (
                  <span className="absolute right-1 top-0.5 size-3 rounded-full bg-[#ff4d6d] border-2 border-white">
                    <span className="sr-only">Mission reward ready</span>
                  </span>
                )}
              </div>
              <span
                className={cn(
                  "text-[12px] font-extrabold",
                  active ? "text-[#76a716]" : "text-[#6b7a90]",
                )}
              >
                {t.label}
              </span>
            </div>
          </Link>
        );
      })}
    </nav>
  );
}
