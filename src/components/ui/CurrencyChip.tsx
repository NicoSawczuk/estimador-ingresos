import { cn } from "@/lib/utils/cn";

export type CurrencyChipValue = "USD" | "ARS";

export const currencyChipClass: Record<CurrencyChipValue, string> = {
  USD: "border-currency-usd/25 bg-currency-usd-soft text-currency-usd-strong",
  ARS: "border-currency-ars/25 bg-currency-ars-soft text-currency-ars-strong",
};

type CurrencyChipProps = {
  currency: CurrencyChipValue;
  className?: string;
};

export function CurrencyChip({ currency, className }: CurrencyChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-1.5 py-0.5 font-mono text-xs font-medium leading-none",
        currencyChipClass[currency],
        className,
      )}
    >
      {currency}
    </span>
  );
}
