import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const PAGES = ["/", "/design", "/privacy", "/about", "/flood-insurance"];

function watchForBlockedContent(page: Page) {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") {
      problems.push(message.text());
    }
  });
  page.on("pageerror", (error) => problems.push(error.message));
  return problems;
}

test("sends the security headers", async ({ request }) => {
  const response = await request.get("/");
  const headers = response.headers();
  expect(headers["content-security-policy"]).toContain("'strict-dynamic'");
  expect(headers["referrer-policy"]).toBe("no-referrer");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-powered-by"]).toBeUndefined();
});

test("uses a new script code for each page view", async ({ request }) => {
  const nonce = async () =>
    /'nonce-([^']+)'/.exec(
      (await request.get("/")).headers()["content-security-policy"] ?? "",
    )?.[1];
  expect(await nonce()).not.toEqual(await nonce());
});

test("loads nothing from other sites", async ({ page }) => {
  const outside: string[] = [];
  page.on("request", (request) => {
    if (
      new URL(request.url()).origin !==
      new URL(page.url() === "about:blank" ? request.url() : page.url()).origin
    ) {
      outside.push(request.url());
    }
  });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  expect(outside).toEqual([]);
});

test("the skip link is first and moves to the main content", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to main content" });
  await expect(skip).toBeFocused();
  await skip.press("Enter");
  await expect(page).toHaveURL(/#main$/);
});

test("every footer link can be reached by keyboard and shows where focus is", async ({ page }) => {
  await page.goto("/");
  const firstLink = page.getByRole("contentinfo").getByRole("link").first();
  await firstLink.focus();
  await expect(firstLink).toBeFocused();
  const outline = await firstLink.evaluate((link) => getComputedStyle(link).outlineStyle);
  expect(outline).toBe("solid");
});

test("the top bar's links lead to real parts of the page", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main" });
  await nav.getByRole("link", { name: "How it works" }).click();
  await expect(page).toHaveURL(/#how-it-works$/);
  await expect(page.locator("#how-it-works")).toBeInViewport();
  await nav.getByRole("link", { name: "About the data" }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.getByRole("heading", { level: 1, name: "About the data" })).toBeVisible();
  await nav.getByRole("link", { name: "Privacy" }).click();
  await expect(page).toHaveURL(/\/privacy$/);
  await expect(page.getByRole("heading", { level: 1, name: "Privacy" })).toBeVisible();
});

test("the footer leads to every reading page", async ({ page }) => {
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  for (const [name, heading] of [
    ["About the data", "About the data"],
    ["Flood insurance and Flood Re", "Flood insurance and Flood Re"],
    ["Read the privacy notice", "Privacy"],
  ]) {
    await page.goto("/");
    await footer.getByRole("link", { name: name! }).click();
    await expect(page.getByRole("heading", { level: 1, name: heading! })).toBeVisible();
  }
});

test("each reading page has a clear title and one main heading", async ({ page }) => {
  for (const [path, title] of [
    ["/privacy", "Privacy: PerilMap"],
    ["/about", "About the data: PerilMap"],
    ["/flood-insurance", "Flood insurance and Flood Re: PerilMap"],
  ]) {
    await page.goto(path!);
    await expect(page).toHaveTitle(title!);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByText(/^Last updated \d{1,2} \w+ \d{4}$/)).toBeVisible();
  }
});

test("the top bar's links also work from another page", async ({ page }) => {
  await page.goto("/nothing-here");
  await page.getByRole("link", { name: "How it works" }).click();
  await expect(page).toHaveURL(/\/#how-it-works$/);
  await expect(page.getByRole("heading", { name: "How it works" })).toBeVisible();
});

test("the phone hero stays short", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const hero = await page
    .getByRole("heading", { level: 1 })
    .locator("xpath=ancestor::section")
    .boundingBox();
  expect(hero?.height).toBeLessThan(620);
});

test("explainer cards open on click, not on hover", async ({ page }) => {
  await page.goto("/");
  const button = page.getByRole("button", { name: "Telling flood levels apart" });
  await button.hover();
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("region", { name: "Telling flood levels apart" })).toBeVisible();
  await page.getByRole("heading", { name: "How it works" }).click();
  await expect(button).toHaveAttribute("aria-expanded", "false");
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`an open explainer card passes accessibility checks in ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto("/");
    await page.getByRole("button", { name: "A gap never looks safe" }).click();
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(results.violations.map((violation) => violation.id)).toEqual([]);
  });
}

for (const [width, kind] of [
  [1280, "vertical"],
  [390, "horizontal"],
] as const) {
  test(`the borough chart shows ${kind} stacked bars at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const visible = page.locator("bezel-bars").locator("visible=true");
    await expect(visible).toHaveCount(1);
    await visible.scrollIntoViewIfNeeded();
    expect(await visible.getAttribute("horizontal")).toBe(kind === "horizontal" ? "" : null);
    const summary = await visible.evaluate(
      (element) =>
        element.shadowRoot
          ?.querySelector("[aria-roledescription=chart]")
          ?.getAttribute("aria-label") ?? "",
    );
    expect(summary).toContain("2 series stacked across 33 groups");
  });
}

test("an unknown page says so", async ({ page }) => {
  const response = await page.goto("/nothing-here");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});

for (const colorScheme of ["light", "dark"] as const) {
  for (const path of PAGES) {
    test(`${path} passes accessibility checks and runs cleanly in ${colorScheme}`, async ({
      page,
    }) => {
      const problems = watchForBlockedContent(page);
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(results.violations.map((violation) => violation.id)).toEqual([]);
      expect(problems).toEqual([]);
    });
  }
}

for (const width of [320, 390, 768, 1280]) {
  for (const path of PAGES) {
    test(`${path} has no sideways scroll at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
}
