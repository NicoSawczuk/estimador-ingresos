import { expect, test } from "@playwright/test";
import { MongoClient } from "mongodb";
import { E2E_DATABASE_NAME, E2E_DATABASE_URI } from "./constants";
import { clearDatabase } from "./helpers";

test.beforeEach(async () => {
  await clearDatabase();
});

test("opens the selected income type page and shows its title and inherited currency", async ({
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

  await page.getByRole("link", { name: "Salary" }).click();

  await expect(page).toHaveURL(/\/income-types\/[^/]+$/);
  await expect(
    page.getByRole("heading", { name: "Salary" }),
  ).toBeVisible();
  await expect(page.getByRole("main").getByText("USD", { exact: true })).toBeVisible();
});

test("opens the new income form inside the selected income type page", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Cargar tipo" }).click();
  const createTypeModal = page.getByRole("dialog", {
    name: "Nuevo tipo de ingreso",
  });
  await createTypeModal.getByLabel("Título").fill("Salary");
  await createTypeModal.getByLabel("Moneda").selectOption("USD");
  await createTypeModal.getByRole("button", { name: "Guardar" }).click();

  await page.getByRole("link", { name: "Salary" }).click();
  await page.getByRole("button", { name: "Cargar ingreso" }).click();

  const incomeModal = page.getByRole("dialog", {
    name: "Nuevo ingreso",
  });
  await expect(incomeModal).toBeVisible();
  await expect(incomeModal.getByLabel("Monto")).toBeVisible();
  await expect(incomeModal.getByLabel("Fecha")).toBeVisible();
  await expect(incomeModal.getByLabel("Frecuencia")).toBeVisible();
});

test("creates an income inside the selected type with its inherited currency", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Cargar tipo" }).click();
  const createTypeModal = page.getByRole("dialog", {
    name: "Nuevo tipo de ingreso",
  });
  await createTypeModal.getByLabel("Título").fill("Salary");
  await createTypeModal.getByLabel("Moneda").selectOption("ARS");
  await createTypeModal.getByRole("button", { name: "Guardar" }).click();

  await page.getByRole("link", { name: "Salary" }).click();
  await page.getByRole("button", { name: "Cargar ingreso" }).click();
  const incomeModal = page.getByRole("dialog", {
    name: "Nuevo ingreso",
  });
  await incomeModal.getByLabel("Monto").fill("150000");
  await incomeModal.getByLabel("Fecha").fill("2026-12-24");
  await incomeModal.getByLabel("Frecuencia").selectOption("monthly");
  await incomeModal.getByRole("button", { name: "Guardar" }).click();

  await expect(incomeModal).toBeHidden();
  const income = page
    .getByRole("listitem")
    .filter({ hasText: "ARS 150.000,00" });
  await expect(income).toHaveCount(1);
  await expect(income).toContainText("Mensual");
});

test("shows validation errors and preserves entered values when creating an income with invalid data", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Cargar tipo" }).click();
  const createTypeModal = page.getByRole("dialog", {
    name: "Nuevo tipo de ingreso",
  });
  await createTypeModal.getByLabel("Título").fill("Salary");
  await createTypeModal.getByLabel("Moneda").selectOption("USD");
  await createTypeModal.getByRole("button", { name: "Guardar" }).click();

  await page.getByRole("link", { name: "Salary" }).click();
  await page.getByRole("button", { name: "Cargar ingreso" }).click();
  const incomeModal = page.getByRole("dialog", {
    name: "Nuevo ingreso",
  });
  await incomeModal.getByLabel("Monto").fill("0");
  await incomeModal.getByLabel("Fecha").fill("2026-12-24");
  await incomeModal.getByLabel("Frecuencia").selectOption("weekly");
  await incomeModal.getByRole("button", { name: "Guardar" }).click();

  await expect(incomeModal.getByRole("alert")).toHaveText(
    "El monto debe ser mayor a cero",
  );
  await expect(incomeModal).toBeVisible();
  await expect(incomeModal.getByLabel("Monto")).toHaveValue("0");
  await expect(incomeModal.getByLabel("Fecha")).toHaveValue("2026-12-24");
  await expect(incomeModal.getByLabel("Frecuencia")).toHaveValue("weekly");
  await expect(page.getByRole("listitem")).toHaveCount(0);
});

