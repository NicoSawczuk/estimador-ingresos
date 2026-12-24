import { z } from "zod";
import { CURRENCIES } from "./types";

export const currencySchema = z.enum(CURRENCIES, {
  error: "La moneda es obligatoria",
});

export const createIncomeTypeSchema = z.object({
  title: z
    .string({ error: "El título es obligatorio" })
    .trim()
    .min(1, "El título es obligatorio"),
  description: z.string().trim(),
  currency: currencySchema,
});

export const updateIncomeTypeSchema = createIncomeTypeSchema.pick({
  title: true,
  description: true,
});

export type CreateIncomeTypeInput = z.infer<typeof createIncomeTypeSchema>;
