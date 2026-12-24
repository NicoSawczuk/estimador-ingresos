import { expect, test } from "@playwright/test";
import { clearDatabase } from "./helpers";

test.beforeEach(async () => {
  await clearDatabase();
});

test("creates an income type and shows it in the list", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Cargar tipo" }).click();

  const modal = page.getByRole("dialog", { name: "Nuevo tipo de ingreso" });
  await expect(modal).toBeVisible();

  await modal.getByLabel("Título").fill("Salary");
  await modal.getByLabel("Descripción").fill("Monthly salary");
  await modal.getByLabel("Moneda").selectOption("USD");
  await modal.getByRole("button", { name: "Guardar" }).click();

  const item = page.getByRole("listitem").filter({ hasText: "Salary" });
  await expect(item).toHaveCount(1);
  await expect(item).toContainText("Monthly salary");
  await expect(item).toContainText("USD");
});

test("does not create the type and shows an error when the title is missing", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Cargar tipo" }).click();

  const modal = page.getByRole("dialog", { name: "Nuevo tipo de ingreso" });
  await modal.getByLabel("Descripción").fill("No title");
  await modal.getByLabel("Moneda").selectOption("USD");
  await modal.getByRole("button", { name: "Guardar" }).click();

  await expect(modal.getByRole("alert")).toHaveText("El título es obligatorio");
  await expect(page.getByRole("listitem")).toHaveCount(0);
});

test("does not create the type and shows an error when no currency is selected", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Cargar tipo" }).click();

  const modal = page.getByRole("dialog", { name: "Nuevo tipo de ingreso" });
  await modal.getByLabel("Título").fill("Salary");
  await modal.getByRole("button", { name: "Guardar" }).click();

  await expect(modal.getByRole("alert")).toHaveText("La moneda es obligatoria");
  await expect(modal.getByLabel("Título")).toHaveValue("Salary");
  await expect(page.getByRole("listitem")).toHaveCount(0);
});

test("opens the edit dialog with the current title and description prefilled", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Cargar tipo" }).click();
  const createModal = page.getByRole("dialog", {
    name: "Nuevo tipo de ingreso",
  });
  await createModal.getByLabel("Título").fill("Salary");
  await createModal.getByLabel("Descripción").fill("Monthly salary");
  await createModal.getByLabel("Moneda").selectOption("USD");
  await createModal.getByRole("button", { name: "Guardar" }).click();

  const item = page.getByRole("listitem").filter({ hasText: "Salary" });
  await expect(item).toHaveCount(1);
  await item.getByRole("button", { name: "Editar" }).click();

  const editModal = page.getByRole("dialog", {
    name: "Editar tipo de ingreso",
  });
  await expect(editModal).toBeVisible();
  await expect(editModal.getByLabel("Título")).toHaveValue("Salary");
  await expect(editModal.getByLabel("Descripción")).toHaveValue(
    "Monthly salary",
  );
});

test("edits the title and description of an income type and shows the updated values in the list", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Cargar tipo" }).click();
  const createModal = page.getByRole("dialog", {
    name: "Nuevo tipo de ingreso",
  });
  await createModal.getByLabel("Título").fill("Salary");
  await createModal.getByLabel("Descripción").fill("Monthly salary");
  await createModal.getByLabel("Moneda").selectOption("USD");
  await createModal.getByRole("button", { name: "Guardar" }).click();

  const item = page.getByRole("listitem").filter({ hasText: "Salary" });
  await expect(item).toHaveCount(1);
  await item.getByRole("button", { name: "Editar" }).click();

  const editModal = page.getByRole("dialog", {
    name: "Editar tipo de ingreso",
  });
  await editModal.getByLabel("Título").fill("Updated salary");
  await editModal.getByLabel("Descripción").fill("Updated description");
  await editModal.getByRole("button", { name: "Guardar" }).click();

  await expect(editModal).toBeHidden();
  const updatedItem = page.getByRole("listitem").filter({
    hasText: "Updated salary",
  });
  await expect(updatedItem).toHaveCount(1);
  await expect(updatedItem).toContainText("Updated description");
});

