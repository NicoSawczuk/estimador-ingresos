"use client";

import { useActionState, useCallback, useEffect, useRef, useState } from "react";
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
      <button
        type="button"
        className="self-start rounded bg-foreground px-4 py-2 text-background"
        onClick={openDialog}
      >
        Cargar tipo
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="new-income-type-title"
        className="rounded p-6 backdrop:bg-black/40"
      >
        <h2 id="new-income-type-title" className="mb-4 text-xl font-semibold">
          Nuevo tipo de ingreso
        </h2>

        <CreateIncomeTypeForm key={formKey} onSuccess={closeDialog} />
      </dialog>
    </>
  );
}

function CreateIncomeTypeForm({ onSuccess }: { onSuccess: () => void }) {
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
    <form action={formAction} className="flex flex-col gap-3">
      <label htmlFor="title">Título</label>
      <input
        id="title"
        name="title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        aria-invalid={state.fieldErrors.title ? true : undefined}
        aria-describedby={state.fieldErrors.title ? "title-error" : undefined}
        className="rounded border px-3 py-2"
      />
      {state.fieldErrors.title && (
        <p id="title-error" role="alert" className="text-sm text-red-600">
          {state.fieldErrors.title}
        </p>
      )}

      <label htmlFor="description">Descripción</label>
      <input
        id="description"
        name="description"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        aria-invalid={state.fieldErrors.description ? true : undefined}
        aria-describedby={
          state.fieldErrors.description ? "description-error" : undefined
        }
        className="rounded border px-3 py-2"
      />
      {state.fieldErrors.description && (
        <p
          id="description-error"
          role="alert"
          className="text-sm text-red-600"
        >
          {state.fieldErrors.description}
        </p>
      )}

      <label htmlFor="currency">Moneda</label>
      <select
        id="currency"
        name="currency"
        value={currency}
        onChange={(event) => setCurrency(event.target.value)}
        aria-invalid={state.fieldErrors.currency ? true : undefined}
        aria-describedby={
          state.fieldErrors.currency ? "currency-error" : undefined
        }
        className="rounded border px-3 py-2"
      >
        <option value="" disabled>
          Elegí una moneda
        </option>
        {CURRENCIES.map((currencyOption) => (
          <option key={currencyOption} value={currencyOption}>
            {currencyOption}
          </option>
        ))}
      </select>
      {state.fieldErrors.currency && (
        <p id="currency-error" role="alert" className="text-sm text-red-600">
          {state.fieldErrors.currency}
        </p>
      )}

      {state.message && (
        <p role="alert" className="text-sm text-red-600">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="mt-2 rounded bg-foreground px-4 py-2 text-background disabled:opacity-50"
      >
        {isPending ? "Guardando..." : "Guardar"}
      </button>
    </form>
  );
}
