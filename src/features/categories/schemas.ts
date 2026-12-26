import { z } from "zod";
import { CATEGORY_COLORS } from "@/components/ui/CategoryDot";
import type { CategoryField } from "./types";

export const categoryFieldsSchema = z.object({
  name: z
    .string({ error: "El nombre es obligatorio" })
    .trim()
    .min(1, "El nombre es obligatorio"),
  color: z.enum(CATEGORY_COLORS, {
    error: "El color es obligatorio",
  }),
});

export const createCategorySchema = categoryFieldsSchema;

export const updateCategorySchema = categoryFieldsSchema;

export function collectCategoryFieldErrors(
  issues: { path: PropertyKey[]; message: string }[],
): Partial<Record<CategoryField, string>> {
  const fieldErrors: Partial<Record<CategoryField, string>> = {};
  for (const issue of issues) {
    const field = issue.path[0];
    if (field === "name" || field === "color") {
      fieldErrors[field] ??= issue.message;
    }
  }
  return fieldErrors;
}
