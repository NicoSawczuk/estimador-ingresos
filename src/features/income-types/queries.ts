import "server-only";

import { getDatabase } from "@/lib/mongodb/connection";
import {
  INCOME_TYPES_COLLECTION,
  type IncomeType,
  type IncomeTypeDocument,
} from "./types";

export async function listActiveIncomeTypes(): Promise<IncomeType[]> {
  const db = await getDatabase();
  const collection = db.collection<IncomeTypeDocument>(
    INCOME_TYPES_COLLECTION,
  );

  const documents = await collection
    .find(
      { deletedAt: null },
      { projection: { title: 1, description: 1, currency: 1 } },
    )
    .sort({ createdAt: 1, _id: 1 })
    .toArray();

  return documents.map((document) => ({
    id: document._id.toString(),
    title: document.title,
    description: document.description ?? "",
    currency: document.currency,
  }));
}
