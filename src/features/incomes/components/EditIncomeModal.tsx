"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { PencilIcon } from "@/components/shared/icons";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Dialog, DialogActions, DialogTitle } from "@/components/ui/Dialog";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { updateIncome } from "../actions";
import type { Income, UpdateIncomeState } from "../types";

const initialState: UpdateIncomeState = { status: "idle", fieldErrors: {} };

export function EditIncomeModal({
  income,
  incomeTypeId,
}: {
  income: Income;
  incomeTypeId: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const frequencyRef = useRef<HTMLSelectElement>(null);
  const [state, formAction, isPending] = useActionState(
    updateIncome,
    initialState,
  );
  const [amount, setAmount] = useState(String(income.amount));
  const [date, setDate] = useState(income.date);
  const [frequency, setFrequency] = useState<string>(income.frequency);

  const dialogTitleId = `edit-income-${income.id}-heading`;
  const amountId = `edit-income-${income.id}-amount`;
  const dateId = `edit-income-${income.id}-date`;
  const frequencyId = `edit-income-${income.id}-frequency`;

  useEffect(() => {
    if (state.status === "success") {
      dialogRef.current?.close();
    } else if (state.frequency) {
      frequencyRef.current?.setAttribute("value", state.frequency);
      if (frequencyRef.current) {
        frequencyRef.current.value = state.frequency;
      }
    }
  }, [state]);

  function openDialog() {
    setAmount(String(income.amount));
    setDate(income.date);
    setFrequency(income.frequency);
    if (frequencyRef.current) {
      frequencyRef.current.value = income.frequency;
    }
    dialogRef.current?.showModal();
  }

  return (
    <>
      <Button variant="secondary" icon={<PencilIcon />} onClick={openDialog}>
        Editar
      </Button>

      <Dialog ref={dialogRef} aria-labelledby={dialogTitleId}>
        <DialogTitle id={dialogTitleId} className="mb-4">
          Editar ingreso
        </DialogTitle>

        <form action={formAction} className="flex flex-col gap-4">
          <input type="hidden" name="incomeId" value={income.id} />
          <input type="hidden" name="incomeTypeId" value={incomeTypeId} />

          <Field
            label="Monto"
            htmlFor={amountId}
            error={state.fieldErrors.amount}
          >
            <Input
              id={amountId}
              name="amount"
              type="number"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              invalid={Boolean(state.fieldErrors.amount)}
              aria-describedby={
                state.fieldErrors.amount ? `${amountId}-error` : undefined
              }
            />
          </Field>

          <Field label="Fecha" htmlFor={dateId} error={state.fieldErrors.date}>
            <Input
              id={dateId}
              name="date"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              invalid={Boolean(state.fieldErrors.date)}
              aria-describedby={
                state.fieldErrors.date ? `${dateId}-error` : undefined
              }
            />
          </Field>

          <Field
            label="Frecuencia"
            htmlFor={frequencyId}
            error={state.fieldErrors.frequency}
          >
            <Select
              ref={frequencyRef}
              id={frequencyId}
              name="frequency"
              value={frequency}
              onChange={(event) => setFrequency(event.target.value)}
              invalid={Boolean(state.fieldErrors.frequency)}
              aria-describedby={
                state.fieldErrors.frequency
                  ? `${frequencyId}-error`
                  : undefined
              }
            >
              <option value="monthly">Mensual</option>
              <option value="weekly">Semanal</option>
              <option value="daily">Diaria</option>
              <option value="variable">Variable</option>
            </Select>
          </Field>

          {state.message && <Alert tone="danger">{state.message}</Alert>}

          <DialogActions className="mt-2">
            <Button
              variant="secondary"
              onClick={() => dialogRef.current?.close()}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Guardando..." : "Guardar"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
}
