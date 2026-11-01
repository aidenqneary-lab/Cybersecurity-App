import { Link, useLocation } from "wouter";
import { Home, Map, Target, Award, User } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/learn", label: "Learn", icon: Map },
  { to: "/missions", label: "Missions", icon: Target },
  { to: "/badges", label: "Badges", icon: Award },
  { to: "/profile", label: "Profile", icon: User },
];

export function TabBar() {
  const [loc] = useLocation();
  return (
    <nav className="absolute bottom-0 inset-x-0 z-30 bg-white border-t-2 border-[#e4eef0] px-2 pt-2 pb-3 grid grid-cols-5">
      {TABS.map((t) => {
        const active = loc === t.to || (t.to === "/learn" && loc.startsWith("/learn"));
        const Icon = t.icon;
        return (
          <Link key={t.to} href={t.to}>
            <div className="flex flex-col items-center gap-0.5 py-1">
              <div
                className={cn(
                  "flex items-center justify-center w-11 h-9 rounded-xl transition-all duration-150",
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
