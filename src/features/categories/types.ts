import type { ObjectId } from "mongodb";
import type { CategoryColor } from "@/components/ui/CategoryDot";

export const CATEGORIES_COLLECTION = "categories";

export type Category = {
  id: string;
  name: string;
  color: CategoryColor;
};

export type CategoryDocument = {
  _id: ObjectId;
  name: string;
  color: CategoryColor;
  deletedAt: Date | null;
  createdAt: Date;
};

export type CategoryField = "name" | "color";

export type CreateCategoryState = {
  status: "idle" | "success" | "error";
  fieldErrors: Partial<Record<CategoryField, string>>;
  message?: string;
};

export type UpdateCategoryState = CreateCategoryState;

export type DeleteCategoryState = {
  status: "idle" | "success" | "error";
  message?: string;
};
