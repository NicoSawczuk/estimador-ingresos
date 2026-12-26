import { z } from "zod";
import { FREQUENCIES } from "./types";

export const createIncomeSchema = z.object({
  incomeTypeId: z.string().min(1),
  amount: z.coerce.number().positive("El monto debe ser mayor a cero"),
  date: z.string().min(1, "La fecha es obligatoria"),
  note: z.string().trim(),
  frequency: z.enum(FREQUENCIES, {
    error: "La frecuencia es obligatoria",
  }),
});

export type CreateIncomeInput = z.infer<typeof createIncomeSchema>;
