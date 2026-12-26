export type DistributionField =
  | "categoryId"
  | "mode"
  | "amount"
  | "percentage";

export type DistributionState = {
  status: "idle" | "success" | "error";
  fieldErrors: Partial<Record<DistributionField, string>>;
  message?: string;
};

export type DeleteDistributionState = {
  status: "idle" | "success" | "error";
  message?: string;
};
