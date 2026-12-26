import { z } from "zod";

const distributionFields = {
  categoryId: z.string().min(1, "Elegí una categoría"),
  amount: z.coerce.number().positive("El monto debe ser mayor a cero"),
};

export const createDistributionSchema = z.object({
  incomeId: z.string().min(1),
  ...distributionFields,
});

export const updateDistributionSchema = z.object({
  incomeId: z.string().min(1),
  distributionId: z.string().min(1),
  ...distributionFields,
});
