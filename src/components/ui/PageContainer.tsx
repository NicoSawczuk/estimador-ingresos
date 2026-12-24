import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

export function PageContainer({ className, ...props }: ComponentProps<"main">) {
  return (
    <main
      className={cn(
        "mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-8 sm:px-8",
        className,
      )}
      {...props}
    />
  );
}
