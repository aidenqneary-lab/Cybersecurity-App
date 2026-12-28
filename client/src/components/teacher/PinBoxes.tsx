/** A 5-digit PIN: one real input stretched over five boxes, so paste, backspace and phone keypads just work. */
import { useId } from "react";
import { TEACHER_PIN_LENGTH } from "@/lib/classroom";
import { cn } from "@/lib/utils";

export function PinBoxes({
  value,
  onChange,
  onComplete,
  label,
  length = TEACHER_PIN_LENGTH,
  autoFocus,
  error,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  /** Called as soon as the last digit is typed. */
  onComplete?: (v: string) => void;
  label: string;
  length?: number;
  autoFocus?: boolean;
  error?: string;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-center text-[15px] font-extrabold text-[#15294d]">
        {label}
      </label>
      <div className={cn("relative mt-3 mx-auto w-fit", error && "animate-shake")}>
        <input
          id={id}
          type="password"
          inputMode="numeric"
          autoComplete="off"
          maxLength={length}
          autoFocus={autoFocus}
          disabled={disabled}
          value={value}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, "").slice(0, length);
            onChange(v);
            if (v.length === length && v !== value) onComplete?.(v);
          }}
          className="absolute inset-0 z-10 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        />
        <div aria-hidden className="flex gap-2 sm:gap-3">
          {Array.from({ length }, (_, i) => (
            <span
              key={i}
              data-next={i === Math.min(value.length, length - 1) || undefined}
              className={cn(
                "pin-box w-12 h-14 sm:w-14 sm:h-16 rounded-2xl border-2 bg-white grid place-items-center shadow-[0_4px_0_#dce7ea]",
                error ? "border-[#d23a3f]" : value.length > i ? "border-[#17b8c9]" : "border-[#dce7ea]",
                disabled && "opacity-50",
              )}
            >
              {value.length > i && <span className="w-3.5 h-3.5 rounded-full bg-[#15294d]" />}
            </span>
          ))}
        </div>
      </div>
      <p id={`${id}-error`} role="alert" className="mt-3 min-h-5 text-center text-[14px] font-extrabold text-[#b3261e]">
        {error}
      </p>
    </div>
  );
}
