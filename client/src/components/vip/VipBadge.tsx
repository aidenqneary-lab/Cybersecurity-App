import { Crown } from "lucide-react";
import { cn } from "@/lib/utils";

/** The gold crown pill that marks everything V.I.P. */
export function VipBadge({ className }: { className?: string }) {
  return (
    <span className={cn("vip-badge inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-extrabold", className)}>
      <Crown size="1.15em" strokeWidth={2.8} aria-hidden /> V.I.P
    </span>
  );
}
