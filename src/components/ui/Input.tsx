import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

const baseClass =
  "w-full rounded-xl border px-3.5 py-2.5 text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-4";

const validClass =
  "border-border-strong bg-surface focus:border-primary focus:ring-primary/15";

const invalidClass =
  "border-danger-strong bg-danger-soft/40 focus:border-danger-strong focus:ring-danger/15";

export type InputProps = ComponentProps<"input"> & {
  invalid?: boolean;
};

export function Input({ invalid, className, ...props }: InputProps) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={cn(baseClass, invalid ? invalidClass : validClass, className)}
      {...props}
    />
  );
}
