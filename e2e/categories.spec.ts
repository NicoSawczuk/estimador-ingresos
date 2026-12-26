import { expect, test } from "@playwright/test";
import { MongoClient } from "mongodb";
import { E2E_DATABASE_NAME, E2E_DATABASE_URI } from "./constants";
import { clearDatabase } from "./helpers";

test.beforeEach(async () => {
  await clearDatabase();
});

test("shows the Categorías nav item on desktop and mobile and navigates to the categories page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");

  const desktopNav = page.getByRole("navigation", {
    name: "Navegación principal",
  });
  await expect(
    desktopNav.getByRole("link", { name: "Categorías" }),
  ).toBeVisible();
  await desktopNav.getByRole("link", { name: "Categorías" }).click();
  await expect(page).toHaveURL(/\/categories$/);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Abrir menú" }).click();

  const mobileNav = page.getByRole("navigation", {
    name: "Navegación principal",
  });
  await expect(
    mobileNav.getByRole("link", { name: "Categorías" }),
  ).toBeVisible();
  await mobileNav.getByRole("link", { name: "Categorías" }).click();
  await expect(page).toHaveURL(/\/categories$/);
});

test("shows the categories page with the fixed Sin asignar entry and the active categories", async ({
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
          color: "cat-2",
          deletedAt: null,
          createdAt: new Date("2026-12-20T10:00:00.000Z"),
        },
        {
          name: "Transporte",
          color: "cat-5",
          deletedAt: null,
          createdAt: new Date("2026-12-21T10:00:00.000Z"),
        },
        {
          name: "Vieja",
          color: "cat-1",
          deletedAt: new Date("2026-12-22T10:00:00.000Z"),
          createdAt: new Date("2026-12-19T10:00:00.000Z"),
        },
      ]);
  } finally {
    await client.close();
  }

  await page.goto("/categories");

  await expect(
    page.getByRole("heading", { name: "Categorías" }),
  ).toBeVisible();

  const rows = page.getByRole("listitem");
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0)).toContainText("Sin asignar");
  await expect(rows.nth(1)).toContainText("Alimentación");
  await expect(rows.nth(2)).toContainText("Transporte");
  await expect(page.getByText("Vieja")).toHaveCount(0);
});

test("creates a category with a name and a palette color and shows it in the list", async ({
  page,
}) => {
  await page.goto("/categories");

  await page.getByRole("button", { name: "Cargar categoría" }).click();
  const modal = page.getByRole("dialog", { name: "Nueva categoría" });
  await expect(modal).toBeVisible();
  await modal.getByLabel("Nombre").fill("Alimentación");
  await modal.getByLabel("Color 3").check();
  await modal.getByRole("button", { name: "Guardar" }).click();

  await expect(modal).toBeHidden();

  const rows = page.getByRole("listitem");
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0)).toContainText("Sin asignar");
  await expect(rows.nth(1)).toContainText("Alimentación");

  await page.reload();
  await expect(page.getByRole("listitem")).toHaveCount(2);
  await expect(
    page.getByRole("listitem").filter({ hasText: "Alimentación" }),
  ).toHaveCount(1);

  const client = new MongoClient(E2E_DATABASE_URI);
  await client.connect();
  try {
    const docs = await client
      .db(E2E_DATABASE_NAME)
      .collection("categories")
      .find({})
      .toArray();
    expect(docs).toHaveLength(1);
    expect(docs[0].name).toBe("Alimentación");
    expect(docs[0].color).toBe("cat-3");
    expect(docs[0].deletedAt).toBeNull();
  } finally {
    await client.close();
  }
});

