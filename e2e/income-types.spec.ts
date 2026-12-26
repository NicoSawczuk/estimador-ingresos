import { expect, test } from "@playwright/test";
import { MongoClient, ObjectId } from "mongodb";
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

test("wraps the income listing in a single active Ingresos tab", async ({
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

  await expect(page.getByRole("tablist")).toBeVisible();
  const tab = page.getByRole("tab", { name: "Ingresos" });
  await expect(tab).toHaveCount(1);
  await expect(tab).toHaveAttribute("aria-selected", "true");

  const panel = page.getByRole("tabpanel");
  await expect(panel).toBeVisible();
  await expect(panel.getByRole("listitem")).toHaveCount(1);
  await expect(panel.getByRole("listitem")).toContainText("USD 1.250,00");
});

test("expands an income row with the distribution summary and empty message", async ({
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
  await createIncomeModal.getByLabel("Frecuencia").selectOption("monthly");
  await createIncomeModal.getByRole("button", { name: "Guardar" }).click();
  await expect(createIncomeModal).toBeHidden();

  const income = page
    .getByRole("listitem")
    .filter({ hasText: "ARS 150.000,00" });
  const toggle = income.getByRole("button", { name: "Distribuir" });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(
    income.getByText("Todavía no hay distribuciones para este ingreso."),
  ).toHaveCount(0);

  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");

  const summary = income.locator("dl");
  await expect(summary.locator("div").filter({ hasText: "Total" })).toContainText(
    "ARS 150.000,00",
  );
  await expect(
    summary.locator("div").filter({ hasText: "Asignado" }),
  ).toContainText("ARS 0,00");
  await expect(
    summary.locator("div").filter({ hasText: "Sin asignar" }),
  ).toContainText("ARS 150.000,00");
  await expect(
    income.getByText("Todavía no hay distribuciones para este ingreso."),
  ).toBeVisible();
});

test("adds a new distribution item row with category and amount without saving when selecting +", async ({
  page,
}) => {
  const client = new MongoClient(E2E_DATABASE_URI);
  await client.connect();
  try {
    await client
      .db(E2E_DATABASE_NAME)
      .collection("categories")
      .insertMany([
        {
          name: "Alimentación",
          color: "cat-1",
          deletedAt: null,
          createdAt: new Date("2026-12-20T10:00:00.000Z"),
        },
        {
          name: "Transporte",
          color: "cat-2",
          deletedAt: null,
          createdAt: new Date("2026-12-21T10:00:00.000Z"),
        },
      ]);
  } finally {
    await client.close();
  }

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
  await createIncomeModal.getByLabel("Frecuencia").selectOption("monthly");
  await createIncomeModal.getByRole("button", { name: "Guardar" }).click();
  await expect(createIncomeModal).toBeHidden();

  const income = page
    .getByRole("listitem")
    .filter({ hasText: "ARS 150.000,00" });
  await income.getByRole("button", { name: "Distribuir" }).click();
  await income.getByRole("button", { name: "+" }).click();

  const categorySelect = income.getByLabel("Categoría");
  await expect(categorySelect).toBeVisible();
  await expect(categorySelect).toHaveValue("");
  await expect(categorySelect.locator("option")).toHaveText([
    "Elegí una categoría",
    "Alimentación",
    "Transporte",
  ]);
  const amountInput = income.getByRole("spinbutton", { name: "Monto" });
  await expect(amountInput).toBeVisible();
  await expect(amountInput).toHaveValue("");

  const summary = income.locator("dl");
  await expect(
    summary.locator("div").filter({ hasText: "Asignado" }),
  ).toContainText("ARS 0,00");
  await expect(
    summary.locator("div").filter({ hasText: "Sin asignar" }),
  ).toContainText("ARS 150.000,00");

  const verifyClient = new MongoClient(E2E_DATABASE_URI);
  await verifyClient.connect();
  try {
    const doc = await verifyClient
      .db(E2E_DATABASE_NAME)
      .collection("incomes")
      .findOne({ amount: 150000 });
    expect(doc).toBeTruthy();
    expect(doc?.distributions ?? []).toHaveLength(0);
  } finally {
    await verifyClient.close();
  }
});

test("saves a distribution and decreases the Sin asignar amount", async ({
  page,
}) => {
  const client = new MongoClient(E2E_DATABASE_URI);
  let foodId: string;
  await client.connect();
  try {
    const result = await client
      .db(E2E_DATABASE_NAME)
      .collection("categories")
      .insertMany([
        {
          name: "Alimentación",
          color: "cat-1",
          deletedAt: null,
          createdAt: new Date("2026-12-20T10:00:00.000Z"),
        },
        {
          name: "Transporte",
          color: "cat-2",
          deletedAt: null,
          createdAt: new Date("2026-12-21T10:00:00.000Z"),
        },
      ]);
    foodId = result.insertedIds[0].toString();
  } finally {
    await client.close();
  }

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
  await createIncomeModal.getByLabel("Frecuencia").selectOption("monthly");
  await createIncomeModal.getByRole("button", { name: "Guardar" }).click();
  await expect(createIncomeModal).toBeHidden();

  const income = page
    .getByRole("listitem")
    .filter({ hasText: "ARS 150.000,00" });
  await income.getByRole("button", { name: "Distribuir" }).click();
  await income.getByRole("button", { name: "+" }).click();
  await income.getByLabel("Categoría").selectOption({ label: "Alimentación" });
  await income.getByRole("spinbutton", { name: "Monto" }).fill("50000");
  await income.getByRole("button", { name: "Guardar" }).click();

  await expect(income.getByLabel("Categoría")).toHaveCount(0);
  await expect(
    income.getByText("Todavía no hay distribuciones para este ingreso."),
  ).toHaveCount(0);

  const savedList = income.getByRole("list", { name: "Distribuciones" });
  await expect(savedList.getByRole("listitem")).toHaveCount(1);
  await expect(savedList.getByRole("listitem")).toContainText("Alimentación");
  await expect(savedList.getByRole("listitem")).toContainText("ARS 50.000,00");

  const summary = income.locator("dl");
  await expect(
    summary.locator("div").filter({ hasText: "Asignado" }),
  ).toContainText("ARS 50.000,00");
  await expect(
    summary.locator("div").filter({ hasText: "Sin asignar" }),
  ).toContainText("ARS 100.000,00");

  const verifyClient = new MongoClient(E2E_DATABASE_URI);
  await verifyClient.connect();
  try {
    const doc = await verifyClient
      .db(E2E_DATABASE_NAME)
      .collection("incomes")
      .findOne({ amount: 150000 });
    expect(doc).toBeTruthy();
    expect(doc?.distributions).toHaveLength(1);
    expect(doc?.distributions[0]).toMatchObject({ amount: 50000, deletedAt: null });
    expect(doc?.distributions[0].categoryId.toString()).toBe(foodId);
  } finally {
    await verifyClient.close();
  }
});

test("shows an error and saves nothing when the amount is zero, negative or greater than the remaining", async ({
  page,
}) => {
  const client = new MongoClient(E2E_DATABASE_URI);
  await client.connect();
  try {
    await client
      .db(E2E_DATABASE_NAME)
      .collection("categories")
      .insertMany([
        {
          name: "Alimentación",
          color: "cat-1",
          deletedAt: null,
          createdAt: new Date("2026-12-20T10:00:00.000Z"),
        },
        {
          name: "Transporte",
          color: "cat-2",
          deletedAt: null,
          createdAt: new Date("2026-12-21T10:00:00.000Z"),
        },
      ]);
  } finally {
    await client.close();
  }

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
  await createIncomeModal.getByLabel("Frecuencia").selectOption("monthly");
  await createIncomeModal.getByRole("button", { name: "Guardar" }).click();
  await expect(createIncomeModal).toBeHidden();

  const income = page
    .getByRole("listitem")
    .filter({ hasText: "ARS 150.000,00" });
  await income.getByRole("button", { name: "Distribuir" }).click();
  await income.getByRole("button", { name: "+" }).click();
  await income.getByLabel("Categoría").selectOption({ label: "Alimentación" });

  const amountInput = income.getByRole("spinbutton", { name: "Monto" });
  const saveButton = income.getByRole("button", { name: "Guardar" });
  const summary = income.locator("dl");

  await amountInput.fill("0");
  await saveButton.click();
  await expect(income.getByRole("alert")).toHaveText(
    "El monto debe ser mayor a cero",
  );

  await amountInput.fill("-100");
  await saveButton.click();
  await expect(income.getByRole("alert")).toHaveText(
    "El monto debe ser mayor a cero",
  );

  await amountInput.fill("150000.01");
  await saveButton.click();
  await expect(income.getByRole("alert")).toHaveText(
    "El monto no puede superar lo sin asignar.",
  );

  await expect(income.getByLabel("Categoría")).toBeVisible();
  await expect(
    income.getByRole("list", { name: "Distribuciones" }),
  ).toHaveCount(0);
  await expect(
    summary.locator("div").filter({ hasText: "Asignado" }),
  ).toContainText("ARS 0,00");
  await expect(
    summary.locator("div").filter({ hasText: "Sin asignar" }),
  ).toContainText("ARS 150.000,00");

  const verifyClient = new MongoClient(E2E_DATABASE_URI);
  await verifyClient.connect();
  try {
    const doc = await verifyClient
      .db(E2E_DATABASE_NAME)
      .collection("incomes")
      .findOne({ amount: 150000 });
    expect(doc).toBeTruthy();
    expect(doc?.distributions ?? []).toHaveLength(0);
  } finally {
    await verifyClient.close();
  }
});

test("updates a saved distribution's category and amount and recalculates Sin asignar", async ({
  page,
}) => {
  const client = new MongoClient(E2E_DATABASE_URI);
  let transportId: string;
  await client.connect();
  try {
    const result = await client
      .db(E2E_DATABASE_NAME)
      .collection("categories")
      .insertMany([
        {
          name: "Alimentación",
          color: "cat-1",
          deletedAt: null,
          createdAt: new Date("2026-12-20T10:00:00.000Z"),
        },
        {
          name: "Transporte",
          color: "cat-2",
          deletedAt: null,
          createdAt: new Date("2026-12-21T10:00:00.000Z"),
        },
      ]);
    transportId = result.insertedIds[1].toString();
  } finally {
    await client.close();
  }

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
  await createIncomeModal.getByLabel("Frecuencia").selectOption("monthly");
  await createIncomeModal.getByRole("button", { name: "Guardar" }).click();
  await expect(createIncomeModal).toBeHidden();

  const income = page
    .getByRole("listitem")
    .filter({ hasText: "ARS 150.000,00" });
  await income.getByRole("button", { name: "Distribuir" }).click();
  await income.getByRole("button", { name: "+" }).click();
  await income.getByLabel("Categoría").selectOption({ label: "Alimentación" });
  await income.getByRole("spinbutton", { name: "Monto" }).fill("50000");
  await income.getByRole("button", { name: "Guardar" }).click();

  const savedList = income.getByRole("list", { name: "Distribuciones" });
  const savedRow = savedList.getByRole("listitem");
  await expect(savedRow).toHaveCount(1);

  const beforeClient = new MongoClient(E2E_DATABASE_URI);
  let distributionId: string;
  await beforeClient.connect();
  try {
    const doc = await beforeClient
      .db(E2E_DATABASE_NAME)
      .collection("incomes")
      .findOne({ amount: 150000 });
    distributionId = doc?.distributions[0]._id.toString();
  } finally {
    await beforeClient.close();
  }

  await savedRow.getByRole("button", { name: "Editar" }).click();
  await savedRow.getByLabel("Categoría").selectOption({ label: "Transporte" });
  await savedRow.getByRole("spinbutton", { name: "Monto" }).fill("60000");
  await savedRow.getByRole("button", { name: "Guardar" }).click();

  await expect(savedRow.getByRole("button", { name: "Editar" })).toBeVisible();
  await expect(savedList.getByRole("listitem")).toHaveCount(1);
  await expect(savedRow).toContainText("Transporte");
  await expect(savedRow).toContainText("ARS 60.000,00");

  const summary = income.locator("dl");
  await expect(
    summary.locator("div").filter({ hasText: "Asignado" }),
  ).toContainText("ARS 60.000,00");
  await expect(
    summary.locator("div").filter({ hasText: "Sin asignar" }),
  ).toContainText("ARS 90.000,00");

  const verifyClient = new MongoClient(E2E_DATABASE_URI);
  await verifyClient.connect();
  try {
    const doc = await verifyClient
      .db(E2E_DATABASE_NAME)
      .collection("incomes")
      .findOne({ amount: 150000 });
    expect(doc?.distributions).toHaveLength(1);
    expect(doc?.distributions[0]._id.toString()).toBe(distributionId);
    expect(doc?.distributions[0]).toMatchObject({
      amount: 60000,
      deletedAt: null,
    });
    expect(doc?.distributions[0].categoryId.toString()).toBe(transportId);
  } finally {
    await verifyClient.close();
  }
});

test("removes a saved distribution after confirmation and increases Sin asignar", async ({
  page,
}) => {
  const client = new MongoClient(E2E_DATABASE_URI);
  await client.connect();
  try {
    await client
      .db(E2E_DATABASE_NAME)
      .collection("categories")
      .insertMany([
        {
          name: "Alimentación",
          color: "cat-1",
          deletedAt: null,
          createdAt: new Date("2026-12-20T10:00:00.000Z"),
        },
        {
          name: "Transporte",
          color: "cat-2",
          deletedAt: null,
          createdAt: new Date("2026-12-21T10:00:00.000Z"),
        },
      ]);
  } finally {
    await client.close();
  }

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
  await createIncomeModal.getByLabel("Frecuencia").selectOption("monthly");
  await createIncomeModal.getByRole("button", { name: "Guardar" }).click();
  await expect(createIncomeModal).toBeHidden();

  const income = page
    .getByRole("listitem")
    .filter({ hasText: "ARS 150.000,00" });
  await income.getByRole("button", { name: "Distribuir" }).click();
  await income.getByRole("button", { name: "+" }).click();
  await income.getByLabel("Categoría").selectOption({ label: "Alimentación" });
  await income.getByRole("spinbutton", { name: "Monto" }).fill("50000");
  await income.getByRole("button", { name: "Guardar" }).click();

  const savedList = income.getByRole("list", { name: "Distribuciones" });
  const savedRow = savedList.getByRole("listitem");
  await expect(savedRow).toHaveCount(1);

  await savedRow.getByRole("button", { name: "Quitar" }).click();
  const confirmDialog = page.getByRole("dialog", {
    name: "Quitar distribución",
  });
  await expect(confirmDialog).toBeVisible();
  await confirmDialog.getByRole("button", { name: "Cancelar" }).click();
  await expect(confirmDialog).toBeHidden();
  await expect(savedRow).toHaveCount(1);
  await expect(savedRow).toContainText("Alimentación");

  const summary = income.locator("dl");
  await expect(
    summary.locator("div").filter({ hasText: "Sin asignar" }),
  ).toContainText("ARS 100.000,00");

  await savedRow.getByRole("button", { name: "Quitar" }).click();
  await expect(confirmDialog).toBeVisible();
  await confirmDialog.getByRole("button", { name: "Quitar" }).click();
  await expect(confirmDialog).toBeHidden();

  await expect(
    income.getByRole("list", { name: "Distribuciones" }),
  ).toHaveCount(0);
  await expect(
    income.getByText("Todavía no hay distribuciones para este ingreso."),
  ).toBeVisible();
  await expect(
    summary.locator("div").filter({ hasText: "Asignado" }),
  ).toContainText("ARS 0,00");
  await expect(
    summary.locator("div").filter({ hasText: "Sin asignar" }),
  ).toContainText("ARS 150.000,00");

  const verifyClient = new MongoClient(E2E_DATABASE_URI);
  await verifyClient.connect();
  try {
    const doc = await verifyClient
      .db(E2E_DATABASE_NAME)
      .collection("incomes")
      .findOne({ amount: 150000 });
    expect(doc?.distributions).toHaveLength(1);
    expect(doc?.distributions[0].amount).toBe(50000);
    expect(doc?.distributions[0].deletedAt).toBeInstanceOf(Date);
  } finally {
    await verifyClient.close();
  }
});

test("hides the edit action for an income with distributions and the server rejects editing it while delete remains available", async ({
  page,
}) => {
  const client = new MongoClient(E2E_DATABASE_URI);
  let categoryId: string;
  await client.connect();
  try {
    const result = await client
      .db(E2E_DATABASE_NAME)
      .collection("categories")
      .insertOne({
        name: "Alimentación",
        color: "cat-1",
        deletedAt: null,
        createdAt: new Date("2026-12-20T10:00:00.000Z"),
      });
    categoryId = result.insertedId.toString();
  } finally {
    await client.close();
  }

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
  await createIncomeModal.getByLabel("Frecuencia").selectOption("monthly");
  await createIncomeModal.getByRole("button", { name: "Guardar" }).click();
  await expect(createIncomeModal).toBeHidden();

  const income = page
    .getByRole("listitem")
    .filter({ hasText: "ARS 150.000,00" });
  await expect(income.getByRole("button", { name: "Editar" })).toBeVisible();

  await income.getByRole("button", { name: "Editar" }).click();
  const editModal = page.getByRole("dialog", { name: "Editar ingreso" });
  await expect(editModal).toBeVisible();
  await editModal.getByLabel("Monto").fill("200000");

  const staleClient = new MongoClient(E2E_DATABASE_URI);
  await staleClient.connect();
  try {
    await staleClient
      .db(E2E_DATABASE_NAME)
      .collection("incomes")
      .updateOne(
        { amount: 150000 },
        {
          $set: {
            distributions: [
              {
                _id: new ObjectId(),
                categoryId: new ObjectId(categoryId),
                amount: 50000,
                deletedAt: null,
                createdAt: new Date(),
              },
            ],
          },
        },
      );
  } finally {
    await staleClient.close();
  }

  await editModal.getByRole("button", { name: "Guardar" }).click();
  await expect(editModal).toBeVisible();
  await expect(editModal.getByRole("alert")).toHaveText(
    "No se puede editar un ingreso que ya tiene distribuciones.",
  );

  const verifyClient = new MongoClient(E2E_DATABASE_URI);
  await verifyClient.connect();
  try {
    const doc = await verifyClient
      .db(E2E_DATABASE_NAME)
      .collection("incomes")
      .findOne({ amount: 150000 });
    expect(doc).toBeTruthy();
    expect(doc?.amount).toBe(150000);
    expect(doc?.date.toISOString().slice(0, 10)).toBe("2026-12-24");
    expect(doc?.frequency).toBe("monthly");
  } finally {
    await verifyClient.close();
  }

  await editModal.getByRole("button", { name: "Cancelar" }).click();
  await expect(editModal).toBeHidden();
  await page.reload();

  const reloadedIncome = page
    .getByRole("listitem")
    .filter({ hasText: "ARS 150.000,00" });
  await expect(
    reloadedIncome.getByRole("button", { name: "Editar" }),
  ).toHaveCount(0);
  await expect(
    reloadedIncome.getByRole("button", { name: "Eliminar" }),
  ).toBeVisible();
});

test("soft-deletes an income's distributions when the income is soft-deleted", async ({
  page,
}) => {
  const client = new MongoClient(E2E_DATABASE_URI);
  await client.connect();
  try {
    await client
      .db(E2E_DATABASE_NAME)
      .collection("categories")
      .insertMany([
        {
          name: "Alimentación",
          color: "cat-1",
          deletedAt: null,
          createdAt: new Date("2026-12-20T10:00:00.000Z"),
        },
        {
          name: "Transporte",
          color: "cat-2",
          deletedAt: null,
          createdAt: new Date("2026-12-21T10:00:00.000Z"),
        },
      ]);
  } finally {
    await client.close();
  }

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
  await createIncomeModal.getByLabel("Frecuencia").selectOption("monthly");
  await createIncomeModal.getByRole("button", { name: "Guardar" }).click();
  await expect(createIncomeModal).toBeHidden();

  const income = page
    .getByRole("listitem")
    .filter({ hasText: "ARS 150.000,00" });
  await income.getByRole("button", { name: "Distribuir" }).click();

  await income.getByRole("button", { name: "+" }).click();
  await income.getByLabel("Categoría").selectOption({ label: "Alimentación" });
  await income.getByRole("spinbutton", { name: "Monto" }).fill("50000");
  await income.getByRole("button", { name: "Guardar" }).click();
  await expect(income.getByLabel("Categoría")).toHaveCount(0);

  await income.getByRole("button", { name: "+" }).click();
  await income.getByLabel("Categoría").selectOption({ label: "Transporte" });
  await income.getByRole("spinbutton", { name: "Monto" }).fill("20000");
  await income.getByRole("button", { name: "Guardar" }).click();
  await expect(income.getByLabel("Categoría")).toHaveCount(0);

  const savedList = income.getByRole("list", { name: "Distribuciones" });
  await expect(savedList.getByRole("listitem")).toHaveCount(2);

  const transportRow = savedList
    .getByRole("listitem")
    .filter({ hasText: "Transporte" });
  await transportRow.getByRole("button", { name: "Quitar" }).click();
  const removeDialog = page.getByRole("dialog", {
    name: "Quitar distribución",
  });
  await removeDialog.getByRole("button", { name: "Quitar" }).click();
  await expect(removeDialog).toBeHidden();
  await expect(savedList.getByRole("listitem")).toHaveCount(1);

  const beforeClient = new MongoClient(E2E_DATABASE_URI);
  let transportDeletedAt: number;
  await beforeClient.connect();
  try {
    const doc = await beforeClient
      .db(E2E_DATABASE_NAME)
      .collection("incomes")
      .findOne({ amount: 150000 });
    const removed = doc?.distributions.find(
      (distribution: { amount: number }) => distribution.amount === 20000,
    );
    expect(removed?.deletedAt).toBeInstanceOf(Date);
    transportDeletedAt = removed.deletedAt.getTime();
  } finally {
    await beforeClient.close();
  }

  await income.getByRole("button", { name: "Eliminar" }).click();
  const deleteDialog = page.getByRole("dialog", { name: "Eliminar ingreso" });
  await expect(deleteDialog).toBeVisible();
  await deleteDialog.getByRole("button", { name: "Eliminar" }).click();
  await expect(deleteDialog).toBeHidden();
  await expect(income).toHaveCount(0);

  const verifyClient = new MongoClient(E2E_DATABASE_URI);
  await verifyClient.connect();
  try {
    const doc = await verifyClient
      .db(E2E_DATABASE_NAME)
      .collection("incomes")
      .findOne({ amount: 150000 });
    expect(doc).toBeTruthy();
    expect(doc?.deletedAt).toBeInstanceOf(Date);
    expect(doc?.distributions).toHaveLength(2);

    const food = doc?.distributions.find(
      (distribution: { amount: number }) => distribution.amount === 50000,
    );
    expect(food?.deletedAt).toBeInstanceOf(Date);

    const transport = doc?.distributions.find(
      (distribution: { amount: number }) => distribution.amount === 20000,
    );
    expect(transport?.deletedAt).toBeInstanceOf(Date);
    expect(transport.deletedAt.getTime()).toBe(transportDeletedAt);
  } finally {
    await verifyClient.close();
  }
});

test("offers Monto and Porcentaje modes in the new item row with Monto selected by default", async ({
  page,
}) => {
  const client = new MongoClient(E2E_DATABASE_URI);
  await client.connect();
  try {
    await client
      .db(E2E_DATABASE_NAME)
      .collection("categories")
      .insertOne({
        name: "Alimentación",
        color: "cat-1",
        deletedAt: null,
        createdAt: new Date("2026-12-20T10:00:00.000Z"),
      });
  } finally {
    await client.close();
  }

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
  await createIncomeModal.getByLabel("Frecuencia").selectOption("monthly");
  await createIncomeModal.getByRole("button", { name: "Guardar" }).click();
  await expect(createIncomeModal).toBeHidden();

  const income = page
    .getByRole("listitem")
    .filter({ hasText: "ARS 150.000,00" });
  await income.getByRole("button", { name: "Distribuir" }).click();
  await income.getByRole("button", { name: "+" }).click();

  const modeSelect = income.getByLabel("Modo");
  await expect(modeSelect).toBeVisible();
  await expect(modeSelect).toHaveValue("amount");
  await expect(modeSelect.locator("option")).toHaveText([
    "Monto",
    "Porcentaje",
  ]);
  await expect(income.getByRole("spinbutton", { name: "Monto" })).toBeVisible();
});

test("saves percentage and amount distributions that coexist and shows computed amounts, percentages, and summary percentages", async ({
  page,
}) => {
  const client = new MongoClient(E2E_DATABASE_URI);
  let foodId: string;
  let transportId: string;
  await client.connect();
  try {
    const result = await client
      .db(E2E_DATABASE_NAME)
      .collection("categories")
      .insertMany([
        {
          name: "Alimentación",
          color: "cat-1",
          deletedAt: null,
          createdAt: new Date("2026-12-20T10:00:00.000Z"),
        },
        {
          name: "Transporte",
          color: "cat-2",
          deletedAt: null,
          createdAt: new Date("2026-12-21T10:00:00.000Z"),
        },
      ]);
    foodId = result.insertedIds[0].toString();
    transportId = result.insertedIds[1].toString();
  } finally {
    await client.close();
  }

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
  await createIncomeModal.getByLabel("Frecuencia").selectOption("monthly");
  await createIncomeModal.getByRole("button", { name: "Guardar" }).click();
  await expect(createIncomeModal).toBeHidden();

  const income = page
    .getByRole("listitem")
    .filter({ hasText: "ARS 150.000,00" });
  await income.getByRole("button", { name: "Distribuir" }).click();

  await income.getByRole("button", { name: "+" }).click();
  await income.getByLabel("Categoría").selectOption({ label: "Alimentación" });
  await income.getByRole("spinbutton", { name: "Monto" }).fill("30000");
  await income.getByRole("button", { name: "Guardar" }).click();
  await expect(income.getByLabel("Categoría")).toHaveCount(0);

  await income.getByRole("button", { name: "+" }).click();
  await income.getByLabel("Categoría").selectOption({ label: "Transporte" });
  await income.getByLabel("Modo").selectOption("percentage");
  await income.getByRole("spinbutton", { name: "Porcentaje" }).fill("25");
  await income.getByRole("button", { name: "Guardar" }).click();
  await expect(income.getByLabel("Categoría")).toHaveCount(0);

  const savedList = income.getByRole("list", { name: "Distribuciones" });
  await expect(savedList.getByRole("listitem")).toHaveCount(2);

  const amountRow = savedList
    .getByRole("listitem")
    .filter({ hasText: "Alimentación" });
  await expect(amountRow).toContainText("ARS 30.000,00");

  const percentageRow = savedList
    .getByRole("listitem")
    .filter({ hasText: "Transporte" });
  await expect(percentageRow).toContainText("25%");
  await expect(percentageRow).toContainText("ARS 37.500,00");

  const summary = income.locator("dl");
  await expect(
    summary.locator("div").filter({ hasText: "Asignado" }),
  ).toContainText("ARS 67.500,00");
  await expect(
    summary.locator("div").filter({ hasText: "Asignado" }),
  ).toContainText("45%");
  await expect(
    summary.locator("div").filter({ hasText: "Sin asignar" }),
  ).toContainText("ARS 82.500,00");
  await expect(
    summary.locator("div").filter({ hasText: "Sin asignar" }),
  ).toContainText("55%");

  const verifyClient = new MongoClient(E2E_DATABASE_URI);
  await verifyClient.connect();
  try {
    const doc = await verifyClient
      .db(E2E_DATABASE_NAME)
      .collection("incomes")
      .findOne({ amount: 150000 });
    expect(doc?.distributions).toHaveLength(2);

    const storedAmount = doc?.distributions.find(
      (distribution: { mode?: string }) => distribution.mode === "amount",
    );
    expect(storedAmount).toMatchObject({ amount: 30000 });
    expect(storedAmount?.categoryId.toString()).toBe(foodId);

    const storedPercentage = doc?.distributions.find(
      (distribution: { mode?: string }) => distribution.mode === "percentage",
    );
    expect(storedPercentage).toMatchObject({ percentage: 25 });
    expect(storedPercentage?.amount).toBeUndefined();
    expect(storedPercentage?.categoryId.toString()).toBe(transportId);
  } finally {
    await verifyClient.close();
  }
});

test("shows an error on the percentage item and saves nothing when the percentage is zero, negative, greater than 100, or exceeds the remaining unassigned", async ({
  page,
}) => {
  const client = new MongoClient(E2E_DATABASE_URI);
  await client.connect();
  try {
    await client
      .db(E2E_DATABASE_NAME)
      .collection("categories")
      .insertMany([
        {
          name: "Alimentación",
          color: "cat-1",
          deletedAt: null,
          createdAt: new Date("2026-12-20T10:00:00.000Z"),
        },
        {
          name: "Transporte",
          color: "cat-2",
          deletedAt: null,
          createdAt: new Date("2026-12-21T10:00:00.000Z"),
        },
      ]);
  } finally {
    await client.close();
  }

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
  await createIncomeModal.getByLabel("Frecuencia").selectOption("monthly");
  await createIncomeModal.getByRole("button", { name: "Guardar" }).click();
  await expect(createIncomeModal).toBeHidden();

  const income = page
    .getByRole("listitem")
    .filter({ hasText: "ARS 150.000,00" });
  await income.getByRole("button", { name: "Distribuir" }).click();

  await income.getByRole("button", { name: "+" }).click();
  await income.getByLabel("Categoría").selectOption({ label: "Alimentación" });
  await income.getByRole("spinbutton", { name: "Monto" }).fill("100000");
  await income.getByRole("button", { name: "Guardar" }).click();
  await expect(income.getByLabel("Categoría")).toHaveCount(0);

  await income.getByRole("button", { name: "+" }).click();
  await income.getByLabel("Categoría").selectOption({ label: "Transporte" });
  await income.getByLabel("Modo").selectOption("percentage");
  const percentageInput = income.getByRole("spinbutton", {
    name: "Porcentaje",
  });
  const saveButton = income.getByRole("button", { name: "Guardar" });

  await percentageInput.fill("0");
  await saveButton.click();
  await expect(income.getByRole("alert")).toHaveText(
    "El porcentaje debe ser mayor a cero",
  );

  await percentageInput.fill("-5");
  await saveButton.click();
  await expect(income.getByRole("alert")).toHaveText(
    "El porcentaje debe ser mayor a cero",
  );

  await percentageInput.fill("101");
  await saveButton.click();
  await expect(income.getByRole("alert")).toHaveText(
    "El porcentaje no puede superar el 100%",
  );

  await percentageInput.fill("50");
  await saveButton.click();
  await expect(income.getByRole("alert")).toHaveText(
    "El monto calculado no puede superar lo sin asignar.",
  );

  await expect(income.getByLabel("Categoría")).toBeVisible();
  const savedList = income.getByRole("list", { name: "Distribuciones" });
  await expect(savedList.getByRole("listitem")).toHaveCount(1);
  await expect(savedList).toContainText("ARS 100.000,00");
  const summary = income.locator("dl");
  await expect(
    summary.locator("div").filter({ hasText: "Asignado" }),
  ).toContainText("ARS 100.000,00");
  await expect(
    summary.locator("div").filter({ hasText: "Sin asignar" }),
  ).toContainText("ARS 50.000,00");

  const verifyClient = new MongoClient(E2E_DATABASE_URI);
  await verifyClient.connect();
  try {
    const doc = await verifyClient
      .db(E2E_DATABASE_NAME)
      .collection("incomes")
      .findOne({ amount: 150000 });
    expect(doc?.distributions).toHaveLength(1);
    expect(doc?.distributions[0]).toMatchObject({ mode: "amount" });
    expect(doc?.distributions[0].amount).toBe(100000);
  } finally {
    await verifyClient.close();
  }
});

test("floors computed percentage amounts to cents so assigned never exceeds the total and the difference stays Sin asignar", async ({
  page,
}) => {
  const client = new MongoClient(E2E_DATABASE_URI);
  await client.connect();
  try {
    await client
      .db(E2E_DATABASE_NAME)
      .collection("categories")
      .insertMany([
        {
          name: "Alimentación",
          color: "cat-1",
          deletedAt: null,
          createdAt: new Date("2026-12-20T10:00:00.000Z"),
        },
        {
          name: "Transporte",
          color: "cat-2",
          deletedAt: null,
          createdAt: new Date("2026-12-21T10:00:00.000Z"),
        },
      ]);
  } finally {
    await client.close();
  }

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
  await createIncomeModal.getByLabel("Monto").fill("100.01");
  await createIncomeModal.getByLabel("Fecha").fill("2026-12-24");
  await createIncomeModal.getByLabel("Frecuencia").selectOption("monthly");
  await createIncomeModal.getByRole("button", { name: "Guardar" }).click();
  await expect(createIncomeModal).toBeHidden();

  const income = page
    .getByRole("listitem")
    .filter({ hasText: "ARS 100,01" });
  await income.getByRole("button", { name: "Distribuir" }).click();

  await income.getByRole("button", { name: "+" }).click();
  await income.getByLabel("Categoría").selectOption({ label: "Alimentación" });
  await income.getByLabel("Modo").selectOption("percentage");
  await income.getByRole("spinbutton", { name: "Porcentaje" }).fill("33.33");
  await income.getByRole("button", { name: "Guardar" }).click();
  await expect(income.getByLabel("Categoría")).toHaveCount(0);

  await income.getByRole("button", { name: "+" }).click();
  await income.getByLabel("Categoría").selectOption({ label: "Transporte" });
  await income.getByLabel("Modo").selectOption("percentage");
  await income.getByRole("spinbutton", { name: "Porcentaje" }).fill("66.67");
  await income.getByRole("button", { name: "Guardar" }).click();
  await expect(income.getByLabel("Categoría")).toHaveCount(0);

  const savedList = income.getByRole("list", { name: "Distribuciones" });
  const foodRow = savedList
    .getByRole("listitem")
    .filter({ hasText: "Alimentación" });
  await expect(foodRow).toContainText("33,33%");
  await expect(foodRow).toContainText("ARS 33,33");

  const transportRow = savedList
    .getByRole("listitem")
    .filter({ hasText: "Transporte" });
  await expect(transportRow).toContainText("66,67%");
  await expect(transportRow).toContainText("ARS 66,67");

  const summary = income.locator("dl");
  await expect(
    summary.locator("div").filter({ hasText: "Asignado" }),
  ).toContainText("ARS 100,00");
  await expect(
    summary.locator("div").filter({ hasText: "Sin asignar" }),
  ).toContainText("ARS 0,01");

  const verifyClient = new MongoClient(E2E_DATABASE_URI);
  await verifyClient.connect();
  try {
    const doc = await verifyClient
      .db(E2E_DATABASE_NAME)
      .collection("incomes")
      .findOne({ amount: 100.01 });
    expect(doc?.distributions).toHaveLength(2);
    for (const distribution of doc?.distributions ?? []) {
      expect(distribution.mode).toBe("percentage");
      expect(distribution.amount).toBeUndefined();
    }
    expect(doc?.distributions.map((d: { percentage: number }) => d.percentage)).toEqual(
      [33.33, 66.67],
    );
  } finally {
    await verifyClient.close();
  }
});

test("edits a saved percentage distribution's category and percentage without changing its mode and recalculates the summary", async ({
  page,
}) => {
  const client = new MongoClient(E2E_DATABASE_URI);
  let entertainmentId: string;
  await client.connect();
  try {
    const result = await client
      .db(E2E_DATABASE_NAME)
      .collection("categories")
      .insertMany([
        {
          name: "Alimentación",
          color: "cat-1",
          deletedAt: null,
          createdAt: new Date("2026-12-20T10:00:00.000Z"),
        },
        {
          name: "Transporte",
          color: "cat-2",
          deletedAt: null,
          createdAt: new Date("2026-12-21T10:00:00.000Z"),
        },
        {
          name: "Ocio",
          color: "cat-3",
          deletedAt: null,
          createdAt: new Date("2026-12-22T10:00:00.000Z"),
        },
      ]);
    entertainmentId = result.insertedIds[2].toString();
  } finally {
    await client.close();
  }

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
  await createIncomeModal.getByLabel("Monto").fill("100000");
  await createIncomeModal.getByLabel("Fecha").fill("2026-12-24");
  await createIncomeModal.getByLabel("Frecuencia").selectOption("monthly");
  await createIncomeModal.getByRole("button", { name: "Guardar" }).click();
  await expect(createIncomeModal).toBeHidden();

  const income = page
    .getByRole("listitem")
    .filter({ hasText: "ARS 100.000,00" });
  await income.getByRole("button", { name: "Distribuir" }).click();

  await income.getByRole("button", { name: "+" }).click();
  await income.getByLabel("Categoría").selectOption({ label: "Alimentación" });
  await income.getByRole("spinbutton", { name: "Monto" }).fill("20000");
  await income.getByRole("button", { name: "Guardar" }).click();
  await expect(income.getByLabel("Categoría")).toHaveCount(0);

  await income.getByRole("button", { name: "+" }).click();
  await income.getByLabel("Categoría").selectOption({ label: "Transporte" });
  await income.getByLabel("Modo").selectOption("percentage");
  await income.getByRole("spinbutton", { name: "Porcentaje" }).fill("25");
  await income.getByRole("button", { name: "Guardar" }).click();
  await expect(income.getByLabel("Categoría")).toHaveCount(0);

  const savedList = income.getByRole("list", { name: "Distribuciones" });
  const percentageRow = savedList
    .getByRole("listitem")
    .filter({ hasText: "Transporte" });
  await expect(percentageRow).toContainText("25%");
  await expect(percentageRow).toContainText("ARS 25.000,00");

  await percentageRow.getByRole("button", { name: "Editar" }).click();
  await expect(percentageRow.getByLabel("Modo")).toHaveCount(0);
  await expect(percentageRow.getByLabel("Porcentaje")).toBeVisible();
  await expect(percentageRow.getByLabel("Porcentaje")).toHaveValue("25");

  await percentageRow
    .getByLabel("Categoría")
    .selectOption({ label: "Ocio" });
  await percentageRow.getByLabel("Porcentaje").fill("50");
  await percentageRow.getByRole("button", { name: "Guardar" }).click();
  await expect(percentageRow.getByLabel("Porcentaje")).toHaveCount(0);

  const editedRow = savedList
    .getByRole("listitem")
    .filter({ hasText: "Ocio" });
  await expect(editedRow).toContainText("50%");
  await expect(editedRow).toContainText("ARS 50.000,00");

  const summary = income.locator("dl");
  await expect(
    summary.locator("div").filter({ hasText: "Asignado" }),
  ).toContainText("ARS 70.000,00");
  await expect(
    summary.locator("div").filter({ hasText: "Asignado" }),
  ).toContainText("70%");
  await expect(
    summary.locator("div").filter({ hasText: "Sin asignar" }),
  ).toContainText("ARS 30.000,00");
  await expect(
    summary.locator("div").filter({ hasText: "Sin asignar" }),
  ).toContainText("30%");

  const verifyClient = new MongoClient(E2E_DATABASE_URI);
  await verifyClient.connect();
  try {
    const doc = await verifyClient
      .db(E2E_DATABASE_NAME)
      .collection("incomes")
      .findOne({ amount: 100000 });
    const edited = doc?.distributions.find(
      (distribution: { mode?: string }) => distribution.mode === "percentage",
    );
    expect(edited).toMatchObject({ mode: "percentage", percentage: 50 });
    expect(edited?.amount).toBeUndefined();
    expect(edited?.categoryId.toString()).toBe(entertainmentId);
  } finally {
    await verifyClient.close();
  }
});

test("removes amount and percentage distributions and updates the summary amounts and percentages", async ({
  page,
}) => {
  const client = new MongoClient(E2E_DATABASE_URI);
  await client.connect();
  try {
    await client
      .db(E2E_DATABASE_NAME)
      .collection("categories")
      .insertMany([
        {
          name: "Alimentación",
          color: "cat-1",
          deletedAt: null,
          createdAt: new Date("2026-12-20T10:00:00.000Z"),
        },
        {
          name: "Transporte",
          color: "cat-2",
          deletedAt: null,
          createdAt: new Date("2026-12-21T10:00:00.000Z"),
        },
      ]);
  } finally {
    await client.close();
  }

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
  await createIncomeModal.getByLabel("Monto").fill("100000");
  await createIncomeModal.getByLabel("Fecha").fill("2026-12-24");
  await createIncomeModal.getByLabel("Frecuencia").selectOption("monthly");
  await createIncomeModal.getByRole("button", { name: "Guardar" }).click();
  await expect(createIncomeModal).toBeHidden();

  const income = page
    .getByRole("listitem")
    .filter({ hasText: "ARS 100.000,00" });
  await income.getByRole("button", { name: "Distribuir" }).click();

  await income.getByRole("button", { name: "+" }).click();
  await income.getByLabel("Categoría").selectOption({ label: "Alimentación" });
  await income.getByRole("spinbutton", { name: "Monto" }).fill("20000");
  await income.getByRole("button", { name: "Guardar" }).click();
  await expect(income.getByLabel("Categoría")).toHaveCount(0);

  await income.getByRole("button", { name: "+" }).click();
  await income.getByLabel("Categoría").selectOption({ label: "Transporte" });
  await income.getByLabel("Modo").selectOption("percentage");
  await income.getByRole("spinbutton", { name: "Porcentaje" }).fill("25");
  await income.getByRole("button", { name: "Guardar" }).click();
  await expect(income.getByLabel("Categoría")).toHaveCount(0);

  const savedList = income.getByRole("list", { name: "Distribuciones" });
  const summary = income.locator("dl");
  await expect(savedList.getByRole("listitem")).toHaveCount(2);
  await expect(
    summary.locator("div").filter({ hasText: "Asignado" }),
  ).toContainText("ARS 45.000,00");
  await expect(
    summary.locator("div").filter({ hasText: "Asignado" }),
  ).toContainText("45%");
  await expect(
    summary.locator("div").filter({ hasText: "Sin asignar" }),
  ).toContainText("ARS 55.000,00");
  await expect(
    summary.locator("div").filter({ hasText: "Sin asignar" }),
  ).toContainText("55%");

  const percentageRow = savedList
    .getByRole("listitem")
    .filter({ hasText: "Transporte" });
  await percentageRow.getByRole("button", { name: "Quitar" }).click();
  const confirmDialog = page.getByRole("dialog", {
    name: "Quitar distribución",
  });
  await expect(confirmDialog).toBeVisible();
  await confirmDialog.getByRole("button", { name: "Quitar" }).click();
  await expect(confirmDialog).toBeHidden();

  await expect(savedList.getByRole("listitem")).toHaveCount(1);
  await expect(savedList).not.toContainText("Transporte");
  await expect(savedList).toContainText("ARS 20.000,00");
  await expect(
    summary.locator("div").filter({ hasText: "Asignado" }),
  ).toContainText("ARS 20.000,00");
  await expect(
    summary.locator("div").filter({ hasText: "Asignado" }),
  ).toContainText("20%");
  await expect(
    summary.locator("div").filter({ hasText: "Sin asignar" }),
  ).toContainText("ARS 80.000,00");
  await expect(
    summary.locator("div").filter({ hasText: "Sin asignar" }),
  ).toContainText("80%");

  const amountRow = savedList
    .getByRole("listitem")
    .filter({ hasText: "Alimentación" });
  await amountRow.getByRole("button", { name: "Quitar" }).click();
  await expect(confirmDialog).toBeVisible();
  await confirmDialog.getByRole("button", { name: "Quitar" }).click();
  await expect(confirmDialog).toBeHidden();

  await expect(
    income.getByRole("list", { name: "Distribuciones" }),
  ).toHaveCount(0);
  await expect(
    income.getByText("Todavía no hay distribuciones para este ingreso."),
  ).toBeVisible();
  await expect(
    summary.locator("div").filter({ hasText: "Asignado" }),
  ).toContainText("ARS 0,00");
  await expect(
    summary.locator("div").filter({ hasText: "Asignado" }),
  ).toContainText("0%");
  await expect(
    summary.locator("div").filter({ hasText: "Sin asignar" }),
  ).toContainText("ARS 100.000,00");
  await expect(
    summary.locator("div").filter({ hasText: "Sin asignar" }),
  ).toContainText("100%");

  const verifyClient = new MongoClient(E2E_DATABASE_URI);
  await verifyClient.connect();
  try {
    const doc = await verifyClient
      .db(E2E_DATABASE_NAME)
      .collection("incomes")
      .findOne({ amount: 100000 });
    expect(doc?.distributions).toHaveLength(2);
    for (const distribution of doc?.distributions ?? []) {
      expect(distribution.deletedAt).toBeInstanceOf(Date);
    }
    const removedPercentage = doc?.distributions.find(
      (distribution: { mode?: string }) => distribution.mode === "percentage",
    );
    expect(removedPercentage).toMatchObject({ percentage: 25 });
    expect(removedPercentage?.amount).toBeUndefined();
    const removedAmount = doc?.distributions.find(
      (distribution: { mode?: string }) => distribution.mode === "amount",
    );
    expect(removedAmount).toMatchObject({ amount: 20000 });
  } finally {
    await verifyClient.close();
  }
});

test("shows the equivalent percentage for amount-based distributions", async ({
  page,
}) => {
  const client = new MongoClient(E2E_DATABASE_URI);
  await client.connect();
  try {
    await client
      .db(E2E_DATABASE_NAME)
      .collection("categories")
      .insertOne({
        name: "Alimentación",
        color: "cat-1",
        deletedAt: null,
        createdAt: new Date("2026-12-20T10:00:00.000Z"),
      });
  } finally {
    await client.close();
  }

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
  await createIncomeModal.getByLabel("Monto").fill("200000");
  await createIncomeModal.getByLabel("Fecha").fill("2026-12-24");
  await createIncomeModal.getByLabel("Frecuencia").selectOption("monthly");
  await createIncomeModal.getByRole("button", { name: "Guardar" }).click();
  await expect(createIncomeModal).toBeHidden();

  const income = page
    .getByRole("listitem")
    .filter({ hasText: "ARS 200.000,00" });
  await income.getByRole("button", { name: "Distribuir" }).click();

  await income.getByRole("button", { name: "+" }).click();
  await income.getByLabel("Categoría").selectOption({ label: "Alimentación" });
  await income.getByRole("spinbutton", { name: "Monto" }).fill("50000");
  await income.getByRole("button", { name: "Guardar" }).click();
  await expect(income.getByLabel("Categoría")).toHaveCount(0);

  const row = income
    .getByRole("list", { name: "Distribuciones" })
    .getByRole("listitem")
    .filter({ hasText: "Alimentación" });
  await expect(row).toContainText("25%");
  await expect(row).toContainText("ARS 50.000,00");

  await row.getByRole("button", { name: "Editar" }).click();
  await row.getByLabel("Monto").fill("60000");
  await row.getByRole("button", { name: "Guardar" }).click();
  await expect(row.getByLabel("Monto")).toHaveCount(0);

  await expect(row).toContainText("30%");
  await expect(row).toContainText("ARS 60.000,00");
});

test("hides categories with an active distribution from selectors and rejects duplicate categories on the server", async ({
  page,
}) => {
  const client = new MongoClient(E2E_DATABASE_URI);
  let transportId: string;
  await client.connect();
  try {
    const result = await client
      .db(E2E_DATABASE_NAME)
      .collection("categories")
      .insertMany([
        {
          name: "Alimentación",
          color: "cat-1",
          deletedAt: null,
          createdAt: new Date("2026-12-20T10:00:00.000Z"),
        },
        {
          name: "Transporte",
          color: "cat-2",
          deletedAt: null,
          createdAt: new Date("2026-12-21T10:00:00.000Z"),
        },
        {
          name: "Ocio",
          color: "cat-3",
          deletedAt: null,
          createdAt: new Date("2026-12-22T10:00:00.000Z"),
        },
      ]);
    transportId = result.insertedIds[1].toString();
  } finally {
    await client.close();
  }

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
  await createIncomeModal.getByLabel("Monto").fill("100000");
  await createIncomeModal.getByLabel("Fecha").fill("2026-12-24");
  await createIncomeModal.getByLabel("Frecuencia").selectOption("monthly");
  await createIncomeModal.getByRole("button", { name: "Guardar" }).click();
  await expect(createIncomeModal).toBeHidden();

  const income = page
    .getByRole("listitem")
    .filter({ hasText: "ARS 100.000,00" });
  await income.getByRole("button", { name: "Distribuir" }).click();

  await income.getByRole("button", { name: "+" }).click();
  await income.getByLabel("Categoría").selectOption({ label: "Alimentación" });
  await income.getByRole("spinbutton", { name: "Monto" }).fill("20000");
  await income.getByRole("button", { name: "Guardar" }).click();
  await expect(income.getByLabel("Categoría")).toHaveCount(0);

  await income.getByRole("button", { name: "+" }).click();
  await expect(
    income.getByLabel("Categoría").locator("option"),
  ).toHaveText(["Elegí una categoría", "Transporte", "Ocio"]);
  await income.getByLabel("Categoría").selectOption({ label: "Transporte" });
  await income.getByRole("spinbutton", { name: "Monto" }).fill("10000");

  const fixtureClient = new MongoClient(E2E_DATABASE_URI);
  await fixtureClient.connect();
  try {
    const incomes = fixtureClient
      .db(E2E_DATABASE_NAME)
      .collection("incomes");
    const doc = await incomes.findOne({ amount: 100000 });
    const existing = (doc?.distributions ?? []) as unknown[];
    await incomes.updateOne(
      { _id: doc?._id },
      {
        $set: {
          distributions: [
            ...existing,
            {
              _id: new ObjectId(),
              categoryId: new ObjectId(transportId),
              mode: "percentage",
              percentage: 25,
              deletedAt: null,
              createdAt: new Date("2026-12-25T10:00:00.000Z"),
            },
          ],
        },
      },
    );
  } finally {
    await fixtureClient.close();
  }

  await income.getByRole("button", { name: "Guardar" }).click();
  await expect(income.getByRole("alert")).toHaveText(
    "Ya hay una distribución para esa categoría.",
  );
  await expect(income.getByLabel("Categoría")).toBeVisible();

  const verifyClient = new MongoClient(E2E_DATABASE_URI);
  await verifyClient.connect();
  try {
    const doc = await verifyClient
      .db(E2E_DATABASE_NAME)
      .collection("incomes")
      .findOne({ amount: 100000 });
    expect(doc?.distributions).toHaveLength(2);
  } finally {
    await verifyClient.close();
  }

  await page.reload();
  const reloadedIncome = page
    .getByRole("listitem")
    .filter({ hasText: "ARS 100.000,00" });
  await reloadedIncome.getByRole("button", { name: "Distribuir" }).click();
  const amountRow = reloadedIncome
    .getByRole("list", { name: "Distribuciones" })
    .getByRole("listitem")
    .filter({ hasText: "Alimentación" });
  await amountRow.getByRole("button", { name: "Editar" }).click();
  await expect(amountRow.getByLabel("Categoría").locator("option")).toHaveText(
    ["Alimentación", "Ocio"],
  );
});
