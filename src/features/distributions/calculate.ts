import type { DistributionDocument } from "@/features/incomes/types";

export function toCents(amount: number): number {
  return Math.round(amount * 100);
}

export function percentageAmountCents(
  totalCents: number,
  percentage: number,
): number {
  const percentageHundredths = Math.round(percentage * 100);
  return Math.floor((totalCents * percentageHundredths) / 10000);
}

export function distributionAmountCents(
  totalCents: number,
  distribution: Pick<
    DistributionDocument,
    "mode" | "amount" | "percentage"
  >,
): number {
  if (distribution.mode === "percentage") {
    return percentageAmountCents(
      totalCents,
      distribution.percentage ?? 0,
    );
  }

  return toCents(distribution.amount ?? 0);
}

export function distributionPercentage(
  totalCents: number,
  distribution: Pick<
    DistributionDocument,
    "mode" | "amount" | "percentage"
  >,
): number {
  if (distribution.mode === "percentage") {
    return distribution.percentage ?? 0;
  }

  if (totalCents <= 0) {
    return 0;
  }

  return (distributionAmountCents(totalCents, distribution) / totalCents) * 100;
}
