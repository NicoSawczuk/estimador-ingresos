import "server-only";

import { getDatabase } from "@/lib/mongodb/connection";
import {
  CATEGORIES_COLLECTION,
  type Category,
  type CategoryDocument,
} from "./types";

export async function listActiveCategories(): Promise<Category[]> {
  const db = await getDatabase();
  const documents = await db
    .collection<CategoryDocument>(CATEGORIES_COLLECTION)
    .find({ deletedAt: null }, { projection: { name: 1, color: 1 } })
    .sort({ createdAt: 1, _id: 1 })
    .toArray();

  return documents.map((document) => ({
    id: document._id.toString(),
    name: document.name,
    color: document.color,
  }));
}
