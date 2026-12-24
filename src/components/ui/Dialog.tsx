import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

export function Dialog({ className, ...props }: ComponentProps<"dialog">) {
  return (
    <dialog
      className={cn(
        "m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl border border-border bg-surface p-6 text-foreground shadow-card backdrop:bg-overlay/50",
        className,
      )}
      {...props}
    />
  );
}

export function DialogTitle({ className, ...props }: ComponentProps<"h2">) {
  return (
    <h2
      className={cn("text-xl font-semibold tracking-tight", className)}
      {...props}
    />
  );
}

export function DialogActions({ className, ...props }: ComponentProps<"div">) {
  return (
    <div className={cn("flex justify-end gap-2", className)} {...props} />
  );
}
