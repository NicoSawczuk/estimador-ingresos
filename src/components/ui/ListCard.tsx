import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

export function ListCard({ className, ...props }: ComponentProps<"ul">) {
  return (
    <ul
      className={cn(
        "flex flex-col rounded-2xl border border-border bg-surface p-2 shadow-card",
        className,
      )}
      {...props}
    />
  );
}

type ListRowProps = ComponentProps<"li"> & {
  divided?: boolean;
};

export function ListRow({ divided = false, className, ...props }: ListRowProps) {
  return (
    <li
      className={cn(
        "rounded-xl p-4 transition-colors hover:bg-surface-muted",
        divided && "border-t border-border",
        className,
      )}
      {...props}
    />
  );
}