test("shows the accumulated total for all active incomes in the selected type", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Cargar tipo" }).click();
  const createTypeModal = page.getByRole("dialog", {
    name: "Nuevo tipo de ingreso",
  });
  await createTypeModal.getByLabel("Título").fill("Salary");
  await createTypeModal.getByLabel("Moneda").selectOption("ARS");
  await createTypeModal.getByRole("button", { name: "Guardar" }).click();

  await page.getByRole("link", { name: "Salary" }).click();

  for (const amount of ["150000", "275000"]) {
    await page.getByRole("button", { name: "Cargar ingreso" }).click();
    const incomeModal = page.getByRole("dialog", { name: "Nuevo ingreso" });
    await incomeModal.getByLabel("Monto").fill(amount);
    await incomeModal.getByLabel("Fecha").fill("2026-12-24");
    await incomeModal.getByLabel("Frecuencia").selectOption("monthly");
    await incomeModal.getByRole("button", { name: "Guardar" }).click();
    await expect(incomeModal).toBeHidden();
  }

  await expect(page.getByText("Total acumulado")).toBeVisible();
  await expect(
    page.getByText("ARS 425.000,00", { exact: true }),
  ).toBeVisible();
});

test("creates an income with an optional note and shows the note in the income list", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Cargar tipo" }).click();
  const createTypeModal = page.getByRole("dialog", {
    name: "Nuevo tipo de ingreso",
  });
  await createTypeModal.getByLabel("Título").fill("Salary");
  await createTypeModal.getByLabel("Moneda").selectOption("USD");
  await createTypeModal.getByRole("button", { name: "Guardar" }).click();

  await page.getByRole("link", { name: "Salary" }).click();
  await page.getByRole("button", { name: "Cargar ingreso" }).click();
  const incomeModal = page.getByRole("dialog", { name: "Nuevo ingreso" });
  await incomeModal.getByLabel("Monto").fill("1250");
  await incomeModal.getByLabel("Fecha").fill("2026-12-24");
  await incomeModal.getByLabel("Frecuencia").selectOption("monthly");
  await incomeModal.getByLabel("Nota").fill("Bonus de fin de año");
  await incomeModal.getByRole("button", { name: "Guardar" }).click();

  const income = page.getByRole("listitem").filter({
    hasText: "Bonus de fin de año",
  });
  await expect(income).toHaveCount(1);
});

test("shows each income date and formats amounts according to the inherited currency", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Cargar tipo" }).click();
  const createTypeModal = page.getByRole("dialog", {
    name: "Nuevo tipo de ingreso",
  });
  await createTypeModal.getByLabel("Título").fill("Consulting");
  await createTypeModal.getByLabel("Moneda").selectOption("USD");
  await createTypeModal.getByRole("button", { name: "Guardar" }).click();

  await page.getByRole("link", { name: "Consulting" }).click();
  await page.getByRole("button", { name: "Cargar ingreso" }).click();
  const incomeModal = page.getByRole("dialog", { name: "Nuevo ingreso" });
  await incomeModal.getByLabel("Monto").fill("1250");
  await incomeModal.getByLabel("Fecha").fill("2026-12-24");
  await incomeModal.getByLabel("Frecuencia").selectOption("weekly");
  await incomeModal.getByRole("button", { name: "Guardar" }).click();

  const income = page.getByRole("listitem").first();
  await expect(income).toContainText("USD 1.250,00");
  await expect(income).toContainText("24/12/2026");
  await expect(income).toContainText("Semanal");
});

