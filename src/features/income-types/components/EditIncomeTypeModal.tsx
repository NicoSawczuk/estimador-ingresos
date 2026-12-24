"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { PencilIcon } from "@/components/shared/icons";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { CurrencyChip } from "@/components/ui/CurrencyChip";
import { Dialog, DialogActions, DialogTitle } from "@/components/ui/Dialog";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { updateIncomeType } from "../actions";
import type { CreateIncomeTypeState, IncomeType } from "../types";

const initialState: CreateIncomeTypeState = {
  status: "idle",
  fieldErrors: {},
};

export function EditIncomeTypeModal({
  incomeType,
}: {
  incomeType: IncomeType;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [state, formAction, isPending] = useActionState(
    updateIncomeType,
    initialState,
  );
  const [title, setTitle] = useState(incomeType.title);
  const [description, setDescription] = useState(incomeType.description);

  const dialogTitleId = `edit-income-type-${incomeType.id}-heading`;
  const titleId = `edit-income-type-${incomeType.id}-title`;
  const descriptionId = `edit-income-type-${incomeType.id}-description`;

  useEffect(() => {
    if (state.status === "success") {
      dialogRef.current?.close();
    }
  }, [state]);

  return (
    <>
      <Button
        variant="secondary"
        icon={<PencilIcon />}
        onClick={() => dialogRef.current?.showModal()}
      >
        Editar
      </Button>

      <Dialog ref={dialogRef} aria-labelledby={dialogTitleId}>
        <DialogTitle id={dialogTitleId}>Editar tipo de ingreso</DialogTitle>

        <form action={formAction} className="mt-4 flex flex-col gap-4">
          <input type="hidden" name="id" value={incomeType.id} />

          <Field label="Título" htmlFor={titleId} error={state.fieldErrors.title}>
            <Input
              id={titleId}
              name="title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              invalid={Boolean(state.fieldErrors.title)}
              aria-describedby={
                state.fieldErrors.title ? `${titleId}-error` : undefined
              }
            />
          </Field>

          <Field
            label="Descripción"
            htmlFor={descriptionId}
            error={state.fieldErrors.description}
          >
            <Input
              id={descriptionId}
              name="description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              invalid={Boolean(state.fieldErrors.description)}
              aria-describedby={
                state.fieldErrors.description
                  ? `${descriptionId}-error`
                  : undefined
              }
            />
          </Field>

          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Moneda</span>
            <CurrencyChip currency={incomeType.currency} />
          </div>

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
