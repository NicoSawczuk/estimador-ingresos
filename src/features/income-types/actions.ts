"use server";

import "server-only";

import { refresh } from "next/cache";
import { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/mongodb/connection";
import { createIncomeTypeSchema } from "./schemas";
import {
  INCOME_TYPES_COLLECTION,
  type CreateIncomeTypeState,
  type IncomeTypeDocument,
  type IncomeTypeField,
} from "./types";

function isIncomeTypeField(value: unknown): value is IncomeTypeField {
  return value === "title" || value === "description" || value === "currency";
}

export async function createIncomeType(
  _previousState: CreateIncomeTypeState,
  formData: FormData,
): Promise<CreateIncomeTypeState> {
  const rawTitle = formData.get("title");
  const rawDescription = formData.get("description");
  const rawCurrency = formData.get("currency");

  const validation = createIncomeTypeSchema.safeParse({
    title: typeof rawTitle === "string" ? rawTitle : "",
    description: typeof rawDescription === "string" ? rawDescription : "",
    currency: typeof rawCurrency === "string" ? rawCurrency : "",
  });

  if (!validation.success) {
    const fieldErrors: CreateIncomeTypeState["fieldErrors"] = {};
    for (const issue of validation.error.issues) {
      const field = issue.path[0];
      if (isIncomeTypeField(field)) {
        fieldErrors[field] ??= issue.message;
      }
    }
    return { status: "error", fieldErrors };
  }

  try {
    const db = await getDatabase();
    const collection = db.collection<IncomeTypeDocument>(
      INCOME_TYPES_COLLECTION,
    );
    const document: IncomeTypeDocument = {
      _id: new ObjectId(),
      ...validation.data,
      deletedAt: null,
      createdAt: new Date(),
    };
    await collection.insertOne(document);
  } catch (error: unknown) {
    console.error("Failed to create income type", error);
    return {
      status: "error",
      fieldErrors: {},
      message: "No se pudo guardar el tipo de ingreso. Intentá nuevamente.",
    };
  }

  refresh();
  return { status: "success", fieldErrors: {} };
}
