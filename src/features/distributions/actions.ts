"use server";

import "server-only";

import { refresh } from "next/cache";
import { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/mongodb/connection";
import {
  CATEGORIES_COLLECTION,
  type CategoryDocument,
} from "@/features/categories/types";
import {
  INCOMES_COLLECTION,
  type DistributionDocument,
  type IncomeDocument,
} from "@/features/incomes/types";
import { createDistributionSchema, updateDistributionSchema } from "./schemas";
import type {
  DeleteDistributionState,
  DistributionState,
} from "./types";

export async function createDistribution(
  _previousState: DistributionState,
  formData: FormData,
): Promise<DistributionState> {
  const validation = createDistributionSchema.safeParse({
    incomeId: formData.get("incomeId"),
    categoryId: formData.get("categoryId"),
    amount: formData.get("amount"),
  });

  if (!validation.success) {
    const fieldErrors: DistributionState["fieldErrors"] = {};
    for (const issue of validation.error.issues) {
      const field = issue.path[0];
      if (field === "categoryId" || field === "amount") {
        fieldErrors[field] ??= issue.message;
      }
    }
    return { status: "error", fieldErrors };
  }

  if (!ObjectId.isValid(validation.data.incomeId)) {
    return {
      status: "error",
      fieldErrors: {},
      message: "El ingreso no existe o ya fue eliminado.",
    };
  }

  if (!ObjectId.isValid(validation.data.categoryId)) {
    return {
      status: "error",
      fieldErrors: { categoryId: "La categoría no existe." },
    };
  }

  try {
    const db = await getDatabase();
    const income = await db
      .collection<IncomeDocument>(INCOMES_COLLECTION)
      .findOne({
        _id: new ObjectId(validation.data.incomeId),
        deletedAt: null,
      });

    if (!income) {
      return {
        status: "error",
        fieldErrors: {},
        message: "El ingreso no existe o ya fue eliminado.",
      };
    }

    const category = await db
      .collection<CategoryDocument>(CATEGORIES_COLLECTION)
      .findOne({
        _id: new ObjectId(validation.data.categoryId),
        deletedAt: null,
      });

    if (!category) {
      return {
        status: "error",
        fieldErrors: { categoryId: "La categoría no existe." },
      };
    }

    const assigned = (income.distributions ?? [])
      .filter((distribution) => distribution.deletedAt === null)
      .reduce((sum, distribution) => sum + distribution.amount, 0);
    const unassigned = income.amount - assigned;

    if (validation.data.amount > unassigned) {
      return {
        status: "error",
        fieldErrors: { amount: "El monto no puede superar lo sin asignar." },
      };
    }

    const distribution: DistributionDocument = {
      _id: new ObjectId(),
      categoryId: category._id,
      amount: validation.data.amount,
      deletedAt: null,
      createdAt: new Date(),
    };

    const result = await db
      .collection<IncomeDocument>(INCOMES_COLLECTION)
      .updateOne(
        { _id: income._id, deletedAt: null },
        { $push: { distributions: distribution } },
      );

    if (result.matchedCount === 0) {
      return {
        status: "error",
        fieldErrors: {},
        message: "El ingreso no existe o ya fue eliminado.",
      };
    }
  } catch (error: unknown) {
    console.error("Failed to create distribution", error);
    return {
      status: "error",
      fieldErrors: {},
      message: "No se pudo guardar la distribución. Intentá nuevamente.",
    };
  }

  refresh();
  return { status: "success", fieldErrors: {} };
}

export async function updateDistribution(
  _previousState: DistributionState,
  formData: FormData,
): Promise<DistributionState> {
  const validation = updateDistributionSchema.safeParse({
    incomeId: formData.get("incomeId"),
    distributionId: formData.get("distributionId"),
    categoryId: formData.get("categoryId"),
    amount: formData.get("amount"),
  });

  if (!validation.success) {
    const fieldErrors: DistributionState["fieldErrors"] = {};
    for (const issue of validation.error.issues) {
      const field = issue.path[0];
      if (field === "categoryId" || field === "amount") {
        fieldErrors[field] ??= issue.message;
      }
    }
    return { status: "error", fieldErrors };
  }

  if (
    !ObjectId.isValid(validation.data.incomeId) ||
    !ObjectId.isValid(validation.data.distributionId)
  ) {
    return {
      status: "error",
      fieldErrors: {},
      message: "La distribución no existe o ya fue eliminada.",
    };
  }

  if (!ObjectId.isValid(validation.data.categoryId)) {
    return {
      status: "error",
      fieldErrors: { categoryId: "La categoría no existe." },
    };
  }

  try {
    const db = await getDatabase();
    const income = await db
      .collection<IncomeDocument>(INCOMES_COLLECTION)
      .findOne({
        _id: new ObjectId(validation.data.incomeId),
        deletedAt: null,
      });

    if (!income) {
      return {
        status: "error",
        fieldErrors: {},
        message: "El ingreso no existe o ya fue eliminado.",
      };
    }

    const target = (income.distributions ?? []).find(
      (distribution) =>
        distribution._id.toString() === validation.data.distributionId &&
        distribution.deletedAt === null,
    );

    if (!target) {
      return {
        status: "error",
        fieldErrors: {},
        message: "La distribución no existe o ya fue eliminada.",
      };
    }

    const category = await db
      .collection<CategoryDocument>(CATEGORIES_COLLECTION)
      .findOne({
        _id: new ObjectId(validation.data.categoryId),
        deletedAt: null,
      });

    if (!category) {
      return {
        status: "error",
        fieldErrors: { categoryId: "La categoría no existe." },
      };
    }

    const assignedOthers = (income.distributions ?? [])
      .filter(
        (distribution) =>
          distribution.deletedAt === null &&
          distribution._id.toString() !== validation.data.distributionId,
      )
      .reduce((sum, distribution) => sum + distribution.amount, 0);
    const unassigned = income.amount - assignedOthers;

    if (validation.data.amount > unassigned) {
      return {
        status: "error",
        fieldErrors: { amount: "El monto no puede superar lo sin asignar." },
      };
    }

    const result = await db
      .collection<IncomeDocument>(INCOMES_COLLECTION)
      .updateOne(
        {
          _id: income._id,
          deletedAt: null,
          distributions: {
            $elemMatch: { _id: target._id, deletedAt: null },
          },
        },
        {
          $set: {
            "distributions.$[distribution].categoryId": category._id,
            "distributions.$[distribution].amount": validation.data.amount,
          },
        },
        {
          arrayFilters: [
            {
              "distribution._id": target._id,
              "distribution.deletedAt": null,
            },
          ],
        },
      );

    if (result.matchedCount === 0) {
      return {
        status: "error",
        fieldErrors: {},
        message: "La distribución no existe o ya fue eliminada.",
      };
    }
  } catch (error: unknown) {
    console.error("Failed to update distribution", error);
    return {
      status: "error",
      fieldErrors: {},
      message: "No se pudo guardar la distribución. Intentá nuevamente.",
    };
  }

  refresh();
  return { status: "success", fieldErrors: {} };
}

export async function deleteDistribution(
  _previousState: DeleteDistributionState,
  formData: FormData,
): Promise<DeleteDistributionState> {
  const rawIncomeId = formData.get("incomeId");
  const rawDistributionId = formData.get("distributionId");

  if (
    typeof rawIncomeId !== "string" ||
    !ObjectId.isValid(rawIncomeId) ||
    typeof rawDistributionId !== "string" ||
    !ObjectId.isValid(rawDistributionId)
  ) {
    return {
      status: "error",
      message: "La distribución no existe o ya fue eliminada.",
    };
  }

  try {
    const db = await getDatabase();
    const incomeId = new ObjectId(rawIncomeId);
    const distributionId = new ObjectId(rawDistributionId);
    const income = await db
      .collection<IncomeDocument>(INCOMES_COLLECTION)
      .findOne({ _id: incomeId, deletedAt: null });

    if (!income) {
      return {
        status: "error",
        message: "El ingreso no existe o ya fue eliminado.",
      };
    }

    const target = (income.distributions ?? []).find(
      (distribution) =>
        distribution._id.equals(distributionId) &&
        distribution.deletedAt === null,
    );

    if (!target) {
      return {
        status: "error",
        message: "La distribución no existe o ya fue eliminada.",
      };
    }

    const deletedAt = new Date();
    const result = await db
      .collection<IncomeDocument>(INCOMES_COLLECTION)
      .updateOne(
        {
          _id: incomeId,
          deletedAt: null,
          distributions: {
            $elemMatch: { _id: distributionId, deletedAt: null },
          },
        },
        {
          $set: {
            "distributions.$[distribution].deletedAt": deletedAt,
          },
        },
        {
          arrayFilters: [
            { "distribution._id": distributionId, "distribution.deletedAt": null },
          ],
        },
      );

    if (result.matchedCount === 0) {
      return {
        status: "error",
        message: "La distribución no existe o ya fue eliminada.",
      };
    }
  } catch (error: unknown) {
    console.error("Failed to delete distribution", error);
    return {
      status: "error",
      message: "No se pudo quitar la distribución. Intentá nuevamente.",
    };
  }

  refresh();
  return { status: "success" };
}
