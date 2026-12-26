import { cn } from "@/lib/utils/cn";

export const CATEGORY_COLORS = [
  "cat-1",
  "cat-2",
  "cat-3",
  "cat-4",
  "cat-5",
  "cat-6",
  "cat-7",
  "cat-8",
] as const;

export type CategoryColor = (typeof CATEGORY_COLORS)[number];
export type CategoryDotColor = CategoryColor | "unassigned";

const dotColorClass: Record<CategoryDotColor, string> = {
  "cat-1": "bg-cat-1",
  "cat-2": "bg-cat-2",
  "cat-3": "bg-cat-3",
  "cat-4": "bg-cat-4",
  "cat-5": "bg-cat-5",
  "cat-6": "bg-cat-6",
  "cat-7": "bg-cat-7",
  "cat-8": "bg-cat-8",
  unassigned: "bg-unassigned",
};

export function CategoryDot({
  color,
  className,
}: {
  color: CategoryDotColor;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-block size-2 shrink-0 rounded-full",
        dotColorClass[color],
        className,
      )}
    />
  );
}
