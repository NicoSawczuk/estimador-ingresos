import "server-only";

import { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/mongodb/connection";
import {
  distributionAmountCents,
  toCents,
} from "@/features/distributions/calculate";
import {
  INCOMES_COLLECTION,
  type DistributionMode,
  type Income,
  type IncomeDocument,
} from "./types";

export async function listActiveIncomesByTypeId(
  incomeTypeId: string,
): Promise<Income[]> {
  if (!ObjectId.isValid(incomeTypeId)) {
    return [];
  }

  const db = await getDatabase();
  const documents = await db
    .collection<IncomeDocument>(INCOMES_COLLECTION)
    .find({
      incomeTypeId: new ObjectId(incomeTypeId),
      deletedAt: null,
    })
    .sort({ date: -1, createdAt: -1, _id: -1 })
    .toArray();

  return documents.map((document) => {
    const totalCents = toCents(document.amount);

    return {
      id: document._id.toString(),
      amount: document.amount,
      date: document.date.toISOString().slice(0, 10),
      note: document.note ?? "",
      frequency: document.frequency,
      currency: document.currency,
      distributions: (document.distributions ?? [])
        .filter((distribution) => distribution.deletedAt === null)
        .map((distribution) => {
          const mode: DistributionMode =
            distribution.mode === "percentage" ? "percentage" : "amount";

          return {
            id: distribution._id.toString(),
            categoryId: distribution.categoryId.toString(),
            mode,
            amount:
              distributionAmountCents(totalCents, distribution) / 100,
            ...(mode === "percentage"
              ? { percentage: distribution.percentage ?? 0 }
              : {}),
          };
        }),
    };
  });
}
