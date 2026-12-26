import type { ObjectId } from "mongodb";
import type { Currency } from "@/features/income-types/types";

export const INCOMES_COLLECTION = "incomes";
export const FREQUENCIES = ["monthly", "weekly", "daily", "variable"] as const;

export type Frequency = (typeof FREQUENCIES)[number];

export type DistributionMode = "amount" | "percentage";

export type Distribution = {
  id: string;
  categoryId: string;
  mode: DistributionMode;
  amount: number;
  percentage?: number;
};

export type DistributionDocument = {
  _id: ObjectId;
  categoryId: ObjectId;
  mode?: DistributionMode;
  amount?: number;
  percentage?: number;
  deletedAt: Date | null;
  createdAt: Date;
};

export type Income = {
  id: string;
  amount: number;
  date: string;
  note: string;
  frequency: Frequency;
  currency: Currency;
  distributions: Distribution[];
};

export type IncomeDocument = {
  _id: ObjectId;
  incomeTypeId: ObjectId;
  amount: number;
  date: Date;
  note: string;
  frequency: Frequency;
  currency: Currency;
  distributions: DistributionDocument[];
  deletedAt: Date | null;
  createdAt: Date;
};

export type IncomeField = "amount" | "date" | "frequency";

export type CreateIncomeState = {
  status: "idle" | "success" | "error";
  fieldErrors: Partial<Record<IncomeField, string>>;
  message?: string;
  frequency?: string;
};

export type UpdateIncomeState = {
  status: "idle" | "success" | "error";
  fieldErrors: Partial<Record<IncomeField, string>>;
  message?: string;
  frequency?: string;
};

export type DeleteIncomeState = {
  status: "idle" | "success" | "error";
  message?: string;
};