test("keeps the currency read-only and unchanged when editing an income type", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Cargar tipo" }).click();
  const createModal = page.getByRole("dialog", {
    name: "Nuevo tipo de ingreso",
  });
  await createModal.getByLabel("Título").fill("Salary");
  await createModal.getByLabel("Descripción").fill("Monthly salary");
  await createModal.getByLabel("Moneda").selectOption("ARS");
  await createModal.getByRole("button", { name: "Guardar" }).click();

  const item = page.getByRole("listitem").filter({ hasText: "Salary" });
  await expect(item).toHaveCount(1);
  await item.getByRole("button", { name: "Editar" }).click();

  const editModal = page.getByRole("dialog", {
    name: "Editar tipo de ingreso",
  });
  await expect(editModal.getByText("ARS")).toBeVisible();
  await expect(editModal.getByRole("combobox")).toHaveCount(0);

  await editModal.getByLabel("Título").fill("Updated salary");
  await editModal.getByRole("button", { name: "Guardar" }).click();
  await expect(editModal).toBeHidden();

  const updatedItem = page.getByRole("listitem").filter({
    hasText: "Updated salary",
  });
  await expect(updatedItem).toContainText("ARS");
});

test("shows an error and preserves entered values if the title is empty when editing", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Cargar tipo" }).click();
  const createModal = page.getByRole("dialog", {
    name: "Nuevo tipo de ingreso",
  });
  await createModal.getByLabel("Título").fill("Salary");
  await createModal.getByLabel("Descripción").fill("Monthly salary");
  await createModal.getByLabel("Moneda").selectOption("USD");
  await createModal.getByRole("button", { name: "Guardar" }).click();

  const item = page.getByRole("listitem").filter({ hasText: "Salary" });
  await expect(item).toHaveCount(1);
  await item.getByRole("button", { name: "Editar" }).click();

  const editModal = page.getByRole("dialog", {
    name: "Editar tipo de ingreso",
  });
  await editModal.getByLabel("Título").fill("");
  await editModal.getByLabel("Descripción").fill("Changed description");
  await editModal.getByRole("button", { name: "Guardar" }).click();

  await expect(editModal.getByRole("alert")).toHaveText(
    "El título es obligatorio",
  );
  await expect(editModal).toBeVisible();
  await expect(editModal.getByLabel("Título")).toHaveValue("");
  await expect(editModal.getByLabel("Descripción")).toHaveValue(
    "Changed description",
  );
  await expect(item).toContainText("Monthly salary");
});

test("opens the delete confirmation dialog for an income type", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Cargar tipo" }).click();
  const createModal = page.getByRole("dialog", {
    name: "Nuevo tipo de ingreso",
  });
  await createModal.getByLabel("Título").fill("Salary");
  await createModal.getByLabel("Moneda").selectOption("USD");
  await createModal.getByRole("button", { name: "Guardar" }).click();

  const item = page.getByRole("listitem").filter({ hasText: "Salary" });
  await expect(item).toHaveCount(1);
  await item.getByRole("button", { name: "Eliminar" }).click();

  const deleteModal = page.getByRole("dialog", {
    name: "Eliminar tipo de ingreso",
  });
  await expect(deleteModal).toBeVisible();
  await expect(deleteModal.getByRole("button", { name: "Cancelar" })).toBeVisible();
  await expect(deleteModal.getByRole("button", { name: "Eliminar" })).toBeVisible();
});

test("deletes an income type after confirmation and it stays out of the list after reload", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Cargar tipo" }).click();
  const createModal = page.getByRole("dialog", {
    name: "Nuevo tipo de ingreso",
  });
  await createModal.getByLabel("Título").fill("Salary");
  await createModal.getByLabel("Moneda").selectOption("USD");
  await createModal.getByRole("button", { name: "Guardar" }).click();

  const item = page.getByRole("listitem").filter({ hasText: "Salary" });
  await expect(item).toHaveCount(1);
  await item.getByRole("button", { name: "Eliminar" }).click();

  const deleteModal = page.getByRole("dialog", {
    name: "Eliminar tipo de ingreso",
  });
  await deleteModal.getByRole("button", { name: "Eliminar" }).click();

  await expect(deleteModal).toBeHidden();
  await expect(page.getByRole("listitem")).toHaveCount(0);

  await page.reload();
  await expect(page.getByRole("listitem")).toHaveCount(0);
});

test("keeps the income type when the deletion confirmation is cancelled", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Cargar tipo" }).click();
  const createModal = page.getByRole("dialog", {
    name: "Nuevo tipo de ingreso",
  });
  await createModal.getByLabel("Título").fill("Salary");
  await createModal.getByLabel("Moneda").selectOption("USD");
  await createModal.getByRole("button", { name: "Guardar" }).click();

  const item = page.getByRole("listitem").filter({ hasText: "Salary" });
  await expect(item).toHaveCount(1);
  await item.getByRole("button", { name: "Eliminar" }).click();

  const deleteModal = page.getByRole("dialog", {
    name: "Eliminar tipo de ingreso",
  });
  await deleteModal.getByRole("button", { name: "Cancelar" }).click();

  await expect(deleteModal).toBeHidden();
  await expect(item).toHaveCount(1);

  await page.reload();
  await expect(item).toHaveCount(1);
});
