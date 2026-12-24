"use client";

import { useActionState, useCallback, useEffect, useRef, useState } from "react";
import { PlusIcon } from "@/components/shared/icons";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Dialog, DialogActions, DialogTitle } from "@/components/ui/Dialog";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { createIncomeType } from "../actions";
import { CURRENCIES, type CreateIncomeTypeState } from "../types";

const initialState: CreateIncomeTypeState = {
  status: "idle",
  fieldErrors: {},
};

export function CreateIncomeTypeModal() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [formKey, setFormKey] = useState(0);

  const closeDialog = useCallback(() => {
    dialogRef.current?.close();
  }, []);

  function openDialog() {
    setFormKey((currentKey) => currentKey + 1);
    dialogRef.current?.showModal();
  }

  return (
    <>
      <Button icon={<PlusIcon />} onClick={openDialog}>
        Cargar tipo
      </Button>

      <Dialog ref={dialogRef} aria-labelledby="new-income-type-title">
        <DialogTitle id="new-income-type-title">
          Nuevo tipo de ingreso
        </DialogTitle>

        <CreateIncomeTypeForm
          key={formKey}
          onSuccess={closeDialog}
          onCancel={closeDialog}
        />
      </Dialog>
    </>
  );
}

function CreateIncomeTypeForm({
  onSuccess,
  onCancel,
}: {
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const [state, formAction, isPending] = useActionState(
    createIncomeType,
    initialState,
  );
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [currency, setCurrency] = useState("");

  useEffect(() => {
    if (state.status === "success") {
      onSuccess();
    }
  }, [state, onSuccess]);

  return (
    <form action={formAction} className="mt-4 flex flex-col gap-4">
      <Field label="Título" htmlFor="title" error={state.fieldErrors.title}>
        <Input
          id="title"
          name="title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          invalid={Boolean(state.fieldErrors.title)}
          aria-describedby={
            state.fieldErrors.title ? "title-error" : undefined
          }
        />
      </Field>

      <Field
        label="Descripción"
        htmlFor="description"
        error={state.fieldErrors.description}
      >
        <Input
          id="description"
          name="description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          invalid={Boolean(state.fieldErrors.description)}
          aria-describedby={
            state.fieldErrors.description ? "description-error" : undefined
          }
        />
      </Field>

      <Field
        label="Moneda"
        htmlFor="currency"
        error={state.fieldErrors.currency}
      >
        <Select
          id="currency"
          name="currency"
          value={currency}
          onChange={(event) => setCurrency(event.target.value)}
          invalid={Boolean(state.fieldErrors.currency)}
          aria-describedby={
            state.fieldErrors.currency ? "currency-error" : undefined
          }
        >
          <option value="">Elegí una moneda</option>
          {CURRENCIES.map((currencyOption) => (
            <option key={currencyOption} value={currencyOption}>
              {currencyOption}
            </option>
          ))}
        </Select>
      </Field>

      {state.message && <Alert tone="danger">{state.message}</Alert>}

      <DialogActions className="mt-2">
        <Button variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Guardando..." : "Guardar"}
        </Button>
      </DialogActions>
    </form>
  );
}
