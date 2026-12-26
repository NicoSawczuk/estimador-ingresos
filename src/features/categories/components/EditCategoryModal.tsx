"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { PencilIcon } from "@/components/shared/icons";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import type { CategoryColor } from "@/components/ui/CategoryDot";
import { Dialog, DialogActions, DialogTitle } from "@/components/ui/Dialog";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { updateCategory } from "../actions";
import type { Category, UpdateCategoryState } from "../types";
import { CategoryColorField } from "./CategoryColorField";

const initialState: UpdateCategoryState = {
  status: "idle",
  fieldErrors: {},
};

export function EditCategoryModal({ category }: { category: Category }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [state, formAction, isPending] = useActionState(
    updateCategory,
    initialState,
  );
  const [name, setName] = useState(category.name);
  const [color, setColor] = useState<CategoryColor>(category.color);

  const dialogTitleId = `edit-category-${category.id}-heading`;
  const nameId = `edit-category-${category.id}-name`;

  useEffect(() => {
    if (state.status === "success") {
      dialogRef.current?.close();
    }
  }, [state]);

  function openDialog() {
    setName(category.name);
    setColor(category.color);
    dialogRef.current?.showModal();
  }

  return (
    <>
      <Button
        variant="secondary"
        icon={<PencilIcon />}
        onClick={openDialog}
      >
        Editar
      </Button>

      <Dialog ref={dialogRef} aria-labelledby={dialogTitleId}>
        <DialogTitle id={dialogTitleId}>Editar categoría</DialogTitle>

        <form action={formAction} className="mt-4 flex flex-col gap-4">
          <input type="hidden" name="id" value={category.id} />

          <Field label="Nombre" htmlFor={nameId} error={state.fieldErrors.name}>
            <Input
              id={nameId}
              name="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              invalid={Boolean(state.fieldErrors.name)}
              aria-describedby={
                state.fieldErrors.name ? `${nameId}-error` : undefined
              }
            />
          </Field>

          <CategoryColorField
            idPrefix={`edit-category-${category.id}`}
            value={color}
            onChange={setColor}
            error={state.fieldErrors.color}
          />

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
