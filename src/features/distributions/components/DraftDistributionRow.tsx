"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import type { Category } from "@/features/categories/types";
import { createDistribution } from "../actions";
import type { DistributionState } from "../types";

const initialState: DistributionState = { status: "idle", fieldErrors: {} };

export function DraftDistributionRow({
  keyId,
  incomeId,
  categories,
  onSaved,
  onCancel,
}: {
  keyId: number;
  incomeId: string;
  categories: Category[];
  onSaved: (keyId: number) => void;
  onCancel: (keyId: number) => void;
}) {
  const [state, formAction, isPending] = useActionState(
    createDistribution,
    initialState,
  );
  const modeRef = useRef<HTMLSelectElement>(null);
  const categoryRef = useRef<HTMLSelectElement>(null);
  const amountRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<"amount" | "percentage">("amount");
  const [categoryId, setCategoryId] = useState("");
  const [amount, setAmount] = useState("");

  useEffect(() => {
    if (state.status === "success") {
      onSaved(keyId);
    } else if (state.status === "error") {
      if (modeRef.current) {
        modeRef.current.value = mode;
      }
      if (categoryRef.current) {
        categoryRef.current.value = categoryId;
      }
      if (amountRef.current) {
        amountRef.current.value = amount;
      }
    }
  }, [state, keyId, mode, categoryId, amount, onSaved]);

  const modeFieldId = `distribution-${keyId}-mode`;
  const categoryFieldId = `distribution-${keyId}-category`;
  const amountFieldId = `distribution-${keyId}-amount`;
  const valueError =
    mode === "amount" ? state.fieldErrors.amount : state.fieldErrors.percentage;

  return (
    <form
      action={formAction}
      className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-3"
    >
      <input type="hidden" name="incomeId" value={incomeId} />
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
            <option value="">Elegí una categoría</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
        </Field>

        <Field
          label="Modo"
          htmlFor={modeFieldId}
          error={state.fieldErrors.mode}
          className="sm:w-36"
        >
          <Select
            ref={modeRef}
            id={modeFieldId}
            name="mode"
            value={mode}
            onChange={(event) =>
              setMode(event.target.value as "amount" | "percentage")
            }
            invalid={Boolean(state.fieldErrors.mode)}
            aria-describedby={
              state.fieldErrors.mode ? `${modeFieldId}-error` : undefined
            }
          >
            <option value="amount">Monto</option>
            <option value="percentage">Porcentaje</option>
          </Select>
        </Field>

        <Field
          label={mode === "amount" ? "Monto" : "Porcentaje"}
          htmlFor={amountFieldId}
          error={valueError}
          className="sm:w-44"
        >
          <Input
            ref={amountRef}
            id={amountFieldId}
            name={mode === "amount" ? "amount" : "percentage"}
            type="number"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            invalid={Boolean(valueError)}
            aria-describedby={
              valueError ? `${amountFieldId}-error` : undefined
            }
          />
        </Field>
      </div>

      {state.message && <Alert tone="danger">{state.message}</Alert>}

      <div className="flex items-center gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Guardando..." : "Guardar"}
        </Button>
        <Button
          variant="secondary"
          disabled={isPending}
          onClick={() => onCancel(keyId)}
        >
          Cancelar
        </Button>
      </div>
    </form>
  );
}
