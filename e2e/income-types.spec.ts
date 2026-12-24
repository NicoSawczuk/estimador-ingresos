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
