import type { ObjectId } from "mongodb";

export const CURRENCIES = ["USD", "ARS"] as const;

export const INCOME_TYPES_COLLECTION = "income-types";

export type Currency = (typeof CURRENCIES)[number];

export type IncomeType = {
  id: string;
  title: string;
  description: string;
  currency: Currency;
};

export type IncomeTypeDocument = {
  _id: ObjectId;
  title: string;
  description: string;
  currency: Currency;
  deletedAt: Date | null;
  createdAt: Date;
};

export type IncomeTypeField = "title" | "description" | "currency";

export type CreateIncomeTypeState = {
  status: "idle" | "success" | "error";
  fieldErrors: Partial<Record<IncomeTypeField, string>>;
  message?: string;
};

export type DeleteIncomeTypeState = {
  status: "idle" | "success" | "error";
  message?: string;
};