test("supports daily and variable income frequencies", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Cargar tipo" }).click();
  const createTypeModal = page.getByRole("dialog", {
    name: "Nuevo tipo de ingreso",
  });
  await createTypeModal.getByLabel("Título").fill("Salary");
  await createTypeModal.getByLabel("Moneda").selectOption("USD");
  await createTypeModal.getByRole("button", { name: "Guardar" }).click();

  await page.getByRole("link", { name: "Salary" }).click();

  for (const { value, label, amount } of [
    { value: "daily", label: "Diaria", amount: "10" },
    { value: "variable", label: "Variable", amount: "20" },
  ]) {
    await page.getByRole("button", { name: "Cargar ingreso" }).click();
    const incomeModal = page.getByRole("dialog", { name: "Nuevo ingreso" });
    await incomeModal.getByLabel("Monto").fill(amount);
    await incomeModal.getByLabel("Fecha").fill("2026-12-24");
    await incomeModal.getByLabel("Frecuencia").selectOption(value);
    await incomeModal.getByRole("button", { name: "Guardar" }).click();

    await expect(incomeModal).toBeHidden();
    const income = page
      .getByRole("listitem")
      .filter({ hasText: `USD ${amount},00` });
    await expect(income).toContainText(label);
  }
});

test("opens the edit income dialog with the current values prefilled", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Cargar tipo" }).click();
  const createTypeModal = page.getByRole("dialog", {
    name: "Nuevo tipo de ingreso",
  });
  await createTypeModal.getByLabel("Título").fill("Salary");
  await createTypeModal.getByLabel("Moneda").selectOption("USD");
  await createTypeModal.getByRole("button", { name: "Guardar" }).click();

  await page.getByRole("link", { name: "Salary" }).click();
  await page.getByRole("button", { name: "Cargar ingreso" }).click();
  const createIncomeModal = page.getByRole("dialog", {
    name: "Nuevo ingreso",
  });
  await createIncomeModal.getByLabel("Monto").fill("1250");
  await createIncomeModal.getByLabel("Fecha").fill("2026-12-24");
  await createIncomeModal.getByLabel("Frecuencia").selectOption("weekly");
  await createIncomeModal.getByRole("button", { name: "Guardar" }).click();
  await expect(createIncomeModal).toBeHidden();

  const income = page
    .getByRole("listitem")
    .filter({ hasText: "USD 1.250,00" });
  await income.getByRole("button", { name: "Editar" }).click();

  const editModal = page.getByRole("dialog", { name: "Editar ingreso" });
  await expect(editModal).toBeVisible();
  await expect(editModal.getByLabel("Monto")).toHaveValue("1250");
  await expect(editModal.getByLabel("Fecha")).toHaveValue("2026-12-24");
  await expect(editModal.getByLabel("Frecuencia")).toHaveValue("weekly");
});

test("edits an income and updates the list, note and accumulated total", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Cargar tipo" }).click();
  const createTypeModal = page.getByRole("dialog", {
    name: "Nuevo tipo de ingreso",
  });
  await createTypeModal.getByLabel("Título").fill("Salary");
  await createTypeModal.getByLabel("Moneda").selectOption("ARS");
  await createTypeModal.getByRole("button", { name: "Guardar" }).click();

  await page.getByRole("link", { name: "Salary" }).click();

  for (const income of [
    {
      amount: "150000",
      date: "2026-12-24",
      frequency: "monthly",
      note: "Ajuste",
    },
    {
      amount: "50000",
      date: "2026-12-20",
      frequency: "weekly",
      note: "",
    },
  ]) {
    await page.getByRole("button", { name: "Cargar ingreso" }).click();
    const createIncomeModal = page.getByRole("dialog", {
      name: "Nuevo ingreso",
    });
    await createIncomeModal.getByLabel("Monto").fill(income.amount);
    await createIncomeModal.getByLabel("Fecha").fill(income.date);
    await createIncomeModal
      .getByLabel("Frecuencia")
      .selectOption(income.frequency);
    if (income.note) {
      await createIncomeModal.getByLabel("Nota").fill(income.note);
    }
    await createIncomeModal.getByRole("button", { name: "Guardar" }).click();
    await expect(createIncomeModal).toBeHidden();
  }

  await expect(
    page.getByText("ARS 200.000,00", { exact: true }),
  ).toBeVisible();

  const income = page
    .getByRole("listitem")
    .filter({ hasText: "ARS 150.000,00" });
  await income.getByRole("button", { name: "Editar" }).click();

  const editModal = page.getByRole("dialog", { name: "Editar ingreso" });
  await editModal.getByLabel("Monto").fill("200000");
  await editModal.getByLabel("Fecha").fill("2026-12-31");
  await editModal.getByLabel("Frecuencia").selectOption("daily");
  await editModal.getByRole("button", { name: "Guardar" }).click();
  await expect(editModal).toBeHidden();

  const updatedIncome = page
    .getByRole("listitem")
    .filter({ hasText: "ARS 200.000,00" });
  await expect(updatedIncome).toContainText("31/12/2026");
  await expect(updatedIncome).toContainText("Diaria");
  await expect(updatedIncome).toContainText("Ajuste");
  await expect(
    page.getByText("ARS 250.000,00", { exact: true }),
  ).toBeVisible();
});

