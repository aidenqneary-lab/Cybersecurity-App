/** Small pieces shared by the teacher portal's pages. */
import { useId, useState, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AlarmClock, CheckCircle2, Circle, CircleDashed, X } from "lucide-react";
import { ChunkyButton } from "@/components/cyber/UI";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatDay, studentName, type TaskStatus } from "@/lib/classroom";
import { CHARACTERS } from "@/lib/gameData";
import type { KidProfile } from "@/lib/storage";
import { cn } from "@/lib/utils";

export const INPUT =
  "w-full rounded-xl border-2 border-[#dce7ea] bg-[#f4fafb] px-3.5 py-2.5 text-[15px] font-bold text-[#15294d] placeholder:text-[#8a98ab] outline-none focus:border-[#17b8c9]";

export function PageHead({ title, sub, children }: { title: ReactNode; sub?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="font-display font-extrabold text-[1.75rem] leading-tight text-[#15294d]">{title}</h1>
        {sub && <p className="text-[15px] font-bold text-[#5b6b85]">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function Card({
  title,
  sub,
  action,
  className,
  children,
}: {
  title?: ReactNode;
  sub?: ReactNode;
  action?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <section className={cn("card-chunky p-4 md:p-5 min-w-0", className)}>
      {title && (
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display font-extrabold text-lg leading-tight text-[#15294d]">{title}</h2>
            {sub && <p className="text-[13px] font-bold text-[#5b6b85]">{sub}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/** Headline numbers in a row. A null value shows a dash. */
export function Tiles({ items }: { items: { label: string; value: ReactNode; note?: ReactNode }[] }) {
  return (
    <dl className="grid gap-3 grid-cols-2 md:grid-cols-[repeat(auto-fit,minmax(130px,1fr))]">
      {items.map((t) => (
        <div key={t.label} className="card-chunky px-4 py-3 flex flex-col">
          <dt className="text-[13px] font-bold text-[#5b6b85]">{t.label}</dt>
          <dd className="font-display font-extrabold text-[1.65rem] leading-tight text-[#15294d]">{t.value ?? "–"}</dd>
          {t.note && <dd className="text-[12px] font-bold text-[#5b6b85]">{t.note}</dd>}
        </div>
      ))}
    </dl>
  );
}

export const percent = (n: number | null) => (n === null ? null : `${n}%`);

export function Empty({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-2xl bg-[#f4fafb] px-4 py-6 text-center">
      <p className="text-[14px] font-bold text-[#5b6b85]">{children}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function LinkButton({ children, danger, className, ...props }: { danger?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex items-center gap-1 text-[14px] font-extrabold hover:underline",
        danger ? "text-[#b3261e]" : "text-[#0b6f7b]",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Avatar({ kid, size = 36 }: { kid: KidProfile; size?: number }) {
  const hero = CHARACTERS.find((c) => c.id === kid.progress.selectedCharacter) ?? CHARACTERS[0];
  return (
    <span className="shrink-0 rounded-xl bg-[#eaf7f9] grid place-items-center" style={{ width: size, height: size }}>
      <img src={hero.img} alt="" className="object-contain" style={{ width: size * 0.84, height: size * 0.84 }} />
    </span>
  );
}

/** Hero, name, and the agent name the student sees in the game. */
export function StudentLabel({ kid }: { kid: KidProfile }) {
  return (
    <span className="flex items-center gap-2.5 min-w-0">
      <Avatar kid={kid} />
      <span className="min-w-0">
        <span className="block truncate font-extrabold text-[15px] text-[#15294d]">{studentName(kid)}</span>
        {kid.displayName && <span className="block truncate text-[12px] font-bold text-[#5b6b85]">{kid.username}</span>}
      </span>
    </span>
  );
}

const STATUS: Record<TaskStatus, { label: string; icon: typeof Circle; look: string }> = {
  done: { label: "Done", icon: CheckCircle2, look: "bg-[#e6f8d4] text-[#3f6d0c]" },
  late: { label: "Done late", icon: CheckCircle2, look: "bg-[#e6f8d4] text-[#3f6d0c]" },
  started: { label: "Not passed yet", icon: CircleDashed, look: "bg-[#fff1cc] text-[#7a5300]" },
  overdue: { label: "Overdue", icon: AlarmClock, look: "bg-[#ffe3e1] text-[#a3141d]" },
  todo: { label: "To do", icon: Circle, look: "bg-[#eef3f5] text-[#4a5a72]" },
};

export function StatusChip({ status }: { status: TaskStatus }) {
  const { label, icon: Icon, look } = STATUS[status];
  return (
    <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-extrabold", look)}>
      <Icon size={13} strokeWidth={2.8} /> {label}
    </span>
  );
}

/** A thin bar for "how much of the whole". */
export function Meter({ value, label }: { value: number; label: string }) {
  return (
    <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} className="h-2 rounded-full bg-[#e4eef0] overflow-hidden">
      <div className="h-full rounded-r-[4px] bg-[#0e8a98]" style={{ width: `${value}%` }} />
    </div>
  );
}

/** Minutes per day, as thin bars with a tooltip on each. */
export function DayBars({ days }: { days: { day: string; minutes: number }[] }) {
  const top = Math.max(...days.map((d) => d.minutes));
  if (!top) return <Empty>No practice in these {days.length} days yet.</Empty>;
  const peak = days.findIndex((d) => d.minutes === top);
  return (
    <div>
      <ol className="flex items-end gap-[2px] h-36 border-b-2 border-[#dce7ea]" aria-label="Minutes of practice per day">
        {days.map((d, i) => (
          <li key={d.day} className="flex-1 h-full">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  aria-label={`${formatDay(d.day, true)}: ${d.minutes} minutes`}
                  className="group w-full h-full flex flex-col items-center justify-end !cursor-default"
                >
                  {i === peak && <span className="text-[12px] font-extrabold text-[#15294d]">{d.minutes}m</span>}
                  <span
                    className="block w-full max-w-6 rounded-t-[4px] bg-[#0e8a98] group-hover:bg-[#0b6f7b]"
                    style={{ height: d.minutes ? `${Math.max(3, (d.minutes / top) * 84)}%` : 0 }}
                  />
                </button>
              </TooltipTrigger>
              <TooltipContent>
                {formatDay(d.day, true)}: {d.minutes} min
              </TooltipContent>
            </Tooltip>
          </li>
        ))}
      </ol>
      <div className="mt-1 flex justify-between text-[12px] font-bold text-[#5b6b85]">
        <span>{formatDay(days[0].day)}</span>
        <span>Today</span>
      </div>
    </div>
  );
}

/** One choice out of a few, shown side by side. */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
}) {
  const name = useId();
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap rounded-xl bg-[#e8f0f2] p-1 gap-1">
      {options.map((o) => (
        <label
          key={o.value}
          className={cn(
            "cursor-pointer rounded-lg px-3 py-1.5 text-[13px] font-extrabold has-focus-visible:outline-3 has-focus-visible:outline-[#15294d]",
            value === o.value ? "bg-white text-[#15294d] shadow-[0_2px_0_#c9d6dc]" : "text-[#4a5a72] hover:text-[#15294d]",
          )}
        >
          <input type="radio" name={name} className="sr-only" checked={value === o.value} onChange={() => onChange(o.value)} />
          {o.label}
        </label>
      ))}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  sub,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  sub?: string;
  children: ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#0b1730]/60 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          {...(sub ? {} : { "aria-describedby": undefined })}
          className="fixed z-50 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100vw-1.5rem)] max-w-lg max-h-[90dvh] overflow-y-auto rounded-3xl bg-white p-5 md:p-6 outline-none"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <Dialog.Title className="font-display font-extrabold text-xl leading-tight text-[#15294d]">{title}</Dialog.Title>
              {sub && <Dialog.Description className="text-[14px] font-bold text-[#5b6b85]">{sub}</Dialog.Description>}
            </div>
            <Dialog.Close aria-label="Close" className="shrink-0 w-9 h-9 rounded-full bg-[#eef3f5] text-[#15294d] grid place-items-center">
              <X size={18} />
            </Dialog.Close>
          </div>
          <div className="mt-4">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** A button that asks before doing something that can't be undone. */
export function ConfirmButton({
  children,
  title,
  detail,
  confirm,
  onConfirm,
}: {
  children: ReactNode;
  title: string;
  detail: string;
  confirm: string;
  onConfirm: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <LinkButton danger onClick={() => setOpen(true)}>
        {children}
      </LinkButton>
      <Modal open={open} onClose={() => setOpen(false)} title={title} sub={detail}>
        <div className="grid grid-cols-2 gap-3">
          <ChunkyButton color="white" className="py-3" onClick={() => setOpen(false)}>
            Cancel
          </ChunkyButton>
          <ChunkyButton
            className="py-3"
            style={{ "--btn": "#c5362d", "--btn-d": "#94231c" } as React.CSSProperties}
            onClick={() => {
              setOpen(false);
              onConfirm();
            }}
          >
            {confirm}
          </ChunkyButton>
        </div>
      </Modal>
    </>
  );
}
