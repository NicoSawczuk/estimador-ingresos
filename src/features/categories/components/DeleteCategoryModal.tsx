"use client";

import { useActionState, useEffect, useRef } from "react";
import { TrashIcon } from "@/components/shared/icons";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Dialog, DialogActions, DialogTitle } from "@/components/ui/Dialog";
import { deleteCategory } from "../actions";
import type { Category, DeleteCategoryState } from "../types";

const initialState: DeleteCategoryState = {
  status: "idle",
};

export function DeleteCategoryModal({ category }: { category: Category }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [state, formAction, isPending] = useActionState(
    deleteCategory,
    initialState,
  );
  const dialogTitleId = `delete-category-${category.id}-heading`;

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
        <DialogTitle id={dialogTitleId}>Eliminar categoría</DialogTitle>
        <p className="mt-2 text-sm text-muted-foreground">
          ¿Seguro que querés eliminar esta categoría?
        </p>

        <form action={formAction} className="mt-4 flex flex-col gap-4">
          <input type="hidden" name="id" value={category.id} />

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