test("keeps currency and income type read-only when editing an income", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Cargar tipo" }).click();
  const createTypeModal = page.getByRole("dialog", {
    name: "Nuevo tipo de ingreso",
  });
  await createTypeModal.getByLabel("Título").fill("Salary");
  await createTypeModal.getByLabel("Moneda").selectOption("USD");
  await createTypeModal.getByRole("button", { name: "Guardar" }).click();

  await page.getByRole("link", { name: "Salary" }).click();
  await page.getByRole("button", { name: "Cargar ingreso" }).click();
  const createIncomeModal = page.getByRole("dialog", {
    name: "Nuevo ingreso",
  });
  await createIncomeModal.getByLabel("Monto").fill("1250");
  await createIncomeModal.getByLabel("Fecha").fill("2026-12-24");
  await createIncomeModal.getByLabel("Frecuencia").selectOption("monthly");
  await createIncomeModal.getByRole("button", { name: "Guardar" }).click();
  await expect(createIncomeModal).toBeHidden();

  const income = page
    .getByRole("listitem")
    .filter({ hasText: "USD 1.250,00" });
  await income.getByRole("button", { name: "Editar" }).click();

  const editModal = page.getByRole("dialog", { name: "Editar ingreso" });
  await expect(editModal.getByLabel("Moneda")).toHaveCount(0);
  await expect(editModal.getByLabel("Tipo de ingreso")).toHaveCount(0);
  await expect(editModal.getByRole("combobox")).toHaveCount(1);

  await editModal.getByLabel("Monto").fill("1300");
  await editModal.getByRole("button", { name: "Guardar" }).click();
  await expect(editModal).toBeHidden();

  const updatedIncome = page
    .getByRole("listitem")
    .filter({ hasText: "USD 1.300,00" });
  await expect(updatedIncome).toHaveCount(1);
  await expect(updatedIncome).not.toContainText("ARS");
  await expect(
    page.getByRole("main").getByText("USD", { exact: true }),
  ).toBeVisible();
});

