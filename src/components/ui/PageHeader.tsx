import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type PageHeaderProps = {
  title: string;
  action?: ReactNode;
  className?: string;
};

export function PageHeader({ title, action, className }: PageHeaderProps) {
  return (
    <header
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      {action}
    </header>
  );
}
