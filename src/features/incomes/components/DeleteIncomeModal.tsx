"use client";

import { useActionState, useEffect, useRef } from "react";
import { TrashIcon } from "@/components/shared/icons";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Dialog, DialogActions, DialogTitle } from "@/components/ui/Dialog";
import { deleteIncome } from "../actions";
import type { DeleteIncomeState, Income } from "../types";

const initialState: DeleteIncomeState = {
  status: "idle",
};

export function DeleteIncomeModal({
  income,
  incomeTypeId,
}: {
  income: Income;
  incomeTypeId: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [state, formAction, isPending] = useActionState(
    deleteIncome,
    initialState,
  );
  const dialogTitleId = `delete-income-${income.id}-heading`;

  useEffect(() => {
    if (state.status === "success") {
      dialogRef.current?.close();
    }
  }, [state]);

  return (
    <>
      <Button
        variant="destructive"
        icon={<TrashIcon />}
        onClick={() => dialogRef.current?.showModal()}
      >
        Eliminar
      </Button>

      <Dialog ref={dialogRef} aria-labelledby={dialogTitleId}>
        <DialogTitle id={dialogTitleId}>Eliminar ingreso</DialogTitle>
        <p className="mt-2 text-sm text-muted-foreground">
          ¿Seguro que querés eliminar este ingreso?
        </p>

        <form action={formAction} className="mt-4 flex flex-col gap-4">
          <input type="hidden" name="incomeId" value={income.id} />
          <input type="hidden" name="incomeTypeId" value={incomeTypeId} />

          {state.message && <Alert tone="danger">{state.message}</Alert>}

          <DialogActions>
            <Button
              variant="secondary"
              onClick={() => dialogRef.current?.close()}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="destructive"
              icon={<TrashIcon />}
              disabled={isPending}
            >
              {isPending ? "Eliminando..." : "Eliminar"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
}
