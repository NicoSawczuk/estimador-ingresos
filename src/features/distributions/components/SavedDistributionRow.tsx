"use client";

import { useCallback, useActionState, useEffect, useRef, useState } from "react";
import { PencilIcon } from "@/components/shared/icons";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { CategoryDot } from "@/components/ui/CategoryDot";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import type { Category } from "@/features/categories/types";
import { formatAmount } from "@/features/incomes/format";
import type { Distribution, Income } from "@/features/incomes/types";
import { updateDistribution } from "../actions";
import type { DistributionState } from "../types";
import { DeleteDistributionModal } from "./DeleteDistributionModal";

const initialState: DistributionState = { status: "idle", fieldErrors: {} };

export function SavedDistributionRow({
  incomeId,
  currency,
  distribution,
  categories,
}: {
  incomeId: string;
  currency: Income["currency"];
  distribution: Distribution;
  categories: Category[];
}) {
  const [editing, setEditing] = useState(false);
  const stopEditing = useCallback(() => setEditing(false), []);
  const category = categories.find(
    (candidate) => candidate.id === distribution.categoryId,
  );

  return (
    <li className="rounded-xl border border-border bg-surface px-3 py-2">
      {editing ? (
        <EditDistributionForm
          incomeId={incomeId}
          distribution={distribution}
          categories={categories}
          onDone={stopEditing}
          onCancel={stopEditing}
        />
      ) : (
        <div className="flex items-center justify-between gap-3">
          <span className="flex min-w-0 items-center gap-2">
            <CategoryDot color={category?.color ?? "unassigned"} />
            <span className="truncate text-sm font-medium">
              {category?.name ?? "Categoría no disponible"}
            </span>
          </span>
          <span className="flex shrink-0 items-center gap-2">
            <span className="font-mono text-sm tabular-nums">
              {formatAmount(distribution.amount, currency)}
            </span>
            <Button
              variant="secondary"
              icon={<PencilIcon />}
              aria-label="Editar"
              className="px-3"
              onClick={() => setEditing(true)}
            />
            <DeleteDistributionModal
              incomeId={incomeId}
              distributionId={distribution.id}
            />
          </span>
        </div>
      )}
    </li>
  );
}

function EditDistributionForm({
  incomeId,
  distribution,
  categories,
  onDone,
  onCancel,
}: {
  incomeId: string;
  distribution: Distribution;
  categories: Category[];
  onDone: () => void;
  onCancel: () => void;
}) {
  const [state, formAction, isPending] = useActionState(
    updateDistribution,
    initialState,
  );
  const categoryRef = useRef<HTMLSelectElement>(null);
  const amountRef = useRef<HTMLInputElement>(null);
  const [categoryId, setCategoryId] = useState(distribution.categoryId);
  const [amount, setAmount] = useState(String(distribution.amount));

  useEffect(() => {
    if (state.status === "success") {
      onDone();
    } else if (state.status === "error") {
      if (categoryRef.current) {
        categoryRef.current.value = categoryId;
      }
      if (amountRef.current) {
        amountRef.current.value = amount;
      }
    }
  }, [state, categoryId, amount, onDone]);

  const categoryFieldId = `distribution-${distribution.id}-category`;
  const amountFieldId = `distribution-${distribution.id}-amount`;

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <input type="hidden" name="incomeId" value={incomeId} />
      <input type="hidden" name="distributionId" value={distribution.id} />
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
        <Field
          label="Categoría"
          htmlFor={categoryFieldId}
          error={state.fieldErrors.categoryId}
          className="sm:flex-1"
        >
          <Select
            ref={categoryRef}
            id={categoryFieldId}
            name="categoryId"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            invalid={Boolean(state.fieldErrors.categoryId)}
            aria-describedby={
              state.fieldErrors.categoryId
                ? `${categoryFieldId}-error`
                : undefined
            }
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
        </Field>

        <Field
          label="Monto"
          htmlFor={amountFieldId}
          error={state.fieldErrors.amount}
          className="sm:w-44"
        >
          <Input
            ref={amountRef}
            id={amountFieldId}
            name="amount"
            type="number"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            invalid={Boolean(state.fieldErrors.amount)}
            aria-describedby={
              state.fieldErrors.amount ? `${amountFieldId}-error` : undefined
            }
          />
        </Field>
      </div>

      {state.message && <Alert tone="danger">{state.message}</Alert>}

      <div className="flex items-center gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Guardando..." : "Guardar"}
        </Button>
        <Button variant="secondary" disabled={isPending} onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
