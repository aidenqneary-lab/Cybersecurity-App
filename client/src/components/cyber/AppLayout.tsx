import { type ReactNode } from "react";
import { PhoneShell } from "./UI";
import { TabBar } from "./TabBar";

export function AppLayout({
  children,
  bg = "#f4fafb",
  noTabs = false,
}: {
  children: ReactNode;
  bg?: string;
  noTabs?: boolean;
}) {
  return (
    <PhoneShell>
      <div className="absolute inset-0" style={{ background: bg }} />
      <div
        className="relative h-full overflow-y-auto app-scroll"
        style={{ paddingBottom: noTabs ? 0 : 86 }}
      >
        {children}
      </div>
      {!noTabs && <TabBar />}
    </PhoneShell>
  );
}
