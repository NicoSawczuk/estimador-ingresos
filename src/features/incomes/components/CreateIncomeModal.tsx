"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { PlusIcon } from "@/components/shared/icons";
import { Button } from "@/components/ui/Button";
import { Dialog, DialogActions, DialogTitle } from "@/components/ui/Dialog";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { createIncome } from "../actions";
import type { CreateIncomeState } from "../types";

const initialState: CreateIncomeState = { status: "idle", fieldErrors: {} };

export function CreateIncomeModal({ incomeTypeId }: { incomeTypeId: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const frequencyRef = useRef<HTMLSelectElement>(null);
  const [state, formAction, isPending] = useActionState(
    createIncome,
    initialState,
  );
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");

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
    setAmount("");
    setDate("");
    if (frequencyRef.current) {
      frequencyRef.current.value = "";
    }
    dialogRef.current?.showModal();
  }

  return (
    <>
      <Button icon={<PlusIcon />} onClick={openDialog}>
        Cargar ingreso
      </Button>

      <Dialog
        ref={dialogRef}
        aria-labelledby="new-income-title"
      >
        <DialogTitle id="new-income-title" className="mb-5">
          Nuevo ingreso
        </DialogTitle>

        <form action={formAction} className="flex flex-col gap-4">
          <input type="hidden" name="incomeTypeId" value={incomeTypeId} />
          <Field label="Monto" htmlFor="income-amount" error={state.fieldErrors.amount}>
            <Input id="income-amount" name="amount" type="number" value={amount} onChange={(event) => setAmount(event.target.value)} />
          </Field>
          <Field label="Fecha" htmlFor="income-date" error={state.fieldErrors.date}>
            <Input id="income-date" name="date" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          </Field>
          <Field label="Frecuencia" htmlFor="income-frequency" error={state.fieldErrors.frequency}>
            <Select
              ref={frequencyRef}
              id="income-frequency"
              name="frequency"
              defaultValue=""
            >
              <option value="" disabled>
                Elegí una frecuencia
              </option>
              <option value="monthly">Mensual</option>
              <option value="weekly">Semanal</option>
              <option value="daily">Diaria</option>
              <option value="variable">Variable</option>
            </Select>
          </Field>
          <Field label="Nota" htmlFor="income-note">
            <Input id="income-note" name="note" />
          </Field>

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
