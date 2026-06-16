import * as React from "react";
import { cn, formatInputNumber, parseCurrencyInput } from "@/lib/utils";

export interface MoneyInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> {
  value: number;
  onChange: (value: number) => void;
  suffix?: string;
}

const MoneyInput = React.forwardRef<HTMLInputElement, MoneyInputProps>(
  ({ className, value, onChange, suffix = "₽", ...props }, ref) => {
    const [display, setDisplay] = React.useState(formatInputNumber(value));

    React.useEffect(() => {
      setDisplay(formatInputNumber(value));
    }, [value]);

    return (
      <div className="relative">
        <input
          ref={ref}
          type="text"
          inputMode="numeric"
          className={cn(
            "flex h-11 w-full rounded-xl border border-border bg-surface pl-4 pr-12 text-sm font-medium tabular-nums text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1",
            className
          )}
          value={display}
          onChange={(e) => {
            const raw = e.target.value.replace(/^\s*/, "");
            const num = parseCurrencyInput(raw);
            const digits = raw.replace(/[^\d]/g, "");
            setDisplay(digits ? ` ${digits}` : " ");
            onChange(num);
          }}
          onBlur={() => setDisplay(formatInputNumber(value))}
          {...props}
        />
        <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted">
          {suffix}
        </span>
      </div>
    );
  }
);
MoneyInput.displayName = "MoneyInput";

export { MoneyInput };
