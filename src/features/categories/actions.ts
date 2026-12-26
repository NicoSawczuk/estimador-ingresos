"use server";

import "server-only";

import { refresh } from "next/cache";
import { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/mongodb/connection";
import {
  collectCategoryFieldErrors,
  createCategorySchema,
  updateCategorySchema,
} from "./schemas";
import {
  CATEGORIES_COLLECTION,
  type CategoryDocument,
  type CreateCategoryState,
  type DeleteCategoryState,
  type UpdateCategoryState,
} from "./types";

export async function createCategory(
  _previousState: CreateCategoryState,
  formData: FormData,
): Promise<CreateCategoryState> {
  const rawName = formData.get("name");
  const rawColor = formData.get("color");

  const validation = createCategorySchema.safeParse({
    name: typeof rawName === "string" ? rawName : "",
    color: typeof rawColor === "string" ? rawColor : "",
  });

  if (!validation.success) {
    return {
      status: "error",
      fieldErrors: collectCategoryFieldErrors(validation.error.issues),
    };
  }

  try {
    const db = await getDatabase();
    const document: CategoryDocument = {
      _id: new ObjectId(),
      name: validation.data.name,
      color: validation.data.color,
      deletedAt: null,
      createdAt: new Date(),
    };
    await db
      .collection<CategoryDocument>(CATEGORIES_COLLECTION)
      .insertOne(document);
  } catch (error: unknown) {
    console.error("Failed to create category", error);
    return {
      status: "error",
      fieldErrors: {},
      message: "No se pudo guardar la categoría. Intentá nuevamente.",
    };
  }

  refresh();
  return { status: "success", fieldErrors: {} };
}

export async function deleteCategory(
  _previousState: DeleteCategoryState,
  formData: FormData,
): Promise<DeleteCategoryState> {
  const rawId = formData.get("id");

  if (typeof rawId !== "string" || !ObjectId.isValid(rawId)) {
    return {
      status: "error",
      message: "La categoría no existe o ya fue eliminada.",
    };
  }

  try {
    const db = await getDatabase();
    const result = await db
      .collection<CategoryDocument>(CATEGORIES_COLLECTION)
      .updateOne(
        { _id: new ObjectId(rawId), deletedAt: null },
        { $set: { deletedAt: new Date() } },
      );

    if (result.matchedCount === 0) {
      return {
        status: "error",
        message: "La categoría no existe o ya fue eliminada.",
      };
    }
  } catch (error: unknown) {
    console.error("Failed to delete category", error);
    return {
      status: "error",
      message: "No se pudo eliminar la categoría. Intentá nuevamente.",
    };
  }

  refresh();
  return { status: "success" };
}

export async function updateCategory(
  _previousState: UpdateCategoryState,
  formData: FormData,
): Promise<UpdateCategoryState> {
  const rawId = formData.get("id");
  const rawName = formData.get("name");
  const rawColor = formData.get("color");

  const validation = updateCategorySchema.safeParse({
    name: typeof rawName === "string" ? rawName : "",
    color: typeof rawColor === "string" ? rawColor : "",
  });

  if (!validation.success) {
    return {
      status: "error",
      fieldErrors: collectCategoryFieldErrors(validation.error.issues),
    };
  }

  if (typeof rawId !== "string" || !ObjectId.isValid(rawId)) {
    return {
      status: "error",
      fieldErrors: {},
      message: "La categoría no existe o ya fue eliminada.",
    };
  }

  try {
    const db = await getDatabase();
    const result = await db
      .collection<CategoryDocument>(CATEGORIES_COLLECTION)
      .updateOne(
        { _id: new ObjectId(rawId), deletedAt: null },
        {
          $set: {
            name: validation.data.name,
            color: validation.data.color,
          },
        },
      );

    if (result.matchedCount === 0) {
      return {
        status: "error",
        fieldErrors: {},
        message: "La categoría no existe o ya fue eliminada.",
      };
    }
  } catch (error: unknown) {
    console.error("Failed to update category", error);
    return {
      status: "error",
      fieldErrors: {},
      message: "No se pudo guardar la categoría. Intentá nuevamente.",
    };
  }

  refresh();
  return { status: "success", fieldErrors: {} };
}