test("shows validation errors and preserves values when editing an income with invalid data", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Cargar tipo" }).click();
  const createTypeModal = page.getByRole("dialog", {
    name: "Nuevo tipo de ingreso",
  });
  await createTypeModal.getByLabel("Título").fill("Salary");
  await createTypeModal.getByLabel("Moneda").selectOption("USD");
  await createTypeModal.getByRole("button", { name: "Guardar" }).click();

  await page.getByRole("link", { name: "Salary" }).click();
  await page.getByRole("button", { name: "Cargar ingreso" }).click();
  const createIncomeModal = page.getByRole("dialog", {
    name: "Nuevo ingreso",
  });
  await createIncomeModal.getByLabel("Monto").fill("1250");
  await createIncomeModal.getByLabel("Fecha").fill("2026-12-24");
  await createIncomeModal.getByLabel("Frecuencia").selectOption("monthly");
  await createIncomeModal.getByRole("button", { name: "Guardar" }).click();
  await expect(createIncomeModal).toBeHidden();

  const income = page
    .getByRole("listitem")
    .filter({ hasText: "USD 1.250,00" });
  await income.getByRole("button", { name: "Editar" }).click();

  const editModal = page.getByRole("dialog", { name: "Editar ingreso" });
  await editModal.getByLabel("Monto").fill("0");
  await editModal.getByLabel("Fecha").fill("2026-12-31");
  await editModal.getByLabel("Frecuencia").selectOption("variable");
  await editModal.getByRole("button", { name: "Guardar" }).click();

  await expect(editModal.getByRole("alert")).toHaveText(
    "El monto debe ser mayor a cero",
  );
  await expect(editModal).toBeVisible();
  await expect(editModal.getByLabel("Monto")).toHaveValue("0");
  await expect(editModal.getByLabel("Fecha")).toHaveValue("2026-12-31");
  await expect(editModal.getByLabel("Frecuencia")).toHaveValue("variable");
  await expect(page.getByRole("listitem")).toHaveCount(1);
  await expect(
    page.getByRole("listitem").filter({ hasText: "USD 1.250,00" }),
  ).toContainText("Mensual");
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

test("opens the delete confirmation dialog for an income", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Cargar tipo" }).click();
  const createTypeModal = page.getByRole("dialog", {
    name: "Nuevo tipo de ingreso",
  });
  await createTypeModal.getByLabel("Título").fill("Salary");
  await createTypeModal.getByLabel("Moneda").selectOption("USD");
  await createTypeModal.getByRole("button", { name: "Guardar" }).click();

  await page.getByRole("link", { name: "Salary" }).click();
  await page.getByRole("button", { name: "Cargar ingreso" }).click();
  const createIncomeModal = page.getByRole("dialog", {
    name: "Nuevo ingreso",
  });
  await createIncomeModal.getByLabel("Monto").fill("1250");
  await createIncomeModal.getByLabel("Fecha").fill("2026-12-24");
  await createIncomeModal.getByLabel("Frecuencia").selectOption("monthly");
  await createIncomeModal.getByRole("button", { name: "Guardar" }).click();
  await expect(createIncomeModal).toBeHidden();

  const income = page
    .getByRole("listitem")
    .filter({ hasText: "USD 1.250,00" });
  await expect(income).toHaveCount(1);
  await income.getByRole("button", { name: "Eliminar" }).click();

  const deleteModal = page.getByRole("dialog", {
    name: "Eliminar ingreso",
  });
  await expect(deleteModal).toBeVisible();
  await expect(
    deleteModal.getByRole("button", { name: "Cancelar" }),
  ).toBeVisible();
  await expect(
    deleteModal.getByRole("button", { name: "Eliminar" }),
  ).toBeVisible();
});