test("edits a category's name and color and reflects the changes in the list", async ({
  page,
}) => {
  await page.goto("/categories");

  await page.getByRole("button", { name: "Cargar categoría" }).click();
  const createModal = page.getByRole("dialog", { name: "Nueva categoría" });
  await createModal.getByLabel("Nombre").fill("Alimentación");
  await createModal.getByLabel("Color 3").check();
  await createModal.getByRole("button", { name: "Guardar" }).click();
  await expect(createModal).toBeHidden();

  const row = page
    .getByRole("listitem")
    .filter({ hasText: "Alimentación" });
  await row.getByRole("button", { name: "Editar" }).click();

  const editModal = page.getByRole("dialog", { name: "Editar categoría" });
  await expect(editModal).toBeVisible();
  await expect(editModal.getByLabel("Nombre")).toHaveValue("Alimentación");
  await expect(editModal.getByLabel("Color 3")).toBeChecked();

  await editModal.getByLabel("Nombre").fill("Comida");
  await editModal.getByLabel("Color 5").check();
  await editModal.getByRole("button", { name: "Guardar" }).click();
  await expect(editModal).toBeHidden();

  const rows = page.getByRole("listitem");
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(1)).toContainText("Comida");
  await expect(page.getByText("Alimentación")).toHaveCount(0);

  await page.reload();
  await expect(page.getByRole("listitem")).toHaveCount(2);
  await expect(
    page.getByRole("listitem").filter({ hasText: "Comida" }),
  ).toHaveCount(1);

  const client = new MongoClient(E2E_DATABASE_URI);
  await client.connect();
  try {
    const docs = await client
      .db(E2E_DATABASE_NAME)
      .collection("categories")
      .find({})
      .toArray();
    expect(docs).toHaveLength(1);
    expect(docs[0].name).toBe("Comida");
    expect(docs[0].color).toBe("cat-5");
    expect(docs[0].deletedAt).toBeNull();
  } finally {
    await client.close();
  }
});

test("soft-deletes a category after confirmation and keeps it out of the list after reload", async ({
  page,
}) => {
  await page.goto("/categories");

  await page.getByRole("button", { name: "Cargar categoría" }).click();
  const createModal = page.getByRole("dialog", { name: "Nueva categoría" });
  await createModal.getByLabel("Nombre").fill("Alimentación");
  await createModal.getByLabel("Color 2").check();
  await createModal.getByRole("button", { name: "Guardar" }).click();
  await expect(createModal).toBeHidden();

  const row = page
    .getByRole("listitem")
    .filter({ hasText: "Alimentación" });
  await expect(row).toHaveCount(1);
  await row.getByRole("button", { name: "Eliminar" }).click();

  const deleteModal = page.getByRole("dialog", {
    name: "Eliminar categoría",
  });
  await expect(deleteModal).toBeVisible();
  await deleteModal.getByRole("button", { name: "Eliminar" }).click();

  await expect(deleteModal).toBeHidden();
  await expect(
    page.getByRole("listitem").filter({ hasText: "Alimentación" }),
  ).toHaveCount(0);
  await expect(page.getByRole("listitem")).toHaveCount(1);
  await expect(page.getByRole("listitem").first()).toContainText(
    "Sin asignar",
  );

  await page.reload();
  await expect(page.getByRole("listitem")).toHaveCount(1);
  await expect(
    page.getByRole("listitem").filter({ hasText: "Alimentación" }),
  ).toHaveCount(0);

  const client = new MongoClient(E2E_DATABASE_URI);
  await client.connect();
  try {
    const docs = await client
      .db(E2E_DATABASE_NAME)
      .collection("categories")
      .find({})
      .toArray();
    expect(docs).toHaveLength(1);
    expect(docs[0].name).toBe("Alimentación");
    expect(docs[0].color).toBe("cat-2");
    expect(docs[0].deletedAt).toBeInstanceOf(Date);
  } finally {
    await client.close();
  }
});

test("does not offer edit or delete actions for Sin asignar", async ({
  page,
}) => {
  await page.goto("/categories");

  const unassignedRow = () =>
    page.getByRole("listitem").filter({ hasText: "Sin asignar" });
  await expect(unassignedRow()).toHaveCount(1);
  await expect(unassignedRow().getByRole("button")).toHaveCount(0);

  await page.getByRole("button", { name: "Cargar categoría" }).click();
  const createModal = page.getByRole("dialog", { name: "Nueva categoría" });
  await createModal.getByLabel("Nombre").fill("Alimentación");
  await createModal.getByLabel("Color 1").check();
  await createModal.getByRole("button", { name: "Guardar" }).click();
  await expect(createModal).toBeHidden();

  await expect(page.getByRole("listitem")).toHaveCount(2);
  await expect(unassignedRow().getByRole("button")).toHaveCount(0);
  const activeRow = page
    .getByRole("listitem")
    .filter({ hasText: "Alimentación" });
  await expect(
    activeRow.getByRole("button", { name: "Editar" }),
  ).toBeVisible();
  await expect(
    activeRow.getByRole("button", { name: "Eliminar" }),
  ).toBeVisible();
});
