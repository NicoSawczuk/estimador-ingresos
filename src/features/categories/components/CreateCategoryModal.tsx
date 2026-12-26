"use client";

import { useActionState, useCallback, useEffect, useRef, useState } from "react";
import { PlusIcon } from "@/components/shared/icons";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import type { CategoryColor } from "@/components/ui/CategoryDot";
import { Dialog, DialogActions, DialogTitle } from "@/components/ui/Dialog";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { createCategory } from "../actions";
import type { CreateCategoryState } from "../types";
import { CategoryColorField } from "./CategoryColorField";

const initialState: CreateCategoryState = {
  status: "idle",
  fieldErrors: {},
};

export function CreateCategoryModal() {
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
        Cargar categoría
      </Button>

      <Dialog ref={dialogRef} aria-labelledby="new-category-title">
        <DialogTitle id="new-category-title">Nueva categoría</DialogTitle>

        <CreateCategoryForm
          key={formKey}
          onSuccess={closeDialog}
          onCancel={closeDialog}
        />
      </Dialog>
    </>
  );
}

function CreateCategoryForm({
  onSuccess,
  onCancel,
}: {
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const [state, formAction, isPending] = useActionState(
    createCategory,
    initialState,
  );
  const [name, setName] = useState("");
  const [color, setColor] = useState<CategoryColor | "">("");

  useEffect(() => {
    if (state.status === "success") {
      onSuccess();
    }
  }, [state, onSuccess]);

  return (
    <form action={formAction} className="mt-4 flex flex-col gap-4">
      <Field label="Nombre" htmlFor="name" error={state.fieldErrors.name}>
        <Input
          id="name"
          name="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          invalid={Boolean(state.fieldErrors.name)}
          aria-describedby={state.fieldErrors.name ? "name-error" : undefined}
        />
      </Field>

      <CategoryColorField
        idPrefix="new-category"
        value={color}
        onChange={setColor}
        error={state.fieldErrors.color}
      />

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
