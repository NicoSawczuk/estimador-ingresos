"use client";

import { useActionState, useEffect, useRef } from "react";
import { TrashIcon } from "@/components/shared/icons";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Dialog, DialogActions, DialogTitle } from "@/components/ui/Dialog";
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
      <Button
        variant="destructive"
        icon={<TrashIcon />}
        onClick={() => dialogRef.current?.showModal()}
      >
        Eliminar
      </Button>

      <Dialog ref={dialogRef} aria-labelledby={dialogTitleId}>
        <DialogTitle id={dialogTitleId}>
          Eliminar tipo de ingreso
        </DialogTitle>
        <p className="mt-2 text-sm text-muted-foreground">
          ¿Seguro que querés eliminar este tipo de ingreso?
        </p>

        <form action={formAction} className="mt-4 flex flex-col gap-4">
          <input type="hidden" name="id" value={incomeType.id} />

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
