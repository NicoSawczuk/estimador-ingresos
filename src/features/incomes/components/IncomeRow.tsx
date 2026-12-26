"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { ListRow } from "@/components/ui/ListCard";
import type { Category } from "@/features/categories/types";
import { IncomeDistributionsPanel } from "@/features/distributions/components/IncomeDistributionsPanel";
import { formatAmount, frequencyLabel } from "../format";
import type { Income } from "../types";
import { DeleteIncomeModal } from "./DeleteIncomeModal";
import { EditIncomeModal } from "./EditIncomeModal";

export function IncomeRow({
  income,
  incomeTypeId,
  categories,
  divided,
}: {
  income: Income;
  incomeTypeId: string;
  categories: Category[];
  divided?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const panelId = `income-${income.id}-distributions`;

  return (
    <ListRow divided={divided} className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="font-mono text-sm font-medium tabular-nums">
            {formatAmount(income.amount, income.currency)}
          </p>
          {income.note && (
            <p className="truncate text-sm text-muted-foreground">
              {income.note}
            </p>
          )}
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>{income.date.split("-").reverse().join("/")}</span>
            <span aria-hidden="true">·</span>
            <span>{frequencyLabel[income.frequency]}</span>
          </div>
          <Button
            variant="ghost"
            aria-expanded={expanded}
            aria-controls={panelId}
            onClick={() => setExpanded((current) => !current)}
          >
            Distribuir
          </Button>
          {income.distributions.length === 0 && (
            <EditIncomeModal income={income} incomeTypeId={incomeTypeId} />
          )}
          <DeleteIncomeModal income={income} incomeTypeId={incomeTypeId} />
        </div>
      </div>

      {expanded && (
        <IncomeDistributionsPanel
          id={panelId}
          income={income}
          categories={categories}
        />
      )}
    </ListRow>
  );
}
