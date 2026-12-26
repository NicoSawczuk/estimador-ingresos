"use client";

import {
  CATEGORY_COLORS,
  CategoryDot,
  type CategoryColor,
} from "@/components/ui/CategoryDot";

export function CategoryColorField({
  idPrefix,
  value,
  onChange,
  error,
}: {
  idPrefix: string;
  value: CategoryColor | "";
  onChange: (value: CategoryColor) => void;
  error?: string;
}) {
  const errorId = `${idPrefix}-color-error`;

  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="text-sm font-medium">Color</legend>
      <div className="flex flex-wrap gap-2">
        {CATEGORY_COLORS.map((color, index) => (
          <label key={color} className="relative inline-flex cursor-pointer">
            <input
              type="radio"
              name="color"
              value={color}
              checked={value === color}
              onChange={() => onChange(color)}
              aria-label={`Color ${index + 1}`}
              aria-describedby={error ? errorId : undefined}
              className="peer absolute inset-0 cursor-pointer opacity-0"
            />
            <span className="flex size-10 items-center justify-center rounded-full border border-border-strong bg-surface peer-checked:border-primary peer-checked:ring-4 peer-checked:ring-primary/15 peer-focus-visible:ring-4 peer-focus-visible:ring-primary/15">
              <CategoryDot color={color} className="size-4" />
            </span>
          </label>
        ))}
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-sm text-danger-strong">
          {error}
        </p>
      )}
    </fieldset>
  );
}
