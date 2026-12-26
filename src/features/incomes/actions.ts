"use server";

import "server-only";

import { refresh } from "next/cache";
import { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/mongodb/connection";
import { INCOME_TYPES_COLLECTION, type IncomeTypeDocument } from "@/features/income-types/types";
import { createIncomeSchema, updateIncomeSchema } from "./schemas";
import {
  INCOMES_COLLECTION,
  type CreateIncomeState,
  type DeleteIncomeState,
  type IncomeDocument,
  type UpdateIncomeState,
} from "./types";

export async function createIncome(
  _previousState: CreateIncomeState,
  formData: FormData,
): Promise<CreateIncomeState> {
  const validation = createIncomeSchema.safeParse({
    incomeTypeId: formData.get("incomeTypeId"),
    amount: formData.get("amount"),
    date: formData.get("date"),
    note: formData.get("note"),
    frequency: formData.get("frequency"),
  });

  if (!validation.success) {
    const fieldErrors: CreateIncomeState["fieldErrors"] = {};
    for (const issue of validation.error.issues) {
      const field = issue.path[0];
      if (field === "amount" || field === "date" || field === "frequency") {
        fieldErrors[field] ??= issue.message;
      }
    }
    return {
      status: "error",
      fieldErrors,
      frequency:
        typeof formData.get("frequency") === "string"
          ? formData.get("frequency")?.toString()
          : undefined,
    };
  }

  if (!ObjectId.isValid(validation.data.incomeTypeId)) {
    return {
      status: "error",
      fieldErrors: {},
      message: "El tipo de ingreso no existe.",
    };
  }

  try {
    const db = await getDatabase();
    const incomeType = await db
      .collection<IncomeTypeDocument>(INCOME_TYPES_COLLECTION)
      .findOne({
        _id: new ObjectId(validation.data.incomeTypeId),
        deletedAt: null,
      });

    if (!incomeType) {
      return {
        status: "error",
        fieldErrors: {},
        message: "El tipo de ingreso no existe.",
      };
    }

    const date = new Date(`${validation.data.date}T00:00:00.000Z`);
    if (Number.isNaN(date.getTime())) {
      return {
        status: "error",
        fieldErrors: { date: "La fecha no es válida" },
      };
    }

    const document: IncomeDocument = {
      _id: new ObjectId(),
      incomeTypeId: incomeType._id,
      amount: validation.data.amount,
      date,
      note: validation.data.note,
      frequency: validation.data.frequency,
      currency: incomeType.currency,
      distributions: [],
      deletedAt: null,
      createdAt: new Date(),
    };
    await db.collection<IncomeDocument>(INCOMES_COLLECTION).insertOne(document);
  } catch (error: unknown) {
    console.error("Failed to create income", error);
    return {
      status: "error",
      fieldErrors: {},
      message: "No se pudo guardar el ingreso. Intentá nuevamente.",
    };
  }

  refresh();
  return { status: "success", fieldErrors: {} };
}

export async function deleteIncome(
  _previousState: DeleteIncomeState,
  formData: FormData,
): Promise<DeleteIncomeState> {
  const rawIncomeId = formData.get("incomeId");
  const rawIncomeTypeId = formData.get("incomeTypeId");

  if (
    typeof rawIncomeId !== "string" ||
    !ObjectId.isValid(rawIncomeId) ||
    typeof rawIncomeTypeId !== "string" ||
    !ObjectId.isValid(rawIncomeTypeId)
  ) {
    return {
      status: "error",
      message: "El ingreso no existe o ya fue eliminado.",
    };
  }

  try {
    const db = await getDatabase();
    const deletedAt = new Date();
    const result = await db
      .collection<IncomeDocument>(INCOMES_COLLECTION)
      .updateOne(
        {
          _id: new ObjectId(rawIncomeId),
          incomeTypeId: new ObjectId(rawIncomeTypeId),
          deletedAt: null,
        },
        {
          $set: {
            deletedAt,
            "distributions.$[distribution].deletedAt": deletedAt,
          },
        },
        {
          arrayFilters: [{ "distribution.deletedAt": null }],
        },
      );

    if (result.matchedCount === 0) {
      return {
        status: "error",
        message: "El ingreso no existe o ya fue eliminado.",
      };
    }
  } catch (error: unknown) {
    console.error("Failed to delete income", error);
    return {
      status: "error",
      message: "No se pudo eliminar el ingreso. Intentá nuevamente.",
    };
  }

  refresh();
  return { status: "success" };
}

export async function updateIncome(
  _previousState: UpdateIncomeState,
  formData: FormData,
): Promise<UpdateIncomeState> {
  const rawIncomeId = formData.get("incomeId");
  const rawIncomeTypeId = formData.get("incomeTypeId");

  const validation = updateIncomeSchema.safeParse({
    amount: formData.get("amount"),
    date: formData.get("date"),
    frequency: formData.get("frequency"),
  });

  if (!validation.success) {
    const fieldErrors: UpdateIncomeState["fieldErrors"] = {};
    for (const issue of validation.error.issues) {
      const field = issue.path[0];
      if (field === "amount" || field === "date" || field === "frequency") {
        fieldErrors[field] ??= issue.message;
      }
    }
    return {
      status: "error",
      fieldErrors,
      frequency:
        typeof formData.get("frequency") === "string"
          ? formData.get("frequency")?.toString()
          : undefined,
    };
  }

  if (
    typeof rawIncomeId !== "string" ||
    !ObjectId.isValid(rawIncomeId) ||
    typeof rawIncomeTypeId !== "string" ||
    !ObjectId.isValid(rawIncomeTypeId)
  ) {
    return {
      status: "error",
      fieldErrors: {},
      message: "El ingreso no existe o ya fue eliminado.",
    };
  }

  const date = new Date(`${validation.data.date}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) {
    return {
      status: "error",
      fieldErrors: { date: "La fecha no es válida" },
    };
  }

  try {
    const db = await getDatabase();
    const result = await db
      .collection<IncomeDocument>(INCOMES_COLLECTION)
      .updateOne(
        {
          _id: new ObjectId(rawIncomeId),
          incomeTypeId: new ObjectId(rawIncomeTypeId),
          deletedAt: null,
          distributions: { $not: { $elemMatch: { deletedAt: null } } },
        },
        {
          $set: {
            amount: validation.data.amount,
            date,
            frequency: validation.data.frequency,
          },
        },
      );

    if (result.matchedCount === 0) {
      const income = await db
        .collection<IncomeDocument>(INCOMES_COLLECTION)
        .findOne({
          _id: new ObjectId(rawIncomeId),
          incomeTypeId: new ObjectId(rawIncomeTypeId),
          deletedAt: null,
        });

      if (income) {
        return {
          status: "error",
          fieldErrors: {},
          message: "No se puede editar un ingreso que ya tiene distribuciones.",
        };
      }

      return {
        status: "error",
        fieldErrors: {},
        message: "El ingreso no existe o ya fue eliminado.",
      };
    }
  } catch (error: unknown) {
    console.error("Failed to update income", error);
    return {
      status: "error",
      fieldErrors: {},
      message: "No se pudo guardar el ingreso. Intentá nuevamente.",
    };
  }

  refresh();
  return { status: "success", fieldErrors: {} };
}
