import { z } from "zod";

const baseFields = {
  incomeId: z.string().min(1),
  categoryId: z.string().min(1, "Elegí una categoría"),
};

export const amountFieldSchema = z.coerce
  .number()
  .positive("El monto debe ser mayor a cero");

export const percentageFieldSchema = z.coerce
  .number()
  .positive("El porcentaje debe ser mayor a cero")
  .max(100, "El porcentaje no puede superar el 100%")
  .refine(
    (value) =>
      Math.abs(value * 100 - Math.round(value * 100)) < 1e-6,
    "El porcentaje admite hasta dos decimales",
  );

export const createDistributionSchema = z.discriminatedUnion("mode", [
  z.object({
    ...baseFields,
    mode: z.literal("amount"),
    amount: amountFieldSchema,
  }),
  z.object({
    ...baseFields,
    mode: z.literal("percentage"),
    percentage: percentageFieldSchema,
  }),
]);

export const updateDistributionSchema = z.discriminatedUnion("mode", [
  z.object({
    ...baseFields,
    distributionId: z.string().min(1),
    mode: z.literal("amount"),
    amount: amountFieldSchema,
  }),
  z.object({
    ...baseFields,
    distributionId: z.string().min(1),
    mode: z.literal("percentage"),
    percentage: percentageFieldSchema,
  }),
]);
