"use client";

import { useCallback, useRef, useState } from "react";
import { PlusIcon } from "@/components/shared/icons";
import { CategoryDot } from "@/components/ui/CategoryDot";
import { Button } from "@/components/ui/Button";
import type { Category } from "@/features/categories/types";
import { formatAmount, formatPercentage } from "@/features/incomes/format";
import type { Income } from "@/features/incomes/types";
import { toCents } from "../calculate";
import { DraftDistributionRow } from "./DraftDistributionRow";
import { SavedDistributionRow } from "./SavedDistributionRow";

export function IncomeDistributionsPanel({
  id,
  income,
  categories,
}: {
  id: string;
  income: Income;
  categories: Category[];
}) {
  const nextDraftKey = useRef(0);
  const [draftKeys, setDraftKeys] = useState<number[]>([]);

  const totalCents = toCents(income.amount);
  const usedCategoryIds = Array.from(
    new Set(income.distributions.map((distribution) => distribution.categoryId)),
  );
  const availableCategories = categories.filter(
    (category) => !usedCategoryIds.includes(category.id),
  );
  const assignedCents = income.distributions.reduce(
    (sum, distribution) => sum + toCents(distribution.amount),
    0,
  );
  const unassignedCents = totalCents - assignedCents;
  const assignedPercentage =
    totalCents > 0 ? (assignedCents / totalCents) * 100 : 0;
  const unassignedPercentage =
    totalCents > 0 ? (unassignedCents / totalCents) * 100 : 0;

  function addDraft() {
    const key = nextDraftKey.current;
    nextDraftKey.current += 1;
    setDraftKeys((current) => [...current, key]);
  }

  const removeDraft = useCallback((key: number) => {
    setDraftKeys((current) => current.filter((draftKey) => draftKey !== key));
  }, []);

  return (
    <div
      id={id}
      className="flex flex-col gap-3 rounded-xl bg-surface-muted p-3"
    >
      <dl className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <div className="flex flex-col gap-0.5">
          <dt className="text-xs text-muted-foreground">Total</dt>
          <dd className="font-mono text-sm font-medium tabular-nums">
            {formatAmount(income.amount, income.currency)}
          </dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-xs text-muted-foreground">Asignado</dt>
          <dd className="font-mono text-sm font-medium tabular-nums">
            {formatAmount(assignedCents / 100, income.currency)} (
            {formatPercentage(assignedPercentage)})
          </dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <CategoryDot color="unassigned" />
            Sin asignar
          </dt>
          <dd className="font-mono text-sm font-medium tabular-nums">
            {formatAmount(unassignedCents / 100, income.currency)} (
            {formatPercentage(unassignedPercentage)})
          </dd>
        </div>
      </dl>

      {income.distributions.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Todavía no hay distribuciones para este ingreso.
        </p>
      ) : (
        <ul aria-label="Distribuciones" className="flex flex-col gap-2">
          {income.distributions.map((distribution) => (
            <SavedDistributionRow
              key={distribution.id}
              incomeId={income.id}
              currency={income.currency}
              totalCents={totalCents}
              usedCategoryIds={usedCategoryIds}
              distribution={distribution}
              categories={categories}
            />
          ))}
        </ul>
      )}

      {draftKeys.map((key) => (
        <DraftDistributionRow
          key={key}
          keyId={key}
          incomeId={income.id}
          categories={availableCategories}
          onSaved={removeDraft}
          onCancel={removeDraft}
        />
      ))}

      <div>
        <Button
          variant="secondary"
          icon={<PlusIcon />}
          aria-label="+"
          disabled={unassignedCents <= 0}
          onClick={addDraft}
        />
      </div>
    </div>
  );
}
