import { z } from "zod";
import { FREQUENCIES } from "./types";

const incomeFields = {
  amount: z.coerce.number().positive("El monto debe ser mayor a cero"),
  date: z.string().min(1, "La fecha es obligatoria"),
  frequency: z.enum(FREQUENCIES, {
    error: "La frecuencia es obligatoria",
  }),
};

export const createIncomeSchema = z.object({
  incomeTypeId: z.string().min(1),
  ...incomeFields,
  note: z.string().trim(),
});

export const updateIncomeSchema = z.object(incomeFields);

export type CreateIncomeInput = z.infer<typeof createIncomeSchema>;
