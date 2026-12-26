"use client";

import { useActionState, useEffect, useRef } from "react";
import { TrashIcon } from "@/components/shared/icons";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Dialog, DialogActions, DialogTitle } from "@/components/ui/Dialog";
import { deleteDistribution } from "../actions";
import type { DeleteDistributionState } from "../types";

const initialState: DeleteDistributionState = { status: "idle" };

export function DeleteDistributionModal({
  incomeId,
  distributionId,
}: {
  incomeId: string;
  distributionId: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [state, formAction, isPending] = useActionState(
    deleteDistribution,
    initialState,
  );
  const dialogTitleId = `delete-distribution-${distributionId}-heading`;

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
        aria-label="Quitar"
        className="px-3"
        onClick={() => dialogRef.current?.showModal()}
      />

      <Dialog ref={dialogRef} aria-labelledby={dialogTitleId}>
        <DialogTitle id={dialogTitleId}>Quitar distribución</DialogTitle>
        <p className="mt-2 text-sm text-muted-foreground">
          ¿Seguro que querés quitar esta distribución del ingreso?
        </p>

        <form action={formAction} className="mt-4 flex flex-col gap-4">
          <input type="hidden" name="incomeId" value={incomeId} />
          <input type="hidden" name="distributionId" value={distributionId} />

          {state.message && <Alert tone="danger">{state.message}</Alert>}

          <DialogActions>
            <Button
              variant="secondary"
              disabled={isPending}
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
              {isPending ? "Quitando..." : "Quitar"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
}
