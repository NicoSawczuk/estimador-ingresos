import type { Income } from "./types";

export const frequencyLabel: Record<Income["frequency"], string> = {
  monthly: "Mensual",
  weekly: "Semanal",
  daily: "Diaria",
  variable: "Variable",
};

export function formatPercentage(value: number) {
  const formatted = new Intl.NumberFormat("es-AR", {
    maximumFractionDigits: 2,
  }).format(value);

  return `${formatted}%`;
}

export function formatAmount(amount: number, currency: Income["currency"]) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency,
    currencyDisplay: "code",
  })
    .format(amount)
    .replace(/\u00a0/g, " ");
}
