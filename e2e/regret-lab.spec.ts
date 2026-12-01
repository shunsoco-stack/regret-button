import { expect, test, type Page } from "@playwright/test";
import { createInitialRecord, STORAGE_KEY } from "../src/lib/regret";

async function expectNoHorizontalOverflow(page: Page) {
  const widths = await page.evaluate(() => ({
    viewport: window.innerWidth,
    page: document.documentElement.scrollWidth,
  }));
  expect(widths).toEqual({ viewport: 390, page: 390 });
}

async function openLabBeforeMilestone(page: Page) {
  await page.addInitScript(({ key, record }) => {
    localStorage.setItem(key, JSON.stringify(record));
  }, { key: STORAGE_KEY, record: { ...createInitialRecord(), total: 99 } });
  await page.goto("/");
  await expect(page.getByTestId("total-count")).toHaveText("099回");
}

test("counts tap, keyboard, and pointer holds once", async ({ page }, testInfo) => {
  await page.goto("/");
  const regretButton = page.getByRole("button", { name: "押さないでください" });
  const total = page.getByTestId("total-count");
  await expect(regretButton).toBeEnabled();
  await expect(total).toHaveText("000回");
  await expectNoHorizontalOverflow(page);
  await page.screenshot({ path: testInfo.outputPath("390-home.png"), fullPage: true });

  await regretButton.tap();
  await expect(total).toHaveText("001回");
  await regretButton.press("Enter");
  await expect(total).toHaveText("002回");

  await page.keyboard.down("Space");
  await expect(total).toHaveText("003回");
  await expect(page.getByText("DEEP OBSERVATION", { exact: true })).toBeVisible();
  await page.keyboard.up("Space");
  await expect(total).toHaveText("003回");

  await regretButton.hover();
  await page.mouse.down();
  await expect(total).toHaveText("004回");
  await page.mouse.up();
  await expect(total).toHaveText("004回");

  await page.reload();
  await expect(total).toHaveText("004回");
});

test("returns focus to the main button after a settings milestone", async ({ page }, testInfo) => {
  await openLabBeforeMilestone(page);
  await page.getByRole("button", { name: "設定を開く" }).press("Enter");
  const settings = page.getByRole("dialog", { name: "あなたのペースで。" });
  await expect(settings).toBeVisible();
  await settings.getByRole("button", { name: "長押しせずに「より深い後悔」を体験する" }).press("Enter");

  const milestone = page.getByRole("dialog", { name: "100回の、小さな後悔。" });
  await expect(milestone).toBeVisible();
  await expect(settings).toBeHidden();
  await expectNoHorizontalOverflow(page);
  await page.screenshot({ path: testInfo.outputPath("390-milestone.png") });

  await milestone.getByRole("button", { name: "実験室に戻る" }).press("Enter");
  await expect(milestone).toBeHidden();
  await expect(page.getByRole("button", { name: "押さないでください" })).toBeFocused();
  await expect(page.getByTestId("total-count")).toHaveText("100回");
});

test("restores focus when Escape closes a milestone opened from the deep press hint", async ({ page }) => {
  await openLabBeforeMilestone(page);
  await page.getByRole("button", { name: "長押しせずに、より深い後悔を体験する" }).press("Enter");
  const milestone = page.getByRole("dialog", { name: "100回の、小さな後悔。" });
  await expect(milestone).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(milestone).toBeHidden();
  await expect(page.getByRole("button", { name: "押さないでください" })).toBeFocused();
  await expect(page.getByTestId("total-count")).toHaveText("100回");
});
