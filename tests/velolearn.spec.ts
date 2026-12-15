import { test, expect, type Page } from "@playwright/test";
import path from "node:path";

const fixture = (name: string) => path.join(__dirname, "fixtures", name);

async function noSideScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

test.describe("landing page", () => {
  test("loads with honest copy and working links", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/");
    await expect(page).toHaveTitle(/VeloLearn/);
    await expect(page).not.toHaveTitle(/Cognitive Engineering/);
    const body = await page.locator("body").innerText();
    for (const banned of ["Harvard", "Stanford", "millions of students"]) {
      expect(body).not.toContain(banned);
    }
    await expect(page.locator('a[href="/signup"]').first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  for (const [name, width, height] of [
    ["desktop", 1440, 900],
    ["tablet", 768, 1024],
    ["phone", 390, 844],
  ] as const) {
    test(`no sideways scroll on ${name}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      await noSideScroll(page);
    });
  }
});

test.describe("dashboard", () => {
  test("shows an honest overview with no fake statistics", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: "What works today" })).toBeVisible();
    const body = await page.locator("body").innerText();
    for (const fake of [
      "2,847",
      "12,847",
      "Level 3 Scholar",
      "Organic Chemistry",
      "Quantum Mechanics",
      "Cognitive OS",
    ]) {
      expect(body).not.toContain(fake);
    }
    await expect(page.getByTestId("activity-empty")).toBeVisible();
  });

  test("phone layout: menu drawer works and nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/dashboard");
    await noSideScroll(page);
    await page.getByRole("button", { name: "Open navigation menu" }).click();
    await page.getByRole("button", { name: /Sources/ }).click();
    await expect(page.getByRole("heading", { name: "Sources", level: 1 })).toBeVisible();
    await noSideScroll(page);
  });

  test("desktop layout: sidebar visible, no sideways scroll", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/dashboard");
    await expect(page.getByRole("navigation", { name: "Dashboard" })).toBeVisible();
    await noSideScroll(page);
  });
});

test.describe("AI chat prototype", () => {
  test("is labelled as local prototype data and works", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/dashboard");
    await page.getByRole("button", { name: /AI Chat/ }).first().click();
    await expect(page.getByTestId("local-data-note")).toContainText("Local prototype data");
    await page.getByLabel("Message VeloLearn AI").fill("Explain photosynthesis");
    await page.getByLabel("Send message").click();
    await expect(page.getByText(/no real AI request was sent/i).first()).toBeVisible({
      timeout: 15_000,
    });
  });
});

test.describe("PDF flow in Sources", () => {
  async function openSources(page: Page) {
    await page.goto("/dashboard");
    await page.getByRole("button", { name: /Sources/ }).first().click();
  }

  test("reads a real PDF and does not claim AI notes", async ({ page }) => {
    await openSources(page);
    await page.getByTestId("pdf-input").setInputFiles(fixture("sample.pdf"));
    await page.getByRole("button", { name: "Read this PDF" }).click();
    const result = page.getByTestId("extraction-result");
    await expect(result).toBeVisible({ timeout: 20_000 });
    await expect(result).toContainText(/\d+ pages? · [\d,]+ words read/);
    await expect(result).toContainText("AI study notes aren't available yet");
    await expect(page.getByText("Document read").first()).toBeVisible();
    await expect(page.getByText("Study pack ready")).toHaveCount(0);
  });

  test("saves a real PDF extract to the local learning library and can remove it", async ({ page }) => {
    await openSources(page);
    await page.getByTestId("pdf-input").setInputFiles(fixture("sample.pdf"));
    await page.getByRole("button", { name: "Read this PDF" }).click();
    await expect(page.getByTestId("extraction-result")).toBeVisible({ timeout: 20_000 });
    await page.getByRole("button", { name: /Learning Library/ }).first().click();
    const item = page.getByTestId("library-item");
    await expect(item).toBeVisible();
    await expect(item).toContainText("Photosynthesis Basics");
    await expect(item).toContainText(/pages? · .* words/);
    await item.getByRole("button").first().click();
    await expect(item.getByText(/Page 1 of \d+/)).toBeVisible();
    await expect(item.getByText("Notes for page 1")).toBeVisible();
    await page.getByRole("button", { name: "Remove Photosynthesis Basics" }).click();
    await expect(page.getByTestId("library-empty")).toBeVisible();
  });

  test("tracks an explicitly started, paused, resumed and finished reading session", async ({ page }) => {
    await openSources(page);
    await page.getByTestId("pdf-input").setInputFiles(fixture("sample.pdf"));
    await page.getByRole("button", { name: "Read this PDF" }).click();
    await expect(page.getByTestId("extraction-result")).toBeVisible({ timeout: 20_000 });
    await page.getByRole("button", { name: /Learning Library/ }).first().click();
    const item = page.getByTestId("library-item");
    await item.getByRole("button").first().click();
    await item.getByRole("button", { name: "Start reading" }).click();
    await page.waitForTimeout(1100);
    await item.getByRole("button", { name: "Pause" }).click();
    const pausedTime = await item.locator('[aria-label="Reading session"] p.font-mono').innerText();
    await page.waitForTimeout(1100);
    await expect(item.locator('[aria-label="Reading session"] p.font-mono')).toHaveText(pausedTime);
    await item.getByRole("button", { name: "Resume" }).click();
    await page.waitForTimeout(1100);
    await item.getByRole("button", { name: "Finish session" }).click();

    const events = await page.evaluate(() => JSON.parse(
      window.localStorage.getItem("velolearn.learning-activity.v1") || "[]",
    ));
    const completed = events.find((event: { type?: string }) => event.type === "reading_session_completed");
    expect(completed).toBeTruthy();
    expect(completed.durationSeconds).toBeGreaterThanOrEqual(2);
    expect(completed.durationSeconds).toBeLessThanOrEqual(8 * 60 * 60);
    expect(JSON.stringify(completed)).not.toMatch(/filename|documentText|preview|prompt/i);
  });

  test("opens original PDF pages and saves page-specific notes and reading position", async ({ page }) => {
    await openSources(page);
    await page.getByTestId("pdf-input").setInputFiles(fixture("sample.pdf"));
    await page.getByRole("button", { name: "Read this PDF" }).click();
    await expect(page.getByTestId("extraction-result")).toBeVisible({ timeout: 20_000 });
    await page.getByRole("button", { name: /Learning Library/ }).first().click();
    const item = page.getByTestId("library-item");
    await item.getByRole("button").first().click();

    const reader = item.locator('[aria-label="PDF page reader"]');
    await expect(reader).toBeVisible();
    await expect(reader.getByText(/^Page 1 of/)).toBeVisible();
    await expect(reader.getByRole("progressbar", { name: "Reading position" })).toHaveAttribute("aria-valuenow", "1");

    const note = reader.getByLabel("Notes for page 1");
    await note.fill("Remember the key definition on this page.");
    const pageCount = Number(await reader.getByRole("progressbar", { name: "Reading position" }).getAttribute("aria-valuemax"));
    if (pageCount > 1) {
      await reader.getByRole("button", { name: "Next" }).click();
      await expect(reader.getByText("Page 2 of " + pageCount)).toBeVisible();
      await reader.getByRole("button", { name: "Previous" }).click();
    }
    await expect(reader.getByLabel("Notes for page 1")).toHaveValue("Remember the key definition on this page.");

    const saved = await page.evaluate(() => JSON.parse(
      window.localStorage.getItem("velolearn.learning-library.v1") || "[]",
    ));
    expect(saved[0].currentPage).toBe(1);
    expect(saved[0].pageTexts.length).toBeGreaterThan(0);
    expect(saved[0].pageNotes).toEqual([
      { pageNumber: 1, note: "Remember the key definition on this page." },
    ]);
  });

  test("reports browser storage failure without losing the PDF extraction result", async ({ page }) => {
    await page.addInitScript(() => {
      const originalSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key.startsWith("velolearn.learning-library.v1")) {
          throw new DOMException("Storage quota exceeded", "QuotaExceededError");
        }
        originalSetItem.call(this, key, value);
      };
    });
    await openSources(page);
    await page.getByTestId("pdf-input").setInputFiles(fixture("sample.pdf"));
    await page.getByRole("button", { name: "Read this PDF" }).click();
    await expect(page.getByTestId("extraction-result")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("library-save-error")).toContainText("could not save");
  });

  test("ignores malformed browser library records", async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem(
        "velolearn.learning-library.v1",
        JSON.stringify([{ id: "broken", title: "Broken", createdAt: 0, pages: 0, words: -1, preview: "x", truncated: false }]),
      );
    });
    await page.goto("/dashboard");
    await page.getByRole("button", { name: /Learning Library/ }).first().click();
    await expect(page.getByTestId("library-empty")).toBeVisible();
  });

  test("scanned PDF gives a clear error and can retry", async ({ page }) => {
    await openSources(page);
    await page.getByTestId("pdf-input").setInputFiles(fixture("scanned.pdf"));
    await page.getByRole("button", { name: "Read this PDF" }).click();
    await expect(page.getByText(/no selectable text/i)).toBeVisible({ timeout: 20_000 });
    await page.getByRole("button", { name: "Retry" }).click();
    await expect(page.getByRole("button", { name: "Read this PDF" })).toBeVisible();
  });

  test("rejects non-PDF, empty and oversize files before upload", async ({ page }) => {
    await openSources(page);
    const input = page.getByTestId("pdf-input");
    await input.setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("hi") });
    await expect(page.getByTestId("source-error")).toContainText("PDF");
    await input.setInputFiles({ name: "empty.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(0) });
    await expect(page.getByTestId("source-error")).toContainText("empty");
    await input.setInputFiles({
      name: "big.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.alloc(5 * 1024 * 1024, 1),
    });
    await expect(page.getByTestId("source-error")).toContainText("too large");
    await expect(page.getByRole("button", { name: "Read this PDF" })).toBeDisabled();
  });

  test("server rejects a fake PDF with a clear message", async ({ request }) => {
    const res = await request.post("/api/neural-engine", {
      multipart: {
        source: "pdf",
        file: { name: "fake.pdf", mimeType: "application/pdf", buffer: Buffer.from("not a pdf at all") },
      },
    });
    expect(res.status()).toBe(415);
    expect(res.headers()["cache-control"]).toContain("no-store");
  });
});
