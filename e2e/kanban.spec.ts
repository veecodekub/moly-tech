import { test, expect } from "@playwright/test";

test.describe("Kanban Board E2E", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/kanban");
  });

  test.describe("Board rendering", () => {
    test("should display the kanban board page", async ({ page }) => {
      await expect(page.locator("h1, h2").first()).toBeVisible();
    });

    test("should display default columns", async ({ page }) => {
      await expect(page.getByText("To Do")).toBeVisible();
      await expect(page.getByText("In Progress")).toBeVisible();
      await expect(page.getByText("In Review")).toBeVisible();
      await expect(page.getByText("Done")).toBeVisible();
    });

    test("should display cards in columns", async ({ page }) => {
      await expect(
        page.getByText("Design landing page mockup")
      ).toBeVisible();
      await expect(
        page.getByText("Implement user dashboard")
      ).toBeVisible();
    });

    test("should display card priority badges", async ({ page }) => {
      await expect(page.getByText("Urgent").first()).toBeVisible();
      await expect(page.getByText("High").first()).toBeVisible();
    });
  });

  test.describe("Add column", () => {
    test("should add a new column when clicking Add Column", async ({
      page,
    }) => {
      await page.getByText("Add Column").click();
      await expect(page.getByText("New Column")).toBeVisible();
    });
  });

  test.describe("Card interactions", () => {
    test("should open card dialog when clicking Add card", async ({
      page,
    }) => {
      await page.getByText("Add card").first().click();
      await expect(page.getByText("Add Card")).toBeVisible();
    });

    test("should open edit dialog when clicking an existing card", async ({
      page,
    }) => {
      await page
        .getByRole("button", { name: /Card: Design landing page mockup/ })
        .click();
      await expect(page.getByText("Edit Card")).toBeVisible();
    });

    test("should create a new card via the dialog", async ({ page }) => {
      await page.getByText("Add card").first().click();
      await page.getByLabel("Title").fill("New test card");
      await page.getByLabel("Description").fill("Card created during E2E test");
      await page.getByRole("button", { name: "Add Card" }).click();
      await expect(page.getByText("New test card")).toBeVisible();
    });

    test("should edit an existing card", async ({ page }) => {
      await page
        .getByRole("button", { name: /Card: Design landing page mockup/ })
        .click();
      await page.getByLabel("Title").clear();
      await page.getByLabel("Title").fill("Updated card title");
      await page.getByRole("button", { name: "Save Changes" }).click();
      await expect(page.getByText("Updated card title")).toBeVisible();
    });
  });

  test.describe("Drag and drop", () => {
    test("should have draggable cards with grip handles", async ({ page }) => {
      const dragHandle = page
        .getByRole("button", { name: "Drag handle" })
        .first();
      await expect(dragHandle).toBeVisible();
    });

    test("should have droppable column areas", async ({ page }) => {
      const columnList = page
        .getByRole("list", { name: /column/ })
        .first();
      await expect(columnList).toBeVisible();
    });
  });

  test.describe("Accessibility", () => {
    test("should have accessible card buttons", async ({ page }) => {
      const cards = page.getByRole("button", { name: /^Card:/ });
      const count = await cards.count();
      expect(count).toBeGreaterThan(0);
    });

    test("should have accessible column lists", async ({ page }) => {
      const lists = page.getByRole("list", { name: /column/ });
      const count = await lists.count();
      expect(count).toBeGreaterThan(0);
    });
  });
});