test("soft-deletes the income for the selected type, removes it from the list and total, and keeps the document with deletedAt", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Cargar tipo" }).click();
  const createTypeModal = page.getByRole("dialog", {
    name: "Nuevo tipo de ingreso",
  });
  await createTypeModal.getByLabel("Título").fill("Salary");
  await createTypeModal.getByLabel("Moneda").selectOption("ARS");
  await createTypeModal.getByRole("button", { name: "Guardar" }).click();

  await page.getByRole("link", { name: "Salary" }).click();

  for (const income of [
    { amount: "150000", note: "A borrar" },
    { amount: "50000", note: "" },
    { amount: "25000", note: "" },
  ]) {
    await page.getByRole("button", { name: "Cargar ingreso" }).click();
    const createIncomeModal = page.getByRole("dialog", {
      name: "Nuevo ingreso",
    });
    await createIncomeModal.getByLabel("Monto").fill(income.amount);
    await createIncomeModal.getByLabel("Fecha").fill("2026-12-24");
    await createIncomeModal
      .getByLabel("Frecuencia")
      .selectOption("monthly");
    if (income.note) {
      await createIncomeModal.getByLabel("Nota").fill(income.note);
    }
    await createIncomeModal.getByRole("button", { name: "Guardar" }).click();
    await expect(createIncomeModal).toBeHidden();
  }

  await expect(
    page.getByText("ARS 225.000,00", { exact: true }),
  ).toBeVisible();

  const income = page
    .getByRole("listitem")
    .filter({ hasText: "ARS 150.000,00" });
  await income.getByRole("button", { name: "Eliminar" }).click();

  const deleteModal = page.getByRole("dialog", {
    name: "Eliminar ingreso",
  });
  await deleteModal.getByRole("button", { name: "Eliminar" }).click();

  await expect(deleteModal).toBeHidden();
  await expect(
    page.getByRole("listitem").filter({ hasText: "ARS 150.000,00" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("listitem").filter({ hasText: "ARS 50.000,00" }),
  ).toHaveCount(1);
  await expect(
    page.getByRole("listitem").filter({ hasText: "ARS 25.000,00" }),
  ).toHaveCount(1);
  await expect(
    page.getByText("ARS 75.000,00", { exact: true }),
  ).toBeVisible();

  await page.reload();
  await expect(
    page.getByRole("listitem").filter({ hasText: "ARS 150.000,00" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("listitem").filter({ hasText: "ARS 50.000,00" }),
  ).toHaveCount(1);
  await expect(
    page.getByText("ARS 75.000,00", { exact: true }),
  ).toBeVisible();

  const client = new MongoClient(E2E_DATABASE_URI);
  await client.connect();
  try {
    const docs = await client
      .db(E2E_DATABASE_NAME)
      .collection("incomes")
      .find({})
      .toArray();
    expect(docs).toHaveLength(3);

    const deleted = docs.find((doc) => doc.amount === 150000);
    expect(deleted).toBeTruthy();
    expect(deleted?.note).toBe("A borrar");
    expect(deleted?.currency).toBe("ARS");
    expect(deleted?.deletedAt).toBeInstanceOf(Date);

    const active = docs.find((doc) => doc.amount === 50000);
    expect(active).toBeTruthy();
    expect(active?.deletedAt).toBeNull();
  } finally {
    await client.close();
  }
});

test("keeps the income visible and unchanged when the deletion confirmation is cancelled", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Cargar tipo" }).click();
  const createTypeModal = page.getByRole("dialog", {
    name: "Nuevo tipo de ingreso",
  });
  await createTypeModal.getByLabel("Título").fill("Salary");
  await createTypeModal.getByLabel("Moneda").selectOption("ARS");
  await createTypeModal.getByRole("button", { name: "Guardar" }).click();

  await page.getByRole("link", { name: "Salary" }).click();
  await page.getByRole("button", { name: "Cargar ingreso" }).click();
  const createIncomeModal = page.getByRole("dialog", {
    name: "Nuevo ingreso",
  });
  await createIncomeModal.getByLabel("Monto").fill("150000");
  await createIncomeModal.getByLabel("Fecha").fill("2026-12-24");
  await createIncomeModal.getByLabel("Frecuencia").selectOption("weekly");
  await createIncomeModal.getByLabel("Nota").fill("No borrar");
  await createIncomeModal.getByRole("button", { name: "Guardar" }).click();
  await expect(createIncomeModal).toBeHidden();

  const income = page
    .getByRole("listitem")
    .filter({ hasText: "ARS 150.000,00" });
  await expect(income).toHaveCount(1);
  await income.getByRole("button", { name: "Eliminar" }).click();

  const deleteModal = page.getByRole("dialog", {
    name: "Eliminar ingreso",
  });
  await deleteModal.getByRole("button", { name: "Cancelar" }).click();

  await expect(deleteModal).toBeHidden();
  await expect(income).toHaveCount(1);
  await expect(income).toContainText("ARS 150.000,00");
  await expect(income).toContainText("24/12/2026");
  await expect(income).toContainText("Semanal");
  await expect(income).toContainText("No borrar");
  await expect(
    page.getByText("ARS 150.000,00", { exact: true }).first(),
  ).toBeVisible();

  await page.reload();
  await expect(income).toHaveCount(1);
  await expect(income).toContainText("ARS 150.000,00");
  await expect(income).toContainText("No borrar");

  const client = new MongoClient(E2E_DATABASE_URI);
  await client.connect();
  try {
    const docs = await client
      .db(E2E_DATABASE_NAME)
      .collection("incomes")
      .find({})
      .toArray();
    expect(docs).toHaveLength(1);
    expect(docs[0].deletedAt).toBeNull();
  } finally {
    await client.close();
  }
});

test("does not delete an income that belongs to another income type", async ({
  page,
}) => {
  await page.goto("/");

  const createType = async (title: string) => {
    await page.getByRole("button", { name: "Cargar tipo" }).click();
    const createTypeModal = page.getByRole("dialog", {
      name: "Nuevo tipo de ingreso",
    });
    await createTypeModal.getByLabel("Título").fill(title);
    await createTypeModal.getByLabel("Moneda").selectOption("ARS");
    await createTypeModal.getByRole("button", { name: "Guardar" }).click();
    await expect(createTypeModal).toBeHidden();
  };

  const createIncome = async (title: string, amount: string) => {
    await page.getByRole("link", { name: title }).click();
    await page.getByRole("button", { name: "Cargar ingreso" }).click();
    const createIncomeModal = page.getByRole("dialog", {
      name: "Nuevo ingreso",
    });
    await createIncomeModal.getByLabel("Monto").fill(amount);
    await createIncomeModal.getByLabel("Fecha").fill("2026-12-24");
    await createIncomeModal
      .getByLabel("Frecuencia")
      .selectOption("monthly");
    await createIncomeModal.getByRole("button", { name: "Guardar" }).click();
    await expect(createIncomeModal).toBeHidden();
  };

  await createType("Salary");
  await createIncome("Salary", "150000");
  await page.goto("/");
  await createType("Freelance");
  await createIncome("Freelance", "50000");

  const client = new MongoClient(E2E_DATABASE_URI);
  await client.connect();
  let salaryIncomeId: string;
  try {
    const docs = await client
      .db(E2E_DATABASE_NAME)
      .collection("incomes")
      .find({})
      .toArray();
    const salaryIncome = docs.find((doc) => doc.amount === 150000);
    expect(salaryIncome).toBeTruthy();
    salaryIncomeId = salaryIncome!._id.toString();
  } finally {
    await client.close();
  }

  const income = page
    .getByRole("listitem")
    .filter({ hasText: "ARS 50.000,00" });
  await income.getByRole("button", { name: "Eliminar" }).click();

  const deleteModal = page.getByRole("dialog", {
    name: "Eliminar ingreso",
  });
  await deleteModal.evaluate((dialog, value) => {
    const input = dialog.querySelector<HTMLInputElement>(
      'input[name="incomeId"]',
    );
    if (input) {
      input.value = value;
    }
  }, salaryIncomeId);
  await deleteModal.getByRole("button", { name: "Eliminar" }).click();

  await expect(deleteModal).toBeVisible();
  await expect(deleteModal.getByRole("alert")).toContainText(
    "El ingreso no existe o ya fue eliminado.",
  );

  const verifyClient = new MongoClient(E2E_DATABASE_URI);
  await verifyClient.connect();
  try {
    const docs = await verifyClient
      .db(E2E_DATABASE_NAME)
      .collection("incomes")
      .find({})
      .toArray();
    expect(docs).toHaveLength(2);
    for (const doc of docs) {
      expect(doc.deletedAt).toBeNull();
    }
  } finally {
    await verifyClient.close();
  }

  await page.reload();
  await expect(income).toHaveCount(1);
  await page.goto("/");
  await page.getByRole("link", { name: "Salary" }).click();
  await expect(
    page.getByRole("listitem").filter({ hasText: "ARS 150.000,00" }),
  ).toHaveCount(1);
});
