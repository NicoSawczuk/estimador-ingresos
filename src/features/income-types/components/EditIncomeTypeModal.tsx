"use client";

import { useActionState, useEffect, useRef, useState } from "react";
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
      <button
        type="button"
        className="rounded border px-3 py-1.5 text-sm"
        onClick={() => dialogRef.current?.showModal()}
      >
        Editar
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={dialogTitleId}
        className="rounded p-6 backdrop:bg-black/40"
      >
        <h2 id={dialogTitleId} className="mb-4 text-xl font-semibold">
          Editar tipo de ingreso
        </h2>

        <form action={formAction} className="flex flex-col gap-3">
          <input type="hidden" name="id" value={incomeType.id} />

          <label htmlFor={titleId}>Título</label>
          <input
            id={titleId}
            name="title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            aria-invalid={state.fieldErrors.title ? true : undefined}
            aria-describedby={
              state.fieldErrors.title ? `${titleId}-error` : undefined
            }
            className="rounded border px-3 py-2"
          />
          {state.fieldErrors.title && (
            <p
              id={`${titleId}-error`}
              role="alert"
              className="text-sm text-red-600"
            >
              {state.fieldErrors.title}
            </p>
          )}

          <label htmlFor={descriptionId}>Descripción</label>
          <input
            id={descriptionId}
            name="description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className="rounded border px-3 py-2"
          />

          <p className="text-sm text-zinc-600">
            Moneda: <span className="font-medium">{incomeType.currency}</span>
          </p>

          <button
            type="submit"
            disabled={isPending}
            className="mt-2 rounded bg-foreground px-4 py-2 text-background disabled:opacity-50"
          >
            {isPending ? "Guardando..." : "Guardar"}
          </button>
        </form>
      </dialog>
    </>
  );
}
