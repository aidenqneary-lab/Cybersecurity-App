import { useId, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { Home, LayoutGrid, Map, Award, ShoppingBag, User, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { OtherMenu, useOtherRows } from "./OtherMenu";

const TABS = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/learn", label: "Learn", icon: Map },
  { to: "/shop", label: "Shop", icon: ShoppingBag },
  { to: "/badges", label: "Badges", icon: Award },
  { to: "/profile", label: "Profile", icon: User },
];

export function TabBar() {
  const [loc] = useLocation();
  const [open, setOpen] = useState(false);
  const other = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const rows = useOtherRows();
  const at = (path: string) => loc === path || loc.startsWith(`${path}/`);
  const close = () => {
    setOpen(false);
    other.current?.focus({ preventScroll: true });
  };
  return (
    <>
      <button aria-label="Close the list" tabIndex={-1} aria-hidden={!open} onClick={close} data-open={open} className="other-shade absolute inset-0 z-30 bg-[#0b1730]/50" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30">
        {/* The list waits behind the bar and slides up. `clip`, not `hidden`: a box that can scroll jumps when the list gets the focus. */}
        <div className="overflow-clip">
          <OtherMenu id={menuId} open={open} rows={rows} onClose={close} />
        </div>
        <nav aria-label="Main" className="pointer-events-auto relative grid grid-cols-6 border-t-2 border-[#e4eef0] bg-white px-1 pb-3 pt-2">
          {TABS.map((t) => (
            <Link key={t.to} href={t.to} aria-current={at(t.to) ? "page" : undefined} onClick={() => setOpen(false)}>
              <Tab icon={t.icon} label={t.label} active={!open && at(t.to)} />
            </Link>
          ))}
          <button ref={other} aria-expanded={open} aria-controls={menuId} onClick={() => (open ? close() : setOpen(true))}>
            {/* A reward waiting on a page in the list puts a dot on the tab. */}
            <Tab icon={LayoutGrid} label="Other" active={open || rows.some((r) => at(r.to))} dot={!open && rows.some((r) => r.waiting)} />
          </button>
        </nav>
      </div>
    </>
  );
}

function Tab({ icon: Icon, label, active, dot }: { icon: LucideIcon; label: string; active: boolean; dot?: boolean }) {
  return (
    <span className="flex flex-col items-center gap-0.5 py-1">
      <span
        className={cn("relative flex h-9 w-11 items-center justify-center rounded-xl transition-all duration-150", active ? "bg-[#e6f8ea] text-[#76a716]" : "text-[#6b7a90]")}
        style={active ? { boxShadow: "0 3px 0 #d5edcf" } : undefined}
      >
        <Icon size={22} strokeWidth={active ? 2.8 : 2.2} />
        {dot && (
          <span className="absolute right-1 top-0.5 size-3 rounded-full border-2 border-white bg-[#ff4d6d]">
            <span className="sr-only">Something is waiting for you</span>
          </span>
        )}
      </span>
      <span className={cn("text-[12px] font-extrabold", active ? "text-[#76a716]" : "text-[#6b7a90]")}>{label}</span>
    </span>
  );
}
