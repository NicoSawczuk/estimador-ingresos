"use client";

import { useActionState, useEffect, useRef } from "react";
import { deleteIncomeType } from "../actions";
import type { DeleteIncomeTypeState, IncomeType } from "../types";

const initialState: DeleteIncomeTypeState = {
  status: "idle",
};

export function DeleteIncomeTypeModal({
  incomeType,
}: {
  incomeType: IncomeType;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [state, formAction, isPending] = useActionState(
    deleteIncomeType,
    initialState,
  );
  const dialogTitleId = `delete-income-type-${incomeType.id}-heading`;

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
        Eliminar
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={dialogTitleId}
        className="rounded p-6 backdrop:bg-black/40"
      >
        <h2 id={dialogTitleId} className="mb-2 text-xl font-semibold">
          Eliminar tipo de ingreso
        </h2>
        <p className="mb-4 text-sm text-zinc-600">
          ¿Seguro que querés eliminar este tipo de ingreso?
        </p>

        <form action={formAction} className="flex flex-col gap-3">
          <input type="hidden" name="id" value={incomeType.id} />

          {state.message && (
            <p role="alert" className="text-sm text-red-600">
              {state.message}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="rounded border px-4 py-2"
              onClick={() => dialogRef.current?.close()}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded bg-foreground px-4 py-2 text-background disabled:opacity-50"
            >
              {isPending ? "Eliminando..." : "Eliminar"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
