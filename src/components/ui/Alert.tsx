import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type AlertTone = "success" | "warning" | "danger";

const toneClass: Record<AlertTone, { wrapper: string; dot: string }> = {
  success: { wrapper: "bg-success-soft text-success-strong", dot: "bg-success" },
  warning: { wrapper: "bg-warning-soft text-warning-strong", dot: "bg-warning" },
  danger: { wrapper: "bg-danger-soft text-danger-strong", dot: "bg-danger" },
};

type AlertProps = {
  tone: AlertTone;
  className?: string;
  children: ReactNode;
};

export function Alert({ tone, className, children }: AlertProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-3 rounded-xl px-4 py-3 text-sm",
        toneClass[tone].wrapper,
        className,
      )}
    >
      <span
        className={cn(
          "mt-1.5 size-2 shrink-0 rounded-full",
          toneClass[tone].dot,
        )}
      />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
